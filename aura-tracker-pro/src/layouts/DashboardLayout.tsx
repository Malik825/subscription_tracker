import { useState, useEffect, useRef } from "react";
import {
  Outlet,
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { Sidebar } from "@/components/Sidebar";
import { cn } from "@/lib/utils";
import { UpgradeModal } from "@/components/UpgradeModal";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { PageLoader } from "@/components/PageLoader";
import {
  useCheckAuthQuery,
  useVerifyPaymentMutation,
} from "@/api/authApi";
import { useVoiceFeedback } from "@/hooks/use-voice-feedback";
import { useToast } from "@/hooks/use-toast";

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);

  const { playUpgrade, playError } = useVoiceFeedback();
  const { toast } = useToast();

  const { data, isLoading, isFetching, isError, error } = useCheckAuthQuery();
  const [verifyPayment] = useVerifyPaymentMutation();
  const user = data?.data?.user;

  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const prevPlan = useRef<string | undefined>(undefined);
  const handledPaymentRef = useRef<string | null>(null);

  // Confirm Stripe / Paystack redirect return and immediately upgrade plan
  useEffect(() => {
    if (!user) return;

    const paymentStatus = searchParams.get("payment");
    if (!paymentStatus) return;

    const gateway = searchParams.get("gateway") as "stripe" | "paystack" | null;
    const sessionId = searchParams.get("session_id") || undefined;
    const reference =
      searchParams.get("reference") || searchParams.get("trxref") || undefined;

    const dedupeKey = `${paymentStatus}:${gateway}:${sessionId || reference || ""}`;
    if (handledPaymentRef.current === dedupeKey) return;
    handledPaymentRef.current = dedupeKey;

    if (paymentStatus === "cancelled") {
      toast({
        title: "Checkout cancelled",
        description: "Your plan has not changed.",
      });
      navigate(location.pathname, { replace: true });
      return;
    }

    if (paymentStatus === "success" && gateway) {
      verifyPayment({ gateway, sessionId, reference })
        .unwrap()
        .then(() => {
          playUpgrade();
          toast({
            title: "Welcome to Pro",
            description:
              "Your payment was confirmed and Pro features are now active.",
          });
        })
        .catch((err) => {
          playError();
          toast({
            variant: "destructive",
            title: "Could not verify payment",
            description:
              err?.data?.message ||
              "If you were charged, your plan will update shortly via webhook.",
          });
        })
        .finally(() => {
          navigate(location.pathname, { replace: true });
        });
    }
  }, [
    user,
    searchParams,
    verifyPayment,
    playUpgrade,
    playError,
    toast,
    navigate,
    location.pathname,
  ]);

  // Play warm chime if plan upgrades asynchronously (e.g. via webhook)
  useEffect(() => {
    if (user?.plan) {
      if (prevPlan.current && prevPlan.current !== "pro" && user.plan === "pro") {
        playUpgrade();
      }
      prevPlan.current = user.plan;
    }
  }, [user?.plan, playUpgrade]);

  const handleUpgradeClick = () => {
    setIsUpgradeModalOpen(true);
  };

  const handleUpgradeModalClose = () => {
    setIsUpgradeModalOpen(false);
  };

  const isUnauthorized =
    isError &&
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    error.status === 401;

  // Wait while initial auth check OR post-login refetch is in flight so stale errors never bounce the user back to /auth
  if (isLoading || (isFetching && !user)) {
    return <PageLoader message="Authenticating your session..." />;
  }

  if (!user || isUnauthorized) {
    return <Navigate to="/auth" replace />;
  }

  const handleToggleCollapse = () => {
    setCollapsed((prev) => !prev);
  };

  return (
    <div className="min-h-screen w-full bg-background">
      {/* Fixed Desktop Sidebar */}
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={handleToggleCollapse}
        onUpgradeClick={handleUpgradeClick}
      />

      {/* Main Content Area — synced with fixed sidebar width */}
      <main
        className={cn(
          "min-h-screen w-full transition-[padding-left] duration-200 ease-out pb-20 md:pb-0",
          collapsed ? "md:pl-[72px]" : "md:pl-64"
        )}
      >
        <div key={location.pathname} className="w-full h-full animate-page-enter">
          <Outlet context={{ onUpgradeClick: handleUpgradeClick }} />
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden">
        <MobileBottomNav />
      </div>

      {/* Global Upgrade Sidepanel */}
      <UpgradeModal
        isOpen={isUpgradeModalOpen}
        onClose={handleUpgradeModalClose}
      />
    </div>
  );
}
