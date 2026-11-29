import { cn } from "@/lib/utils";
import { AlertCircle, Calendar } from "lucide-react";

export interface Renewal {
  id: string;
  name: string;
  date: string;
  amount: number;
  daysUntil: number;
  logo?: string;
  color?: string;
  currency: string;
}

interface UpcomingRenewalsProps {
  className?: string;
  renewals: Renewal[];
}

export function UpcomingRenewals({ className, renewals }: UpcomingRenewalsProps) {
  return (
    <div className={cn("rounded-2xl bg-card/75 p-6 h-full flex flex-col", className)}>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-semibold text-foreground">
            Upcoming Renewals
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">Next 30 days</p>
        </div>
        <Calendar className="h-4 w-4 text-muted-foreground" />
      </div>

      {renewals.length === 0 ? (
        <div className="flex flex-1 items-center justify-center py-10 text-xs text-muted-foreground">
          No renewals scheduled in the next 30 days.
        </div>
      ) : (
        <div className="divide-y divide-border/40">
          {renewals.map((renewal) => (
            <div
              key={renewal.id}
              className={cn(
                "flex items-center gap-3.5 py-3 first:pt-0 last:pb-0 transition-colors",
                renewal.daysUntil <= 3 && "rounded-xl bg-warning/5 px-3 -mx-3"
              )}
            >
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
                style={{
                  backgroundColor: `${renewal.color || "#14b8a6"}20`,
                  color: renewal.color || "#14b8a6",
                }}
              >
                {renewal.name?.charAt(0).toUpperCase() ?? "?"}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-medium text-foreground truncate">
                    {renewal.name}
                  </p>
                  {renewal.daysUntil <= 3 && (
                    <AlertCircle className="h-3.5 w-3.5 shrink-0 text-warning" />
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{renewal.date}</p>
              </div>

              <div className="text-right shrink-0">
                <p className="text-sm font-semibold tabular-nums text-foreground">
                  ${(renewal.amount || 0).toFixed(2)}
                </p>
                <p
                  className={cn(
                    "text-[11px]",
                    renewal.daysUntil <= 3
                      ? "font-medium text-warning"
                      : "text-muted-foreground"
                  )}
                >
                  {renewal.daysUntil === 0
                    ? "Today"
                    : renewal.daysUntil === 1
                      ? "Tomorrow"
                      : `In ${renewal.daysUntil}d`}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
