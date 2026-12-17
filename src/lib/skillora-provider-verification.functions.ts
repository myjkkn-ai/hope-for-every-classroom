import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isSkilloraAdministrator } from "@/lib/skillora-admin-rules";

export const providerVerificationInput = z.object({
  providerId: z.string().uuid(),
  status: z.enum(["approved", "rejected"]),
});

export type ProviderVerificationQueueItem = {
  id: string;
  businessName: string;
  headline: string;
  serviceArea: string | null;
  createdAt: string;
};

export const getProviderVerificationQueue = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ProviderVerificationQueueItem[]> => {
    const { data: role, error: roleError } = await context.supabase
      .from("skillora_user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();

    if (roleError || !isSkilloraAdministrator(role?.role))
      throw new Error("Administrator access is required.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("skillora_provider_profiles")
      .select("id, business_name, headline, service_area, created_at")
      .in("verification_status", ["draft", "pending"])
      .order("created_at", { ascending: true })
      .limit(100);

    if (error) {
      console.error("Professional approval queue could not be loaded:", error.message);
      throw new Error("Professional applications could not be loaded right now.");
    }

    return data.map((provider) => ({
      id: provider.id,
      businessName: provider.business_name,
      headline: provider.headline,
      serviceArea: provider.service_area,
      createdAt: provider.created_at,
    }));
  });

export const updateProviderVerification = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => providerVerificationInput.parse(input))
  .handler(async ({ data, context }) => {
    const { data: role, error: roleError } = await context.supabase
      .from("skillora_user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();

    if (roleError || !isSkilloraAdministrator(role?.role))
      throw new Error("Administrator access is required.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("skillora_provider_profiles")
      .update({
        verification_status: data.status,
        verified_at: data.status === "approved" ? new Date().toISOString() : null,
      })
      .eq("id", data.providerId);

    if (error) {
      console.error("Professional verification could not be updated:", error.message);
      throw new Error("This professional could not be updated right now.");
    }

    return { status: data.status };
  });
