"use client";

import { useMemo, useState } from "react";
import {
  Flame,
  Mail,
  MessageSquare,
  Snowflake,
  Sun,
  TrendingUp,
  Users,
  Eye,
  FileText,
  DollarSign,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import type { MorningBriefing } from "@/lib/morning-briefing/types";
import {
  formatBriefingEmail,
  formatBriefingEmailSubject,
  formatBriefingSms,
} from "@/lib/morning-briefing/format";
import { MorningBriefingCard } from "./morning-briefing-card";
import { CopyBriefingButton } from "./copy-briefing-button";

interface MorningBriefingClientProps {
  initialBriefing: MorningBriefing;
}

function formatYesterdayLabel(reportDate: string): string {
  const date = new Date(reportDate + "T12:00:00");
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function MorningBriefingClient({ initialBriefing }: MorningBriefingClientProps) {
  const [recipientName, setRecipientName] = useState(initialBriefing.recipientName);

  const briefing = useMemo(
    () => ({ ...initialBriefing, recipientName: recipientName.trim() || "Rob" }),
    [initialBriefing, recipientName]
  );

  const sms = formatBriefingSms(briefing);
  const email = formatBriefingEmail(briefing);
  const emailSubject = formatBriefingEmailSubject(briefing);
  const fullEmail = `Subject: ${emailSubject}\n\n${email}`;

  return (
    <>
      <PageHeader
        title="Morning Briefing"
        description="Daily digest of yesterday's shopper activity — ready to text or email your team"
        badge="Daily 7:00 AM"
      />

      <div className="flex-1 space-y-6 p-6">
        <Card className="border-border/60 bg-gradient-to-br from-amber-50/40 via-card to-orange-50/20 dark:from-amber-950/15 dark:to-orange-950/10">
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15">
                <Sun className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-lg font-semibold">
                  Good Morning, {briefing.recipientName}
                </p>
                <p className="text-sm text-muted-foreground">
                  {formatYesterdayLabel(briefing.reportDate)} · {briefing.dealershipName}
                </p>
              </div>
            </div>
            <div className="w-full sm:max-w-xs">
              <Label htmlFor="recipient">Recipient name</Label>
              <Input
                id="recipient"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Rob"
                className="mt-1.5"
              />
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            title="Visitors"
            value={briefing.stats.visitors}
            description="yesterday"
            icon={Users}
          />
          <StatCard
            title="VDP Views"
            value={briefing.stats.vehicleDetailViews}
            description="vehicle detail pages"
            icon={Eye}
          />
          <StatCard
            title="Hot Shoppers"
            value={briefing.stats.hotShoppers}
            description="score 50+"
            icon={Flame}
            trend="+3 vs prior day"
            trendUp
          />
          <StatCard
            title="Finance Leads"
            value={briefing.stats.financeLeads}
            description="finance page clicks"
            icon={DollarSign}
          />
          <StatCard
            title="Form Starts"
            value={briefing.stats.formStarts}
            description="not yet submitted"
            icon={FileText}
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="border-emerald-200/50 dark:border-emerald-900/40">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Flame className="h-4 w-4 text-emerald-600" />
                Top Vehicle
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xl font-bold">{briefing.topVehicle.label}</p>
              {briefing.topVehicle.momentumPct != null && (
                <Badge className="mt-2" variant="secondary">
                  +{briefing.topVehicle.momentumPct}% momentum
                </Badge>
              )}
              <p className="mt-3 text-sm text-muted-foreground">
                Highest combined VDP views, returning shoppers, and lead score yesterday.
              </p>
            </CardContent>
          </Card>

          <Card className="border-blue-200/50 dark:border-blue-900/40">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Snowflake className="h-4 w-4 text-blue-600" />
                Cooling Vehicle
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xl font-bold">{briefing.coolingVehicle.label}</p>
              {briefing.coolingVehicle.momentumPct != null && (
                <Badge className="mt-2" variant="secondary">
                  {briefing.coolingVehicle.momentumPct}% momentum
                </Badge>
              )}
              <p className="mt-3 text-sm text-muted-foreground">
                Traffic and engagement trending down — consider repricing or featuring elsewhere.
              </p>
            </CardContent>
          </Card>

          <Card className="border-primary/30 bg-primary/5">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="h-4 w-4 text-primary" />
                Recommendation
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-semibold">{briefing.recommendation.text}</p>
              <p className="mt-3 text-sm text-muted-foreground">
                {briefing.topVehicle.label} is gaining intent on site.{" "}
                {briefing.recommendation.channel} has the best cost-per-hot-shopper for SUVs this week.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-semibold">
                <MessageSquare className="h-4 w-4" />
                SMS Preview
              </h2>
              <CopyBriefingButton text={sms} label="Copy SMS" />
            </div>
            <MorningBriefingCard briefing={briefing} />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-semibold">
                <Mail className="h-4 w-4" />
                Email Preview
              </h2>
              <CopyBriefingButton text={fullEmail} label="Copy Email" />
            </div>
            <Card className="border-border/60 shadow-sm">
              <CardContent className="p-0">
                <div className="border-b bg-muted/40 px-4 py-2.5">
                  <p className="text-xs text-muted-foreground">Subject</p>
                  <p className="text-sm font-medium">{emailSubject}</p>
                </div>
                <pre className="whitespace-pre-wrap p-5 font-sans text-sm leading-relaxed">
                  {email}
                </pre>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
