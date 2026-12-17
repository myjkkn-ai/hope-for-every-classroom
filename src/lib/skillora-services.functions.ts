import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { SkilloraVerificationStatus } from "@/lib/skillora-provider-status";

export const pricingModels = ["fixed", "hourly"] as const;

export type SkilloraPricingModel = (typeof pricingModels)[number];

export function isSkilloraPricingModel(value: string): value is SkilloraPricingModel {
  return pricingModels.some((model) => model === value);
}

export const serviceInput = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(20).max(2000),
  pricingModel: z.enum(pricingModels),
  priceAmount: z.number().int().min(1).max(10_000_000),
});

export type SkilloraServiceSummary = {
  id: string;
  title: string;
  description: string;
  pricingModel: string;
  priceAmount: number | null;
  currency: string;
  providerProfileId: string;
  providerName: string;
  providerHeadline: string;
  providerServiceArea: string | null;
  verificationStatus: SkilloraVerificationStatus;
};

export const searchSkilloraServices = createServerFn({ method: "GET" })
  .inputValidator((input) =>
    z
      .object({
        query: z.string().trim().max(120).optional(),
        location: z.string().trim().max(120).optional(),
      })
      .parse(input ?? {}),
  )
  .handler(async ({ data }): Promise<SkilloraServiceSummary[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    let request = supabaseAdmin
      .from("skillora_services")
      .select(
        "id, title, description, pricing_model, price_amount, currency, provider_profile_id, skillora_provider_profiles!inner(id, business_name, headline, service_area, verification_status)",
      )
      .eq("status", "published")
      .eq("skillora_provider_profiles.verification_status", "approved")
      .order("created_at", { ascending: false })
      .limit(60);

    if (data.query) {
      const term = data.query.replace(/[%_]/g, "");
      request = request.or(`title.ilike.%${term}%,description.ilike.%${term}%`);
    }

    if (data.location) {
      const location = data.location.replace(/[%_]/g, "");
      request = request.ilike("skillora_provider_profiles.service_area", `%${location}%`);
    }

    const { data: services, error } = await request;

    if (error) {
      console.error("Services could not be searched:", error.message);
      throw new Error("Services could not be loaded right now.");
    }

    return services
      .map((service) => {
        const provider = service.skillora_provider_profiles;
        if (!provider || Array.isArray(provider)) return null;
        const summary: SkilloraServiceSummary = {
          id: service.id,
          title: service.title,
          description: service.description,
          pricingModel: service.pricing_model,
          priceAmount: service.price_amount,
          currency: service.currency,
          providerProfileId: service.provider_profile_id,
          providerName: provider.business_name,
          providerHeadline: provider.headline,
          providerServiceArea: provider.service_area,
          verificationStatus: provider.verification_status,
        };
        return summary;
      })
      .filter((service): service is SkilloraServiceSummary => service !== null);
  });

export const getSkilloraServiceForBooking = createServerFn({ method: "GET" })
  .inputValidator((input) => z.object({ serviceId: z.string().uuid() }).parse(input))
  .handler(async ({ data }): Promise<SkilloraServiceSummary | null> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: service, error } = await supabaseAdmin
      .from("skillora_services")
      .select(
        "id, title, description, pricing_model, price_amount, currency, provider_profile_id, status",
      )
      .eq("id", data.serviceId)
      .maybeSingle();

    if (error) {
      console.error("Service could not be loaded:", error.message);
      throw new Error("This service could not be loaded right now.");
    }

    if (!service || service.status !== "published") return null;

    const { data: provider, error: providerError } = await supabaseAdmin
      .from("skillora_provider_profiles")
      .select("id, business_name, headline, service_area, verification_status")
      .eq("id", service.provider_profile_id)
      .maybeSingle();

    if (providerError || !provider || provider.verification_status !== "approved") {
      console.error("Provider could not be loaded:", providerError?.message);
      return null;
    }

    return {
      id: service.id,
      title: service.title,
      description: service.description,
      pricingModel: service.pricing_model,
      priceAmount: service.price_amount,
      currency: service.currency,
      providerProfileId: service.provider_profile_id,
      providerName: provider.business_name,
      providerHeadline: provider.headline,
      providerServiceArea: provider.service_area,
      verificationStatus: provider.verification_status,
    };
  });

export type SkilloraProviderProfile = {
  id: string;
  businessName: string;
  headline: string;
  bio: string | null;
  serviceArea: string | null;
  services: Array<{
    id: string;
    title: string;
    description: string;
    pricingModel: string;
    priceAmount: number | null;
  }>;
};

export const getSkilloraProviderProfile = createServerFn({ method: "GET" })
  .inputValidator((input) => z.object({ providerId: z.string().uuid() }).parse(input))
  .handler(async ({ data }): Promise<SkilloraProviderProfile | null> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: provider, error: providerError } = await supabaseAdmin
      .from("skillora_provider_profiles")
      .select("id, business_name, headline, bio, service_area, verification_status")
      .eq("id", data.providerId)
      .maybeSingle();

    if (providerError) {
      console.error("Professional profile could not be loaded:", providerError.message);
      throw new Error("This professional could not be loaded right now.");
    }
    if (!provider || provider.verification_status !== "approved") return null;

    const { data: services, error: servicesError } = await supabaseAdmin
      .from("skillora_services")
      .select("id, title, description, pricing_model, price_amount")
      .eq("provider_profile_id", provider.id)
      .eq("status", "published")
      .order("created_at", { ascending: false });

    if (servicesError) {
      console.error("Professional services could not be loaded:", servicesError.message);
      throw new Error("This professional could not be loaded right now.");
    }
    if (services.length === 0) return null;

    return {
      id: provider.id,
      businessName: provider.business_name,
      headline: provider.headline,
      bio: provider.bio,
      serviceArea: provider.service_area,
      services: services.map((service) => ({
        id: service.id,
        title: service.title,
        description: service.description,
        pricingModel: service.pricing_model,
        priceAmount: service.price_amount,
      })),
    };
  });

export type MyService = {
  id: string;
  title: string;
  description: string;
  pricingModel: string;
  priceAmount: number | null;
  currency: string;
  status: string;
};

export const getMyServices = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<MyService[]> => {
    const { data: provider, error: providerError } = await context.supabase
      .from("skillora_provider_profiles")
      .select("id")
      .eq("user_id", context.userId)
      .maybeSingle();

    if (providerError) {
      console.error("Professional account could not be checked:", providerError.message);
      throw new Error("Your services could not be loaded right now.");
    }

    if (!provider) return [];

    const { data, error } = await context.supabase
      .from("skillora_services")
      .select("id, title, description, pricing_model, price_amount, currency, status")
      .eq("provider_profile_id", provider.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Services could not be loaded:", error.message);
      throw new Error("Your services could not be loaded right now.");
    }

    return data.map((service) => ({
      id: service.id,
      title: service.title,
      description: service.description,
      pricingModel: service.pricing_model,
      priceAmount: service.price_amount,
      currency: service.currency,
      status: service.status,
    }));
  });

export const createSkilloraService = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => serviceInput.parse(input))
  .handler(async ({ data, context }) => {
    const { data: provider, error: providerError } = await context.supabase
      .from("skillora_provider_profiles")
      .select("id")
      .eq("user_id", context.userId)
      .maybeSingle();

    if (providerError || !provider) {
      throw new Error("Create your professional account before listing a service.");
    }

    const { error } = await context.supabase.from("skillora_services").insert({
      provider_profile_id: provider.id,
      title: data.title,
      description: data.description,
      pricing_model: data.pricingModel,
      price_amount: data.priceAmount,
      currency: "INR",
      status: "published",
    });

    if (error) {
      console.error("Service could not be created:", error.message);
      throw new Error("Your service could not be saved right now. Please try again.");
    }

    return { created: true as const };
  });

export const toggleSkilloraServiceStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({ serviceId: z.string().uuid(), status: z.enum(["published", "paused"]) })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("skillora_services")
      .update({ status: data.status })
      .eq("id", data.serviceId);

    if (error) {
      console.error("Service status could not be updated:", error.message);
      throw new Error("Your service could not be updated right now.");
    }

    return { updated: true as const };
  });
