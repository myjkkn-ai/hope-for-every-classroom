import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const careerPlannerInput = z.object({
  interests: z.string().trim().min(3).max(600),
  goals: z.string().trim().min(3).max(600),
});

export const getCareerPlan = createServerFn({ method: "POST" })
  .inputValidator((input) => careerPlannerInput.parse(input))
  .handler(async ({ data }) => {
    try {
      const stream = await streamResponse({
        model: "openai/gpt-6.1-sol",
        instructions:
          "You are EduHope's encouraging career guide for students with limited resources. Give practical, low-cost and safe guidance. Recommend 2 or 3 suitable career paths, explain why each matches the student's interests and goal, then give a simple 3-step learning plan. Mention free or low-cost ways to begin. Do not promise jobs, admissions, income, scholarships, or financial aid. Use short plain-text headings and dash bullets, with no Markdown symbols. Keep the complete response under 450 words.",
        input: `A student shared these interests: ${data.interests}\n\nTheir education goal: ${data.goals}\n\nRecommend suitable career paths and practical next learning steps.`,
      });

      let plan = "";
      for await (const event of stream) {
        if (event.type === "response.output_text.delta") plan += event.delta;
      }

      if (!plan.trim()) throw new Error("The career planner returned no guidance.");
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { error: saveError } = await supabaseAdmin.from("career_planner_queries").insert({
        interests: data.interests,
        goals: data.goals,
        recommendation: plan,
      });
      if (saveError) throw new Error("The career planner could not save this guidance.");
      return { plan };
    } catch (error) {
      if (error instanceof GatewayError) {
        console.error(`Career planner request failed [${error.code}]: ${error.message}`);
      } else {
        console.error("Career planner request failed:", error);
      }
      throw new Error("The career guide is not available right now. Please try again soon.", { cause: error });
    }
  });