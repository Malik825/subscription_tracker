import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, XCircle, Loader2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  useVerifyEmailMutation,
  useLazyCheckAuthQuery,
} from "@/api/authApi";
import { AuthLayout } from "@/components/auth/AuthLayout";

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();
  const { toast } = useToast();

  const [verifyEmail] = useVerifyEmailMutation();
  const [triggerCheckAuth] = useLazyCheckAuthQuery();

  const hasAttempted = useRef(false);
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    token ? "loading" : "error"
  );
  const [errorMessage, setErrorMessage] = useState(
    "This verification link is invalid or has expired."
  );

  useEffect(() => {
    if (!token || hasAttempted.current) {
      return;
    }
    hasAttempted.current = true;

    const verify = async () => {
      try {
        const response = await verifyEmail({ token }).unwrap();
        await triggerCheckAuth();

        setStatus("success");
        toast({
          title: "Email Verified!",
          description:
            response.message ||
            "Your email is verified and you are now signed in.",
        });
      } catch (error: unknown) {
        const message =
          error &&
          typeof error === "object" &&
          "data" in error &&
          error.data &&
          typeof error.data === "object" &&
          "message" in error.data
            ? String(error.data.message)
            : "This verification link may be invalid or expired.";

        setErrorMessage(message);
        setStatus("error");
        toast({
          title: "Verification Failed",
          description: message,
          variant: "destructive",
        });
      }
    };

    verify();
  }, [token, verifyEmail, triggerCheckAuth, toast]);

  return (
    <AuthLayout
      title={
        <>
          Confirming your{" "}
          <span className="gradient-text">SmartAuraTracker</span> account
        </>
      }
      subtitle="Email verification keeps your recurring payment alerts and personal spending insights secure."
    >
      <div className="rounded-2xl border border-border/70 bg-card/85 p-8 shadow-xl backdrop-blur-xl text-center">
        {status === "loading" && (
          <div className="flex flex-col items-center space-y-4 py-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/15 text-primary">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight">
              Verifying your email...
            </h2>
            <p className="text-sm text-muted-foreground">
              Please wait a moment while we confirm your account.
            </p>
          </div>
        )}

        {status === "success" && (
          <div className="flex flex-col items-center space-y-4 py-2 animate-scale-in">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-success/15 text-success">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight">
              Email Verified!
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Your SmartAuraTracker account is active and you're signed in.
              Let's start tracking your subscriptions.
            </p>
            <Button
              className="w-full h-11 mt-2"
              variant="glow"
              size="lg"
              onClick={() => navigate("/dashboard")}
            >
              Go to Dashboard
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        )}

        {status === "error" && (
          <div className="flex flex-col items-center space-y-4 py-2 animate-scale-in">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/15 text-destructive">
              <XCircle className="h-9 w-9" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight">
              Verification Failed
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {errorMessage}
            </p>
            <div className="grid w-full gap-2.5 pt-2">
              <Button
                className="w-full h-11"
                variant="glow"
                onClick={() => navigate("/auth?mode=signin")}
              >
                Go to Sign In
              </Button>
              <Button
                className="w-full h-11"
                variant="outline"
                onClick={() => navigate("/auth?mode=signup")}
              >
                Create a New Account
              </Button>
            </div>
          </div>
        )}
      </div>
    </AuthLayout>
  );
}
