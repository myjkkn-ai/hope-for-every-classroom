import { Link, createFileRoute } from "@tanstack/react-router";
import { MailCheck, UsersRound } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Donor Sign-In | EduHope" },
      { name: "description", content: "Sign in to the private EduHope donor community." },
      { property: "og:title", content: "Donor Sign-In | EduHope" },
      { property: "og:description", content: "Sign in to the private EduHope donor community." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DonorSignIn,
});

function DonorSignIn() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const sendSignInLink = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setStatus(null);
    setIsSending(true);
    const { error: signInError } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/community`, shouldCreateUser: true },
    });
    if (signInError) setError("We could not send your sign-in link. Please try again.");
    else setStatus("Check your email for a secure link to the donor community.");
    setIsSending(false);
  };

  return <main className="min-h-screen bg-background px-5 py-10 sm:px-8"><div className="mx-auto max-w-lg"><Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-primary"><span aria-hidden="true">←</span> EduHope home</Link><section className="mt-10 rounded-lg border border-border bg-card p-6 shadow-action sm:p-8"><span className="grid size-11 place-items-center rounded-md bg-mint text-mint-foreground"><UsersRound className="size-5" /></span><p className="mt-6 text-sm font-bold text-primary">DONOR COMMUNITY</p><h1 className="mt-2 text-3xl font-black text-foreground">Join the conversation.</h1><p className="mt-4 leading-7 text-muted-foreground">Use the email address from your EduHope donation record. We will send a secure sign-in link.</p><form onSubmit={sendSignInLink} className="mt-7 space-y-5"><div><label className="text-sm font-bold text-foreground" htmlFor="donor-sign-in-email">Donation email</label><input id="donor-sign-in-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" maxLength={254} required /></div>{error && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm font-semibold text-destructive" role="alert">{error}</p>}{status && <p className="flex items-center gap-2 rounded-md bg-mint px-3 py-3 text-sm font-semibold text-mint-foreground" role="status"><MailCheck className="size-4 shrink-0" />{status}</p>}<Button type="submit" className="w-full" disabled={isSending}>{isSending ? "Sending link…" : "Email me a sign-in link"}<MailCheck className="size-4" /></Button></form></section></div></main>;
}