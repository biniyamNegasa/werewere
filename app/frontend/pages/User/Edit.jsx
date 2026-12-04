import { useForm, Head, Link } from "@inertiajs/react";
import PropTypes from "prop-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { AlertCircle, ArrowLeft, CheckCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import ThemeToggle from "@/components/ThemeToggle";

import { user_registration_path, chats_path } from "@/routes";

export default function EditProfile({ user, notice }) {
  const { data, setData, patch, processing, errors, recentlySuccessful } =
    useForm({
      user: {
        username: user.username || "",
        email: user.email || "",
        password: "",
        password_confirmation: "",
      },
    });

  const handleSubmit = (e) => {
    e.preventDefault();
    patch(user_registration_path(), {
      preserveScroll: true,
      onSuccess: () => {
        setData((prevData) => ({
          user: {
            ...prevData.user,
            password: "",
            password_confirmation: "",
          },
        }));
      },
    });
  };

  return (
    <>
      <Head title="Edit profile — WereWere" />
      <main className="min-h-dvh bg-background">
        <div className="container mx-auto p-4 md:p-6 lg:p-8 max-w-2xl">
          <div className="flex items-center justify-between mb-6">
            <Link
              href={chats_path()}
              className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft className="w-4 h-4 me-2" aria-hidden="true" />
              Back to chats
            </Link>
            <ThemeToggle className="hover:bg-accent" />
          </div>
          <Card className="border-brand-border/80">
            <CardHeader>
              <CardTitle as="h1" className="text-2xl">
                Edit profile
              </CardTitle>
              <CardDescription>
                Update your account details. Leave the password fields blank to
                keep your current password.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Username */}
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
                    value={data.user.username}
                    onChange={(e) => setData("user.username", e.target.value)}
                    aria-invalid={Boolean(errors.username)}
                    aria-describedby={
                      errors.username ? "username-error" : undefined
                    }
                    required
                  />
                  {errors.username && (
                    <p
                      id="username-error"
                      role="alert"
                      className="text-destructive text-sm flex items-center gap-1.5 mt-1"
                    >
                      <AlertCircle
                        className="w-4 h-4 shrink-0"
                        aria-hidden="true"
                      />
                      {errors.username}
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
                    value={data.user.email}
                    onChange={(e) => setData("user.email", e.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    required
                  />
                  {errors.email && (
                    <p
                      id="email-error"
                      role="alert"
                      className="text-destructive text-sm flex items-center gap-1.5 mt-1"
                    >
                      <AlertCircle
                        className="w-4 h-4 shrink-0"
                        aria-hidden="true"
                      />
                      {errors.email}
                    </p>
                  )}
                </div>

                <Separator />

                {/* New Password */}
                <div className="space-y-2">
                  <Label htmlFor="password">New password (optional)</Label>
                  <Input
                    id="password"
                    name="user[password]"
                    type="password"
                    autoComplete="new-password"
                    value={data.user.password}
                    onChange={(e) => setData("user.password", e.target.value)}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? "password-error" : undefined
                    }
                  />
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

                {/* Password Confirmation */}
                <div className="space-y-2">
                  <Label htmlFor="password_confirmation">
                    Confirm new password
                  </Label>
                  <Input
                    id="password_confirmation"
                    name="user[password_confirmation]"
                    type="password"
                    autoComplete="new-password"
                    value={data.user.password_confirmation}
                    onChange={(e) =>
                      setData("user.password_confirmation", e.target.value)
                    }
                    aria-invalid={Boolean(errors.password_confirmation)}
                    aria-describedby={
                      errors.password_confirmation
                        ? "password-confirmation-error"
                        : undefined
                    }
                  />
                  {errors.password_confirmation && (
                    <p
                      id="password-confirmation-error"
                      role="alert"
                      className="text-destructive text-sm flex items-center gap-1.5 mt-1"
                    >
                      <AlertCircle
                        className="w-4 h-4 shrink-0"
                        aria-hidden="true"
                      />
                      {errors.password_confirmation}
                    </p>
                  )}
                </div>

                {recentlySuccessful && notice && (
                  <Alert
                    role="status"
                    className="my-2 border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
                  >
                    <CheckCircle className="h-4 w-4" aria-hidden="true" />
                    <AlertDescription>{notice}</AlertDescription>
                  </Alert>
                )}

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    disabled={processing}
                    className="bg-brand hover:bg-brand-hover text-brand-foreground"
                  >
                    {processing ? "Saving…" : "Save changes"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}

EditProfile.propTypes = {
  user: PropTypes.shape({
    username: PropTypes.string,
    email: PropTypes.string,
  }).isRequired,
  notice: PropTypes.string,
};
