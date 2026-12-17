import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { BriefcaseBusiness } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";

import { SkilloraHeader } from "@/components/skillora-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { createSkilloraService, getMyServices, isSkilloraPricingModel, toggleSkilloraServiceStatus, type SkilloraPricingModel } from "@/lib/skillora-services.functions";

export const Route = createFileRoute("/provider-services")({
  head: () => ({
    meta: [
      { title: "My Services | Skillora" },
      { name: "description", content: "Create and manage the services you offer on Skillora." },
      { property: "og:title", content: "My Services | Skillora" },
      { property: "og:description", content: "Create and manage the services you offer on Skillora." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProviderServicesPage,
});

function ProviderServicesPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const getServices = useServerFn(getMyServices);
  const createService = useServerFn(createSkilloraService);
  const toggleStatus = useServerFn(toggleSkilloraServiceStatus);
  const queryClient = useQueryClient();

  const servicesQuery = useQuery({
    queryKey: ["skillora-my-services", userId],
    queryFn: () => getServices(),
    enabled: userId !== null,
    retry: false,
  });

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [pricingModel, setPricingModel] = useState<SkilloraPricingModel>("fixed");
  const [priceAmount, setPriceAmount] = useState("");

  const createServiceMutation = useMutation({
    mutationFn: createService,
    onSuccess: async () => {
      setTitle("");
      setDescription("");
      setPriceAmount("");
      await queryClient.invalidateQueries({ queryKey: ["skillora-my-services", userId] });
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: toggleStatus,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["skillora-my-services", userId] });
    },
  });

  useEffect(() => {
    const loadSession = async () => {
      const { data } = await supabase.auth.getSession();
      setUserId(data.session?.user.id ?? null);
    };
    void loadSession().catch(() => setUserId(null));
  }, []);

  const parsedPrice = Number(priceAmount);
  const canSubmit = title.trim().length >= 3 && description.trim().length >= 10 && Number.isFinite(parsedPrice) && parsedPrice > 0;

  const submitService = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;
    createServiceMutation.mutate({ data: { title, description, pricingModel, priceAmount: Math.round(parsedPrice) } });
  };

  return (
    <main className="min-h-screen bg-background">
      <SkilloraHeader />
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-5xl px-5 py-14 sm:px-8">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary">
            <BriefcaseBusiness className="size-4" /> MY SERVICES
          </p>
          <h1 className="mt-3 text-4xl font-bold text-foreground">List what you offer.</h1>
          <p className="mt-4 max-w-xl leading-7 text-muted-foreground">Published services appear in Skillora search so customers can book you directly.</p>
        </div>
      </section>
      <section className="mx-auto grid max-w-5xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-2">
        {userId === null ? (
          <div className="border border-border bg-card p-6">
            <p className="leading-7 text-muted-foreground">Sign in to manage your services.</p>
            <Button asChild className="mt-5">
              <Link to="/auth">Sign in</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={submitService} className="border border-border bg-card p-6 sm:p-8">
            <p className="text-sm font-semibold text-primary">ADD A SERVICE</p>
            <h2 className="mt-2 text-xl font-bold text-foreground">Tell customers what you can do.</h2>
            <div className="mt-6 space-y-5">
              <div>
                <Label htmlFor="service-title">Service title</Label>
                <Input id="service-title" required minLength={3} maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Home electrical wiring repair" className="mt-2" />
              </div>
              <div>
                <Label htmlFor="service-description">Description <span className="font-normal text-muted-foreground">(at least 20 characters)</span></Label>
                <Textarea
                  id="service-description"
                  required
                  minLength={20}
                  maxLength={2000}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Describe the work, your experience, and what's included."
                  className="mt-2 min-h-28"
                />
              </div>
              <div>
                <Label>Pricing</Label>
                <RadioGroup
                  value={pricingModel}
                  onValueChange={(value) => {
                    if (isSkilloraPricingModel(value)) setPricingModel(value);
                  }}
                  className="mt-2 flex gap-5"
                >
                  <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <RadioGroupItem value="fixed" id="pricing-fixed" /> Fixed price
                  </label>
                  <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <RadioGroupItem value="hourly" id="pricing-hourly" /> Hourly rate
                  </label>
                </RadioGroup>
              </div>
              <div>
                <Label htmlFor="service-price">Price (₹{pricingModel === "hourly" ? " per hour" : ""})</Label>
                <Input id="service-price" type="number" required min={1} max={10000000} value={priceAmount} onChange={(event) => setPriceAmount(event.target.value)} className="mt-2" />
              </div>
            </div>
            {createServiceMutation.error ? <p className="mt-4 border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">{createServiceMutation.error.message}</p> : null}
            <Button type="submit" className="mt-6 w-full" disabled={!canSubmit || createServiceMutation.isPending}>
              {createServiceMutation.isPending ? "Publishing…" : "Publish service"}
            </Button>
          </form>
        )}

        <div>
          <p className="text-sm font-semibold text-primary">YOUR LISTINGS</p>
          <h2 className="mt-2 text-xl font-bold text-foreground">Services you offer</h2>
          {userId !== null && servicesQuery.isLoading ? <p className="mt-6 text-sm text-muted-foreground">Loading your services…</p> : null}
          {servicesQuery.isError ? <p className="mt-6 border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">Your services could not be loaded. Please try again.</p> : null}
          {userId !== null && !servicesQuery.isLoading && servicesQuery.data?.length === 0 ? (
            <div className="mt-6 border border-dashed border-border bg-card p-6 text-center">
              <p className="font-semibold text-foreground">You haven't listed a service yet.</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Add your first service so customers can find and book you.</p>
            </div>
          ) : null}
          <div className="mt-6 space-y-4">
            {servicesQuery.data?.map((service) => (
              <article key={service.id} className="border border-border bg-card p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-bold text-foreground">{service.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      ₹{service.priceAmount}
                      {service.pricingModel === "hourly" ? " / hour" : ""}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${service.status === "published" ? "bg-accent text-primary" : "bg-muted text-muted-foreground"}`}>
                    {service.status === "published" ? "Live" : "Paused"}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  disabled={toggleStatusMutation.isPending}
                  onClick={() => toggleStatusMutation.mutate({ data: { serviceId: service.id, status: service.status === "published" ? "paused" : "published" } })}
                >
                  {service.status === "published" ? "Pause listing" : "Publish listing"}
                </Button>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
