import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, CalendarCheck, ShieldCheck, WalletCards } from "lucide-react";

import { SkilloraHeader } from "@/components/skillora-header";
import { Button } from "@/components/ui/button";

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
  return <main className="min-h-screen bg-background"><SkilloraHeader /><section className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:py-20"><div><p className="flex items-center gap-2 text-sm font-semibold text-primary"><ShieldCheck className="size-4" /> PROFESSIONALS WELCOME</p><h1 className="mt-4 max-w-2xl text-5xl font-bold leading-tight text-foreground">Put your skills in front of people who need them.</h1><p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">Skillora gives independent professionals a clear, trusted place to show their work, manage bookings, and build lasting customer relationships.</p><div className="mt-8 flex flex-wrap gap-3"><Button asChild><Link to="/auth">Start your profile <ArrowRight className="size-4" /></Link></Button><Button asChild variant="outline"><Link to="/services" search={{ q: "" }}>Explore the marketplace</Link></Button></div></div><div className="border border-border bg-card p-6 shadow-action"><p className="text-sm font-semibold text-primary">YOUR PROFESSIONAL JOURNEY</p><ol className="mt-6 space-y-6">{["Create your account", "Tell us about your skills", "Complete verification", "Start receiving requests"].map((step, index) => <li key={step} className="flex gap-4"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-sm font-bold text-primary">{index + 1}</span><span className="pt-1 font-semibold text-foreground">{step}</span></li>)}</ol></div></section><section className="border-y border-border bg-card"><div className="mx-auto max-w-7xl px-5 py-14 sm:px-8"><div className="max-w-xl"><p className="text-sm font-semibold text-primary">BUILT FOR INDEPENDENT WORK</p><h2 className="mt-2 text-3xl font-bold text-foreground">A better home for your professional life.</h2></div><div className="mt-9 grid gap-5 md:grid-cols-3">{benefits.map(({ icon: Icon, title, description }) => <article key={title} className="border-t-2 border-primary pt-5"><Icon className="size-6 text-primary" /><h3 className="mt-4 text-lg font-bold text-foreground">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p></article>)}</div></div></section></main>;
}