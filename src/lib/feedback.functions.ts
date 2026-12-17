import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isSkilloraAdministrator } from "@/lib/skillora-admin-rules";

export const feedbackInput = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .transform((comment) => comment || null),
  photoPath: z
    .string()
    .trim()
    .max(300)
    .nullable()
    .optional()
    .transform((path) => path || null),
});

export const createUserFeedback = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => feedbackInput.parse(input))
  .handler(async ({ data, context }) => {
    if (data.photoPath && !data.photoPath.startsWith(`${context.userId}/`)) {
      throw new Error("The feedback photo could not be verified.");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("user_feedback").insert({
      rating: data.rating,
      comment: data.comment,
      photo_path: data.photoPath,
      user_id: context.userId,
    });

    if (error) {
      console.error("Feedback could not be saved:", error.message);
      throw new Error("We could not save your feedback. Please try again.");
    }

    return { saved: true as const };
  });

type FeedbackGalleryItem = {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  photoUrl: string | null;
};

async function addFeedbackPhotoUrls(
  feedback: Array<{
    id: string;
    rating: number;
    comment: string | null;
    created_at: string;
    photo_path: string | null;
  }>,
): Promise<FeedbackGalleryItem[]> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  return Promise.all(
    feedback.map(async (item) => {
      let photoUrl: string | null = null;
      if (item.photo_path) {
        const { data, error } = await supabaseAdmin.storage
          .from("skillora-feedback-images")
          .createSignedUrl(item.photo_path, 60 * 60);
        if (error) {
          console.error("Feedback photo could not be prepared:", error.message);
        } else {
          photoUrl = data.signedUrl;
        }
      }

      return {
        id: item.id,
        rating: item.rating,
        comment: item.comment,
        createdAt: item.created_at,
        photoUrl,
      };
    }),
  );
}

export const getPublicFeedback = createServerFn({ method: "GET" }).handler(
  async (): Promise<FeedbackGalleryItem[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("user_feedback")
      .select("id, rating, comment, created_at, photo_path")
      .or("comment.not.is.null,photo_path.not.is.null")
      .order("created_at", { ascending: false })
      .limit(6);

    if (error) {
      console.error("Public feedback could not be loaded:", error.message);
      throw new Error("Feedback could not be loaded right now.");
    }

    return addFeedbackPhotoUrls(data);
  },
);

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
      .select("id, rating, comment, created_at, photo_path")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      console.error("Feedback could not be loaded:", error.message);
      throw new Error("Feedback could not be loaded right now.");
    }

    return addFeedbackPhotoUrls(data);
  });
