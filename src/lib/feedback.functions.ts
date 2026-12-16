import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isSkilloraAdministrator } from "@/lib/skillora-admin-rules";

export const feedbackInput = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).optional().transform((comment) => comment || null),
});

export const createUserFeedback = createServerFn({ method: "POST" })
  .inputValidator((input) => feedbackInput.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("user_feedback").insert({
      rating: data.rating,
      comment: data.comment,
    });

    if (error) {
      console.error("Feedback could not be saved:", error.message);
      throw new Error("We could not save your feedback. Please try again.");
    }

    return { saved: true as const };
  });

export const getAdminFeedback = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: role, error: roleError } = await context.supabase
      .from("skillora_user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();

    if (roleError || !isSkilloraAdministrator(role?.role)) {
      throw new Error("Administrator access is required.");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("user_feedback")
      .select("id, rating, comment, created_at")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      console.error("Feedback could not be loaded:", error.message);
      throw new Error("Feedback could not be loaded right now.");
    }

    return data.map((feedback) => ({
      id: feedback.id,
      rating: feedback.rating,
      comment: feedback.comment,
      createdAt: feedback.created_at,
    }));
  });