import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BadgeCheck, MapPin, ShieldCheck } from "lucide-react";

import { SkilloraHeader } from "@/components/skillora-header";
import { Button } from "@/components/ui/button";
import { getSkilloraProviderProfile } from "@/lib/skillora-services.functions";

export const Route = createFileRoute("/professional/$providerId")({
  loader: async ({ context, params }) => {
    const profile = await context.queryClient.ensureQueryData({
      queryKey: ["skillora-public-provider-profile", params.providerId],
      queryFn: () => getSkilloraProviderProfile({ data: { providerId: params.providerId } }),
    });
    if (!profile) throw notFound();
    return profile;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.businessName} | Skillora` : "Professional | Skillora" },
      {
        name: "description",
        content: "View a verified Skillora professional and book an available service.",
      },
      {
        property: "og:title",
        content: loaderData ? `${loaderData.businessName} | Skillora` : "Professional | Skillora",
      },
      {
        property: "og:description",
        content: "View a verified Skillora professional and book an available service.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  notFoundComponent: () => (
    <main className="min-h-screen bg-background">
      <SkilloraHeader />
      <section className="mx-auto max-w-3xl px-5 py-20 text-center sm:px-8">
        <h1 className="text-2xl font-bold text-foreground">
          This professional is not currently available.
        </h1>
        <p className="mt-3 leading-7 text-muted-foreground">
          Their profile may be under review or they may not have a published service yet.
        </p>
        <Button asChild className="mt-6">
          <Link to="/services" search={{ q: "", location: "" }}>
            Browse professionals
          </Link>
        </Button>
      </section>
    </main>
  ),
  component: ProfessionalProfilePage,
});

function ProfessionalProfilePage() {
  const profile = Route.useLoaderData();

  return (
    <main className="min-h-screen bg-background">
      <SkilloraHeader />
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
          <Button asChild variant="quiet" size="sm">
            <Link to="/services" search={{ q: "", location: "" }}>
              <ArrowLeft className="size-4" /> Back to search
            </Link>
          </Button>
          <p className="mt-8 flex items-center gap-2 text-sm font-semibold text-primary">
            <BadgeCheck className="size-4" /> VERIFIED PROFESSIONAL
          </p>
          <h1 className="mt-3 text-4xl font-bold text-foreground sm:text-5xl">
            {profile.businessName}
          </h1>
          <p className="mt-3 text-xl font-semibold text-muted-foreground">{profile.headline}</p>
          {profile.serviceArea ? (
            <p className="mt-5 flex items-center gap-2 text-sm font-medium text-foreground">
              <MapPin className="size-4 text-primary" /> Serving {profile.serviceArea}
            </p>
          ) : null}
          {profile.bio ? (
            <p className="mt-6 max-w-3xl whitespace-pre-wrap leading-7 text-muted-foreground">
              {profile.bio}
            </p>
          ) : null}
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        <p className="flex items-center gap-2 text-sm font-semibold text-primary">
          <ShieldCheck className="size-4" /> AVAILABLE TO BOOK
        </p>
        <h2 className="mt-2 text-3xl font-bold text-foreground">
          Choose a service and request a time.
        </h2>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {profile.services.map((service) => (
            <article key={service.id} className="border border-border bg-card p-6">
              <h3 className="text-xl font-bold text-foreground">{service.title}</h3>
              <p className="mt-3 line-clamp-3 leading-7 text-muted-foreground">
                {service.description}
              </p>
              <div className="mt-6 flex items-end justify-between gap-4">
                <p className="font-bold text-foreground">
                  {service.priceAmount !== null
                    ? `₹${service.priceAmount}${service.pricingModel === "hourly" ? " / hour" : ""}`
                    : "Contact for pricing"}
                </p>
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
    </main>
  );
}
