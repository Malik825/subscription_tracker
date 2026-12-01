import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Check, Loader2, CreditCard, Globe } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  useCreateStripeCheckoutMutation,
  useInitializePaystackMutation,
} from "@/api/authApi";

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const proFeatures = [
  "Unlimited subscriptions and free trials",
  "Receipt OCR scanner for fast entry",
  "Family sharing groups and cost splitting",
  "AI spending assistant and projections",
  "CSV and PDF billing exports",
  "Priority renewal notifications",
];

export function UpgradeModal({ isOpen, onClose }: UpgradeModalProps) {
  const { toast } = useToast();
  const [createStripeCheckout, { isLoading: isStripeLoading }] =
    useCreateStripeCheckoutMutation();
  const [initializePaystack, { isLoading: isPaystackLoading }] =
    useInitializePaystackMutation();

  const isBusy = isStripeLoading || isPaystackLoading;

  const handleUpgrade = async (gateway: "stripe" | "paystack") => {
    try {
      const result =
        gateway === "stripe"
          ? await createStripeCheckout().unwrap()
          : await initializePaystack().unwrap();

      if (result.success && result.data.checkoutUrl) {
        window.location.href = result.data.checkoutUrl;
      } else {
        throw new Error(`Failed to start ${gateway} checkout`);
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      toast({
        title: "Checkout failed",
        description:
          errorMessage ||
          `Unable to start ${gateway} checkout. Try again in a moment.`,
        variant: "destructive",
      });
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-[420px] p-0 flex flex-col gap-0 border-l border-border bg-background"
      >
        {/* Header */}
        <SheetHeader className="p-6 pb-5 border-b border-border/60 text-left space-y-1.5">
          <SheetTitle className="text-xl font-bold tracking-tight text-foreground">
            Upgrade to Pro
          </SheetTitle>
          <SheetDescription className="text-sm text-muted-foreground">
            Full access to SmartAuraTracker analytics, sharing, and automation.
          </SheetDescription>
        </SheetHeader>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Price Summary */}
          <div className="rounded-xl bg-card/75 border border-border/60 p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-foreground">
                Pro Plan
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold tracking-tight tabular-nums text-foreground">
                  $9
                </span>
                <span className="text-xs text-muted-foreground">/ month</span>
              </div>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Billed monthly. Cancel anytime from Settings.
            </p>
          </div>

          {/* Included Features */}
          <div className="space-y-3">
            <p className="text-xs font-medium text-muted-foreground">
              Included in Pro
            </p>
            <ul className="space-y-3">
              {proFeatures.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2.5 text-sm text-foreground/90"
                >
                  <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Sticky Checkout Footer */}
        <div className="p-6 pt-5 border-t border-border/60 bg-card/30 space-y-2.5">
          <Button
            size="lg"
            className="w-full h-11 rounded-xl text-sm font-semibold gap-2"
            onClick={() => handleUpgrade("stripe")}
            disabled={isBusy}
          >
            {isStripeLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Redirecting to Stripe...
              </>
            ) : (
              <>
                <Globe className="h-4 w-4" />
                Pay with Card (Stripe)
              </>
            )}
          </Button>

          <Button
            variant="outline"
            size="lg"
            className="w-full h-11 rounded-xl text-sm font-semibold gap-2"
            onClick={() => handleUpgrade("paystack")}
            disabled={isBusy}
          >
            {isPaystackLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Redirecting to Paystack...
              </>
            ) : (
              <>
                <CreditCard className="h-4 w-4 text-primary" />
                Pay with Paystack
              </>
            )}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="w-full h-9 text-xs text-muted-foreground hover:text-foreground"
            disabled={isBusy}
            onClick={onClose}
          >
            Not now
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
