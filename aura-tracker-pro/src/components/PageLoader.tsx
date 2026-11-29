import { Zap } from "lucide-react";

interface PageLoaderProps {
  message?: string;
}

export function PageLoader({ message = "Loading SmartAuraTracker..." }: PageLoaderProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="flex flex-col items-center gap-5 text-center">
        <div className="relative">
          <div className="absolute inset-0 rounded-2xl bg-primary/25 blur-xl animate-pulse" />
          <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25">
            <Zap className="h-7 w-7 animate-pulse" />
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold tracking-tight text-foreground">
            SmartAura<span className="text-primary">Tracker</span>
          </p>
          <div className="h-1.5 w-44 overflow-hidden rounded-full bg-muted">
            <div className="h-full w-2/5 rounded-full bg-primary animate-loader-bar" />
          </div>
          <p className="text-xs text-muted-foreground">{message}</p>
        </div>
      </div>
    </div>
  );
}
