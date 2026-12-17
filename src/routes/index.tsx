import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  CalendarCheck,
  ImageIcon,
  MapPin,
  MessageSquareText,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  UsersRound,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";

import { SkilloraHeader } from "@/components/skillora-header";
import { Button } from "@/components/ui/button";
import { getPublicFeedback } from "@/lib/feedback.functions";
import { komarapalayamLocalities, suggestedServiceCategories } from "@/lib/komarapalayam-localities";
import { professionCount } from "@/lib/profession-catalog";

const categories = [
  {
    icon: BriefcaseBusiness,
    title: "Home services",
    description: "Skilled help for the places you live and work.",
  },
  {
    icon: Sparkles,
    title: "Beauty & wellness",
    description: "Care that fits into your day, on your terms.",
  },
  {
    icon: CalendarCheck,
    title: "Lessons & learning",
    description: "Find people who can help you grow your skills.",
  },
  {
    icon: UsersRound,
    title: "Events & occasions",
    description: "Bring the right creative professionals together.",
  },
];

const trustPoints = [
  {
    icon: BadgeCheck,
    title: "Professional profiles",
    description: "Clear service details and verified identity checks.",
  },
  {
    icon: ShieldCheck,
    title: "Built for trust",
    description: "Private conversations and protected booking steps.",
  },
  {
    icon: Star,
    title: "Thoughtful choices",
    description: "Reviews and service history help you book confidently.",
  },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Skillora | Every Skill Deserves an Opportunity" },
      {
        name: "description",
        content:
          "Find trusted local professionals and bring your skills to the people who need them with Skillora.",
      },
      { property: "og:title", content: "Skillora | Every Skill Deserves an Opportunity" },
      {
        property: "og:description",
        content:
          "Find trusted local professionals and bring your skills to the people who need them with Skillora.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const navigate = useNavigate();
  const [service, setService] = useState("");
  const [location, setLocation] = useState("");
  const loadPublicFeedback = useServerFn(getPublicFeedback);
  const publicFeedback = useQuery({
    queryKey: ["skillora-public-feedback"],
    queryFn: () => loadPublicFeedback(),
  });

  const searchServices = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void navigate({
      to: "/services",
      search: { q: service.trim(), location: location.trim() },
    });
  };

  return (
    <main className="min-h-screen overflow-x-hidden bg-background">
      <SkilloraHeader />
      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.08fr_.92fr] lg:items-center lg:py-24">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-primary">
              <Sparkles className="size-4" /> EVERY SKILL DESERVES AN OPPORTUNITY
            </p>
            <h1 className="mt-5 max-w-3xl text-5xl font-bold leading-tight text-foreground sm:text-6xl">
              The right professional is closer than you think.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
              Skillora brings customers and capable local professionals together through one simple,
              trusted marketplace.
            </p>
            <form
              onSubmit={searchServices}
              className="mt-9 max-w-2xl border border-border bg-background p-3 shadow-action"
            >
              <div className="grid gap-3 md:grid-cols-[1fr_.8fr_auto]">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-4 top-3.5 size-5 text-muted-foreground" />
                  <label className="sr-only" htmlFor="home-service-search">
                    What service are you looking for?
                  </label>
                  <input
                    id="home-service-search"
                    value={service}
                    onChange={(event) => setService(event.target.value)}
                    placeholder="What do you need help with?"
                    list="home-service-suggestions"
                    className="h-12 w-full rounded-md border border-input bg-card pl-12 pr-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <datalist id="home-service-suggestions">
                    {suggestedServiceCategories.map((category) => (
                      <option key={category} value={category} />
                    ))}
                  </datalist>
                </div>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-4 top-3.5 size-5 text-muted-foreground" />
                  <label className="sr-only" htmlFor="home-location-search">
                    Your location
                  </label>
                  <input
                    id="home-location-search"
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    placeholder="Komarapalayam or nearby area"
                    list="home-location-suggestions"
                    className="h-12 w-full rounded-md border border-input bg-card pl-12 pr-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <datalist id="home-location-suggestions">
                    {komarapalayamLocalities.map((locality) => (
                      <option key={locality} value={locality} />
                    ))}
                  </datalist>
                </div>
                <Button type="submit" className="h-12">
                  Find services <ArrowRight className="size-4" />
                </Button>
              </div>
            </form>
            <p className="mt-3 text-sm text-muted-foreground">
              Serving Komarapalayam and nearby areas. You can also enter a custom area or pincode.
            </p>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-muted-foreground">
              <span className="flex items-center gap-2">
                <BadgeCheck className="size-4 text-primary" /> Verified professionals
              </span>
              <span className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-primary" /> Safer booking journeys
              </span>
            </div>
          </div>
          <div className="relative border border-border bg-muted p-6 sm:p-8">
            <div className="border border-border bg-card p-5">
              <p className="text-sm font-semibold text-primary">FOR PROFESSIONALS</p>
              <h2 className="mt-2 text-2xl font-bold text-foreground">
                Your skill has a place here.
              </h2>
              <p className="mt-3 leading-7 text-muted-foreground">
                Set up a trusted profile, choose the services you offer, and grow at a pace that
                fits your work.
              </p>
              <Button asChild variant="outline" className="mt-6">
                <Link to="/become-provider">
                  Become a professional <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-4">
              <div className="border-l-4 border-primary bg-card p-4">
                <p className="text-2xl font-bold text-foreground">One</p>
                <p className="mt-1 text-sm leading-5 text-muted-foreground">
                  account can book services and offer them.
                </p>
              </div>
              <div className="border-l-4 border-secondary bg-card p-4">
                <p className="text-2xl font-bold text-foreground">Clear</p>
                <p className="mt-1 text-sm leading-5 text-muted-foreground">
                  tools for conversations, schedules, and payments.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-primary">START WITH WHAT YOU NEED</p>
            <h2 className="mt-2 text-3xl font-bold text-foreground">
              Services for life, work, and everything in between.
            </h2>
            <p className="mt-3 text-muted-foreground">
              Explore {professionCount}+ professions, from doctors and plumbers to tutors and
              designers.
            </p>
          </div>
          <Button asChild variant="link">
            <Link to="/services" search={{ q: "" }}>
              See all professions <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map(({ icon: Icon, title, description }) => (
            <Link
              key={title}
              to="/services"
              search={{ q: title }}
              className="group min-h-56 border border-border bg-card p-6 transition-colors hover:border-primary hover:bg-accent"
            >
              <Icon className="size-6 text-primary" />
              <h3 className="mt-12 text-xl font-bold text-foreground">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
              <ArrowRight className="mt-5 size-4 text-primary transition-transform group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
      </section>
      <section className="border-y border-border bg-secondary text-secondary-foreground">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-16 sm:px-8 lg:grid-cols-[.8fr_1.2fr]">
          <div>
            <p className="text-sm font-semibold">WHY SKILLORA</p>
            <h2 className="mt-3 max-w-md text-3xl font-bold leading-tight">
              A marketplace designed around confidence, not guesswork.
            </h2>
          </div>
          <div className="grid gap-7 sm:grid-cols-3">
            {trustPoints.map(({ icon: Icon, title, description }) => (
              <div key={title}>
                <Icon className="size-6" />
                <h3 className="mt-5 font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-secondary-foreground/80">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="border-b border-border bg-muted">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-semibold text-primary">FROM THE SKILLORA COMMUNITY</p>
              <h2 className="mt-2 text-3xl font-bold text-foreground">
                Feedback from people using Skillora.
              </h2>
              <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
                Real app ratings, comments, and optional photos shared by the community.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link to="/feedback">
                Share your feedback <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
          {publicFeedback.isLoading ? (
            <p className="mt-8 text-sm text-muted-foreground">Loading community feedback…</p>
          ) : null}
          {publicFeedback.isError ? (
            <p className="mt-8 text-sm text-muted-foreground">
              Community feedback will appear here soon.
            </p>
          ) : null}
          {!publicFeedback.isLoading &&
          !publicFeedback.isError &&
          publicFeedback.data?.length === 0 ? (
            <div className="mt-8 border border-dashed border-border bg-card p-8 text-center">
              <MessageSquareText className="mx-auto size-7 text-primary" />
              <h3 className="mt-4 text-xl font-bold text-foreground">
                Be the first to share your experience.
              </h3>
              <p className="mx-auto mt-2 max-w-lg leading-7 text-muted-foreground">
                Your rating, feedback, and optional photo can help other people discover Skillora.
              </p>
            </div>
          ) : null}
          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {publicFeedback.data?.map((feedback) => (
              <article key={feedback.id} className="overflow-hidden border border-border bg-card">
                <div className="p-6">
                  <p className="flex items-center gap-1 text-sm font-bold text-primary">
                    <Star className="size-4 fill-primary" /> {feedback.rating}/5
                  </p>
                  <p className="mt-4 min-h-14 whitespace-pre-wrap leading-7 text-foreground">
                    {feedback.comment || "A Skillora user shared a rating."}
                  </p>
                </div>
                {feedback.photoUrl ? (
                  <img
                    src={feedback.photoUrl}
                    alt="Shared with Skillora app feedback"
                    loading="lazy"
                    width={720}
                    height={480}
                    className="aspect-[3/2] w-full border-t border-border object-cover"
                  />
                ) : (
                  <div className="flex aspect-[3/2] items-center justify-center border-t border-border bg-accent text-muted-foreground">
                    <ImageIcon className="size-7" />
                    <span className="sr-only">No photo shared</span>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="border border-border bg-card p-7 sm:p-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-primary">READY WHEN YOU ARE</p>
            <h2 className="mt-3 text-3xl font-bold text-foreground">
              Need a skilled hand, or ready to offer one?
            </h2>
            <p className="mt-4 leading-7 text-muted-foreground">
              Explore what Skillora can do for you today, then build the right workspace as the
              marketplace grows.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild>
                <Link to="/services" search={{ q: "" }}>
                  Find a service <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/become-provider">Offer your skills</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
      <section className="border-t border-border bg-muted">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-12 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">HELP SHAPE SKILLORA</p>
            <h2 className="mt-2 text-2xl font-bold text-foreground">
              How is the app working for you?
            </h2>
            <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">
              Share general feedback about finding services, using your workspace, or anything we
              could make clearer.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link to="/feedback">
              Share app feedback <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
