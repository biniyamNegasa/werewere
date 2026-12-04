import { useState } from "react";
import { Head, useForm, Link } from "@inertiajs/react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  MessageCircle,
  ArrowLeft,
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import { new_user_session_path, user_password_path } from "@/routes";
import ThemeToggle from "@/components/ThemeToggle";

export default function ResetPassword({ resetPasswordToken, alert }) {
  const [showPassword, setShowPassword] = useState(false);
  const { data, setData, put, processing, errors } = useForm({
    user: {
      reset_password_token: resetPasswordToken || "",
      password: "",
      password_confirmation: "",
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    put(user_password_path());
  };

  const passwordError = errors.password || errors["user.password"];
  const confirmationError =
    errors.password_confirmation || errors["user.password_confirmation"];
  const tokenError =
    errors.reset_password_token || errors["user.reset_password_token"];

  return (
    <>
      <Head title="Choose a new password — WereWere" />
      <main className="min-h-dvh bg-gradient-to-br from-background to-brand-subtle/60 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <Link
                href={new_user_session_path()}
                className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ArrowLeft className="w-4 h-4 me-2" aria-hidden="true" />
                Back to sign in
              </Link>
              <ThemeToggle className="hover:bg-brand-subtle" />
            </div>
            <div className="flex items-center justify-center gap-2.5 mb-2">
              <div className="w-10 h-10 bg-brand rounded-lg flex items-center justify-center">
                <MessageCircle
                  className="w-6 h-6 text-brand-foreground"
                  aria-hidden="true"
                />
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">
                WereWere
              </h1>
            </div>
          </div>

          <Card className="border-brand-border/80">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">Choose a new password</CardTitle>
              <CardDescription>
                Enter your new password below to regain access to your account.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {(alert || tokenError) && (
                <Alert variant="destructive" role="alert" className="mb-4">
                  <AlertCircle className="h-4 w-4" aria-hidden="true" />
                  <AlertDescription>{alert || tokenError}</AlertDescription>
                </Alert>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="password">New password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      name="user[password]"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      enterKeyHint="next"
                      value={data.user.password}
                      onChange={(e) => setData("user.password", e.target.value)}
                      aria-invalid={Boolean(passwordError)}
                      aria-describedby={
                        passwordError ? "password-error" : "password-hint"
                      }
                      className="pe-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      aria-pressed={showPassword}
                      className="absolute inset-y-0 end-0 px-3 flex items-center text-muted-foreground hover:text-foreground rounded-e-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  <p
                    id="password-hint"
                    className="text-xs text-muted-foreground"
                  >
                    Use at least 8 characters.
                  </p>
                  {passwordError && (
                    <p
                      id="password-error"
                      role="alert"
                      className="text-destructive text-sm flex items-center gap-1.5"
                    >
                      <AlertCircle
                        className="w-4 h-4 shrink-0"
                        aria-hidden="true"
                      />
                      {passwordError}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password_confirmation">
                    Confirm new password
                  </Label>
                  <Input
                    id="password_confirmation"
                    name="user[password_confirmation]"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    enterKeyHint="done"
                    value={data.user.password_confirmation}
                    onChange={(e) =>
                      setData("user.password_confirmation", e.target.value)
                    }
                    aria-invalid={Boolean(confirmationError)}
                    aria-describedby={
                      confirmationError
                        ? "password-confirmation-error"
                        : undefined
                    }
                    required
                  />
                  {confirmationError && (
                    <p
                      id="password-confirmation-error"
                      role="alert"
                      className="text-destructive text-sm flex items-center gap-1.5"
                    >
                      <AlertCircle
                        className="w-4 h-4 shrink-0"
                        aria-hidden="true"
                      />
                      {confirmationError}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full bg-brand hover:bg-brand-hover text-brand-foreground h-10"
                  disabled={processing}
                >
                  {processing ? "Updating password…" : "Update password"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
