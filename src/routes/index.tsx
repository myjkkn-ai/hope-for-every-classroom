import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Bell, BookOpen, CircleHelp, GraduationCap, HandHeart, Heart, Menu, Sparkles, UsersRound } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";

const opportunities = [
  { icon: GraduationCap, title: "Bright Futures Grant", detail: "School fees", amount: "Up to ₹12,000", tone: "bg-mint text-mint-foreground" },
  { icon: BookOpen, title: "Learn & Grow Kit", detail: "Books and supplies", amount: "Apply this week", tone: "bg-sun text-sun-foreground" },
  { icon: UsersRound, title: "A mentor for you", detail: "Guidance & confidence", amount: "Meet monthly", tone: "bg-sky text-sky-foreground" },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "EduHope | Opportunities for Every Learner" },
      { name: "description", content: "Discover grants, learning materials, and mentorship through EduHope." },
      { property: "og:title", content: "EduHope | Opportunities for Every Learner" },
      { property: "og:description", content: "Discover grants, learning materials, and mentorship through EduHope." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [activeStep, setActiveStep] = useState(0);
  const [saved, setSaved] = useState<string | null>(null);
  const steps = ["Tell us your goal", "See your support plan", "Start your first application"];

  return (
    <main className="min-h-screen bg-background pb-10">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <a href="/" className="flex items-center gap-2 text-foreground" aria-label="EduHope home">
          <span className="grid size-10 place-items-center rounded-md bg-primary text-primary-foreground"><HandHeart className="size-5" /></span>
          <span className="text-xl font-black tracking-wide">EduHope</span>
        </a>
        <nav className="hidden items-center gap-7 text-sm font-semibold text-muted-foreground md:flex" aria-label="Main navigation">
          <a href="#opportunities" className="hover:text-foreground">Opportunities</a>
          <a href="#support" className="hover:text-foreground">How it works</a>
          <a href="#community" className="hover:text-foreground">Community</a>
        </nav>
        <div className="hidden sm:block"><Button variant="outline" size="sm">Find support</Button></div>
        <Button className="sm:hidden" variant="outline" size="icon" aria-label="Open menu"><Menu className="size-5" /></Button>
      </header>

      <section className="mx-auto grid max-w-6xl gap-8 px-5 pb-12 pt-8 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:pt-14">
        <div className="animate-rise-in">
          <p className="mb-5 flex items-center gap-2 text-sm font-bold text-primary"><Sparkles className="size-4" /> YOUR EDUCATION MATTERS</p>
          <h1 className="max-w-xl text-5xl font-black leading-[1.04] tracking-normal text-foreground sm:text-6xl">A little help can open a whole future.</h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-muted-foreground">EduHope connects students with the money, materials, and people they need to keep learning.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={() => document.getElementById("opportunities")?.scrollIntoView({ behavior: "smooth" })}>Explore opportunities <ArrowRight className="size-4" /></Button>
            <Button variant="quiet"><CircleHelp className="size-4" /> How EduHope helps</Button>
          </div>
          <div className="mt-9 flex items-center gap-3 text-sm font-semibold text-muted-foreground"><span className="flex -space-x-2"><span className="grid size-8 place-items-center rounded-full border-2 border-background bg-mint text-mint-foreground">A</span><span className="grid size-8 place-items-center rounded-full border-2 border-background bg-sun text-sun-foreground">R</span><span className="grid size-8 place-items-center rounded-full border-2 border-background bg-sky text-sky-foreground">N</span></span> Joined by 2,400+ hopeful learners</div>
        </div>
        <div className="animate-rise-in relative mx-auto w-full max-w-md rounded-lg border border-border bg-card p-5 shadow-action [animation-delay:120ms]">
          <div className="flex items-start justify-between"><div><p className="text-sm font-bold text-primary">YOUR PATH</p><h2 className="mt-1 text-2xl font-black">Your next step</h2></div><span className="grid size-11 place-items-center rounded-md bg-sun text-sun-foreground"><Heart className="size-5 fill-current" /></span></div>
          <div className="mt-7 space-y-4">
            {steps.map((step, index) => <button key={step} type="button" onClick={() => setActiveStep(index)} className={`flex w-full items-center gap-4 rounded-md border p-4 text-left transition-colors ${activeStep === index ? "border-primary bg-accent" : "border-border bg-card hover:bg-muted"}`}><span className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-black ${activeStep === index ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{index + 1}</span><span className="text-sm font-bold text-foreground">{step}</span>{activeStep === index && <ArrowRight className="ml-auto size-4 text-primary" />}</button>)}
          </div>
          <Button className="mt-6 w-full" variant="warm" onClick={() => setActiveStep((current) => Math.min(current + 1, steps.length - 1))}>Continue your path <ArrowRight className="size-4" /></Button>
        </div>
      </section>

      <section id="opportunities" className="border-y border-border bg-card py-12">
        <div className="mx-auto max-w-6xl px-5 sm:px-8"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-bold text-primary">MADE FOR YOU</p><h2 className="mt-1 text-3xl font-black">Support within reach</h2></div><Button variant="outline" size="sm">View all <ArrowRight className="size-4" /></Button></div>
          <div className="mt-7 grid gap-4 md:grid-cols-3">{opportunities.map(({ icon: Icon, title, detail, amount, tone }) => <article key={title} className="rounded-lg border border-border bg-background p-5 transition-transform hover:-translate-y-1"><span className={`grid size-11 place-items-center rounded-md ${tone}`}><Icon className="size-5" /></span><h3 className="mt-5 text-lg font-black">{title}</h3><p className="mt-1 text-sm text-muted-foreground">{detail}</p><div className="mt-5 flex items-center justify-between border-t border-border pt-4"><span className="text-sm font-bold text-primary">{amount}</span><Button variant="quiet" size="icon" aria-label={`Save ${title}`} onClick={() => setSaved(title)}><Heart className={`size-5 ${saved === title ? "fill-current text-primary" : ""}`} /></Button></div></article>)}</div>
        </div>
      </section>

      <section id="support" className="mx-auto grid max-w-6xl gap-8 px-5 py-14 sm:px-8 lg:grid-cols-[.8fr_1.2fr] lg:items-center"><div><p className="text-sm font-bold text-primary">NOT ALONE</p><h2 className="mt-2 text-3xl font-black leading-tight">Education support should feel simple and human.</h2></div><div className="grid gap-4 sm:grid-cols-3"><div className="border-l-4 border-primary pl-4"><p className="text-2xl font-black">01</p><p className="mt-2 font-bold">Share your goal</p><p className="mt-1 text-sm leading-6 text-muted-foreground">Tell us what you want to learn.</p></div><div className="border-l-4 border-secondary pl-4"><p className="text-2xl font-black">02</p><p className="mt-2 font-bold">Find a match</p><p className="mt-1 text-sm leading-6 text-muted-foreground">See support that fits your journey.</p></div><div className="border-l-4 border-primary pl-4"><p className="text-2xl font-black">03</p><p className="mt-2 font-bold">Keep moving</p><p className="mt-1 text-sm leading-6 text-muted-foreground">Get help through every step.</p></div></div></section>

      <section id="community" className="mx-auto max-w-6xl px-5 sm:px-8"><div className="flex flex-col gap-5 rounded-lg bg-primary p-7 text-primary-foreground sm:flex-row sm:items-center sm:justify-between"><div><p className="flex items-center gap-2 text-sm font-bold"><Bell className="size-4" /> YOUR NEXT CHANCE</p><h2 className="mt-2 text-2xl font-black">Scholarship applications close in 6 days.</h2></div><Button variant="warm">Start application <ArrowRight className="size-4" /></Button></div></section>
    </main>
  );
}
