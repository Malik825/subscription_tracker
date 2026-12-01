import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Zap } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

interface AuthLayoutProps {
  title: ReactNode;
  subtitle: string;
  children: ReactNode;
  onBackClick?: () => void;
}

const highlights = [
  {
    title: "Renewal & trial reminders",
    description: "Alerts 7, 3, and 1 day before a subscription or trial bills.",
  },
  {
    title: "Family cost splits",
    description: "Divide shared plans and track cycle payments per member.",
  },
  {
    title: "Receipt scanning",
    description: "Upload a receipt to fill in price, currency, and renewal date.",
  },
  {
    title: "Spend breakdown",
    description: "View monthly totals, category share, and billing cadence.",
  },
];

export function AuthLayout({
  title,
  subtitle,
  children,
  onBackClick,
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Left Brand Panel (Desktop) */}
      <aside className="hidden lg:flex lg:w-[46%] xl:w-1/2 flex-col justify-between p-12 border-r border-border bg-muted/20">
        {/* Top Brand + Back */}
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Zap className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-foreground">
              SmartAura<span className="text-primary">Tracker</span>
            </span>
          </Link>

          <Link
            to="/"
            onClick={onBackClick}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
        </div>

        {/* Center Copy */}
        <div className="my-auto py-12 max-w-md">
          <h1 className="text-3xl xl:text-4xl font-bold leading-tight tracking-tight mb-4">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-10">
            {subtitle}
          </p>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6 border-t border-border/70 pt-8">
            {highlights.map((item) => (
              <div key={item.title}>
                <dt className="text-sm font-semibold text-foreground">
                  {item.title}
                </dt>
                <dd className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  {item.description}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Bottom Copyright */}
        <div className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} SmartAuraTracker
        </div>
      </aside>

      {/* Right Form Panel */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top utility bar */}
        <div className="flex items-center justify-between px-6 py-4 sm:px-8">
          <div className="flex items-center gap-3 lg:hidden">
            <Link
              to="/"
              onClick={onBackClick}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
          </div>
          <div className="hidden lg:block" />
          <ThemeToggle />
        </div>

        {/* Main Centered Content */}
        <div className="flex-1 flex items-center justify-center px-6 pb-12 pt-2 sm:px-8">
          <div className="w-full max-w-md">
            {/* Mobile Brand Header */}
            <Link
              to="/"
              className="flex lg:hidden items-center justify-center gap-2.5 mb-8"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Zap className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold tracking-tight text-foreground">
                SmartAura<span className="text-primary">Tracker</span>
              </span>
            </Link>

            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
