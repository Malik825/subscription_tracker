import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, ArrowRight, ArrowLeft, KeyRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useForgotPasswordMutation } from "@/api/authApi";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { z } from "zod";

const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
});

type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPassword() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data: ForgotPasswordInput) => {
    try {
      await forgotPassword(data.email.trim()).unwrap();

      toast({
        title: "Reset Code Sent",
        description: "Check your email for the 6-digit password reset code.",
      });
      navigate("/reset-password", { state: { email: data.email.trim() } });
    } catch (error) {
      const errorMessage =
        error &&
        typeof error === "object" &&
        "data" in error &&
        error.data &&
        typeof error.data === "object" &&
        "message" in error.data
          ? String(error.data.message)
          : "Could not send reset code. Please check your email and try again.";

      toast({
        variant: "destructive",
        title: "Request Failed",
        description: errorMessage,
      });
    }
  };

  return (
    <AuthLayout
      title={
        <>
          Recover your <span className="gradient-text">account access</span>
        </>
      }
      subtitle="Enter the email associated with your SmartAuraTracker account and we'll send you a 6-digit verification code valid for 15 minutes."
    >
      <div className="rounded-2xl border border-border/70 bg-card/85 p-6 sm:p-8 shadow-xl backdrop-blur-xl space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <KeyRound className="h-6 w-6" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Forgot password?</h2>
          <p className="text-sm text-muted-foreground">
            We'll email you a 6-digit reset code to set a new password.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email Address</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                {...register("email")}
                className={cn(
                  "pl-10 h-11",
                  errors.email &&
                    "border-destructive focus-visible:ring-destructive"
                )}
              />
            </div>
            {errors.email && (
              <p className="text-xs text-destructive">{errors.email.message}</p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full h-11"
            variant="glow"
            size="lg"
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                Sending code...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                Send Reset Code
                <ArrowRight className="h-4 w-4" />
              </span>
            )}
          </Button>

          <div className="flex items-center justify-between pt-1 text-xs">
            <Link
              to="/auth?mode=signin"
              className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Sign In
            </Link>
            <Link
              to="/reset-password"
              className="font-medium text-primary hover:underline"
            >
              Already have a code?
            </Link>
          </div>
        </form>
      </div>
    </AuthLayout>
  );
}
