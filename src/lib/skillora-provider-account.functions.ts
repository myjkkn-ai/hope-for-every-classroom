import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { SkilloraVerificationStatus } from "@/lib/skillora-provider-status";

export const providerAccountInput = z.object({
  businessName: z.string().trim().min(2).max(120),
  headline: z.string().trim().min(2).max(140),
  bio: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .transform((bio) => bio || null),
  serviceArea: z
    .string()
    .trim()
    .max(160)
    .optional()
    .transform((serviceArea) => serviceArea || null),
});

export type ProviderAccount = {
  businessName: string;
  headline: string;
  bio: string | null;
  serviceArea: string | null;
  verificationStatus: SkilloraVerificationStatus;
};

export const getProviderAccount = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ProviderAccount | null> => {
    const { data, error } = await context.supabase
      .from("skillora_provider_profiles")
      .select("business_name, headline, bio, service_area, verification_status")
      .eq("user_id", context.userId)
      .maybeSingle();

    if (error) {
      console.error("Professional account could not be loaded:", error.message);
      throw new Error("Your professional account could not be loaded right now.");
    }

    if (!data) return null;

    return {
      businessName: data.business_name,
      headline: data.headline,
      bio: data.bio,
      serviceArea: data.service_area,
      verificationStatus: data.verification_status,
    };
  });

export const createProviderAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => providerAccountInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { error: profileError } = await supabaseAdmin.from("skillora_provider_profiles").insert({
      user_id: context.userId,
      business_name: data.businessName,
      headline: data.headline,
      bio: data.bio,
      service_area: data.serviceArea,
      verification_status: "pending",
    });

    const alreadyHasAccount = profileError?.code === "23505";

    if (profileError && !alreadyHasAccount) {
      console.error("Professional account could not be created:", profileError.message);
      throw new Error(
        "Your professional account could not be created right now. Please try again.",
      );
    }

    // Grant the professional role even when the profile already existed, so a
    // previous partial failure (profile created, role grant failed) can heal.
    const { error: roleError } = await supabaseAdmin
      .from("skillora_user_roles")
      .upsert(
        { user_id: context.userId, role: "provider" },
        { onConflict: "user_id,role", ignoreDuplicates: true },
      );

    if (roleError) {
      console.error("Professional role could not be granted:", roleError.message);
      throw new Error(
        "Your professional account was created, but professional access could not be enabled. Please try again.",
      );
    }

    if (alreadyHasAccount) {
      throw new Error("You already have a professional account.");
    }

    return { created: true as const };
  });
