import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireEduHopeAdmin } from "@/lib/admin-access.server";
import { donationPledgeStatuses, stationeryOrderStatuses, supportRequestStatuses } from "@/lib/request-statuses";

const updateStatusInput = z.discriminatedUnion("requestType", [
  z.object({ requestType: z.literal("support"), requestId: z.string().uuid(), status: z.enum(supportRequestStatuses) }),
  z.object({ requestType: z.literal("stationery"), requestId: z.string().uuid(), status: z.enum(stationeryOrderStatuses) }),
  z.object({ requestType: z.literal("donation"), requestId: z.string().uuid(), status: z.enum(donationPledgeStatuses) }),
]);

export const getAdminDashboard = createServerFn({ method: "GET" }).handler(async () => {
  await requireEduHopeAdmin();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const [supportResponse, careerResponse, stationeryResponse, donationResponse, feedbackResponse] = await Promise.all([
    supabaseAdmin.from("support_requests").select("id, support_type, support_option, status, created_at, updated_at").order("created_at", { ascending: false }).limit(100),
    supabaseAdmin.from("career_planner_queries").select("id, interests, goals, recommendation, status, created_at").order("created_at", { ascending: false }).limit(100),
    supabaseAdmin.from("stationery_orders").select("id, tracking_code, student_name, contact_phone, delivery_address, school_level, requested_items, status, created_at, updated_at").order("created_at", { ascending: false }).limit(100),
    supabaseAdmin.from("donation_pledges").select("id, donor_name, donor_email, amount_inr, fund, status, created_at, updated_at").order("created_at", { ascending: false }).limit(100),
    supabaseAdmin.from("user_feedback").select("id, rating, comment, created_at").order("created_at", { ascending: false }).limit(100),
  ]);
  if (supportResponse.error || careerResponse.error || stationeryResponse.error || donationResponse.error || feedbackResponse.error) {
    console.error("Dashboard records could not be loaded:", supportResponse.error?.message ?? careerResponse.error?.message ?? stationeryResponse.error?.message ?? donationResponse.error?.message ?? feedbackResponse.error?.message);
    throw new Error("The dashboard could not load requests right now.");
  }
  return {
    supportRequests: supportResponse.data,
    careerQueries: careerResponse.data,
    stationeryOrders: stationeryResponse.data,
    donationPledges: donationResponse.data,
    userFeedback: feedbackResponse.data,
  };
});

export const updateAdminRequestStatus = createServerFn({ method: "POST" })
  .inputValidator((input) => updateStatusInput.parse(input))
  .handler(async ({ data }) => {
    await requireEduHopeAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const table = data.requestType === "support" ? "support_requests" : data.requestType === "stationery" ? "stationery_orders" : "donation_pledges";
    const { error } = await supabaseAdmin.from(table).update({ status: data.status }).eq("id", data.requestId);
    if (error) {
      console.error("Request status could not be updated:", error.message);
      throw new Error("This request status could not be updated. Please try again.");
    }
    return { status: data.status };
  });