import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, CalendarCheck, ShieldCheck, WalletCards } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";

import { SkilloraHeader } from "@/components/skillora-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { createProviderAccount, getProviderAccount } from "@/lib/skillora-provider-account.functions";
import { describeProviderVerification } from "@/lib/skillora-provider-status";

const benefits = [
  { icon: BadgeCheck, title: "Build trust", description: "Create a professional profile and complete verification before customers can book." },
  { icon: CalendarCheck, title: "Control your time", description: "Set the services, areas, and availability that work for you." },
  { icon: WalletCards, title: "Grow with clarity", description: "Keep bookings, payments, and payouts in one workspace." },
];

export const Route = createFileRoute("/become-provider")({
  head: () => ({
    meta: [
      { title: "Join as a Professional | Skillora" },
      { name: "description", content: "Bring your skills to Skillora and grow with trusted local customers." },
      { property: "og:title", content: "Join as a Professional | Skillora" },
      { property: "og:description", content: "Bring your skills to Skillora and grow with trusted local customers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BecomeProviderPage,
});

function BecomeProviderPage() {
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const loadSession = async () => {
      const { data } = await supabase.auth.getSession();
      setUserId(data.session?.user.id ?? null);
    };
    void loadSession().catch(() => setUserId(null));
  }, []);

  return (
    <main className="min-h-screen bg-background">
      <SkilloraHeader />
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:py-20">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-primary"><ShieldCheck className="size-4" /> PROFESSIONALS WELCOME</p>
          <h1 className="mt-4 max-w-2xl text-5xl font-bold leading-tight text-foreground">Put your skills in front of people who need them.</h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">Skillora gives independent professionals a clear, trusted place to show their work, manage bookings, and build lasting customer relationships.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {userId === null && <Button asChild><Link to="/auth">Start your profile <ArrowRight className="size-4" /></Link></Button>}
            <Button asChild variant="outline"><Link to="/services" search={{ q: "" }}>Explore the marketplace</Link></Button>
          </div>
        </div>
        <ProviderAccountPanel userId={userId} />
      </section>
      <section className="border-y border-border bg-card">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
          <div className="max-w-xl">
            <p className="text-sm font-semibold text-primary">BUILT FOR INDEPENDENT WORK</p>
            <h2 className="mt-2 text-3xl font-bold text-foreground">A better home for your professional life.</h2>
          </div>
          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {benefits.map(({ icon: Icon, title, description }) => (
              <article key={title} className="border-t-2 border-primary pt-5">
                <Icon className="size-6 text-primary" />
                <h3 className="mt-4 text-lg font-bold text-foreground">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

const journeySteps = ["Create your account", "Tell us about your skills", "Complete verification", "Start receiving requests"];

function ProviderAccountPanel({ userId }: { userId: string | null }) {
  const getAccount = useServerFn(getProviderAccount);
  const createAccount = useServerFn(createProviderAccount);
  const queryClient = useQueryClient();

  const accountQuery = useQuery({
    queryKey: ["skillora-provider-account", userId],
    queryFn: () => getAccount(),
    enabled: userId !== null,
    retry: false,
  });

  const [businessName, setBusinessName] = useState("");
  const [headline, setHeadline] = useState("");
  const [serviceArea, setServiceArea] = useState("");
  const [bio, setBio] = useState("");

  const createAccountMutation = useMutation({
    mutationFn: createAccount,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["skillora-provider-account", userId] });
    },
  });

  const submitAccount = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    createAccountMutation.mutate({ data: { businessName, headline, serviceArea, bio } });
  };

  if (userId === null) {
    return (
      <div className="border border-border bg-card p-6 shadow-action">
        <p className="text-sm font-semibold text-primary">YOUR PROFESSIONAL JOURNEY</p>
        <ol className="mt-6 space-y-6">
          {journeySteps.map((step, index) => (
            <li key={step} className="flex gap-4">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-sm font-bold text-primary">{index + 1}</span>
              <span className="pt-1 font-semibold text-foreground">{step}</span>
            </li>
          ))}
        </ol>
        <Button asChild className="mt-8 w-full"><Link to="/auth">Sign in to create your professional account</Link></Button>
      </div>
    );
  }

  if (accountQuery.isLoading) {
    return <div className="border border-border bg-card p-6 shadow-action"><p className="text-sm text-muted-foreground">Checking your professional account…</p></div>;
  }

  if (accountQuery.isError) {
    return <div className="border border-destructive/20 bg-destructive/10 p-6 text-sm text-destructive">Your professional account could not be loaded. Please try again.</div>;
  }

  if (accountQuery.data) {
    const status = describeProviderVerification(accountQuery.data.verificationStatus);
    return (
      <div className="border border-border bg-card p-6 shadow-action">
        <p className="flex items-center gap-2 text-sm font-semibold text-primary"><BadgeCheck className="size-4" /> {status.label.toUpperCase()}</p>
        <h2 className="mt-3 text-xl font-bold text-foreground">{accountQuery.data.businessName}</h2>
        <p className="mt-1 text-sm font-semibold text-muted-foreground">{accountQuery.data.headline}</p>
        <p className="mt-4 leading-6 text-muted-foreground">{status.description}</p>
        <Button asChild className="mt-6 w-full" variant="outline"><Link to="/dashboard">Go to my workspace</Link></Button>
      </div>
    );
  }

  const canSubmit = businessName.trim().length >= 2 && headline.trim().length >= 2;

  return (
    <form onSubmit={submitAccount} className="border border-border bg-card p-6 shadow-action">
      <p className="text-sm font-semibold text-primary">CREATE YOUR PROFESSIONAL ACCOUNT</p>
      <h2 className="mt-2 text-xl font-bold text-foreground">Tell customers about your work.</h2>
      <div className="mt-6 space-y-5">
        <div>
          <Label htmlFor="provider-business-name">Business or professional name</Label>
          <Input id="provider-business-name" required minLength={2} maxLength={120} value={businessName} onChange={(event) => setBusinessName(event.target.value)} placeholder="e.g. Rao Home Electricals" className="mt-2" />
        </div>
        <div>
          <Label htmlFor="provider-headline">Headline</Label>
          <Input id="provider-headline" required minLength={2} maxLength={140} value={headline} onChange={(event) => setHeadline(event.target.value)} placeholder="e.g. Licensed electrician, 8 years experience" className="mt-2" />
        </div>
        <div>
          <Label htmlFor="provider-service-area">Service area <span className="font-normal text-muted-foreground">(optional)</span></Label>
          <Input id="provider-service-area" maxLength={160} value={serviceArea} onChange={(event) => setServiceArea(event.target.value)} placeholder="e.g. Chennai and nearby suburbs" className="mt-2" />
        </div>
        <div>
          <Label htmlFor="provider-bio">About you <span className="font-normal text-muted-foreground">(optional)</span></Label>
          <Textarea id="provider-bio" maxLength={2000} value={bio} onChange={(event) => setBio(event.target.value)} placeholder="Share your experience and the work you love doing." className="mt-2 min-h-28" />
        </div>
      </div>
      {createAccountMutation.error ? <p className="mt-4 border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">{createAccountMutation.error.message}</p> : null}
      <Button type="submit" className="mt-6 w-full" disabled={!canSubmit || createAccountMutation.isPending}>
        {createAccountMutation.isPending ? "Creating account…" : "Create professional account"}
      </Button>
    </form>
  );
}
