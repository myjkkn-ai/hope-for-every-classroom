import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const supportRequestInput = z.object({
  supportType: z.enum(["career", "finance", "materials"]),
  supportOption: z.enum(["career-chat", "course-map", "exam-fee", "learning-needs", "book-kit", "subject-books"]),
});

export const createSupportRequest = createServerFn({ method: "POST" })
  .inputValidator((input) => supportRequestInput.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("support_requests").insert({
      support_type: data.supportType,
      support_option: data.supportOption,
    });
    if (error) {
      console.error("Support request could not be saved:", error.message);
      throw new Error("Your support request could not be sent. Please try again.");
    }
    return { status: "received" as const };
  });