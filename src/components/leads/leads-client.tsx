"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, User } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { LeadScoreBadge } from "@/components/lead-score-badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  filterLeads,
  LEAD_STATUS_LABELS,
  type CrmLead,
  type LeadCrmStatus,
} from "@/lib/leads";
import { formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<LeadCrmStatus, string> = {
  new: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  working: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  sold: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  lost: "bg-muted text-muted-foreground",
};

interface LeadsClientProps {
  leads: CrmLead[];
  sources: string[];
  usesSampleData: boolean;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function LeadsClient({ leads, sources, usesSampleData }: LeadsClientProps) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<LeadCrmStatus | "all">("all");
  const [source, setSource] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const filtered = useMemo(
    () =>
      filterLeads(leads, {
        query,
        status,
        source,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
      }),
    [leads, query, status, source, dateFrom, dateTo]
  );

  const counts = useMemo(
    () => ({
      all: leads.length,
      new: leads.filter((l) => l.status === "new").length,
      working: leads.filter((l) => l.status === "working").length,
      sold: leads.filter((l) => l.status === "sold").length,
      lost: leads.filter((l) => l.status === "lost").length,
    }),
    [leads]
  );

  return (
    <>
      <PageHeader
        title="Leads"
        description="Search and filter your pipeline — name, source, status, and date"
        badge={`${filtered.length} shown`}
      />

      <div className="flex-1 space-y-4 p-6">
        {usesSampleData && (
          <p className="rounded-lg border border-dashed border-amber-200 bg-amber-50/50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/20 dark:text-amber-200">
            Showing sample leads for demo. Real leads appear here after pixel +
            form tracking are connected.
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          {(
            [
              ["all", counts.all],
              ["new", counts.new],
              ["working", counts.working],
              ["sold", counts.sold],
              ["lost", counts.lost],
            ] as const
          ).map(([key, count]) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatus(key)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                status === key
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card hover:bg-muted"
              )}
            >
              {key === "all" ? "All" : LEAD_STATUS_LABELS[key]} ({count})
            </button>
          ))}
        </div>

        <div className="grid gap-4 rounded-lg border border-border/60 bg-card p-4 shadow-sm md:grid-cols-2 lg:grid-cols-4">
          <div className="relative md:col-span-2 lg:col-span-2">
            <Label htmlFor="search" className="sr-only">
              Search
            </Label>
            <Search className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="search"
              placeholder="Search name, email, phone, vehicle, source…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <div>
            <Label htmlFor="source" className="text-xs text-muted-foreground">
              Source
            </Label>
            <Select value={source} onValueChange={(v) => setSource(v ?? "all")}>
              <SelectTrigger id="source" className="mt-1">
                <SelectValue placeholder="All sources" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All sources</SelectItem>
                {sources.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label htmlFor="from" className="text-xs text-muted-foreground">
                From
              </Label>
              <Input
                id="from"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="to" className="text-xs text-muted-foreground">
                To
              </Label>
              <Input
                id="to"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-border/60 bg-card shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Vehicle</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Assigned</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                    No leads match your filters.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((lead) => (
                  <TableRow key={lead.id} className="group">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
                          <User className="h-3.5 w-3.5 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-medium">
                            {lead.firstName} {lead.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {lead.email !== "—" ? lead.email : lead.phone}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={cn("text-[10px] uppercase", STATUS_STYLES[lead.status])}
                      >
                        {LEAD_STATUS_LABELS[lead.status]}
                      </Badge>
                      {lead.status === "lost" && lead.lostReason && (
                        <p className="mt-1 max-w-[140px] truncate text-[10px] text-muted-foreground">
                          {lead.lostReason}
                        </p>
                      )}
                    </TableCell>
                    <TableCell className="max-w-[160px]">
                      <p className="truncate text-sm">{lead.vehicleInterest}</p>
                    </TableCell>
                    <TableCell className="text-sm">{lead.source}</TableCell>
                    <TableCell>
                      <LeadScoreBadge
                        score={lead.leadScore}
                        numericScore={lead.score}
                      />
                    </TableCell>
                    <TableCell className="text-sm">{lead.salesperson}</TableCell>
                    <TableCell className="text-sm tabular-nums text-muted-foreground">
                      {formatDate(lead.createdAt)}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatRelativeTime(lead.updatedAt)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <p className="text-xs text-muted-foreground">
          Tip: use status pills for Sold / Lost, or search &quot;Rogue&quot;,
          &quot;Facebook&quot;, a rep name, or a phone number.{" "}
          {usesSampleData && (
            <>
              Set <code className="text-[10px]">NEXT_PUBLIC_USE_SAMPLE_DATA=false</code>{" "}
              on Vercel after Supabase is wired.{" "}
            </>
          )}
          <Link href="/opportunity-feed" className="text-primary hover:underline">
            Hot shoppers →
          </Link>
        </p>
      </div>
    </>
  );
}
