import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { usesSampleData } from "@/lib/config";

export function DemoModeBanner() {
  if (!usesSampleData) return null;

  return (
    <div className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 dark:border-amber-900 dark:bg-amber-950/40">
      <div className="mx-auto flex flex-wrap items-center justify-center gap-2 text-center text-sm text-amber-900 dark:text-amber-200">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        <span>
          <strong>Sample data</strong> — shoppers and stats are demo placeholders until
          your pixel is installed and Supabase is connected.
        </span>
        <Link href="/pixel" className="font-medium underline underline-offset-2">
          Set up pixel
        </Link>
        <span className="text-amber-700/70 dark:text-amber-400/70">·</span>
        <Link href="/leads" className="font-medium underline underline-offset-2">
          View leads (CRM)
        </Link>
      </div>
    </div>
  );
}
