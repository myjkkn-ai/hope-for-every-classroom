import { Link, createFileRoute } from "@tanstack/react-router";
import { Chrome, ShieldCheck } from "lucide-react";
import { useState } from "react";

import { SkilloraLogo } from "@/components/skillora-logo";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in to Skillora" },
      { name: "description", content: "Access your Skillora customer and professional workspace." },
      { property: "og:title", content: "Sign in to Skillora" },
      { property: "og:description", content: "Access your Skillora customer and professional workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const [error, setError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const signInWithGoogle = async () => {
    setError(null);
    setIsSigningIn(true);
    try {
      const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
      if (result.error) setError("Google sign-in could not start. Please try again.");
    } catch {
      setError("Google sign-in could not start. Please try again.");
    } finally {
      setIsSigningIn(false);
    }
  };

  return <main className="grid min-h-screen bg-background lg:grid-cols-[.9fr_1.1fr]"><section className="hidden bg-secondary p-10 text-secondary-foreground lg:flex lg:flex-col"><SkilloraLogo className="text-secondary-foreground" /><div className="my-auto max-w-md"><p className="text-sm font-semibold">WELCOME TO SKILLORA</p><h1 className="mt-4 text-5xl font-bold leading-tight">One account. Every side of your work.</h1><p className="mt-6 text-lg leading-8 text-secondary-foreground/80">Book a trusted professional, offer your own services, and manage it all from one simple workspace.</p><div className="mt-10 space-y-4">{["Move between customer and professional roles", "Keep booking conversations private", "Manage your service journey in one place"].map((item) => <p key={item} className="flex items-center gap-3 text-sm font-medium"><ShieldCheck className="size-5" />{item}</p>)}</div></div></section><section className="flex items-center justify-center px-5 py-12 sm:px-8"><div className="w-full max-w-md"><div className="lg:hidden"><SkilloraLogo /></div><p className="mt-12 flex items-center gap-2 text-sm font-semibold text-primary"><ShieldCheck className="size-4" /> SECURE SIGN IN</p><h2 className="mt-3 text-3xl font-bold text-foreground">Continue to your workspace.</h2><p className="mt-3 leading-7 text-muted-foreground">Use your Google account to access Skillora as a customer, a professional, or both.</p>{error && <p className="mt-6 border border-destructive/20 bg-destructive/10 px-3 py-3 text-sm font-medium text-destructive" role="alert">{error}</p>}<Button type="button" onClick={signInWithGoogle} className="mt-8 w-full" disabled={isSigningIn}>{isSigningIn ? "Opening Google…" : "Continue with Google"}<Chrome className="size-4" /></Button><p className="mt-7 text-sm leading-6 text-muted-foreground">New here? Your Google account can be used both to find services and to become a professional.</p><Button asChild variant="link" className="mt-2"><Link to="/become-provider">Learn about offering your skills</Link></Button></div></section></main>;
}