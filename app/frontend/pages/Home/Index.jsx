import { Head, Link } from "@inertiajs/react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MessageCircle, Zap } from "lucide-react";
import { new_user_registration_path, new_user_session_path } from "@/routes";
import ThemeToggle from "@/components/ThemeToggle";

export default function Home() {
  const year = new Date().getFullYear();

  return (
    <>
      <Head title="WereWere — Connect Instantly" />
      <div className="flex flex-col min-h-dvh bg-gradient-to-br from-background to-brand-subtle/60">
        {/* Header */}
        <header className="container mx-auto px-4 py-6">
          <nav
            aria-label="Primary"
            className="flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center">
                <MessageCircle
                  className="w-5 h-5 text-brand-foreground"
                  aria-hidden="true"
                />
              </div>
              <span className="text-xl font-bold tracking-tight text-foreground">
                WereWere
              </span>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <ThemeToggle className="hover:bg-brand-subtle" />
              <Button
                asChild
                variant="ghost"
                className="hover:bg-brand-subtle"
              >
                <Link href={new_user_session_path()}>Sign in</Link>
              </Button>
              <Button
                asChild
                className="bg-brand hover:bg-brand-hover text-brand-foreground"
              >
                <Link href={new_user_registration_path()}>Sign up</Link>
              </Button>
            </div>
          </nav>
        </header>

        {/* Hero Section */}
        <main className="flex-grow container mx-auto px-4 py-12 sm:py-16">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-balance text-foreground mb-6 leading-[1.1]">
              Connect <span className="text-brand-text">Instantly</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground text-pretty mb-8 max-w-[60ch] mx-auto leading-relaxed">
              Fast, simple messaging. Stay connected with friends, family, and
              colleagues on WereWere’s real-time chat platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center mb-16">
              <Button
                asChild
                size="lg"
                className="bg-brand hover:bg-brand-hover text-brand-foreground px-8 h-12 text-base"
              >
                <Link href={new_user_registration_path()}>
                  Get started free
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-brand-border hover:bg-brand-subtle px-8 h-12 text-base bg-transparent"
              >
                <Link href={new_user_session_path()}>Sign in</Link>
              </Button>
            </div>

            {/* Features Grid */}
            <div className="grid md:grid-cols-2 gap-6 mt-12 text-start">
              <Card className="border-brand-border/80">
                <CardHeader>
                  <div className="w-11 h-11 bg-brand-subtle rounded-lg flex items-center justify-center mb-3">
                    <Zap
                      className="w-5 h-5 text-brand-text"
                      aria-hidden="true"
                    />
                  </div>
                  <CardTitle className="text-lg">Lightning fast</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm leading-relaxed">
                    Messages are delivered instantly with real-time presence and
                    read receipts across your open sessions.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="border-brand-border/80">
                <CardHeader>
                  <div className="w-11 h-11 bg-brand-subtle rounded-lg flex items-center justify-center mb-3">
                    <MessageCircle
                      className="w-5 h-5 text-brand-text"
                      aria-hidden="true"
                    />
                  </div>
                  <CardTitle className="text-lg">Built for focus</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm leading-relaxed">
                    Direct conversations, contact management, and distraction-free
                    messaging on desktop and mobile.
                  </CardDescription>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="container mx-auto px-4 py-8 border-t border-brand-border/60 mt-12">
          <div className="text-center text-sm text-muted-foreground">
            <p>&copy; {year} WereWere. Built for instant connections.</p>
          </div>
        </footer>
      </div>
    </>
  );
}
