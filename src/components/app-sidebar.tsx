import { Link, useRouterState } from "@tanstack/react-router";
import {
  CalendarDays,
  CheckSquare,
  FileText,
  LayoutDashboard,
  Mail,
  MessageSquareText,
  Settings,
  ShieldCheck,
  Sun,
  Wallet,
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
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useTrustMate } from "@/lib/trustmate-store";
import trustmateLogo from "@/assets/trustmate-logo.png";

const NAV_ITEMS = [
  { title: "Dashboard", url: "/" as const, icon: LayoutDashboard },
  { title: "AI Assistant", url: "/assistant" as const, icon: MessageSquareText },
  { title: "Daily Briefing", url: "/briefing" as const, icon: Sun },
  { title: "Tasks", url: "/tasks" as const, icon: CheckSquare },
  { title: "Calendar", url: "/calendar" as const, icon: CalendarDays },
  { title: "Emails", url: "/emails" as const, icon: Mail },
  { title: "Documents", url: "/documents" as const, icon: FileText },
  { title: "Bills & Refunds", url: "/bills" as const, icon: Wallet },
  { title: "Approval Center", url: "/approvals" as const, icon: ShieldCheck, showBadge: true },
  { title: "Settings", url: "/settings" as const, icon: Settings },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { state: appState } = useTrustMate();
  const pendingApprovals = appState.approvals.filter((a) => a.status === "pending").length;
  const currentPath = useRouterState({ select: (r) => r.location.pathname });

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border px-3 py-3">
        <Link to="/" className="flex items-center gap-2.5">
          <img src={trustmateLogo} alt="TrustMate AI" width={32} height={32} className="size-8 shrink-0 rounded-md object-contain" />
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-sidebar-foreground">TrustMate AI</p>
              <p className="truncate text-[11px] text-sidebar-foreground/70">Personal AI Staff</p>
            </div>
          )}
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild isActive={currentPath === item.url} tooltip={item.title}>
                    <Link to={item.url}>
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                  {item.showBadge && pendingApprovals > 0 && !collapsed && (
                    <SidebarMenuBadge className="bg-sidebar-primary text-sidebar-primary-foreground">
                      {pendingApprovals}
                    </SidebarMenuBadge>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border p-3">
        {!collapsed && (
          <div className="truncate text-xs text-sidebar-foreground/75">
            <p className="font-medium text-sidebar-foreground">{appState.profile.name}</p>
            <p className="truncate text-[11px]">{appState.profile.role}</p>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}