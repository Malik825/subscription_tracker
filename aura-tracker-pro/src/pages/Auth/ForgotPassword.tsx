import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft } from "lucide-react";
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
        title: "Reset code sent",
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
        title: "Request failed",
        description: errorMessage,
      });
    }
  };

  return (
    <AuthLayout
      title={
        <>
          Recover your <span className="text-primary">account access</span>
        </>
      }
      subtitle="Enter the email on your SmartAuraTracker account and we will send a 6-digit verification code valid for 15 minutes."
    >
      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-6">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Forgot password
          </h2>
          <p className="text-sm text-muted-foreground">
            We will email a 6-digit code to reset your password.
          </p>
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

          <Button
            type="submit"
            className="w-full h-11 shadow-none hover:scale-100 font-semibold"
            size="lg"
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                Sending code...
              </span>
            ) : (
              "Send reset code"
            )}
          </Button>

          <div className="flex items-center justify-between pt-1 text-xs">
            <Link
              to="/auth?mode=signin"
              className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-colors duration-150"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to sign in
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
