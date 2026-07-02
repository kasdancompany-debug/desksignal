import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { DemoModeBanner } from "@/components/layout/demo-mode-banner";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className="flex flex-col">
          <DemoModeBanner />
          {children}
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
