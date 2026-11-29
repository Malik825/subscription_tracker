import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { Reveal } from "@/components/Reveal";
import {
  Zap,
  PieChart,
  Users,
  Bell,
  ShieldCheck,
  LayoutGrid,
  FileText,
  UserPlus,
  Plus,
  CheckCircle2,
  ArrowRight,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import MobileMockup from "@/assets/mobile.png";

const capabilityStrip = [
  { icon: Zap, label: "Track Subscriptions & Bills" },
  { icon: PieChart, label: "Get Smart Analytics" },
  { icon: Users, label: "Share Plans Fairly" },
  { icon: Bell, label: "Never Miss a Renewal" },
  { icon: ShieldCheck, label: "Save Money" },
];

const featureList = [
  {
    icon: LayoutGrid,
    title: "Unified Dashboard",
    description: "See all your subscriptions in one place.",
  },
  {
    icon: Bell,
    title: "Smart Reminders",
    description: "Get notified before renewals and trials.",
  },
  {
    icon: Users,
    title: "Split & Share Plans",
    description: "Fairly divide shared subscriptions.",
  },
  {
    icon: FileText,
    title: "Track Receipts",
    description: "Keep your billing records organized.",
  },
];

const steps = [
  {
    icon: UserPlus,
    title: "Create Your Account",
    description: "Sign up in seconds. It's free.",
  },
  {
    icon: Plus,
    title: "Add Your Subscriptions",
    description: "Track your bills and plans.",
  },
  {
    icon: CheckCircle2,
    title: "Stay in Control",
    description: "Get insights and never miss a payment.",
  },
];

const pricingPlans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Everything needed to track personal subscriptions and trials.",
    features: [
      "Personal subscription & trial tracking",
      "Email & in-app renewal reminders",
      "Category breakdown & renewal calendar",
      "25+ supported currencies",
      "Dark and light themes",
    ],
    cta: "Start for Free",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$9",
    period: "per month",
    description: "Full analytics, receipt OCR scanning, and family sharing groups.",
    features: [
      "Unlimited subscriptions & free trials",
      "Receipt OCR scanner for fast entry",
      "Family sharing groups & payment tracking",
      "Spending assistant & cost projections",
      "CSV/PDF exports & priority reminders",
    ],
    cta: "Get Pro",
    highlighted: true,
  },
];

export default function Index() {
  const { isAuthenticated } = useAuth();
  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <main>
        {/* Hero */}
        <Hero />

        {/* Horizontal Capability Marquee */}
        <section className="border-y border-border/60 bg-card/40 overflow-hidden">
          <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
              <div className="lg:col-span-3 lg:border-r lg:border-border/60 lg:pr-6 text-center lg:text-left shrink-0">
                <p className="text-sm font-semibold text-foreground leading-snug">
                  Built for individuals, families and teams
                </p>
              </div>
              <div className="lg:col-span-9 relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
                <div className="animate-marquee">
                  {[0, 1].map((track) => (
                    <div
                      key={track}
                      aria-hidden={track === 1}
                      className="flex items-center gap-12 pr-12 shrink-0"
                    >
                      {capabilityStrip.map((item) => (
                        <div
                          key={`${track}-${item.label}`}
                          className="flex flex-col items-center text-center gap-2 shrink-0 min-w-[140px]"
                        >
                          <item.icon className="h-5 w-5 text-primary" />
                          <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
                            {item.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3-Column Phone Showcase & Feature List */}
        <section id="features" className="scroll-mt-20 py-20 sm:py-28">
          <Reveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              {/* Left: Mobile App Showcase Image */}
              <div className="lg:col-span-4 flex justify-center">
                <div className="relative w-full max-w-[320px] sm:max-w-[360px]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-6 -z-10 rounded-full bg-primary/20 blur-[90px]"
                  />
                  <img
                    src={MobileMockup}
                    alt="SmartAuraTracker mobile app showing Netflix and Notion renewal alerts"
                    className="w-full h-auto object-contain drop-shadow-2xl select-none"
                  />
                </div>
              </div>

              {/* Center: Headline & Copy */}
              <div className="lg:col-span-4 space-y-5 text-center lg:text-left">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                  More than just tracking
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground leading-tight">
                  A smarter way to manage your recurring costs.
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                  Get a complete overview of your subscriptions, reduce
                  unnecessary expenses, and stay in control — effortlessly.
                </p>
                <div className="pt-1">
                  <Link to={isAuthenticated ? "/dashboard" : "/auth?mode=signup"}>
                    <Button size="lg" className="h-11 rounded-xl px-6 text-sm font-semibold">
                      Explore Features
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Right: 4 Stacked Feature Rows */}
              <div className="lg:col-span-4 space-y-4">
                {featureList.map((item) => (
                  <div
                    key={item.title}
                    className="flex items-start gap-4 rounded-xl border border-border/70 bg-card/60 p-4 transition-colors hover:border-primary/40"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </section>

        {/* How It Works — 3 Simple Steps */}
        <section
          id="how-it-works"
          className="scroll-mt-20 border-t border-border/60 bg-card/30 py-20 sm:py-24"
        >
          <Reveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center mb-14">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-2.5">
                How It Works
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                Get started in just 3 simple steps
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-3 items-center">
              {steps.map((step, index) => (
                <div
                  key={step.title}
                  className="relative flex items-center justify-center md:justify-start gap-4"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-primary/40 bg-primary/10 text-primary">
                    <step.icon className="h-5 w-5" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-sm sm:text-base font-semibold text-foreground">
                      {step.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                      {step.description}
                    </p>
                  </div>
                  {index < steps.length - 1 && (
                    <ArrowRight className="hidden md:block h-4 w-4 text-muted-foreground/50 ml-auto shrink-0" />
                  )}
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Pricing Section */}
        <section
          id="pricing"
          className="scroll-mt-20 border-t border-border/60 py-20 sm:py-24"
        >
          <Reveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center mb-12 sm:mb-14">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-2.5">
                Pricing
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground mb-3">
                Simple, transparent plans
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground">
                Start free with no card required. Upgrade anytime with Stripe or
                Paystack.
              </p>
            </div>

            <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
              {pricingPlans.map((plan) => (
                <div
                  key={plan.name}
                  className={cn(
                    "flex flex-col rounded-2xl border p-7 sm:p-8 bg-card",
                    plan.highlighted
                      ? "border-primary shadow-lg shadow-primary/10"
                      : "border-border"
                  )}
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-semibold text-foreground">
                      {plan.name}
                    </span>
                    {plan.highlighted && (
                      <span className="rounded-md bg-primary/15 px-2.5 py-0.5 text-xs font-semibold text-primary">
                        Full access
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-1.5 mb-2">
                    <span className="text-4xl font-bold tracking-tight tabular-nums">
                      {plan.price}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      / {plan.period}
                    </span>
                  </div>

                  <p className="text-sm text-muted-foreground mb-6">
                    {plan.description}
                  </p>

                  <div className="h-px w-full bg-border mb-6" />

                  <ul className="space-y-3 mb-8 flex-1">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <span className="text-sm text-foreground/90">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    to={isAuthenticated ? "/dashboard" : "/auth?mode=signup"}
                    className="w-full"
                  >
                    <Button
                      variant={plan.highlighted ? "default" : "outline"}
                      size="lg"
                      className="w-full h-11 rounded-xl text-sm font-semibold"
                    >
                      {plan.cta}
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Bottom CTA Banner (matching reference curve accent) */}
        <section className="pb-20 pt-4">
          <Reveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-2xl border border-primary/25 bg-card p-8 sm:p-12">
              {/* Subtle rising teal trend line accent on right */}
              <svg
                viewBox="0 0 420 140"
                className="pointer-events-none absolute right-0 bottom-0 h-full w-[420px] opacity-35"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="ctaWaveFill" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor="hsl(var(--primary))"
                      stopOpacity="0.4"
                    />
                    <stop
                      offset="100%"
                      stopColor="hsl(var(--primary))"
                      stopOpacity="0"
                    />
                  </linearGradient>
                </defs>
                <path
                  d="M 0 135 C 70 110, 120 120, 180 85 C 240 50, 290 78, 355 30 C 380 12, 400 22, 420 18 L 420 140 L 0 140 Z"
                  fill="url(#ctaWaveFill)"
                />
                <path
                  d="M 0 135 C 70 110, 120 120, 180 85 C 240 50, 290 78, 355 30 C 380 12, 400 22, 420 18"
                  fill="none"
                  stroke="hsl(var(--primary))"
                  strokeWidth="2"
                />
                <circle cx="355" cy="30" r="4" fill="hsl(var(--primary))" />
              </svg>

              <div className="relative z-10 flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
                <div className="max-w-lg">
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                    Ready to take control of your subscriptions?
                  </h2>
                  <p className="mt-2.5 text-sm sm:text-base text-muted-foreground">
                    Join thousands of users who are already managing their
                    recurring bills smarter with SmartAuraTracker.
                  </p>
                </div>

                <div className="flex flex-col items-start md:items-center gap-2 shrink-0">
                  <Link
                    to={isAuthenticated ? "/dashboard" : "/auth?mode=signup"}
                  >
                    <Button
                      size="lg"
                      className="h-12 rounded-xl px-7 text-sm font-semibold"
                    >
                      {isAuthenticated
                        ? "Go to Dashboard"
                        : "Create Free Account"}
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  {!isAuthenticated && (
                    <span className="text-xs text-muted-foreground">
                      No credit card required.
                    </span>
                  )}
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:px-6 md:flex-row lg:px-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Zap className="h-3.5 w-3.5" />
            </div>
            <span className="text-sm font-semibold text-foreground">
              SmartAura<span className="text-primary">Tracker</span>
            </span>
          </Link>

          <div className="flex items-center gap-6 text-xs text-muted-foreground">
            <a
              href="#features"
              className="hover:text-foreground transition-colors"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="hover:text-foreground transition-colors"
            >
              How It Works
            </a>
            <a
              href="#pricing"
              className="hover:text-foreground transition-colors"
            >
              Pricing
            </a>
            <Link
              to="/auth?mode=signin"
              className="hover:text-foreground transition-colors"
            >
              Sign In
            </Link>
          </div>

          <p className="text-xs text-muted-foreground">
            © {currentYear} SmartAuraTracker. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
