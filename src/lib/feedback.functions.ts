import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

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