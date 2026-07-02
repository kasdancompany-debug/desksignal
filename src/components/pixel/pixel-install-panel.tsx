"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Check,
  Copy,
  Loader2,
  Play,
  RefreshCw,
  Radio,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buildPixelInstallSnippet } from "@/lib/pixel/config";
import { PIXEL_ID } from "@/lib/placeholder-data";
import { formatRelativeTime } from "@/lib/format";
import type { PixelDebugEvent } from "@/lib/pixel/event-store";
import type { PixelInstallStatus } from "@/lib/pixel/status";

interface PixelEventDebuggerProps {
  siteId: string;
}

export function PixelEventDebugger({ siteId }: PixelEventDebuggerProps) {
  const [events, setEvents] = useState<PixelDebugEvent[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEvents = useCallback(async () => {
    try {
      const res = await fetch(`/api/pixel/events?site=${encodeURIComponent(siteId)}`);
      const data = await res.json();
      setEvents(data.events ?? []);
    } catch {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, [siteId]);

  useEffect(() => {
    fetchEvents();
    const interval = setInterval(fetchEvents, 5000);
    return () => clearInterval(interval);
  }, [fetchEvents]);

  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Event debugger</CardTitle>
        <Button variant="ghost" size="sm" onClick={fetchEvents}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </CardHeader>
      <CardContent>
        <p className="mb-4 text-sm text-muted-foreground">
          Recent events received for this site. Updates every 5 seconds.
        </p>

        {loading && events.length === 0 ? (
          <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Loading events…
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
            No events yet. Install the pixel on your site or run a test.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs text-muted-foreground">
                  <th className="px-3 py-2 font-medium">Time</th>
                  <th className="px-3 py-2 font-medium">Event</th>
                  <th className="px-3 py-2 font-medium">Source</th>
                  <th className="px-3 py-2 font-medium">URL / VIN</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr key={event.id} className="border-b last:border-0">
                    <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">
                      {formatRelativeTime(event.receivedAt)}
                    </td>
                    <td className="px-3 py-2">
                      <Badge variant="outline" className="font-mono text-xs">
                        {event.eventType}
                      </Badge>
                    </td>
                    <td className="px-3 py-2">
                      <Badge
                        variant={event.source === "test" ? "secondary" : "default"}
                        className="text-xs"
                      >
                        {event.source}
                      </Badge>
                    </td>
                    <td className="max-w-xs truncate px-3 py-2 text-muted-foreground">
                      {event.vin ?? event.url ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface PixelInstallActionsProps {
  siteId: string;
  snippet: string;
}

export function PixelInstallActions({ siteId, snippet }: PixelInstallActionsProps) {
  const [copied, setCopied] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testMessage, setTestMessage] = useState("");
  const [status, setStatus] = useState<PixelInstallStatus>("not_detected");
  const [lastEventAt, setLastEventAt] = useState<string | null>(null);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch(`/api/pixel/status?site=${encodeURIComponent(siteId)}`);
      const data = await res.json();
      setStatus(data.status ?? "not_detected");
      setLastEventAt(data.lastEventAt ?? null);
    } catch {
      setStatus("not_detected");
    }
  }, [siteId]);

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 10000);
    return () => clearInterval(interval);
  }, [fetchStatus]);

  function copySnippet() {
    navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function runTest() {
    setTesting(true);
    setTestMessage("");

    try {
      const res = await fetch("/api/pixel/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteId }),
      });
      const data = await res.json();

      if (res.ok) {
        setTestMessage(data.message ?? "Test event sent.");
      } else {
        setTestMessage(data.error ?? "Test failed.");
      }

      // Also load pixel script for a live end-to-end check
      const scriptUrl = snippet.match(/src="([^"]+)"/)?.[1];
      if (scriptUrl) {
        await new Promise<void>((resolve, reject) => {
          const existing = document.querySelector(`script[data-sd-pixel="${siteId}"]`);
          if (existing) {
            resolve();
            return;
          }
          const el = document.createElement("script");
          el.async = true;
          el.src = scriptUrl;
          el.dataset.sdPixel = siteId;
          el.onload = () => resolve();
          el.onerror = () => reject(new Error("Script load failed"));
          document.head.appendChild(el);
        }).catch(() => {
          // Demo mode may still succeed via API test
        });
      }

      await fetchStatus();
    } catch {
      setTestMessage("Could not run pixel test.");
    } finally {
      setTesting(false);
    }
  }

  const installed = status === "installed";

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border/60 shadow-sm">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Site ID</p>
            <p className="mt-1 font-mono text-lg font-semibold">{siteId}</p>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Pixel status</p>
            <div className="mt-1 flex items-center gap-2">
              {installed ? (
                <>
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <p className="font-semibold text-emerald-600">Installed</p>
                </>
              ) : (
                <>
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <p className="font-semibold text-amber-600">Not detected</p>
                </>
              )}
            </div>
            {!installed && (
              <p className="mt-1 text-xs text-muted-foreground">
                No live traffic in the last 7 days
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Last live event</p>
            <p className="mt-1 font-semibold">
              {lastEventAt ? formatRelativeTime(lastEventAt) : "—"}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/60 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <CardTitle className="flex items-center gap-2 text-base">
            <Radio className="h-4 w-4" />
            Tracking script
          </CardTitle>
          <div className="flex shrink-0 gap-2">
            <Button variant="outline" size="sm" onClick={copySnippet}>
              {copied ? (
                <Check className="mr-2 h-4 w-4 text-emerald-600" />
              ) : (
                <Copy className="mr-2 h-4 w-4" />
              )}
              {copied ? "Copied!" : "Copy"}
            </Button>
            <Button size="sm" onClick={runTest} disabled={testing}>
              {testing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Play className="mr-2 h-4 w-4" />
              )}
              Test pixel
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Add this single line before the closing{" "}
            <code className="rounded bg-muted px-1 py-0.5 text-xs">&lt;/head&gt;</code>{" "}
            tag on every page of your dealership website.
          </p>
          <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs text-slate-100">
            <code>{snippet}</code>
          </pre>
          {testMessage && (
            <p className="flex items-center gap-2 text-sm text-emerald-600">
              <Check className="h-4 w-4 shrink-0" />
              {testMessage}
            </p>
          )}
          {!installed && (
            <p className="flex items-start gap-2 text-sm text-muted-foreground">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              After publishing the script on your live site, status will change to
              Installed when we receive traffic. Use Test pixel to verify the debugger.
            </p>
          )}
        </CardContent>
      </Card>
    </>
  );
}

export function getPixelSnippet(siteId: string = PIXEL_ID): string {
  return buildPixelInstallSnippet(siteId);
}
