import { useState, useEffect } from "react";
import { Head, useForm, usePage, Link } from "@inertiajs/react";
import axios from "axios";
import { z } from "zod";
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
  CheckCircle,
} from "lucide-react";
import {
  users_validate_username_path as validate_username_users_path,
  user_registration_path,
  root_path,
  new_user_session_path,
  user_github_omniauth_authorize_path,
  user_google_oauth2_omniauth_authorize_path,
} from "@/routes";

import { GitHub } from "@/components/icons/GitHub";
import { Google } from "@/components/icons/Google";
import FormAuthenticityField from "@/components/FormAuthenticityField";
import ThemeToggle from "@/components/ThemeToggle";

const USERNAME_PATTERN = /^[a-zA-Z0-9_]+$/;

const registrationSchema = z
  .object({
    username: z
      .string({ required_error: "Enter a username." })
      .min(3, { error: "Use at least 3 characters for your username." })
      .max(20, { error: "Use 20 characters or fewer for your username." })
      .regex(USERNAME_PATTERN, {
        error: "Use only letters, numbers, and underscores.",
      }),
    email: z.email({ error: "Enter a valid email address." }),
    password: z
      .string({ required_error: "Enter a password." })
      .min(8, { error: "Choose a password with at least 8 characters." }),
    password_confirmation: z.string({
      required_error: "Confirm your password.",
    }),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "Passwords do not match.",
    path: ["password_confirmation"],
  });

export default function Register() {
  const { flash } = usePage().props;
  const {
    data,
    setData,
    post,
    processing,
    errors: serverErrors,
    clearErrors,
  } = useForm({
    user: {
      username: "",
      email: "",
      password: "",
      password_confirmation: "",
    },
  });

  const [formErrors, setFormErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  // Explicit discriminated union:
  // { status: "idle" } | { status: "checking" } | { status: "available" } | { status: "taken" } | { status: "error", message: string }
  const [usernameCheck, setUsernameCheck] = useState({ status: "idle" });

  useEffect(() => {
    const username = data.user.username.trim();
    if (
      username.length < 3 ||
      username.length > 20 ||
      !USERNAME_PATTERN.test(username)
    ) {
      setUsernameCheck({ status: "idle" });
      return;
    }

    const controller = new AbortController();
    setUsernameCheck({ status: "checking" });

    const timer = setTimeout(() => {
      axios
        .get(validate_username_users_path({ username }), {
          headers: { "X-Inertia": false },
          signal: controller.signal,
        })
        .then((response) => {
          if (response.data.is_taken) {
            setUsernameCheck({ status: "taken" });
          } else {
            setUsernameCheck({ status: "available" });
            clearErrors("username", "user.username");
          }
        })
        .catch((error) => {
          if (axios.isCancel(error)) return;
          setUsernameCheck({
            status: "error",
            message: "Unable to check availability. You can still submit.",
          });
        });
    }, 450);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [data.user.username, clearErrors]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormErrors({});
    clearErrors();

    const validationResult = registrationSchema.safeParse(data.user);

    if (!validationResult.success) {
      const flattenedErrors = z.flattenError(validationResult.error);
      setFormErrors(flattenedErrors.fieldErrors);
      const firstInvalidField = Object.keys(flattenedErrors.fieldErrors)[0];
      if (firstInvalidField) {
        document.getElementById(firstInvalidField)?.focus();
      }
      return;
    }

    post(user_registration_path());
  };

  const getError = (fieldName) => {
    return (
      formErrors[fieldName]?.[0] ||
      serverErrors[fieldName] ||
      serverErrors[`user.${fieldName}`]
    );
  };

  const usernameError = getError("username");
  const emailError = getError("email");
  const passwordError = getError("password");
  const confirmationError = getError("password_confirmation");

  return (
    <>
      <Head title="Sign up — WereWere" />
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
              <CardTitle className="text-2xl">Join WereWere</CardTitle>
              <CardDescription>
                Create your account to start messaging instantly
              </CardDescription>
            </CardHeader>
            <CardContent>
              {flash?.alert && (
                <Alert variant="destructive" role="alert" className="mb-4">
                  <AlertCircle className="h-4 w-4" aria-hidden="true" />
                  <AlertDescription>{flash.alert}</AlertDescription>
                </Alert>
              )}

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {/* Username with real-time validation */}
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    name="user[username]"
                    type="text"
                    autoComplete="username"
                    spellCheck={false}
                    autoCapitalize="none"
                    autoCorrect="off"
                    enterKeyHint="next"
                    placeholder="alex_dev"
                    value={data.user.username}
                    onChange={(e) => setData("user.username", e.target.value)}
                    aria-invalid={Boolean(usernameError)}
                    aria-describedby={
                      usernameError
                        ? "username-error"
                        : "username-hint username-status"
                    }
                    className={
                      usernameCheck.status === "available" && !usernameError
                        ? "border-emerald-600 focus-visible:border-emerald-600"
                        : ""
                    }
                    required
                  />
                  <p
                    id="username-hint"
                    className="text-xs text-muted-foreground"
                  >
                    3–20 characters: letters, numbers, and underscores.
                  </p>
                  <div id="username-status" role="status" aria-live="polite">
                    {usernameCheck.status === "checking" && (
                      <p className="text-sm text-muted-foreground">
                        Checking availability…
                      </p>
                    )}
                    {!usernameError && usernameCheck.status === "available" && (
                      <p className="text-sm flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                        <CheckCircle
                          className="w-4 h-4 shrink-0"
                          aria-hidden="true"
                        />
                        Username is available.
                      </p>
                    )}
                    {!usernameError && usernameCheck.status === "taken" && (
                      <p className="text-sm flex items-center gap-1.5 text-destructive">
                        <AlertCircle
                          className="w-4 h-4 shrink-0"
                          aria-hidden="true"
                        />
                        That username is already taken.
                      </p>
                    )}
                    {!usernameError && usernameCheck.status === "error" && (
                      <p className="text-sm flex items-center gap-1.5 text-destructive">
                        <AlertCircle
                          className="w-4 h-4 shrink-0"
                          aria-hidden="true"
                        />
                        {usernameCheck.message}
                      </p>
                    )}
                  </div>
                  {usernameError && (
                    <p
                      id="username-error"
                      role="alert"
                      className="text-destructive text-sm flex items-center gap-1.5"
                    >
                      <AlertCircle
                        className="w-4 h-4 shrink-0"
                        aria-hidden="true"
                      />
                      {usernameError}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="user[email]"
                    type="email"
                    autoComplete="email"
                    spellCheck={false}
                    enterKeyHint="next"
                    placeholder="name@example.com"
                    value={data.user.email}
                    onChange={(e) => setData("user.email", e.target.value)}
                    aria-invalid={Boolean(emailError)}
                    aria-describedby={emailError ? "email-error" : undefined}
                    required
                  />
                  {emailError && (
                    <p
                      id="email-error"
                      role="alert"
                      className="text-destructive text-sm flex items-center gap-1.5"
                    >
                      <AlertCircle
                        className="w-4 h-4 shrink-0"
                        aria-hidden="true"
                      />
                      {emailError}
                    </p>
                  )}
                </div>

                {/* Password with Show/Hide Toggle */}
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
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

                {/* Password Confirmation */}
                <div className="space-y-2">
                  <Label htmlFor="password_confirmation">
                    Confirm password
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
                  {processing ? "Creating account…" : "Create account"}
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
                  Already have an account?{" "}
                </span>
                <Link
                  href={new_user_session_path()}
                  className="text-brand-text hover:underline underline-offset-4 font-medium"
                >
                  Sign in
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
