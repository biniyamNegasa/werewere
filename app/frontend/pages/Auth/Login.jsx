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
import {
  new_user_registration_path,
  new_user_password_path,
  user_session_path,
  root_path,
  user_github_omniauth_authorize_path,
  user_google_oauth2_omniauth_authorize_path,
} from "@/routes";

import { GitHub } from "@/components/icons/GitHub";
import { Google } from "@/components/icons/Google";
import FormAuthenticityField from "@/components/FormAuthenticityField";
import ThemeToggle from "@/components/ThemeToggle";

export default function Login({ alert, notice }) {
  const [showPassword, setShowPassword] = useState(false);
  const { data, setData, post, processing, errors } = useForm({
    user: {
      login: "",
      password: "",
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    post(user_session_path(), {
      onSuccess: () => {
        setData({
          user: {
            login: "",
            password: "",
          },
        });
      },
    });
  };

  return (
    <>
      <Head title="Sign in — WereWere" />
      <main className="min-h-dvh bg-gradient-to-br from-background to-brand-subtle/60 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <Link
                href={root_path()}
                className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ArrowLeft className="w-4 h-4 me-2" aria-hidden="true" />
                Back to home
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
              <CardTitle className="text-2xl">Welcome back</CardTitle>
              <CardDescription>
                Enter your email or username to sign in
              </CardDescription>
            </CardHeader>
            <CardContent>
              {(alert || notice) && (
                <Alert
                  variant={alert ? "destructive" : "default"}
                  role={alert ? "alert" : "status"}
                  className="mb-4"
                >
                  <AlertCircle className="h-4 w-4" aria-hidden="true" />
                  <AlertDescription>{alert || notice}</AlertDescription>
                </Alert>
              )}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login">Email or username</Label>
                  <Input
                    id="login"
                    name="user[login]"
                    type="text"
                    autoComplete="username"
                    spellCheck={false}
                    autoCapitalize="none"
                    autoCorrect="off"
                    enterKeyHint="next"
                    placeholder="name@example.com or alex_dev"
                    value={data.user.login}
                    onChange={(e) => setData("user.login", e.target.value)}
                    aria-invalid={Boolean(errors.login)}
                    aria-describedby={errors.login ? "login-error" : undefined}
                    required
                  />
                  {errors.login && (
                    <p
                      id="login-error"
                      role="alert"
                      className="text-destructive text-sm flex items-center gap-1.5 mt-1"
                    >
                      <AlertCircle
                        className="w-4 h-4 shrink-0"
                        aria-hidden="true"
                      />
                      {errors.login}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="password">Password</Label>
                    <Link
                      href={new_user_password_path()}
                      className="text-xs text-brand-text hover:underline underline-offset-4 font-medium"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Input
                      id="password"
                      name="user[password]"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      enterKeyHint="done"
                      value={data.user.password}
                      onChange={(e) => setData("user.password", e.target.value)}
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby={
                        errors.password ? "password-error" : undefined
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
                  {errors.password && (
                    <p
                      id="password-error"
                      role="alert"
                      className="text-destructive text-sm flex items-center gap-1.5 mt-1"
                    >
                      <AlertCircle
                        className="w-4 h-4 shrink-0"
                        aria-hidden="true"
                      />
                      {errors.password}
                    </p>
                  )}
                </div>

                {errors.error && (
                  <Alert variant="destructive" role="alert">
                    <AlertCircle className="h-4 w-4" aria-hidden="true" />
                    <AlertDescription>{errors.error}</AlertDescription>
                  </Alert>
                )}

                <Button
                  type="submit"
                  className="w-full bg-brand hover:bg-brand-hover text-brand-foreground h-10"
                  disabled={processing}
                >
                  {processing ? "Signing in…" : "Sign in"}
                </Button>
              </form>

              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase tracking-wider">
                  <span className="bg-card px-2 text-muted-foreground">
                    Or continue with
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <form
                  action={user_google_oauth2_omniauth_authorize_path()}
                  method="post"
                >
                  <FormAuthenticityField />
                  <Button
                    type="submit"
                    variant="outline"
                    className="w-full h-10"
                  >
                    <Google className="h-4 w-4" />
                    Google
                  </Button>
                </form>

                <form
                  action={user_github_omniauth_authorize_path()}
                  method="post"
                >
                  <FormAuthenticityField />
                  <Button
                    type="submit"
                    variant="outline"
                    className="w-full h-10"
                  >
                    <GitHub className="h-4 w-4" />
                    GitHub
                  </Button>
                </form>
              </div>

              <div className="mt-6 text-center text-sm">
                <span className="text-muted-foreground">
                  Don’t have an account?{" "}
                </span>
                <Link
                  href={new_user_registration_path()}
                  className="text-brand-text hover:underline underline-offset-4 font-medium"
                >
                  Sign up
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
