import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Plus,
  Play,
  Star,
  Zap,
  LayoutDashboard,
  CreditCard,
  BarChart3,
  Bell,
  Users,
  Settings,
  TrendingUp,
  Calendar,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

const sidebarItems = [
  { icon: LayoutDashboard, label: "Dashboard", active: true },
  { icon: CreditCard, label: "Subscriptions", active: false },
  { icon: BarChart3, label: "Analytics", active: false },
  { icon: Bell, label: "Reminders", active: false },
  { icon: Users, label: "Shared Plans", active: false },
  { icon: Settings, label: "Settings", active: false },
];

const categoryBreakdown = [
  { label: "Streaming", pct: "40%", color: "bg-primary" },
  { label: "Productivity", pct: "35%", color: "bg-sky-400" },
  { label: "Others", pct: "25%", color: "bg-amber-400" },
];

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

export const Hero = () => {
  const { isAuthenticated } = useAuth();
  const [period, setPeriod] = useState<"month" | "year">("month");

  return (
    <section className="relative overflow-hidden pt-24 pb-16 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24">
      {/* Subtle sweeping teal atmospheric glow behind tablet */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 right-[-10%] -z-10 h-[520px] w-[620px] rounded-full bg-primary/15 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-[15%] -z-10 h-[320px] w-[420px] rounded-full bg-primary/10 blur-[120px]"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-6">
            {/* Subtle status pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/80 px-3.5 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-primary" />
              <span>Take control of your subscriptions</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-[3.35rem] leading-[1.08]">
              Every recurring bill, trial, and shared plan —{" "}
              <span className="text-primary">in one clear view.</span>
            </h1>

            <p className="max-w-lg text-base text-muted-foreground leading-relaxed">
              Track what you pay, split family plans fairly, scan billing
              receipts, and get reminded before a renewal or free trial hits your
              card.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard">
                    <Button
                      size="lg"
                      className="w-full sm:w-auto h-12 rounded-xl px-6 text-sm font-semibold"
                    >
                      Open Dashboard
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link to="/subscriptions">
                    <Button
                      variant="outline"
                      size="lg"
                      className="w-full sm:w-auto h-12 rounded-xl px-6 text-sm font-semibold"
                    >
                      <Plus className="h-4 w-4" />
                      Add Subscription
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/auth?mode=signup">
                    <Button
                      size="lg"
                      className="w-full sm:w-auto h-12 rounded-xl px-6 text-sm font-semibold"
                    >
                      Create Free Account
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <a href="#features">
                    <Button
                      variant="outline"
                      size="lg"
                      className="w-full sm:w-auto h-12 rounded-xl px-6 text-sm font-semibold"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Explore Features
                    </Button>
                  </a>
                </>
              )}
            </div>

            {/* Compact Trust Row */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-2.5">
                <div className="flex -space-x-2">
                  {["SM", "AK", "JD", "ER"].map((initials, idx) => (
                    <span
                      key={initials}
                      className={cn(
                        "flex h-7 w-7 items-center justify-center rounded-full border-2 border-background text-[10px] font-bold text-primary-foreground",
                        idx % 2 === 0 ? "bg-primary" : "bg-sky-500"
                      )}
                    >
                      {initials}
                    </span>
                  ))}
                </div>
                <span>
                  Trusted by <strong className="text-foreground">10,000+</strong>{" "}
                  users
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span>
                  <strong className="text-foreground">4.8/5</strong> from happy
                  users
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Tablet Dashboard Mockup */}
          <div className="lg:col-span-7">
            <div className="relative mx-auto max-w-2xl lg:max-w-none">
              {/* Outer Tablet Bezel */}
              <div className="rounded-[24px] border border-primary/25 bg-card/95 p-2.5 sm:p-3.5 shadow-2xl shadow-primary/10 backdrop-blur-xl">
                <div className="grid grid-cols-1 sm:grid-cols-12 overflow-hidden rounded-[16px] border border-border/80 bg-background">
                  {/* Mini Sidebar */}
                  <div className="hidden sm:flex sm:col-span-3 flex-col justify-between border-r border-border/70 bg-sidebar p-3.5">
                    <div>
                      <div className="flex items-center gap-2 mb-5">
                        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
                          <Zap className="h-3.5 w-3.5" />
                        </div>
                        <span className="text-xs font-bold truncate">
                          SmartAura<span className="text-primary">Tracker</span>
                        </span>
                      </div>

                      <div className="space-y-1">
                        {sidebarItems.map((item) => (
                          <div
                            key={item.label}
                            className={cn(
                              "flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[11px] font-medium",
                              item.active
                                ? "bg-primary/15 text-primary"
                                : "text-muted-foreground"
                            )}
                          >
                            <item.icon className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{item.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 flex items-center gap-2 border-t border-border/70 pt-3">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/20 text-[10px] font-bold text-primary">
                        SM
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-foreground truncate">
                          Sule Malik
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          Pro Plan
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Main Dashboard Area */}
                  <div className="sm:col-span-9 p-4 sm:p-5 space-y-4">
                    {/* Top Row */}
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm sm:text-base font-bold text-foreground">
                          Welcome back, Sule
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          Here&apos;s your subscription overview
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setPeriod((p) => (p === "month" ? "year" : "month"))
                        }
                        className="rounded-lg border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-foreground hover:border-primary/40 transition-colors"
                      >
                        {period === "month" ? "This Month ▾" : "This Year ▾"}
                      </button>
                    </div>

                    {/* 4 KPI Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div className="rounded-xl border border-border/70 bg-card p-3">
                        <TrendingUp className="h-3.5 w-3.5 text-primary mb-2" />
                        <p className="text-xs sm:text-sm font-bold tabular-nums text-foreground">
                          {period === "month" ? "GH₵ 603.87" : "GH₵ 7,246"}
                        </p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          {period === "month" ? "Monthly Spend" : "Yearly Spend"}
                        </p>
                      </div>

                      <div className="rounded-xl border border-border/70 bg-card p-3">
                        <Calendar className="h-3.5 w-3.5 text-sky-400 mb-2" />
                        <p className="text-xs sm:text-sm font-bold tabular-nums text-foreground">
                          GH₵ 7,246.44
                        </p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          Yearly Total
                        </p>
                      </div>

                      <div className="rounded-xl border border-border/70 bg-card p-3">
                        <Layers className="h-3.5 w-3.5 text-emerald-400 mb-2" />
                        <p className="text-xs sm:text-sm font-bold tabular-nums text-foreground">
                          7
                        </p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          Active Subs
                        </p>
                      </div>

                      <div className="rounded-xl border border-border/70 bg-card p-3">
                        <Bell className="h-3.5 w-3.5 text-rose-400 mb-2" />
                        <p className="text-xs sm:text-sm font-bold tabular-nums text-foreground">
                          2
                        </p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          Upcoming
                        </p>
                      </div>
                    </div>

                    {/* Charts Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      {/* Spending Trend Line Chart */}
                      <div className="sm:col-span-7 rounded-xl border border-border/70 bg-card p-3.5">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-xs font-semibold text-foreground">
                            Spending Trend
                          </p>
                          <span className="rounded-md bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                            +12%
                          </span>
                        </div>

                        <svg
                          viewBox="0 0 240 82"
                          className="w-full h-20 overflow-visible"
                          aria-hidden="true"
                        >
                          <defs>
                            <linearGradient
                              id="heroTrendFill"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="0%"
                                stopColor="hsl(var(--primary))"
                                stopOpacity="0.35"
                              />
                              <stop
                                offset="100%"
                                stopColor="hsl(var(--primary))"
                                stopOpacity="0"
                              />
                            </linearGradient>
                          </defs>
                          <path
                            d="M 4 64 C 36 58, 52 62, 82 50 C 110 38, 130 58, 160 32 C 185 12, 208 26, 236 18 L 236 80 L 4 80 Z"
                            fill="url(#heroTrendFill)"
                          />
                          <path
                            d="M 4 64 C 36 58, 52 62, 82 50 C 110 38, 130 58, 160 32 C 185 12, 208 26, 236 18"
                            fill="none"
                            stroke="hsl(var(--primary))"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                          />
                          <circle
                            cx="160"
                            cy="32"
                            r="3.5"
                            fill="hsl(var(--primary))"
                          />
                        </svg>

                        <div className="flex items-center justify-between text-[10px] text-muted-foreground mt-1">
                          {months.map((m) => (
                            <span key={m}>{m}</span>
                          ))}
                        </div>
                      </div>

                      {/* By Category Donut */}
                      <div className="sm:col-span-5 rounded-xl border border-border/70 bg-card p-3.5 flex flex-col justify-between">
                        <p className="text-xs font-semibold text-foreground mb-2">
                          By Category
                        </p>

                        <div className="flex items-center gap-3">
                          <svg
                            viewBox="0 0 42 42"
                            className="h-16 w-16 shrink-0 -rotate-90"
                            aria-hidden="true"
                          >
                            <circle
                              cx="21"
                              cy="21"
                              r="15.915"
                              fill="transparent"
                              stroke="hsl(var(--muted))"
                              strokeWidth="5"
                            />
                            <circle
                              cx="21"
                              cy="21"
                              r="15.915"
                              fill="transparent"
                              stroke="hsl(var(--primary))"
                              strokeWidth="5"
                              strokeDasharray="40 60"
                              strokeDashoffset="0"
                            />
                            <circle
                              cx="21"
                              cy="21"
                              r="15.915"
                              fill="transparent"
                              stroke="#38bdf8"
                              strokeWidth="5"
                              strokeDasharray="35 65"
                              strokeDashoffset="-40"
                            />
                            <circle
                              cx="21"
                              cy="21"
                              r="15.915"
                              fill="transparent"
                              stroke="#fbbf24"
                              strokeWidth="5"
                              strokeDasharray="25 75"
                              strokeDashoffset="-75"
                            />
                          </svg>

                          <div className="space-y-1.5 flex-1 min-w-0">
                            {categoryBreakdown.map((cat) => (
                              <div
                                key={cat.label}
                                className="flex items-center justify-between text-[10px]"
                              >
                                <span className="flex items-center gap-1.5 text-muted-foreground truncate">
                                  <span
                                    className={cn(
                                      "h-2 w-2 rounded-full shrink-0",
                                      cat.color
                                    )}
                                  />
                                  {cat.label}
                                </span>
                                <span className="font-semibold text-foreground tabular-nums">
                                  {cat.pct}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Trial Expiry Alert Strip */}
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-warning/30 bg-warning/10 px-3.5 py-2.5 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <Bell className="h-3.5 w-3.5 text-warning shrink-0" />
                        <span className="font-medium text-foreground truncate">
                          2 free trials are expiring soon
                        </span>
                      </div>
                      <Link
                        to={isAuthenticated ? "/notifications" : "/auth?mode=signup"}
                        className="shrink-0 text-[11px] font-semibold text-primary hover:underline"
                      >
                        View Details →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
