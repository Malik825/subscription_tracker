import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useResetPasswordMutation } from "@/api/authApi";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { z } from "zod";

const resetPasswordSchema = z
  .object({
    email: z.string().trim().email("Please enter a valid email address"),
    otp: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "OTP must be exactly 6 digits"),
    newPassword: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Please confirm your password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [resetPassword, { isLoading }] = useResetPasswordMutation();
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const initialEmail =
    (location.state as { email?: string } | null)?.email || "";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: initialEmail,
      otp: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: ResetPasswordInput) => {
    try {
      await resetPassword({
        email: data.email.trim(),
        otp: data.otp.trim(),
        newPassword: data.newPassword,
      }).unwrap();

      toast({
        title: "Password updated",
        description: "Your password has been reset. You can now sign in.",
      });
      navigate("/auth?mode=signin");
    } catch (error) {
      const errorMessage =
        error &&
        typeof error === "object" &&
        "data" in error &&
        error.data &&
        typeof error.data === "object" &&
        "message" in error.data
          ? String(error.data.message)
          : "Invalid or expired reset code.";

      toast({
        variant: "destructive",
        title: "Reset failed",
        description: errorMessage,
      });
    }
  };

  return (
    <AuthLayout
      title={
        <>
          Set a <span className="text-primary">new password</span>
        </>
      }
      subtitle="Enter the 6-digit code sent to your email and choose a new password for your SmartAuraTracker account."
    >
      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-6">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Reset password
          </h2>
          {initialEmail && (
            <p className="text-sm text-muted-foreground">
              Code sent to{" "}
              <span className="font-medium text-foreground">
                {initialEmail}
              </span>
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              {...register("email")}
              className={cn(
                "h-11",
                errors.email &&
                  "border-destructive focus-visible:ring-destructive"
              )}
            />
            {errors.email && (
              <p className="text-xs text-destructive">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="otp">6-digit reset code</Label>
            <Input
              id="otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="123456"
              maxLength={6}
              {...register("otp")}
              className={cn(
                "h-11 tracking-[0.4em] font-mono text-base",
                errors.otp &&
                  "border-destructive focus-visible:ring-destructive"
              )}
            />
            {errors.otp && (
              <p className="text-xs text-destructive">{errors.otp.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="newPassword">New password</Label>
            <div className="relative">
              <Input
                id="newPassword"
                type={showNewPassword ? "text" : "password"}
                autoComplete="new-password"
                {...register("newPassword")}
                className={cn(
                  "pr-10 h-11",
                  errors.newPassword &&
                    "border-destructive focus-visible:ring-destructive"
                )}
              />
              <button
                type="button"
                aria-label={
                  showNewPassword ? "Hide new password" : "Show new password"
                }
                onClick={() => setShowNewPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors duration-150"
              >
                {showNewPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {errors.newPassword && (
              <p className="text-xs text-destructive">
                {errors.newPassword.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword">Confirm new password</Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                {...register("confirmPassword")}
                className={cn(
                  "pr-10 h-11",
                  errors.confirmPassword &&
                    "border-destructive focus-visible:ring-destructive"
                )}
              />
              <button
                type="button"
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors duration-150"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-xs text-destructive">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full h-11 mt-1 shadow-none hover:scale-100 font-semibold"
            size="lg"
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                Updating password...
              </span>
            ) : (
              "Reset password"
            )}
          </Button>

          <div className="flex items-center justify-between pt-1 text-xs">
            <Link
              to="/forgot-password"
              className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-colors duration-150"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Request new code
            </Link>
            <Link
              to="/auth?mode=signin"
              className="font-medium text-primary hover:underline"
            >
              Back to sign in
            </Link>
          </div>
        </form>
      </div>
    </AuthLayout>
  );
}
