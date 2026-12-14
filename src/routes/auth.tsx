import { Link, createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Mail, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";

import { SkilloraLogo } from "@/components/skillora-logo";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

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
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const sendSignInLink = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);
    setError(null);
    setIsSending(true);
    const { error: signInError } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/dashboard`, shouldCreateUser: true },
    });
    if (signInError) setError("We could not send your secure sign-in link. Please try again.");
    else setMessage("Check your email for a secure link to continue to Skillora.");
    setIsSending(false);
  };

  return <main className="grid min-h-screen bg-background lg:grid-cols-[.9fr_1.1fr]"><section className="hidden bg-secondary p-10 text-secondary-foreground lg:flex lg:flex-col"><SkilloraLogo className="text-secondary-foreground" /><div className="my-auto max-w-md"><p className="text-sm font-semibold">WELCOME TO SKILLORA</p><h1 className="mt-4 text-5xl font-bold leading-tight">One account. Every side of your work.</h1><p className="mt-6 text-lg leading-8 text-secondary-foreground/80">Book a trusted professional, offer your own services, and manage it all from one simple workspace.</p><div className="mt-10 space-y-4">{["Move between customer and professional roles", "Keep booking conversations private", "Manage your service journey in one place"].map((item) => <p key={item} className="flex items-center gap-3 text-sm font-medium"><CheckCircle2 className="size-5" />{item}</p>)}</div></div></section><section className="flex items-center justify-center px-5 py-12 sm:px-8"><div className="w-full max-w-md"><div className="lg:hidden"><SkilloraLogo /></div><p className="mt-12 flex items-center gap-2 text-sm font-semibold text-primary"><ShieldCheck className="size-4" /> SECURE SIGN IN</p><h2 className="mt-3 text-3xl font-bold text-foreground">Continue to your workspace.</h2><p className="mt-3 leading-7 text-muted-foreground">Enter your email and we’ll send a secure, password-free sign-in link.</p><form onSubmit={sendSignInLink} className="mt-8 space-y-5"><div><label className="text-sm font-semibold text-foreground" htmlFor="skillora-sign-in-email">Email address</label><div className="relative mt-2"><Mail className="pointer-events-none absolute left-3 top-3.5 size-4 text-muted-foreground" /><input id="skillora-sign-in-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" maxLength={254} required className="h-11 w-full rounded-md border border-input bg-card pl-10 pr-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" placeholder="you@example.com" /></div></div>{error && <p className="border border-destructive/20 bg-destructive/10 px-3 py-3 text-sm font-medium text-destructive" role="alert">{error}</p>}{message && <p className="flex items-center gap-2 border border-primary/20 bg-accent px-3 py-3 text-sm font-medium text-primary" role="status"><CheckCircle2 className="size-4 shrink-0" />{message}</p>}<Button type="submit" className="w-full" disabled={isSending}>{isSending ? "Sending secure link…" : "Email me a secure link"}<Mail className="size-4" /></Button></form><p className="mt-7 text-sm leading-6 text-muted-foreground">New here? Your account can be used both to find services and to become a professional.</p><Button asChild variant="link" className="mt-2"><Link to="/become-provider">Learn about offering your skills</Link></Button></div></section></main>;
}