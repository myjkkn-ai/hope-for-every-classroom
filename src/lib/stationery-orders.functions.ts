import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { stationeryItemIds } from "@/lib/support-options";

const schoolLevels = ["Primary school", "Middle school", "High school", "College or vocational course"] as const;
const orderStatuses = ["received", "packing", "dispatched", "delivered"] as const;

const stationeryOrderInput = z.object({
  studentName: z.string().trim().min(2).max(100).regex(/^[\p{L}][\p{L}\p{M}\s.'-]*$/u),
  contactPhone: z.string().trim().regex(/^\+?[0-9][0-9\s-]{6,18}$/),
  deliveryAddress: z.string().trim().min(10).max(300),
  schoolLevel: z.enum(schoolLevels),
  itemIds: z.array(z.enum(stationeryItemIds)).min(1).max(stationeryItemIds.length).superRefine((itemIds, context) => {
    if (new Set(itemIds).size !== itemIds.length) {
      context.addIssue({ code: "custom", message: "Choose each item only once." });
    }
  }),
});

const trackingInput = z.object({
  trackingCode: z.string().trim().regex(/^EH-[A-Z0-9]{12}$/),
});

export const createStationeryOrder = createServerFn({ method: "POST" })
  .inputValidator((input) => stationeryOrderInput.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const trackingCode = `EH-${crypto.randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase()}`;
    const { error } = await supabaseAdmin.from("stationery_orders").insert({
      tracking_code: trackingCode,
      student_name: data.studentName,
      contact_phone: data.contactPhone,
      delivery_address: data.deliveryAddress,
      school_level: data.schoolLevel,
      requested_items: data.itemIds,
    });

    if (error) {
      console.error("Stationery order could not be saved:", error.message);
      throw new Error("Your stationery request could not be sent. Please try again.");
    }

    return { trackingCode, status: "received" as const };
  });

export const getStationeryOrderTracking = createServerFn({ method: "POST" })
  .inputValidator((input) => trackingInput.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order, error } = await supabaseAdmin
      .from("stationery_orders")
      .select("tracking_code, status, requested_items, created_at")
      .eq("tracking_code", data.trackingCode.toUpperCase())
      .maybeSingle();

    if (error) {
      console.error("Stationery order tracking could not be checked:", error.message);
      throw new Error("We could not check this request right now. Please try again.");
    }
    if (!order) throw new Error("We could not find a request with that tracking code.");

    return {
      trackingCode: order.tracking_code,
      status: z.enum(orderStatuses).parse(order.status),
      itemIds: z.array(z.enum(stationeryItemIds)).parse(order.requested_items),
      createdAt: order.created_at,
    };
  });