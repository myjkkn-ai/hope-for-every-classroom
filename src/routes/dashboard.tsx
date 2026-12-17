import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, BriefcaseBusiness, CalendarDays, MessageSquareText, ShieldCheck, Star } from "lucide-react";

import { SkilloraHeader } from "@/components/skillora-header";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "My Workspace | Skillora" },
      { name: "description", content: "Manage your Skillora bookings and professional services in one place." },
      { property: "og:title", content: "My Workspace | Skillora" },
      { property: "og:description", content: "Manage your Skillora bookings and professional services in one place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WorkspacePage,
});

function WorkspacePage() {
  return <main className="min-h-screen bg-background"><SkilloraHeader /><section className="mx-auto max-w-7xl px-5 py-14 sm:px-8"><p className="text-sm font-semibold text-primary">MY WORKSPACE</p><h1 className="mt-2 text-4xl font-bold text-foreground">Everything you need, in one place.</h1><p className="mt-4 max-w-xl leading-7 text-muted-foreground">Sign in to manage bookings as a customer, offer your own services as a professional, or switch between both roles from one Skillora account.</p><div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4"><WorkspaceCard icon={CalendarDays} title="Customer bookings" description="See your upcoming visits and service history." action="My bookings" to="/bookings" /><WorkspaceCard icon={Star} title="Customer reviews" description="Rate completed services and read feedback from other customers." action="Read reviews" to="/reviews" /><WorkspaceCard icon={BriefcaseBusiness} title="Professional services" description="Publish the work you offer and manage listings." action="My services" to="/provider-services" /><WorkspaceCard icon={MessageSquareText} title="Booking requests" description="Accept requests and mark finished work complete." action="Manage bookings" to="/provider-bookings" /></div><div className="mt-10 flex items-center gap-3 border-l-4 border-primary bg-card px-5 py-4"><ShieldCheck className="size-5 shrink-0 text-primary" /><p className="text-sm leading-6 text-muted-foreground">Each booking keeps its customer, professional, service, price, and completion status protected.</p></div></section></main>;
}

function WorkspaceCard({ icon: Icon, title, description, action, to }: { icon: typeof CalendarDays; title: string; description: string; action: string; to: "/services" | "/reviews" | "/bookings" | "/provider-services" | "/provider-bookings" }) {
  return <article className="flex min-h-64 flex-col border border-border bg-card p-6"><Icon className="size-6 text-primary" /><h2 className="mt-8 text-xl font-bold text-foreground">{title}</h2><p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">{description}</p><Button asChild variant="outline" className="mt-6 w-full">{to === "/services" ? <Link to={to} search={{ q: "" }}>{action} <ArrowRight className="size-4" /></Link> : <Link to={to}>{action} <ArrowRight className="size-4" /></Link>}</Button></article>;
}