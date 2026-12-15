import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Search, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";

import { SkilloraHeader } from "@/components/skillora-header";
import { Button } from "@/components/ui/button";
import { professionCount, professionGroups } from "@/lib/profession-catalog";

export const Route = createFileRoute("/services")({
  validateSearch: (search: Record<string, unknown>) => ({ q: typeof search["q"] === "string" ? search["q"] : "" }),
  head: () => ({
    meta: [
      { title: "Find Trusted Services | Skillora" },
      { name: "description", content: "Search Skillora for trusted local service professionals." },
      { property: "og:title", content: "Find Trusted Services | Skillora" },
      { property: "og:description", content: "Search Skillora for trusted local service professionals." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  const { q } = Route.useSearch();
  const [query, setQuery] = useState(q);
  const [searched, setSearched] = useState(Boolean(q));

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSearched(true);
  };

  return (
    <main className="min-h-screen bg-background">
      <SkilloraHeader />
      <section className="border-b border-border bg-card"><div className="mx-auto max-w-7xl px-5 py-14 sm:px-8"><p className="flex items-center gap-2 text-sm font-semibold text-primary"><Sparkles className="size-4" /> DISCOVER SERVICES</p><h1 className="mt-3 max-w-2xl text-4xl font-bold text-foreground sm:text-5xl">Find the right professional for the work ahead.</h1><p className="mt-4 max-w-xl leading-7 text-muted-foreground">Search will show verified local professionals as Skillora’s marketplace opens in your area.</p><form onSubmit={submitSearch} className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row"><label className="sr-only" htmlFor="service-search">What do you need help with?</label><div className="relative flex-1"><Search className="pointer-events-none absolute left-4 top-3.5 size-5 text-muted-foreground" /><input id="service-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try electrician, tutor, photographer…" className="h-12 w-full rounded-md border border-input bg-background pl-12 pr-4 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" /></div><Button type="submit">Search services <Search className="size-4" /></Button></form></div></section>
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8"><div><p className="text-sm font-semibold text-primary">BROWSE {professionCount}+ PROFESSIONS</p><h2 className="mt-1 text-2xl font-bold text-foreground">A starting point for every task</h2><p className="mt-3 max-w-2xl leading-7 text-muted-foreground">Choose a profession to search for it, or use the search box above to describe exactly what you need.</p></div><div className="mt-7 grid gap-4 md:grid-cols-2">{professionGroups.map((group) => <section key={group.title} className="border border-border bg-card p-5"><div className="flex items-start justify-between gap-4"><div><h3 className="text-lg font-bold text-foreground">{group.title}</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">{group.description}</p></div><ArrowRight className="mt-1 size-4 shrink-0 text-primary" /></div><div className="mt-5 flex flex-wrap gap-2">{group.professions.map((profession) => <button key={profession} type="button" onClick={() => { setQuery(profession); setSearched(true); }} className="rounded-full border border-border bg-background px-3 py-1.5 text-left text-sm font-medium text-foreground transition-colors hover:border-primary hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">{profession}</button>)}</div></section>)}</div><div className="mt-10 border border-dashed border-border bg-card px-6 py-12 text-center"><h2 className="text-xl font-bold text-foreground">{searched ? `No verified professionals found for “${query || "this search"}” yet.` : "Your service search starts here."}</h2><p className="mx-auto mt-3 max-w-lg leading-7 text-muted-foreground">Skillora is preparing its first verified professional listings. Join as a professional to be among the first to offer your skills.</p><Button asChild className="mt-6"><Link to="/become-provider">Offer your services <ArrowRight className="size-4" /></Link></Button></div></section>
    </main>
  );
}