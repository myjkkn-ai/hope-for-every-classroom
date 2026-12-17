import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canCancelBooking, canCompleteBooking, canRespondToBookingRequest, computeQuotedAmount, paymentMethods } from "@/lib/skillora-booking-rules";

export const bookingInput = z.object({
  serviceId: z.string().uuid(),
  scheduledFor: z.string().datetime(),
  durationHours: z.number().int().min(1).max(12).optional(),
  note: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .transform((note) => note || null),
  paymentMethod: z.enum(paymentMethods),
});

export const createSkilloraBooking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => bookingInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: service, error: serviceError } = await supabaseAdmin
      .from("skillora_services")
      .select("id, provider_profile_id, status, pricing_model, price_amount, currency")
      .eq("id", data.serviceId)
      .maybeSingle();

    if (serviceError || !service || service.status !== "published" || service.price_amount === null) {
      throw new Error("This service is not available for booking right now.");
    }

    const { data: provider, error: providerError } = await supabaseAdmin
      .from("skillora_provider_profiles")
      .select("verification_status")
      .eq("id", service.provider_profile_id)
      .maybeSingle();

    if (providerError || provider?.verification_status !== "approved") {
      throw new Error("This professional is not available for booking right now.");
    }

    const scheduledFor = new Date(data.scheduledFor);
    if (Number.isNaN(scheduledFor.getTime()) || scheduledFor.getTime() <= Date.now()) {
      throw new Error("Choose a date and time in the future.");
    }

    const quotedAmount = computeQuotedAmount(
      data.durationHours === undefined
        ? { pricingModel: service.pricing_model, priceAmount: service.price_amount }
        : { pricingModel: service.pricing_model, priceAmount: service.price_amount, durationHours: data.durationHours },
    );
    const durationMinutes = service.pricing_model === "hourly" ? (data.durationHours ?? 1) * 60 : 60;

    const { data: booking, error: bookingError } = await context.supabase
      .from("skillora_bookings")
      .insert({
        customer_id: context.userId,
        provider_profile_id: service.provider_profile_id,
        service_id: service.id,
        scheduled_for: scheduledFor.toISOString(),
        duration_minutes: durationMinutes,
        customer_note: data.note,
        status: "requested",
        quoted_amount: quotedAmount,
        currency: service.currency,
      })
      .select("id")
      .single();

    if (bookingError || !booking) {
      console.error("Booking could not be created:", bookingError?.message);
      throw new Error("Your booking could not be created right now. Please try again.");
    }

    const { error: paymentError } = await supabaseAdmin.from("skillora_payments").insert({
      booking_id: booking.id,
      customer_id: context.userId,
      provider_profile_id: service.provider_profile_id,
      gateway: data.paymentMethod,
      amount: quotedAmount,
      currency: service.currency,
      status: "pending",
    });

    if (paymentError) {
      console.error("Payment record could not be created:", paymentError.message);
      throw new Error("Your booking was created, but the payment record could not be saved. Please contact support.");
    }

    return { bookingId: booking.id };
  });

export type MyBooking = {
  id: string;
  serviceName: string;
  providerName: string;
  scheduledFor: string;
  status: string;
  quotedAmount: number | null;
  currency: string;
  paymentStatus: string | null;
  paymentMethod: string | null;
};

export const getMyBookings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<MyBooking[]> => {
    const { data: bookings, error } = await context.supabase
      .from("skillora_bookings")
      .select("id, service_id, provider_profile_id, scheduled_for, status, quoted_amount, currency")
      .eq("customer_id", context.userId)
      .order("scheduled_for", { ascending: false });

    if (error) {
      console.error("Bookings could not be loaded:", error.message);
      throw new Error("Your bookings could not be loaded right now.");
    }

    if (bookings.length === 0) return [];

    const serviceIds = [...new Set(bookings.map((booking) => booking.service_id))];
    const providerIds = [...new Set(bookings.map((booking) => booking.provider_profile_id))];
    const bookingIds = bookings.map((booking) => booking.id);

    const [servicesResponse, providersResponse, paymentsResponse] = await Promise.all([
      context.supabase.from("skillora_services").select("id, title").in("id", serviceIds),
      context.supabase.from("skillora_provider_profiles").select("id, business_name").in("id", providerIds),
      context.supabase.from("skillora_payments").select("booking_id, status, gateway").in("booking_id", bookingIds),
    ]);

    if (servicesResponse.error || providersResponse.error || paymentsResponse.error) {
      console.error("Booking details could not be loaded:", servicesResponse.error?.message ?? providersResponse.error?.message ?? paymentsResponse.error?.message);
      throw new Error("Your bookings could not be loaded right now.");
    }

    const serviceNames = new Map(servicesResponse.data.map((service) => [service.id, service.title]));
    const providerNames = new Map(providersResponse.data.map((provider) => [provider.id, provider.business_name]));
    const payments = new Map(paymentsResponse.data.map((payment) => [payment.booking_id, payment]));

    return bookings.map((booking) => {
      const payment = payments.get(booking.id);
      return {
        id: booking.id,
        serviceName: serviceNames.get(booking.service_id) ?? "Skillora service",
        providerName: providerNames.get(booking.provider_profile_id) ?? "Skillora professional",
        scheduledFor: booking.scheduled_for,
        status: booking.status,
        quotedAmount: booking.quoted_amount,
        currency: booking.currency,
        paymentStatus: payment?.status ?? null,
        paymentMethod: payment?.gateway ?? null,
      };
    });
  });

export const cancelMyBooking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ bookingId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: booking, error: fetchError } = await context.supabase
      .from("skillora_bookings")
      .select("id, customer_id, status")
      .eq("id", data.bookingId)
      .maybeSingle();

    if (fetchError || !booking || booking.customer_id !== context.userId || !canCancelBooking(booking.status)) {
      throw new Error("This booking can no longer be cancelled.");
    }

    const { error } = await context.supabase.from("skillora_bookings").update({ status: "cancelled" }).eq("id", data.bookingId);

    if (error) {
      console.error("Booking could not be cancelled:", error.message);
      throw new Error("Your booking could not be cancelled right now.");
    }

    return { cancelled: true as const };
  });

export type ProviderBooking = {
  id: string;
  serviceName: string;
  customerName: string;
  scheduledFor: string;
  status: string;
  quotedAmount: number | null;
  currency: string;
  customerNote: string | null;
};

export const getProviderBookings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ProviderBooking[]> => {
    const { data: provider, error: providerError } = await context.supabase
      .from("skillora_provider_profiles")
      .select("id")
      .eq("user_id", context.userId)
      .maybeSingle();

    if (providerError) {
      console.error("Professional account could not be checked:", providerError.message);
      throw new Error("Your bookings could not be loaded right now.");
    }

    if (!provider) return [];

    const { data: bookings, error } = await context.supabase
      .from("skillora_bookings")
      .select("id, service_id, customer_id, scheduled_for, status, quoted_amount, currency, customer_note")
      .eq("provider_profile_id", provider.id)
      .order("scheduled_for", { ascending: false });

    if (error) {
      console.error("Bookings could not be loaded:", error.message);
      throw new Error("Your bookings could not be loaded right now.");
    }

    if (bookings.length === 0) return [];

    // Providers cannot read customer profiles directly (self-only RLS); the
    // provider's ownership of these bookings is already verified above via RLS.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const serviceIds = [...new Set(bookings.map((booking) => booking.service_id))];
    const customerIds = [...new Set(bookings.map((booking) => booking.customer_id))];

    const [servicesResponse, customersResponse] = await Promise.all([
      context.supabase.from("skillora_services").select("id, title").in("id", serviceIds),
      supabaseAdmin.from("skillora_profiles").select("id, display_name").in("id", customerIds),
    ]);

    if (servicesResponse.error || customersResponse.error) {
      console.error("Booking details could not be loaded:", servicesResponse.error?.message ?? customersResponse.error?.message);
      throw new Error("Your bookings could not be loaded right now.");
    }

    const serviceNames = new Map(servicesResponse.data.map((service) => [service.id, service.title]));
    const customerNames = new Map(customersResponse.data.map((customer) => [customer.id, customer.display_name]));

    return bookings.map((booking) => ({
      id: booking.id,
      serviceName: serviceNames.get(booking.service_id) ?? "Skillora service",
      customerName: customerNames.get(booking.customer_id) ?? "Skillora customer",
      scheduledFor: booking.scheduled_for,
      status: booking.status,
      quotedAmount: booking.quoted_amount,
      currency: booking.currency,
      customerNote: booking.customer_note,
    }));
  });

export const respondToBookingRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ bookingId: z.string().uuid(), action: z.enum(["accept", "decline"]) }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: provider } = await context.supabase.from("skillora_provider_profiles").select("id").eq("user_id", context.userId).maybeSingle();

    if (!provider) throw new Error("You don't have a professional account.");

    const { data: booking, error: fetchError } = await context.supabase
      .from("skillora_bookings")
      .select("id, provider_profile_id, status")
      .eq("id", data.bookingId)
      .maybeSingle();

    if (fetchError || !booking || booking.provider_profile_id !== provider.id || !canRespondToBookingRequest(booking.status)) {
      throw new Error("This booking request can no longer be answered.");
    }

    const { error } = await context.supabase
      .from("skillora_bookings")
      .update({ status: data.action === "accept" ? "accepted" : "declined" })
      .eq("id", data.bookingId);

    if (error) {
      console.error("Booking response could not be saved:", error.message);
      throw new Error("Your response could not be saved right now.");
    }

    return { updated: true as const };
  });

export const completeSkilloraBooking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ bookingId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: provider } = await context.supabase.from("skillora_provider_profiles").select("id").eq("user_id", context.userId).maybeSingle();

    if (!provider) throw new Error("You don't have a professional account.");

    const { data: booking, error: fetchError } = await context.supabase
      .from("skillora_bookings")
      .select("id, provider_profile_id, status")
      .eq("id", data.bookingId)
      .maybeSingle();

    if (fetchError || !booking || booking.provider_profile_id !== provider.id || !canCompleteBooking(booking.status)) {
      throw new Error("This booking cannot be marked complete right now.");
    }

    const { error } = await context.supabase.from("skillora_bookings").update({ status: "completed" }).eq("id", data.bookingId);

    if (error) {
      console.error("Booking could not be marked complete:", error.message);
      throw new Error("This booking could not be marked complete right now.");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: paymentError } = await supabaseAdmin
      .from("skillora_payments")
      .update({ status: "paid", verified_at: new Date().toISOString() })
      .eq("booking_id", data.bookingId);

    if (paymentError) {
      console.error("Payment could not be marked paid:", paymentError.message);
      throw new Error("The booking was marked complete, but the payment record could not be updated.");
    }

    return { completed: true as const };
  });
