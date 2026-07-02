"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Contact,
  Target,
  TrendingDown,
  Bot,
  UserCheck,
  Settings,
  Radio,
  BarChart3,
  Sun,
  ClipboardList,
  Brain,
  Megaphone,
  Lightbulb,
  Users,
  Car,
  Bell,
  Code2,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const primaryNav = [
  { title: "Today", href: "/dashboard", icon: LayoutDashboard },
  { title: "Leads", href: "/leads", icon: Contact },
  { title: "Opportunity Feed", href: "/opportunity-feed", icon: Target },
  { title: "Lost Opportunity", href: "/lost-opportunity", icon: TrendingDown },
  { title: "BDC Assistant", href: "/bdc-assistant", icon: Bot },
  { title: "Team Performance", href: "/salesperson-intelligence", icon: UserCheck },
];

const reportsNav = [
  { title: "Morning Briefing", href: "/morning-briefing", icon: Sun },
  { title: "Manager Report", href: "/daily-manager-report", icon: ClipboardList },
  { title: "AI Consultant", href: "/ai-consultant", icon: Brain },
];

const analyticsNav = [
  { title: "Shopper Intelligence", href: "/shopper-intelligence", icon: BarChart3 },
  { title: "Marketing", href: "/marketing-attribution", icon: Megaphone },
  { title: "Inventory Insights", href: "/inventory-insights", icon: Lightbulb },
  { title: "Visitor Sessions", href: "/sessions", icon: Users },
  { title: "Vehicles Viewed", href: "/vehicles", icon: Car },
  { title: "Lead Alerts", href: "/alerts", icon: Bell },
];

const setupNav = [
  { title: "Pixel Install", href: "/pixel", icon: Code2 },
  { title: "Settings", href: "/settings", icon: Settings },
];

function NavGroup({
  label,
  items,
  pathname,
}: {
  label: string;
  items: typeof primaryNav;
  pathname: string;
}) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                render={<Link href={item.href} />}
                isActive={pathname === item.href}
                tooltip={item.title}
              >
                <item.icon className="h-4 w-4" />
                <span>{item.title}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border px-4 py-4">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Radio className="h-4 w-4 text-primary-foreground" />
          </div>
          <div>
            <span className="text-sm font-bold tracking-tight">SignalDesk</span>
            <p className="text-[10px] text-muted-foreground">Sell more cars</p>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <NavGroup label="Sell today" items={primaryNav} pathname={pathname} />
        <NavGroup label="Reports" items={reportsNav} pathname={pathname} />
        <NavGroup label="Analytics" items={analyticsNav} pathname={pathname} />
        <NavGroup label="Setup" items={setupNav} pathname={pathname} />
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">
              LS
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 truncate">
            <p className="truncate text-sm font-medium">Lone Star Motors</p>
            <p className="truncate text-xs text-muted-foreground">Admin</p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
