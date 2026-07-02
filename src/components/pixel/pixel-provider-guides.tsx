import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buildPixelInstallSnippet } from "@/lib/pixel/config";
import { PIXEL_ID } from "@/lib/placeholder-data";

const providers = [
  {
    id: "wordpress",
    name: "WordPress",
    steps: [
      "Install a header/footer plugin such as WPCode or Insert Headers and Footers.",
      "Open Settings → Header and paste the SignalDesk script before </head>.",
      "Save and clear your site cache if you use a caching plugin.",
      "Visit your homepage and confirm a page_view appears in the event debugger.",
    ],
  },
  {
    id: "gtm",
    name: "Google Tag Manager",
    steps: [
      "In GTM, create a new Tag → Custom HTML.",
      "Paste the SignalDesk script (no <script> wrapper changes needed).",
      "Set the trigger to All Pages.",
      "Publish the container and use Preview mode to verify tags fire.",
    ],
  },
  {
    id: "dealer",
    name: "Dealer.com / Dealer Inspire",
    steps: [
      "Open your website admin or request access from your OEM web team.",
      "Navigate to Global Scripts, Custom HTML, or Third-Party Integrations.",
      "Add the script to the site-wide header injection field.",
      "Allow 15–30 minutes for CDN propagation, then check Pixel status.",
    ],
  },
  {
    id: "cdk",
    name: "CDK / Reynolds / DealerFire",
    steps: [
      "Contact your website provider support and request a global header script.",
      "Provide them the SignalDesk snippet and your Site ID.",
      "Ask them to deploy on all inventory, VDP, and finance pages.",
      "Confirm VIN detail pages fire vin_view events in the debugger.",
    ],
  },
  {
    id: "custom",
    name: "Custom HTML / Any CMS",
    steps: [
      "Paste the script in your layout template before </head>.",
      "Ensure the tag loads on inventory and vehicle detail pages (VDPs).",
      "Do not load the pixel inside an iframe-only embed.",
      "Respect visitor privacy: the pixel honors Do Not Track automatically.",
    ],
  },
];

const eventsTracked = [
  { event: "page_view", description: "Every page load with time-on-page on exit" },
  { event: "vin_view", description: "VIN detected in URL or page content" },
  { event: "finance_click", description: "Finance button or link clicks" },
  { event: "trade_click", description: "Trade-in button or link clicks" },
  { event: "payment_click", description: "Payment calculator clicks" },
  { event: "form_start", description: "Form focus or Contact/Schedule button clicks" },
  { event: "form_submit", description: "Form submissions" },
  { event: "click_to_call", description: "Call / phone button clicks" },
  { event: "return_visit", description: "Returning anonymous visitors" },
];

const snippet = buildPixelInstallSnippet(PIXEL_ID);

export function PixelProviderGuides() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="border-border/60 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Install by website provider</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {providers.map((provider) => (
            <div key={provider.id} className="rounded-lg border p-4">
              <h3 className="font-medium">{provider.name}</h3>
              <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-sm text-muted-foreground">
                {provider.steps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
              {provider.id === "gtm" && (
                <pre className="mt-3 overflow-x-auto rounded bg-muted p-2 text-xs">
                  {snippet}
                </pre>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="border-border/60 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Automatically tracked events</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {eventsTracked.map((item) => (
              <div
                key={item.event}
                className="flex items-start justify-between gap-3 rounded-lg border p-3"
              >
                <div>
                  <Badge variant="outline" className="font-mono text-xs">
                    {item.event}
                  </Badge>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
