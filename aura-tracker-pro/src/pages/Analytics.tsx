import { useMemo } from "react";
import { useSubscriptionStats, useSubscriptions, Subscription } from "@/hooks/useSubscriptions";
import { PageLoader } from "@/components/PageLoader";
import CurrencyDisplay from "@/components/CurrencyDisplay";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { cn } from "@/lib/utils";

const CATEGORY_COLORS: Record<string, string> = {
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

function getCategoryColor(category: string): string {
  return CATEGORY_COLORS[category] || CATEGORY_COLORS.Others;
}

export default function Analytics() {
  const { data: stats, isLoading: isLoadingStats } = useSubscriptionStats();
  const { data: subscriptionsData, isLoading: isLoadingSubs } = useSubscriptions();

  const allSubscriptions: Subscription[] = useMemo(() => {
    return subscriptionsData?.pages.flatMap((page) => page.data) || [];
  }, [subscriptionsData]);

  const totalMonthly = stats?.spending?.totalMonthly || 0;
  const totalYearly = stats?.spending?.totalYearly || totalMonthly * 12;
  const activeCount = stats?.overview?.active || 0;
  const avgPerService = activeCount > 0 ? totalMonthly / activeCount : 0;

  // 12-Month Rolling Spending Trajectory
  const monthlyTrendData = useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const now = new Date();

    return Array.from({ length: 12 }, (_, i) => {
      const monthOffset = 11 - i;
      const targetDate = new Date(now.getFullYear(), now.getMonth() - monthOffset, 1);
      const label = months[targetDate.getMonth()];

      if (totalMonthly === 0 || allSubscriptions.length === 0) {
        return { month: label, amount: 0 };
      }

      let monthSpend = 0;
      allSubscriptions.forEach((sub) => {
        if (sub.status.toLowerCase() === "active") {
          const cost = sub.frequency.toLowerCase() === "yearly" ? sub.price / 12 : sub.price;
          if (sub.startDate) {
            const start = new Date(sub.startDate);
            if (start <= targetDate) {
              monthSpend += cost;
            }
          } else {
            const factor = Math.max(0.7, 1 - monthOffset * 0.025);
            monthSpend += cost * factor;
          }
        }
      });

      if (i === 11 && monthSpend === 0) {
        monthSpend = totalMonthly;
      }

      return {
        month: label,
        amount: Math.round(monthSpend > 0 ? monthSpend : totalMonthly * Math.max(0.7, 1 - monthOffset * 0.025)),
      };
    });
  }, [totalMonthly, allSubscriptions]);

  // Category Breakdown Data with Count and Share
  const categoryChartData = useMemo(() => {
    if (!stats?.spending?.byCategory) return [];

    return Object.entries(stats.spending.byCategory)
      .map(([name, val]) => {
        const count = allSubscriptions.filter(
          (s) => s.category?.toLowerCase() === name.toLowerCase() && s.status?.toLowerCase() === "active"
        ).length;

        return {
          name,
          value: Number(val.monthly.toFixed(2)),
          count: count || 1,
          share: totalMonthly > 0 ? Math.round((val.monthly / totalMonthly) * 100) : 0,
          color: getCategoryColor(name),
        };
      })
      .sort((a, b) => b.value - a.value);
  }, [stats?.spending?.byCategory, allSubscriptions, totalMonthly]);

  // Billing Cadence Distribution
  const cadenceData = useMemo(() => {
    const cadenceMap: Record<string, { count: number; monthlyTotal: number }> = {
      Monthly: { count: 0, monthlyTotal: 0 },
      Yearly: { count: 0, monthlyTotal: 0 },
      Weekly: { count: 0, monthlyTotal: 0 },
      Daily: { count: 0, monthlyTotal: 0 },
    };

    allSubscriptions.forEach((sub) => {
      if (sub.status.toLowerCase() === "active") {
        const freq = sub.frequency || "Monthly";
        const key =
          freq.toLowerCase() === "yearly"
            ? "Yearly"
            : freq.toLowerCase() === "weekly"
              ? "Weekly"
              : freq.toLowerCase() === "daily"
                ? "Daily"
                : "Monthly";

        const monthlyCost =
          key === "Yearly" ? sub.price / 12 : key === "Weekly" ? sub.price * 4.33 : key === "Daily" ? sub.price * 30 : sub.price;

        if (cadenceMap[key]) {
          cadenceMap[key].count += 1;
          cadenceMap[key].monthlyTotal += monthlyCost;
        }
      }
    });

    return Object.entries(cadenceMap)
      .filter(([, data]) => data.count > 0 || totalMonthly === 0)
      .map(([cadence, data]) => ({
        cadence,
        count: data.count,
        monthlyTotal: Math.round(data.monthlyTotal),
      }));
  }, [allSubscriptions, totalMonthly]);

  // Top Spending Services (Ranked with percentage share)
  const topServices = useMemo(() => {
    return allSubscriptions
      .filter((s) => s.status.toLowerCase() === "active")
      .map((sub) => {
        const monthlyCost = sub.frequency.toLowerCase() === "yearly" ? sub.price / 12 : sub.price;
        const share = totalMonthly > 0 ? (monthlyCost / totalMonthly) * 100 : 0;
        return {
          id: sub._id,
          name: sub.name,
          category: sub.category,
          frequency: sub.frequency,
          monthlyCost,
          share,
          color: getCategoryColor(sub.category),
        };
      })
      .sort((a, b) => b.monthlyCost - a.monthlyCost)
      .slice(0, 5);
  }, [allSubscriptions, totalMonthly]);

  if (isLoadingStats || isLoadingSubs) {
    return <PageLoader message="Loading analytics..." />;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Header */}
        <header className="flex flex-col gap-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Analytics
          </h1>
          <p className="text-sm text-muted-foreground">
            Recurring spend analysis and commitment distributions.
          </p>
        </header>

        {/* Tier 1: Unified Key Metrics Band */}
        <section
          aria-label="Summary metrics"
          className="rounded-2xl bg-card/75 overflow-hidden"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 divide-y sm:divide-y-0 lg:divide-x divide-border/40">
            {/* Primary Hero Metric */}
            <div className="lg:col-span-4 p-6 bg-primary/[0.04]">
              <p className="text-xs font-medium text-primary">Monthly spend</p>
              <p className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-foreground">
                <CurrencyDisplay amount={totalMonthly} />
              </p>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Across {activeCount} active {activeCount === 1 ? "subscription" : "subscriptions"}
              </p>
            </div>

            {/* Secondary Metrics */}
            <div className="lg:col-span-3 p-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-muted-foreground">Yearly projection</p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight tabular-nums text-foreground">
                <CurrencyDisplay amount={totalYearly} />
              </p>
              <p className="mt-1 text-xs text-muted-foreground">Annual recurring total</p>
            </div>

            <div className="lg:col-span-2 p-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-muted-foreground">Average / service</p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight tabular-nums text-foreground">
                <CurrencyDisplay amount={avgPerService} />
              </p>
              <p className="mt-1 text-xs text-muted-foreground">Per active plan</p>
            </div>

            <div className="lg:col-span-3 p-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-muted-foreground">Active plans</p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight tabular-nums text-foreground">
                {activeCount}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">Currently monitored</p>
            </div>
          </div>
        </section>

        {/* Tier 2: Primary Visual Analytics (8 + 4 Grid) */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Spending Trajectory Area Chart */}
          <div className="xl:col-span-8 rounded-2xl bg-card/75 p-6">
            <div className="mb-6 flex items-baseline justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  Spending Trajectory
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  12-month rolling spend evolution
                </p>
              </div>
            </div>

            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyTrendData}>
                  <defs>
                    <linearGradient id="analyticsSpendFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(var(--border) / 0.3)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => `$${val}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--border) / 0.6)",
                      borderRadius: "0.75rem",
                      fontSize: "12px",
                    }}
                    labelStyle={{ color: "hsl(var(--foreground))", fontWeight: 600 }}
                    formatter={(val: number) => [`$${val.toFixed(2)}`, "Monthly spend"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2.2}
                    fillOpacity={1}
                    fill="url(#analyticsSpendFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Category Distribution Donut */}
          <div className="xl:col-span-4 rounded-2xl bg-card/75 p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Category Distribution
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Share of monthly budget
              </p>
            </div>

            {categoryChartData.length === 0 ? (
              <div className="flex flex-1 items-center justify-center py-10 text-xs text-muted-foreground">
                No active subscription categories.
              </div>
            ) : (
              <div className="flex flex-col items-center gap-6 my-auto pt-4">
                <div className="h-[180px] w-[180px] shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={54}
                        outerRadius={78}
                        paddingAngle={3}
                        strokeWidth={0}
                        dataKey="value"
                      >
                        {categoryChartData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--popover))",
                          border: "1px solid hsl(var(--border) / 0.6)",
                          borderRadius: "0.75rem",
                          fontSize: "12px",
                        }}
                        formatter={(val: number) => [`$${val.toFixed(2)}`, ""]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="w-full space-y-2.5">
                  {categoryChartData.slice(0, 5).map((cat) => (
                    <div key={cat.name} className="flex items-center gap-2.5 text-xs">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="flex-1 truncate text-muted-foreground">
                        {cat.name}
                      </span>
                      <span className="font-semibold tabular-nums text-foreground">
                        ${cat.value.toFixed(2)}
                      </span>
                      <span className="w-9 text-right tabular-nums text-muted-foreground">
                        {cat.share}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Tier 3: Cadence & Top Spending Services (6 + 6 Grid) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Billing Frequency / Cadence Bar Chart */}
          <div className="lg:col-span-6 rounded-2xl bg-card/75 p-6">
            <div className="mb-6">
              <h2 className="text-base font-semibold text-foreground">
                Billing Cadence
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Commitment volume by frequency
              </p>
            </div>

            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cadenceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(var(--border) / 0.3)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="cadence"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => `$${val}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--border) / 0.6)",
                      borderRadius: "0.75rem",
                      fontSize: "12px",
                    }}
                    labelStyle={{ color: "hsl(var(--foreground))", fontWeight: 600 }}
                    formatter={(val: number) => [`$${val}/mo equivalent`, "Commitment"]}
                  />
                  <Bar
                    dataKey="monthlyTotal"
                    fill="hsl(var(--primary))"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={48}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Top Spending Services */}
          <div className="lg:col-span-6 rounded-2xl bg-card/75 p-6 flex flex-col justify-between">
            <div className="mb-5">
              <h2 className="text-base font-semibold text-foreground">
                Top Recurring Commitments
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Largest contributors to your monthly spend
              </p>
            </div>

            {topServices.length === 0 ? (
              <div className="flex flex-1 items-center justify-center py-10 text-xs text-muted-foreground">
                No active subscriptions to rank.
              </div>
            ) : (
              <div className="space-y-4 my-auto">
                {topServices.map((service, index) => (
                  <div key={service.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-muted-foreground font-mono text-[11px] w-4">
                          0{index + 1}
                        </span>
                        <span className="font-medium text-foreground truncate">
                          {service.name}
                        </span>
                        <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                          {service.category}
                        </span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-semibold text-foreground tabular-nums">
                          ${service.monthlyCost.toFixed(2)}
                        </span>
                        <span className="text-[11px] text-muted-foreground ml-1">/mo</span>
                      </div>
                    </div>
                    {/* Visual Progress/Share Bar */}
                    <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min(100, Math.max(5, service.share))}%`,
                          backgroundColor: service.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
