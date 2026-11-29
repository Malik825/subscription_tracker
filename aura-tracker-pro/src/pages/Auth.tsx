import { useEffect, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Mail,
  Lock,
  User,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  MailCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import {
  loginSchema,
  registerSchema,
  LoginInput,
  RegisterInput,
} from "@/schemas/auth";
import { useLoginMutation, useRegisterMutation } from "@/api/authApi";
import { useAuth } from "@/hooks/useAuth";
import { useMobileVoiceFeedback } from "@/hooks/useMobileVoiceFeedback";
import { AuthLayout } from "@/components/auth/AuthLayout";

function isFetchBaseQueryError(
  error: unknown
): error is { status: number | string; data?: unknown } {
  return typeof error === "object" && error != null && "status" in error;
}

function isErrorWithMessage(
  error: unknown
): error is { data: { message: string } } {
  return (
    typeof error === "object" &&
    error != null &&
    "data" in error &&
    typeof (error as { data: unknown }).data === "object" &&
    (error as { data: unknown }).data != null &&
    "message" in (error as { data: { message: unknown } }).data
  );
}

function getPasswordStrength(password: string) {
  if (!password) return { score: 0, label: "", color: "bg-muted" };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score: 1, label: "Weak", color: "bg-destructive" };
  if (score === 2) return { score: 2, label: "Fair", color: "bg-warning" };
  if (score === 3) return { score: 3, label: "Good", color: "bg-primary" };
  return { score: 4, label: "Strong", color: "bg-success" };
}

export default function Auth() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get("mode") === "signup" ? false : true;

  const [isLogin, setIsLogin] = useState(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  const navigate = useNavigate();
  const { toast } = useToast();
  const { isAuthenticated, isLoading: isCheckingAuth } = useAuth();
  const { notifyMobile, vibrate, isMobile } = useMobileVoiceFeedback();

  const [login, { isLoading: isLoginLoading }] = useLoginMutation();
  const [registerUser, { isLoading: isRegisterLoading }] = useRegisterMutation();

  const isLoading = isLoginLoading || isRegisterLoading;

  useEffect(() => {
    const mode = searchParams.get("mode");
    if (mode === "signup") {
      setIsLogin(false);
    } else if (mode === "signin") {
      setIsLogin(true);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!isCheckingAuth && isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, isCheckingAuth, navigate]);

  const {
    register: registerForm,
    handleSubmit: handleFormSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm<RegisterInput>({
    resolver: zodResolver(isLogin ? loginSchema : registerSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const passwordValue = watch("password") || "";
  const passwordStrength = getPasswordStrength(passwordValue);

  const toggleAuthMode = (loginMode: boolean) => {
    setIsLogin(loginMode);
    setRegisteredEmail(null);
    setSearchParams({ mode: loginMode ? "signin" : "signup" }, { replace: true });
    if (isMobile) vibrate("select");
    reset();
  };

  const onSubmit = async (data: LoginInput | RegisterInput) => {
    try {
      if (isLogin) {
        await login({
          email: data.email.trim(),
          password: data.password,
        }).unwrap();

        await notifyMobile("Access granted. Welcome to your dashboard.", {
          withSound: true,
          withHaptic: true,
          hapticPattern: "success",
        });

        toast({
          title: "Welcome back!",
          description: "You have successfully signed in.",
        });

        navigate("/dashboard");
      } else {
        const registerData = data as RegisterInput;
        await registerUser({
          ...registerData,
          username: registerData.username.trim(),
          email: registerData.email.trim(),
        }).unwrap();

        await notifyMobile(
          "Account created successfully. Please check your email to verify your identity.",
          {
            withSound: true,
            withHaptic: true,
            hapticPattern: "success",
          }
        );

        toast({
          title: "Account created!",
          description:
            "Check your inbox (and spam folder) for your verification link.",
        });

        setRegisteredEmail(registerData.email.trim());
        reset();
      }
    } catch (error: unknown) {
      let errorMessage = "An unexpected error occurred.";

      if (isErrorWithMessage(error)) {
        errorMessage = error.data.message;
      } else if (isFetchBaseQueryError(error)) {
        errorMessage =
          "status" in error ? `Request failed (${error.status})` : "An error occurred";
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      await notifyMobile(errorMessage, {
        withSound: false,
        withHaptic: false,
      });

      toast({
        variant: "destructive",
        title: isLogin ? "Sign In Failed" : "Registration Failed",
        description: errorMessage,
      });
    }
  };

  return (
    <AuthLayout
      title={
        isLogin ? (
          <>
            Welcome back to{" "}
            <span className="gradient-text">SmartAuraTracker</span>
          </>
        ) : (
          <>
            Take control of every{" "}
            <span className="gradient-text">recurring payment</span>
          </>
        )
      }
      subtitle={
        isLogin
          ? "Sign in to review upcoming renewals, chat with your AI spend assistant, and keep your subscriptions on track."
          : "Create your free account in seconds. Track trials, scan receipts, and split shared plans effortlessly."
      }
      onBackClick={() => isMobile && vibrate("tap")}
    >
      <div className="rounded-2xl border border-border/70 bg-card/85 p-6 sm:p-8 shadow-xl backdrop-blur-xl">
        {registeredEmail ? (
          <div className="text-center space-y-5 py-2 animate-scale-in">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/15 text-primary">
              <MailCheck className="h-8 w-8" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold tracking-tight">
                Verify your email
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                We sent a verification link to{" "}
                <span className="font-semibold text-foreground">
                  {registeredEmail}
                </span>
                . Click the link in your inbox (or spam folder) to activate your
                account and sign in automatically.
              </p>
            </div>
            <div className="rounded-xl border border-border/60 bg-muted/40 p-3.5 text-left text-xs text-muted-foreground space-y-1.5">
              <p className="flex items-center gap-2 font-medium text-foreground">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                Verification link is valid for 24 hours
              </p>
              <p className="pl-6">
                Once verified, you'll be signed in and redirected straight to your
                dashboard.
              </p>
            </div>
            <Button
              type="button"
              variant="glow"
              size="lg"
              className="w-full"
              onClick={() => toggleAuthMode(true)}
            >
              Continue to Sign In
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Header */}
            <div className="text-center space-y-1.5">
              <h2 className="text-2xl font-bold tracking-tight">
                {isLogin ? "Sign in to your account" : "Create your free account"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {isLogin
                  ? "Enter your credentials to access your dashboard"
                  : "Start tracking subscriptions & free trials today"}
              </p>
            </div>

            {/* Mode Switcher */}
            <div
              className="grid grid-cols-2 rounded-xl bg-muted/70 p-1 border border-border/60"
              role="tablist"
              aria-label="Authentication mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={isLogin}
                onClick={() => toggleAuthMode(true)}
                className={cn(
                  "py-2 text-sm font-medium rounded-lg transition-all duration-200",
                  isLogin
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={!isLogin}
                onClick={() => toggleAuthMode(false)}
                className={cn(
                  "py-2 text-sm font-medium rounded-lg transition-all duration-200",
                  !isLogin
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Create Account
              </button>
            </div>

            {/* Form */}
            <form
              onSubmit={handleFormSubmit(onSubmit)}
              className="space-y-4"
              noValidate
            >
              {!isLogin && (
                <div className="space-y-1.5">
                  <Label htmlFor="username">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="username"
                      autoComplete="name"
                      placeholder="Alex Morgan"
                      {...registerForm("username")}
                      className={cn(
                        "pl-10 h-11",
                        errors.username &&
                          "border-destructive focus-visible:ring-destructive"
                      )}
                    />
                  </div>
                  {errors.username && (
                    <p className="text-xs text-destructive">
                      {errors.username.message}
                    </p>
                  )}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    {...registerForm("email")}
                    className={cn(
                      "pl-10 h-11",
                      errors.email &&
                        "border-destructive focus-visible:ring-destructive"
                    )}
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-destructive">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  {isLogin && (
                    <Link
                      to="/forgot-password"
                      className="text-xs font-medium text-primary hover:underline"
                      onClick={() => isMobile && vibrate("tap")}
                    >
                      Forgot password?
                    </Link>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={isLogin ? "current-password" : "new-password"}
                    placeholder="••••••••"
                    {...registerForm("password")}
                    className={cn(
                      "pl-10 pr-10 h-11",
                      errors.password &&
                        "border-destructive focus-visible:ring-destructive"
                    )}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => {
                      setShowPassword((prev) => !prev);
                      if (isMobile) vibrate("tap");
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {/* Live Password Strength Indicator (Sign Up only) */}
                {!isLogin && passwordValue.length > 0 && (
                  <div className="pt-1 space-y-1">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((level) => (
                        <div
                          key={level}
                          className={cn(
                            "h-1.5 rounded-full transition-colors",
                            passwordStrength.score >= level
                              ? passwordStrength.color
                              : "bg-muted"
                          )}
                        />
                      ))}
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Password strength:{" "}
                      <span className="font-medium text-foreground">
                        {passwordStrength.label}
                      </span>
                    </p>
                  </div>
                )}

                {errors.password && (
                  <p className="text-xs text-destructive">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {!isLogin && (
                <div className="space-y-1.5">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="••••••••"
                      {...registerForm("confirmPassword")}
                      className={cn(
                        "pl-10 pr-10 h-11",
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
                      onClick={() => {
                        setShowConfirmPassword((prev) => !prev);
                        if (isMobile) vibrate("tap");
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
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
              )}

              <Button
                type="submit"
                className="w-full h-11 mt-2"
                variant="glow"
                size="lg"
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                    {isLogin ? "Signing in..." : "Creating account..."}
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    {isLogin ? "Sign In" : "Create Free Account"}
                    <ArrowRight className="h-4 w-4" />
                  </span>
                )}
              </Button>
            </form>

            {/* Footer switcher */}
            <p className="text-center text-xs text-muted-foreground">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button
                type="button"
                onClick={() => toggleAuthMode(!isLogin)}
                className="font-semibold text-primary hover:underline"
              >
                {isLogin ? "Create one free" : "Sign in"}
              </button>
            </p>
          </div>
        )}
      </div>
    </AuthLayout>
  );
}
