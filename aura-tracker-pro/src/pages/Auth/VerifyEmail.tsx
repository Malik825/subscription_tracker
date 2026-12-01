import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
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
          title: "Email verified",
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
          title: "Verification failed",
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
          <span className="text-primary">SmartAuraTracker</span> account
        </>
      }
      subtitle="Email verification keeps your renewal alerts and billing data tied to your address."
    >
      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
        {status === "loading" && (
          <div className="flex flex-col items-center text-center space-y-4 py-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Verifying your email...
            </h2>
            <p className="text-sm text-muted-foreground">
              Confirming your verification link.
            </p>
          </div>
        )}

        {status === "success" && (
          <div className="space-y-4 py-2">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-6 w-6 text-success shrink-0" />
              <h2 className="text-2xl font-bold tracking-tight text-foreground">
                Email verified
              </h2>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Your SmartAuraTracker account is active and you are signed in.
            </p>
            <Button
              className="w-full h-11 mt-2 shadow-none hover:scale-100 font-semibold"
              size="lg"
              onClick={() => navigate("/dashboard")}
            >
              Go to dashboard
            </Button>
          </div>
        )}

        {status === "error" && (
          <div className="space-y-4 py-2">
            <div className="flex items-center gap-2.5">
              <XCircle className="h-6 w-6 text-destructive shrink-0" />
              <h2 className="text-2xl font-bold tracking-tight text-foreground">
                Verification failed
              </h2>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {errorMessage}
            </p>
            <div className="grid w-full gap-2.5 pt-2">
              <Button
                className="w-full h-11 shadow-none hover:scale-100 font-semibold"
                onClick={() => navigate("/auth?mode=signin")}
              >
                Go to sign in
              </Button>
              <Button
                className="w-full h-11 shadow-none hover:scale-100"
                variant="outline"
                onClick={() => navigate("/auth?mode=signup")}
              >
                Create an account
              </Button>
            </div>
          </div>
        )}
      </div>
    </AuthLayout>
  );
}
