import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, MapPin, Search, ShieldCheck, Sparkles } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { SkilloraHeader } from "@/components/skillora-header";
import { Button } from "@/components/ui/button";
import { komarapalayamLocalities, suggestedServiceCategories } from "@/lib/komarapalayam-localities";
import { professionCount, professionGroups } from "@/lib/profession-catalog";
import { searchSkilloraServices } from "@/lib/skillora-services.functions";

export const Route = createFileRoute("/services")({
  validateSearch: z.object({
    q: z.string().default("").catch(""),
    location: z.string().default("").catch(""),
  }),
  head: () => ({
    meta: [
      { title: "Find Trusted Services | Skillora" },
      { name: "description", content: "Search Skillora for trusted local service professionals." },
      { property: "og:title", content: "Find Trusted Services | Skillora" },
      {
        property: "og:description",
        content: "Search Skillora for trusted local service professionals.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  const { q, location } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [query, setQuery] = useState(q);
  const [searchLocation, setSearchLocation] = useState(location);
  const searchServices = useServerFn(searchSkilloraServices);

  useEffect(() => {
    setQuery(q);
    setSearchLocation(location);
  }, [location, q]);

  const servicesQuery = useQuery({
    queryKey: ["skillora-service-search", q, location],
    queryFn: () =>
      searchServices({ data: { ...(q ? { query: q } : {}), ...(location ? { location } : {}) } }),
  });

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void navigate({ to: ".", search: { q: query.trim(), location: searchLocation.trim() } });
  };

  const chooseProfession = (profession: string) => {
    setQuery(profession);
    void navigate({ to: ".", search: { q: profession, location } });
  };

  return (
    <main className="min-h-screen bg-background">
      <SkilloraHeader />
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary">
            <Sparkles className="size-4" /> DISCOVER SERVICES
          </p>
          <h1 className="mt-3 max-w-2xl text-4xl font-bold text-foreground sm:text-5xl">
            Find the right professional for the work ahead.
          </h1>
          <p className="mt-4 max-w-xl leading-7 text-muted-foreground">
            Search verified professionals, compare what they offer, and request the date and time
            that works for you.
          </p>
          <form
            onSubmit={submitSearch}
            className="mt-8 grid max-w-3xl gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,.8fr)_auto]"
          >
            <label className="sr-only" htmlFor="service-search">
              What do you need help with?
            </label>
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-3.5 size-5 text-muted-foreground" />
              <input
                id="service-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Try electrician, tutor, photographer…"
                list="service-search-suggestions"
                className="h-12 w-full rounded-md border border-input bg-background pl-12 pr-4 text-sm text-foreground outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              />
              <datalist id="service-search-suggestions">
                {suggestedServiceCategories.map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>
            </div>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-4 top-3.5 size-5 text-muted-foreground" />
              <label className="sr-only" htmlFor="service-location-search">
                Location
              </label>
              <input
                id="service-location-search"
                value={searchLocation}
                onChange={(event) => setSearchLocation(event.target.value)}
                placeholder="Komarapalayam or nearby area"
                list="service-location-suggestions"
                className="h-12 w-full rounded-md border border-input bg-background pl-12 pr-4 text-sm text-foreground outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              />
              <datalist id="service-location-suggestions">
                {komarapalayamLocalities.map((locality) => (
                  <option key={locality} value={locality} />
                ))}
              </datalist>
            </div>
            <Button type="submit">
              Search services <Search className="size-4" />
            </Button>
          </form>
          <p className="mt-3 text-sm text-muted-foreground">
            Start with a Komarapalayam locality or enter a custom area or pincode.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <div>
          <p className="text-sm font-semibold text-primary">AVAILABLE PROFESSIONALS</p>
          <h2 className="mt-1 text-2xl font-bold text-foreground">
            Book a service with confidence
          </h2>
          <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
            Only verified professionals with published services are shown here.
          </p>
        </div>
        {servicesQuery.isLoading ? (
          <p className="mt-7 text-sm text-muted-foreground">Loading available services…</p>
        ) : null}
        {servicesQuery.isError ? (
          <p className="mt-7 border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
            Services could not be loaded right now. Please try again.
          </p>
        ) : null}
        {!servicesQuery.isLoading && !servicesQuery.isError && servicesQuery.data?.length === 0 ? (
          <div className="mt-7 border border-dashed border-border bg-card px-6 py-10 text-center">
            <h3 className="text-xl font-bold text-foreground">
              {q || location
                ? `No verified services found${q ? ` for “${q}”` : ""}${location ? ` in “${location}”` : ""} yet.`
                : "No verified services are available yet."}
            </h3>
            <p className="mx-auto mt-3 max-w-lg leading-7 text-muted-foreground">
              Professionals appear here after their account is verified and they publish a service
              for customers to book.
            </p>
            <Button asChild className="mt-6">
              <Link to="/become-provider">
                Offer your services <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        ) : null}
        <div className="mt-7 grid gap-4 lg:grid-cols-2">
          {servicesQuery.data?.map((service) => (
            <article key={service.id} className="border border-border bg-card p-6">
              <p className="flex items-center gap-2 text-sm font-semibold text-primary">
                <ShieldCheck className="size-4" /> AVAILABLE TO BOOK
              </p>
              <h3 className="mt-3 text-xl font-bold text-foreground">{service.title}</h3>
              <p className="mt-1 text-sm font-semibold text-muted-foreground">
                {service.providerName} · {service.providerHeadline}
              </p>
              {service.providerServiceArea ? (
                <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="size-4 text-primary" /> Serving {service.providerServiceArea}
                </p>
              ) : null}
              <p className="mt-4 line-clamp-3 leading-7 text-muted-foreground">
                {service.description}
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
                <p className="self-center font-bold text-foreground">
                  {service.priceAmount !== null
                    ? `₹${service.priceAmount}${service.pricingModel === "hourly" ? " / hour" : ""}`
                    : "Contact for pricing"}
                </p>
                <Button asChild size="sm" variant="outline">
                  <Link
                    to="/professional/$providerId"
                    params={{ providerId: service.providerProfileId }}
                  >
                    View profile
                  </Link>
                </Button>
                <Button asChild size="sm">
                  <Link to="/book/$serviceId" params={{ serviceId: service.id }}>
                    Book now <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="border-t border-border bg-card">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
          <p className="text-sm font-semibold text-primary">
            BROWSE {professionCount}+ PROFESSIONS
          </p>
          <h2 className="mt-1 text-2xl font-bold text-foreground">
            A starting point for every task
          </h2>
          <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
            Choose a profession to search available services, or use the search box above to
            describe exactly what you need.
          </p>
          <div className="mt-7 grid gap-4 md:grid-cols-2">
            {professionGroups.map((group) => (
              <section key={group.title} className="border border-border bg-background p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-foreground">{group.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      {group.description}
                    </p>
                  </div>
                  <ArrowRight className="mt-1 size-4 shrink-0 text-primary" />
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  {group.professions.map((profession) => (
                    <button
                      key={profession}
                      type="button"
                      onClick={() => chooseProfession(profession)}
                      className="rounded-full border border-border bg-card px-3 py-1.5 text-left text-sm font-medium text-foreground transition-colors hover:border-primary hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {profession}
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
