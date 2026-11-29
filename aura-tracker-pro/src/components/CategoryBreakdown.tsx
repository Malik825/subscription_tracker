import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { cn } from "@/lib/utils";

interface CategoryBreakdownProps {
  className?: string;
  data: { name: string; value: number; color: string }[];
}

export function CategoryBreakdown({ className, data }: CategoryBreakdownProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className={cn("rounded-2xl bg-card/75 p-6 h-full flex flex-col", className)}>
      <div className="mb-5">
        <h3 className="text-base font-semibold text-foreground">
          By Category
        </h3>
        <p className="text-xs text-muted-foreground mt-0.5">
          Monthly share per category
        </p>
      </div>

      {data.length === 0 || total === 0 ? (
        <div className="flex flex-1 items-center justify-center py-10 text-xs text-muted-foreground">
          Add subscriptions to see category distribution.
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row xl:flex-col items-center gap-6 my-auto">
          <div className="h-[170px] w-[170px] shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={74}
                  paddingAngle={3}
                  strokeWidth={0}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border) / 0.6)",
                    borderRadius: "0.75rem",
                    fontSize: "12px",
                  }}
                  formatter={(value: number) => [`$${value.toFixed(2)}`, ""]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="w-full space-y-2.5">
            {data.map((item) => (
              <div key={item.name} className="flex items-center gap-2.5 text-xs">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="flex-1 truncate text-muted-foreground">
                  {item.name}
                </span>
                <span className="font-semibold tabular-nums text-foreground">
                  ${item.value.toFixed(2)}
                </span>
                <span className="w-9 text-right tabular-nums text-muted-foreground">
                  {((item.value / total) * 100).toFixed(0)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
