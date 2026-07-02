"use client";

import { useState } from "react";
import { Upload, Download, FileCode, Webhook, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { CrmExportFormat } from "@/lib/crm/types";

function downloadBlob(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

async function pushCrm(
  format: CrmExportFormat,
  webhookUrl?: string
): Promise<{ ok: boolean; message: string; blob?: { content: string; filename: string; mime: string } }> {
  const response = await fetch("/api/crm/push", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ format, webhookUrl }),
  });

  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("text/csv")) {
    const content = await response.text();
    const disposition = response.headers.get("content-disposition") ?? "";
    const match = disposition.match(/filename="(.+)"/);
    return {
      ok: response.ok,
      message: response.ok
        ? `Downloaded ${response.headers.get("X-Lead-Count") ?? ""} hot leads.`
        : "CSV export failed.",
      blob: response.ok
        ? {
            content,
            filename: match?.[1] ?? "signaldesk-hot-leads.csv",
            mime: "text/csv",
          }
        : undefined,
    };
  }

  if (contentType.includes("application/xml")) {
    const content = await response.text();
    const disposition = response.headers.get("content-disposition") ?? "";
    const match = disposition.match(/filename="(.+)"/);
    return {
      ok: response.ok,
      message: response.ok ? "ADF XML export ready." : "ADF export failed.",
      blob: response.ok
        ? {
            content,
            filename: match?.[1] ?? "signaldesk-hot-leads.xml",
            mime: "application/xml",
          }
        : undefined,
    };
  }

  const data = await response.json();
  return {
    ok: response.ok,
    message: data.message ?? data.error ?? "Request completed.",
  };
}

export function PushToCrmButton() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState<CrmExportFormat | null>(null);
  const [webhookUrl, setWebhookUrl] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleExport(format: CrmExportFormat) {
    setLoading(format);
    setMessage("");
    setError("");

    try {
      const result = await pushCrm(
        format,
        format === "webhook" ? webhookUrl : undefined
      );

      if (result.blob) {
        downloadBlob(result.blob.content, result.blob.filename, result.blob.mime);
      }

      if (result.ok) {
        setMessage(result.message);
      } else {
        setError(result.message);
      }
    } catch {
      setError("Could not reach SignalDesk CRM export API.");
    } finally {
      setLoading(null);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="outline" size="sm">
            <Upload className="mr-2 h-4 w-4" />
            Push to CRM
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Push hot leads to CRM</DialogTitle>
          <DialogDescription>
            Export anonymous hot leads with vehicle interest, scores, UTM data,
            and event timelines.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 py-2">
          <Button
            variant="outline"
            className="justify-start"
            disabled={loading !== null}
            onClick={() => handleExport("csv")}
          >
            {loading === "csv" ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Download className="mr-2 h-4 w-4" />
            )}
            Download CSV
          </Button>

          <Button
            variant="outline"
            className="justify-start"
            disabled={loading !== null}
            onClick={() => handleExport("adf")}
          >
            {loading === "adf" ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <FileCode className="mr-2 h-4 w-4" />
            )}
            Download ADF XML
          </Button>

          <div className="space-y-2 rounded-lg border p-3">
            <Label htmlFor="webhookUrl">CRM webhook URL</Label>
            <Input
              id="webhookUrl"
              placeholder="https://your-crm.com/api/leads"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
            />
            <Button
              className="w-full justify-start"
              disabled={loading !== null || !webhookUrl.trim()}
              onClick={() => handleExport("webhook")}
            >
              {loading === "webhook" ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Webhook className="mr-2 h-4 w-4" />
              )}
              POST to webhook
            </Button>
          </div>

          {message && (
            <p className="text-sm text-emerald-600">{message}</p>
          )}
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
