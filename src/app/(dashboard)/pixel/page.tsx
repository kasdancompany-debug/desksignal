"use client";

import { PageHeader } from "@/components/layout/page-header";
import {
  PixelEventDebugger,
  PixelInstallActions,
  getPixelSnippet,
} from "@/components/pixel/pixel-install-panel";
import { PixelProviderGuides } from "@/components/pixel/pixel-provider-guides";
import { PIXEL_ID } from "@/lib/placeholder-data";

const siteId = PIXEL_ID;
const snippet = getPixelSnippet(siteId);

export default function PixelPage() {
  return (
    <>
      <PageHeader
        title="Pixel Install"
        description="Add the SignalDesk tracking pixel to your dealership website"
        badge="Setup"
      />

      <div className="flex-1 space-y-6 p-6">
        <PixelInstallActions siteId={siteId} snippet={snippet} />
        <PixelEventDebugger siteId={siteId} />
        <PixelProviderGuides />
      </div>
    </>
  );
}
