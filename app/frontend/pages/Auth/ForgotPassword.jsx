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
import { MessageCircle, ArrowLeft, AlertCircle } from "lucide-react";
import { new_user_session_path, user_password_path } from "@/routes";
import ThemeToggle from "@/components/ThemeToggle";

export default function ForgotPassword({ alert, notice }) {
  const { data, setData, post, processing, errors } = useForm({
    user: {
      email: "",
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    post(user_password_path());
  };

  const emailError = errors.email || errors["user.email"];

  return (
    <>
      <Head title="Reset password — WereWere" />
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
              <CardTitle className="text-2xl">Reset your password</CardTitle>
              <CardDescription>
                Enter your account email and we’ll send you a reset link.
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
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="user[email]"
                    type="email"
                    autoComplete="email"
                    spellCheck={false}
                    enterKeyHint="done"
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
                      className="text-destructive text-sm flex items-center gap-1.5 mt-1"
                    >
                      <AlertCircle
                        className="w-4 h-4 shrink-0"
                        aria-hidden="true"
                      />
                      {emailError}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full bg-brand hover:bg-brand-hover text-brand-foreground h-10"
                  disabled={processing}
                >
                  {processing ? "Sending reset link…" : "Send reset link"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
