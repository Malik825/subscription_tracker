import { useEffect, useRef } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { SpendingChart } from "@/components/SpendingChart";
import { CategoryBreakdown } from "@/components/CategoryBreakdown";
import { UpcomingRenewals } from "@/components/UpcomingRenewals";
import { NotificationBell } from "@/components/NotificationBell";
import CurrencyDisplay from "@/components/CurrencyDisplay";
import { PageLoader } from "@/components/PageLoader";
import {
  Plus,
  Database,
  Loader2,
  ArrowRight,
  Clock,
} from "lucide-react";
import {
  useSubscriptions,
  useSeedSubscriptions,
  useSubscriptionStats,
} from "@/hooks/useSubscriptions";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { useSettings } from "@/hooks/use-settings";
import { useVoiceFeedback } from "@/hooks/use-voice-feedback";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const { data: subscriptions, isLoading: isLoadingSubs } = useSubscriptions();
  const { data: stats, isLoading: isLoadingStats } = useSubscriptionStats();
  const { mutate: seed, isPending: isSeeding } = useSeedSubscriptions();
  const { user } = useAuth();
  const { isPro, isTrial, getPlan } = useSettings();
  const { onUpgradeClick } = useOutletContext<{ onUpgradeClick: () => void }>();
  const { announce, notify } = useVoiceFeedback();
  const { toast } = useToast();
  const navigate = useNavigate();

  const hasAnnouncedDashboard = useRef(false);

  useEffect(() => {
    if (stats && !isLoadingStats && !hasAnnouncedDashboard.current) {
      const monthlySpending = (stats.spending?.totalMonthly || 0).toFixed(2);
      const activeCount = stats.overview?.active || 0;
      const upcomingCount = stats.upcomingRenewals?.length || 0;
      const yearlyTotal = (stats.spending?.totalYearly || 0).toFixed(2);

      announce(
        `Dashboard loaded. You're spending $${monthlySpending} monthly across ${activeCount} active subscription${activeCount !== 1 ? "s" : ""}. ` +
          `${upcomingCount} renewal${upcomingCount !== 1 ? "s" : ""} coming up. Yearly total: $${yearlyTotal}.`
      );

      hasAnnouncedDashboard.current = true;
    }
  }, [stats, isLoadingStats, announce]);

  const handleSeedData = () => {
    seed(undefined, {
      onSuccess: () => {
        notify(
          "Sample subscription data added successfully. Your dashboard is now populated with example subscriptions.",
          true
        );
        toast({
          title: "Sample data added",
          description: "Example subscriptions have been added to your account.",
        });
      },
      onError: () => {
        announce("Failed to seed data. Please try again.");
        toast({
          title: "Seed Failed",
          description: "Unable to add sample data.",
          variant: "destructive",
        });
      },
    });
  };

  const spendingData = stats?.spending.byCategory
    ? Object.entries(stats.spending.byCategory).map(
        ([name, val]: [string, { monthly: number; yearly: number }]) => ({
          name,
          value: val.monthly,
          color: getColorForCategory(name),
        })
      )
    : [];

  const monthlySpendingData = [
    { month: "Jan", amount: 245 },
    { month: "Feb", amount: 268 },
    { month: "Mar", amount: 284 },
    { month: "Apr", amount: 276 },
    { month: "May", amount: 298 },
    { month: "Jun", amount: 312 },
    { month: "Jul", amount: 325 },
    { month: "Aug", amount: 318 },
    { month: "Sep", amount: 342 },
    { month: "Oct", amount: 358 },
    { month: "Nov", amount: 365 },
    { month: "Dec", amount: stats?.spending.totalMonthly || 389 },
  ];

  const allSubscriptions =
    subscriptions?.pages.flatMap((page) => page.data) || [];
  const recentSubscriptions = allSubscriptions.slice(0, 6);

  const upcomingRenewals =
    stats?.upcomingRenewals.map((r) => ({
      ...r,
      amount: r.price,
      date: r.renewalDate ? format(new Date(r.renewalDate), "MMM d") : "N/A",
      color: getColorForCategory("Subscription"),
    })) || [];

  if (isLoadingSubs || isLoadingStats) {
    return <PageLoader message="Loading your dashboard..." />;
  }

  const totalMonthly = stats?.spending?.totalMonthly || 0;
  const totalYearly = stats?.spending?.totalYearly || 0;
  const activeCount = stats?.overview?.active || 0;
  const upcomingCount = stats?.upcomingRenewals?.length || 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Top Header Row */}
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground truncate">
                Welcome back{user?.username ? `, ${user.username}` : ""}
              </h1>
              {isTrial() && (
                <span className="rounded-md bg-warning/15 px-2 py-0.5 text-[11px] font-semibold text-warning">
                  Trial
                </span>
              )}
              {isPro() && (
                <span className="rounded-md bg-primary/15 px-2 py-0.5 text-[11px] font-semibold uppercase text-primary">
                  {getPlan()}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Here&apos;s an overview of your recurring spend and upcoming renewals.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <NotificationBell iconSize="md" />

            {allSubscriptions.length === 0 && (
              <Button
                onClick={handleSeedData}
                disabled={isSeeding}
                variant="secondary"
                size="sm"
                className="h-10 gap-2"
              >
                {isSeeding ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Database className="h-4 w-4" />
                )}
                Seed Sample Data
              </Button>
            )}

            {!isPro() && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onUpgradeClick}
                className="hidden sm:inline-flex h-10 text-primary hover:bg-primary/10 hover:text-primary"
              >
                Upgrade
              </Button>
            )}

            <Button
              size="sm"
              onClick={() => navigate("/subscriptions")}
              className="h-10 px-4 font-semibold"
            >
              <Plus className="h-4 w-4" />
              Add Subscription
            </Button>
          </div>
        </header>

        {/* Tier 1: Unified KPI Summary Band (Clear Primary -> Secondary Hierarchy, Zero Outer Borders) */}
        <section
          aria-label="Key spending metrics"
          className="rounded-2xl bg-card/75 overflow-hidden"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 divide-y sm:divide-y-0 lg:divide-x divide-border/40">
            {/* Primary Hero Metric */}
            <div className="lg:col-span-4 p-6 bg-primary/[0.04]">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Monthly Spend
              </p>
              <p className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-foreground">
                <CurrencyDisplay amount={totalMonthly} />
              </p>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Across {activeCount} active{" "}
                {activeCount === 1 ? "subscription" : "subscriptions"}
              </p>
            </div>

            {/* Secondary Metrics */}
            <div className="lg:col-span-3 p-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-muted-foreground">
                Yearly Projection
              </p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight tabular-nums text-foreground">
                <CurrencyDisplay amount={totalYearly} />
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Estimated annual total
              </p>
            </div>

            <div className="lg:col-span-2 p-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-muted-foreground">
                Active Plans
              </p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight tabular-nums text-foreground">
                {activeCount}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Currently tracked
              </p>
            </div>

            <div className="lg:col-span-3 p-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-muted-foreground">
                Upcoming Renewals
              </p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight tabular-nums text-foreground">
                {upcomingCount}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Due within 30 days
              </p>
            </div>
          </div>
        </section>

        {/* Tier 2: Analytics (8 + 4 Split, Tonal Surfaces Without Borders) */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-8">
            <SpendingChart data={monthlySpendingData} />
          </div>
          <div className="xl:col-span-4">
            <CategoryBreakdown data={spendingData} />
          </div>
        </section>

        {/* Tier 3: Recent Subscriptions & Upcoming Renewals (8 + 4 Split) */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Unified Subscriptions List */}
          <div className="xl:col-span-8 rounded-2xl bg-card/75 p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-base font-semibold text-foreground">
                  Recent Subscriptions
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Your latest tracked recurring payments
                </p>
              </div>
              <Link
                to="/subscriptions"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {recentSubscriptions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center space-y-3">
                <p className="text-sm text-muted-foreground">
                  No subscriptions tracked yet.
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    onClick={() => navigate("/subscriptions")}
                  >
                    <Plus className="h-4 w-4" />
                    Add First Subscription
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={handleSeedData}
                    disabled={isSeeding}
                  >
                    Seed Sample Data
                  </Button>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-border/40">
                {recentSubscriptions.map((sub) => {
                  const color = getColorForCategory(sub.category);
                  const cycle = sub.frequency.toLowerCase();
                  const cycleSuffix =
                    cycle === "yearly"
                      ? "/yr"
                      : cycle === "weekly"
                        ? "/wk"
                        : cycle === "daily"
                          ? "/day"
                          : "/mo";

                  return (
                    <div
                      key={sub._id}
                      className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0 transition-colors hover:bg-muted/30 rounded-xl px-2 -mx-2"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold"
                          style={{
                            backgroundColor: `${color}20`,
                            color,
                          }}
                        >
                          {sub.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-foreground truncate">
                              {sub.name}
                            </p>
                            {sub.isTrial && (
                              <span className="inline-flex items-center gap-1 rounded bg-warning/15 px-1.5 py-0.5 text-[10px] font-semibold text-warning">
                                <Clock className="h-2.5 w-2.5" />
                                Trial
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {sub.category} · Renews{" "}
                            {sub.renewalDate
                              ? format(new Date(sub.renewalDate), "MMM d, yyyy")
                              : "N/A"}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-sm font-semibold tabular-nums text-foreground">
                          <CurrencyDisplay amount={sub.price} />
                          <span className="text-xs font-normal text-muted-foreground">
                            {cycleSuffix}
                          </span>
                        </p>
                        <p
                          className={cn(
                            "text-[11px]",
                            sub.status === "Active"
                              ? "text-success"
                              : sub.status === "Trial"
                                ? "text-warning"
                                : "text-muted-foreground"
                          )}
                        >
                          {sub.status}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Upcoming Renewals */}
          <div className="xl:col-span-4">
            <UpcomingRenewals renewals={upcomingRenewals} />
          </div>
        </section>
      </div>
    </div>
  );
}

function getColorForCategory(category: string): string {
  const map: Record<string, string> = {
    Entertainment: "#E50914",
    Music: "#1DB954",
    Development: "#8b5cf6",
    Design: "#A259FF",
    Productivity: "#38bdf8",
    Shopping: "#f59e0b",
    Food: "#22c55e",
    Travel: "#3b82f6",
    Others: "#94a3b8",
    Subscription: "#14b8a6",
  };
  return map[category] || map.Others;
}
