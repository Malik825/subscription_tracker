import { useEffect, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff } from "lucide-react";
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
    reset();
  };

  const onSubmit = async (data: LoginInput | RegisterInput) => {
    try {
      if (isLogin) {
        await login({
          email: data.email.trim(),
          password: data.password,
        }).unwrap();

        toast({
          title: "Signed in",
          description: "Welcome back to SmartAuraTracker.",
        });

        navigate("/dashboard", { replace: true });
      } else {
        const registerData = data as RegisterInput;
        await registerUser({
          ...registerData,
          username: registerData.username.trim(),
          email: registerData.email.trim(),
        }).unwrap();

        toast({
          title: "Account created",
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
          "status" in error
            ? `Request failed (${error.status})`
            : "An error occurred";
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      toast({
        variant: "destructive",
        title: isLogin ? "Sign in failed" : "Registration failed",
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
            <span className="text-primary">SmartAuraTracker</span>
          </>
        ) : (
          <>
            Track every{" "}
            <span className="text-primary">recurring payment</span>
          </>
        )
      }
      subtitle={
        isLogin
          ? "Review upcoming renewals, check monthly spend, and manage active plans."
          : "Create a free account to track trials, scan receipts, and split shared plans."
      }
    >
      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
        {registeredEmail ? (
          <div className="space-y-5 py-2">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">
                Check your email
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                We sent a verification link to{" "}
                <span className="font-semibold text-foreground">
                  {registeredEmail}
                </span>
                . Open the link in your inbox or spam folder to activate your
                account.
              </p>
            </div>
            <p className="rounded-xl border border-border bg-muted/40 p-3.5 text-xs text-muted-foreground leading-relaxed">
              The link expires in 24 hours. Once verified, you will be signed in
              and sent to your dashboard.
            </p>
            <Button
              type="button"
              size="lg"
              className="w-full h-11 shadow-none hover:scale-100 font-semibold"
              onClick={() => toggleAuthMode(true)}
            >
              Continue to sign in
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Header */}
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              {isLogin ? "Sign in" : "Create account"}
            </h2>

            {/* Mode Switcher */}
            <div
              className="grid grid-cols-2 rounded-xl bg-muted/70 p-1 border border-border/70"
              role="tablist"
              aria-label="Authentication mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={isLogin}
                onClick={() => toggleAuthMode(true)}
                className={cn(
                  "py-2 text-sm font-medium rounded-lg transition-colors duration-150",
                  isLogin
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={!isLogin}
                onClick={() => toggleAuthMode(false)}
                className={cn(
                  "py-2 text-sm font-medium rounded-lg transition-colors duration-150",
                  !isLogin
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Create account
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
                  <Label htmlFor="username">Full name</Label>
                  <Input
                    id="username"
                    autoComplete="name"
                    {...registerForm("username")}
                    className={cn(
                      "h-11",
                      errors.username &&
                        "border-destructive focus-visible:ring-destructive"
                    )}
                  />
                  {errors.username && (
                    <p className="text-xs text-destructive">
                      {errors.username.message}
                    </p>
                  )}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  {...registerForm("email")}
                  className={cn(
                    "h-11",
                    errors.email &&
                      "border-destructive focus-visible:ring-destructive"
                  )}
                />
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
                    >
                      Forgot password?
                    </Link>
                  )}
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={isLogin ? "current-password" : "new-password"}
                    {...registerForm("password")}
                    className={cn(
                      "pr-10 h-11",
                      errors.password &&
                        "border-destructive focus-visible:ring-destructive"
                    )}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors duration-150"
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
                            "h-1.5 rounded-full transition-colors duration-150",
                            passwordStrength.score >= level
                              ? passwordStrength.color
                              : "bg-muted"
                          )}
                        />
                      ))}
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Strength:{" "}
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
                  <Label htmlFor="confirmPassword">Confirm password</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      {...registerForm("confirmPassword")}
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
              )}

              <Button
                type="submit"
                className="w-full h-11 mt-2 shadow-none hover:scale-100 font-semibold"
                size="lg"
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                    {isLogin ? "Signing in..." : "Creating account..."}
                  </span>
                ) : isLogin ? (
                  "Sign in"
                ) : (
                  "Create account"
                )}
              </Button>
            </form>

            {/* Footer switcher */}
            <p className="text-center text-xs text-muted-foreground">
              {isLogin
                ? "Don't have an account? "
                : "Already have an account? "}
              <button
                type="button"
                onClick={() => toggleAuthMode(!isLogin)}
                className="font-semibold text-primary hover:underline"
              >
                {isLogin ? "Create one" : "Sign in"}
              </button>
            </p>
          </div>
        )}
      </div>
    </AuthLayout>
  );
}
