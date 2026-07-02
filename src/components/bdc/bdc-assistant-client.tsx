"use client";

import { useState } from "react";
import {
  Bot,
  Check,
  Copy,
  Loader2,
  Mail,
  MessageSquare,
  CalendarCheck,
  KeyRound,
  Sparkles,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LeadScoreBadge } from "@/components/lead-score-badge";
import { buildInputFromForm, generateBdcCopy } from "@/lib/bdc-assistant/generate";
import {
  BDC_OUTPUT_LABELS,
  BDC_TONE_LABELS,
  type BdcAssistantOutput,
  type BdcMessageVariation,
  type BdcOutputType,
  type BdcTone,
} from "@/lib/bdc-assistant/types";
import { scoreToTier } from "@/lib/scoring/engine";
import { cn } from "@/lib/utils";

interface VehicleOption {
  id: string;
  year: number;
  make: string;
  model: string;
  trim: string;
  stockNumber: string;
  price?: number;
}

interface BdcAssistantClientProps {
  vehicles: VehicleOption[];
  defaultInteractions: string;
}

const OUTPUT_ICONS: Record<BdcOutputType, React.ElementType> = {
  text: MessageSquare,
  email: Mail,
  trade_in: KeyRound,
  appointment: CalendarCheck,
};

const TONE_STYLES: Record<BdcTone, string> = {
  friendly: "border-emerald-200/60 bg-emerald-50/30 dark:bg-emerald-950/20",
  urgent: "border-amber-200/60 bg-amber-50/30 dark:bg-amber-950/20",
  consultative: "border-blue-200/60 bg-blue-50/30 dark:bg-blue-950/20",
};

const PRESET_INTERACTIONS = [
  "Viewed vehicle 5 times, 17 min on site, finance page clicked",
  "Started credit application, did not submit",
  "Clicked call button on VDP, return visitor",
  "Compared 3 Rogue trims, payment calculator used",
  "Submitted contact form, high-intent shopper",
];

export function BdcAssistantClient({
  vehicles,
  defaultInteractions,
}: BdcAssistantClientProps) {
  const [vehicleId, setVehicleId] = useState(vehicles[0]?.id ?? "");
  const [leadScore, setLeadScore] = useState(78);
  const [source, setSource] = useState("Google / Organic");
  const [previousInteractions, setPreviousInteractions] = useState(defaultInteractions);
  const [salespersonName, setSalespersonName] = useState("James Chen");
  const [output, setOutput] = useState<BdcAssistantOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<BdcOutputType>("text");

  function handleGenerate() {
    setLoading(true);
    const input = buildInputFromForm({
      vehicleId,
      leadScore,
      source,
      previousInteractions,
      salespersonName,
      vehicles,
    });

    if (!input) {
      setLoading(false);
      return;
    }

    setTimeout(() => {
      setOutput(generateBdcCopy(input));
      setLoading(false);
    }, 400);
  }

  const tier = scoreToTier(leadScore);

  return (
    <>
      <PageHeader
        title="AI BDC Assistant"
        description="Generate dealership-ready follow-up copy in three tones"
        badge="AI"
        actions={
          <Button onClick={handleGenerate} disabled={loading || !vehicleId}>
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            Generate copy
          </Button>
        }
      />

      <div className="flex-1 space-y-6 p-6">
        <div className="grid gap-6 lg:grid-cols-5">
          <Card className="border-border/60 shadow-sm lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Bot className="h-4 w-4" />
                Lead inputs
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="vehicle">Vehicle</Label>
                <Select value={vehicleId} onValueChange={(v) => v && setVehicleId(v)}>
                  <SelectTrigger id="vehicle">
                    <SelectValue placeholder="Select vehicle" />
                  </SelectTrigger>
                  <SelectContent>
                    {vehicles.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.year} {v.make} {v.model} {v.trim}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="leadScore">Lead score</Label>
                  <LeadScoreBadge score={tier} numericScore={leadScore} />
                </div>
                <Input
                  id="leadScore"
                  type="number"
                  min={0}
                  max={100}
                  value={leadScore}
                  onChange={(e) => setLeadScore(Number(e.target.value))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="source">Source</Label>
                <Select value={source} onValueChange={(v) => v && setSource(v)}>
                  <SelectTrigger id="source">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Google / Organic">Google / Organic</SelectItem>
                    <SelectItem value="Google / CPC">Google / CPC</SelectItem>
                    <SelectItem value="Facebook Ads">Facebook Ads</SelectItem>
                    <SelectItem value="Autotrader">Autotrader</SelectItem>
                    <SelectItem value="Cars.com">Cars.com</SelectItem>
                    <SelectItem value="Direct">Direct</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="salesperson">Salesperson</Label>
                <Input
                  id="salesperson"
                  value={salespersonName}
                  onChange={(e) => setSalespersonName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="interactions">Previous interactions</Label>
                <textarea
                  id="interactions"
                  rows={4}
                  value={previousInteractions}
                  onChange={(e) => setPreviousInteractions(e.target.value)}
                  className="flex w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
                  placeholder="e.g. Viewed VDP 5 times, finance page clicked"
                />
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_INTERACTIONS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setPreviousInteractions(preset)}
                      className="rounded-md border px-2 py-1 text-left text-[10px] text-muted-foreground transition-colors hover:bg-muted"
                    >
                      {preset.slice(0, 42)}…
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="lg:col-span-3">
            {!output ? (
              <Card className="flex h-full min-h-[400px] items-center justify-center border-dashed border-border/60 shadow-sm">
                <CardContent className="text-center">
                  <Bot className="mx-auto h-10 w-10 text-muted-foreground/50" />
                  <p className="mt-3 text-sm font-medium">No copy generated yet</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Fill in lead details and click Generate copy
                  </p>
                </CardContent>
              </Card>
            ) : (
              <Tabs
                value={activeTab}
                onValueChange={(v) => setActiveTab(v as BdcOutputType)}
              >
                <TabsList className="w-full justify-start">
                  {(Object.keys(BDC_OUTPUT_LABELS) as BdcOutputType[]).map((key) => {
                    const Icon = OUTPUT_ICONS[key];
                    return (
                      <TabsTrigger key={key} value={key} className="gap-1.5">
                        <Icon className="h-3.5 w-3.5" />
                        {BDC_OUTPUT_LABELS[key]}
                      </TabsTrigger>
                    );
                  })}
                </TabsList>

                {(Object.keys(BDC_OUTPUT_LABELS) as BdcOutputType[]).map((type) => (
                  <TabsContent key={type} value={type} className="mt-4 space-y-3">
                    {getVariations(output, type).map((variation) => (
                      <CopyVariationCard key={variation.tone} variation={variation} />
                    ))}
                  </TabsContent>
                ))}
              </Tabs>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function getVariations(
  output: BdcAssistantOutput,
  type: BdcOutputType
): BdcMessageVariation[] {
  const map = {
    text: output.text,
    email: output.email,
    trade_in: output.tradeIn,
    appointment: output.appointment,
  };
  return map[type];
}

function CopyVariationCard({ variation }: { variation: BdcMessageVariation }) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(variation.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Card
      className={cn(
        "border shadow-sm",
        TONE_STYLES[variation.tone]
      )}
    >
      <CardHeader className="flex flex-row items-center justify-between py-3">
        <Badge variant="outline" className="font-medium">
          {BDC_TONE_LABELS[variation.tone]}
        </Badge>
        <Button variant="outline" size="sm" onClick={handleCopy}>
          {copied ? (
            <Check className="mr-2 h-4 w-4 text-emerald-600" />
          ) : (
            <Copy className="mr-2 h-4 w-4" />
          )}
          {copied ? "Copied!" : "Copy"}
        </Button>
      </CardHeader>
      <CardContent className="pt-0">
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
          {variation.content}
        </pre>
      </CardContent>
    </Card>
  );
}
