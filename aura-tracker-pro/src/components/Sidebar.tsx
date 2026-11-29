import { cn } from "@/lib/utils";
import { NavLink, Link, useLocation, useNavigate } from "react-router-dom";
import { useLogoutMutation } from "@/api/authApi";
import {
  LayoutDashboard,
  CreditCard,
  BarChart3,
  CalendarDays,
  Settings,
  Bell,
  LogOut,
  Zap,
  MessageSquare,
  Users,
  PanelLeftClose,
  PanelLeftOpen,
  ArrowUpRight,
} from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

interface NavItem {
  icon: typeof LayoutDashboard;
  label: string;
  path: string;
  isPro?: boolean;
}

const primaryNav: NavItem[] = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
  { icon: CreditCard, label: "Subscriptions", path: "/subscriptions" },
  { icon: BarChart3, label: "Analytics", path: "/analytics" },
  { icon: CalendarDays, label: "Calendar", path: "/calendar" },
];

const workspaceNav: NavItem[] = [
  { icon: Users, label: "Family Sharing", path: "/family-sharing", isPro: true },
  { icon: MessageSquare, label: "Assistant", path: "/ai-assistant", isPro: true },
  { icon: Bell, label: "Notifications", path: "/notifications" },
  { icon: Settings, label: "Settings", path: "/settings" },
];

interface SidebarProps {
  collapsed?: boolean;
  inSheet?: boolean;
  onToggleCollapse?: () => void;
  onUpgradeClick?: () => void;
}

export function Sidebar({
  collapsed = false,
  inSheet = false,
  onToggleCollapse,
  onUpgradeClick,
}: SidebarProps) {
  const location = useLocation();
  const [logout] = useLogoutMutation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleLogout = async () => {
    try {
      await logout().unwrap();
      navigate("/auth?mode=signin");
    } catch {
      navigate("/auth?mode=signin");
    }
  };

  const initials = user?.username
    ? user.username.substring(0, 2).toUpperCase()
    : user?.email
      ? user.email.substring(0, 2).toUpperCase()
      : "U";

  const renderNavItem = (item: NavItem) => {
    const isActive =
      location.pathname === item.path ||
      (item.path === "/family-sharing" &&
        location.pathname.startsWith("/sharing-groups"));

    return (
      <NavLink
        key={item.path}
        to={item.path}
        title={collapsed ? item.label : undefined}
        className={cn(
          "group relative flex items-center rounded-lg text-sm font-medium transition-colors duration-150",
          collapsed ? "h-10 w-10 mx-auto justify-center" : "h-10 px-3 gap-3",
          isActive
            ? "bg-primary/12 text-primary"
            : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
        )}
      >
        {isActive && !collapsed && (
          <span
            aria-hidden="true"
            className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[3px] rounded-r-full bg-primary"
          />
        )}

        <item.icon
          className={cn(
            "h-[18px] w-[18px] shrink-0 transition-colors",
            isActive
              ? "text-primary"
              : "text-muted-foreground group-hover:text-sidebar-foreground"
          )}
        />

        {!collapsed && (
          <>
            <span className="truncate">{item.label}</span>
            {item.isPro && user?.plan === "free" && (
              <span className="ml-auto rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                Pro
              </span>
            )}
          </>
        )}
      </NavLink>
    );
  };

  return (
    <aside
      aria-label="Sidebar navigation"
      className={cn(
        "flex flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-200 ease-out",
        inSheet
          ? "h-full w-full border-r-0"
          : "fixed inset-y-0 left-0 z-40 hidden md:flex",
        !inSheet && (collapsed ? "w-[72px]" : "w-64")
      )}
    >
      {/* Header: Brand + Collapse Toggle */}
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b border-sidebar-border",
          collapsed ? "justify-center px-2" : "justify-between px-4"
        )}
      >
        <Link
          to="/dashboard"
          className="flex items-center gap-2.5 min-w-0"
          title="SmartAuraTracker"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Zap className="h-4 w-4" />
          </div>
          {!collapsed && (
            <span className="text-[15px] font-bold tracking-tight truncate">
              SmartAura<span className="text-primary">Tracker</span>
            </span>
          )}
        </Link>

        {!collapsed && onToggleCollapse && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            className="h-8 w-8 shrink-0 text-muted-foreground hover:text-foreground"
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
          >
            <PanelLeftClose className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Expand button when collapsed */}
      {collapsed && onToggleCollapse && (
        <div className="flex justify-center pt-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onToggleCollapse}
            className="h-9 w-9 text-muted-foreground hover:text-foreground"
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Scrollable Nav */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 space-y-6 scrollbar-thin">
        <div>
          {!collapsed && (
            <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
              Overview
            </p>
          )}
          <div className="space-y-1">{primaryNav.map(renderNavItem)}</div>
        </div>

        <div>
          {!collapsed && (
            <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
              Workspace
            </p>
          )}
          <div className="space-y-1">{workspaceNav.map(renderNavItem)}</div>
        </div>
      </nav>

      {/* Bottom Section: Upgrade + Account */}
      <div className="shrink-0 border-t border-sidebar-border p-3 space-y-3">
        {!collapsed && user?.plan === "free" && (
          <div className="rounded-xl border border-primary/25 bg-primary/[0.06] p-3.5 space-y-2.5">
            <div>
              <p className="text-xs font-semibold text-foreground">
                Upgrade to Pro
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground leading-relaxed">
                Unlimited tracking, OCR receipts &amp; family cost splits.
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              onClick={onUpgradeClick}
              className="w-full h-8 text-xs font-semibold"
            >
              Upgrade
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}

        {/* User Row + Theme & Logout */}
        <div
          className={cn(
            "flex items-center",
            collapsed ? "flex-col gap-2" : "justify-between gap-2 px-1"
          )}
        >
          {!collapsed && user && (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-foreground truncate">
                  {user.username}
                </p>
                <p className="text-[11px] text-muted-foreground capitalize">
                  {user.plan} plan
                </p>
              </div>
            </div>
          )}

          <div
            className={cn(
              "flex items-center gap-1 shrink-0",
              collapsed && "flex-col"
            )}
          >
            <ThemeToggle />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              title="Log out"
              aria-label="Log out"
              className="h-9 w-9 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
}
