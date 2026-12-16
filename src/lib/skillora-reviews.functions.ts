import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canReviewBooking } from "@/lib/skillora-review-rules";

export const skilloraReviewInput = z.object({
  bookingId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(1500).optional().transform((comment) => comment || null),
});

export const getSkilloraReviewCenter = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [bookingsResponse, reviewsResponse] = await Promise.all([
      supabaseAdmin
        .from("skillora_bookings")
        .select("id, service_id, provider_profile_id, scheduled_for")
        .eq("customer_id", context.userId)
        .eq("status", "completed")
        .order("scheduled_for", { ascending: false }),
      supabaseAdmin
        .from("skillora_reviews")
        .select("id, booking_id, provider_profile_id, rating, comment, created_at")
        .order("created_at", { ascending: false })
        .limit(40),
    ]);

    if (bookingsResponse.error || reviewsResponse.error) {
      console.error("Reviews could not be loaded:", bookingsResponse.error?.message ?? reviewsResponse.error?.message);
      throw new Error("Reviews could not be loaded right now.");
    }

    const bookingServiceIds = bookingsResponse.data.map((booking) => booking.service_id);
    const reviewProviderIds = reviewsResponse.data.map((review) => review.provider_profile_id);
    const reviewBookingIds = reviewsResponse.data.map((review) => review.booking_id);
    const [reviewedBookingsResponse, reviewBookingsResponse, providersResponse] = await Promise.all([
      bookingServiceIds.length > 0
        ? supabaseAdmin.from("skillora_reviews").select("booking_id").eq("customer_id", context.userId).in("booking_id", bookingsResponse.data.map((booking) => booking.id))
        : Promise.resolve({ data: [], error: null }),
      reviewBookingIds.length > 0
        ? supabaseAdmin.from("skillora_bookings").select("id, service_id").in("id", reviewBookingIds)
        : Promise.resolve({ data: [], error: null }),
      reviewProviderIds.length > 0
        ? supabaseAdmin.from("skillora_provider_profiles").select("id, business_name").in("id", reviewProviderIds)
        : Promise.resolve({ data: [], error: null }),
    ]);

    if (reviewedBookingsResponse.error || reviewBookingsResponse.error || providersResponse.error) {
      console.error("Review details could not be loaded:", reviewedBookingsResponse.error?.message ?? reviewBookingsResponse.error?.message ?? providersResponse.error?.message);
      throw new Error("Reviews could not be loaded right now.");
    }

    const reviewServiceIds = reviewBookingsResponse.data.map((booking) => booking.service_id);
    const allServiceIds = [...new Set([...bookingServiceIds, ...reviewServiceIds])];
    const allServicesResponse = allServiceIds.length > 0
      ? await supabaseAdmin.from("skillora_services").select("id, title").in("id", allServiceIds)
      : { data: [], error: null };

    if (allServicesResponse.error) {
      console.error("Review service names could not be loaded:", allServicesResponse.error.message);
      throw new Error("Reviews could not be loaded right now.");
    }

    const serviceNames = new Map(allServicesResponse.data.map((service) => [service.id, service.title]));
    const providerNames = new Map(providersResponse.data.map((provider) => [provider.id, provider.business_name]));
    const reviewBookings = new Map(reviewBookingsResponse.data.map((booking) => [booking.id, booking]));
    const reviewedBookingIds = new Set(reviewedBookingsResponse.data.map((review) => review.booking_id));

    return {
      completedBookings: bookingsResponse.data.map((booking) => ({
        id: booking.id,
        scheduledFor: booking.scheduled_for,
        serviceName: serviceNames.get(booking.service_id) ?? "Skillora service",
        reviewed: reviewedBookingIds.has(booking.id),
      })),
      customerReviews: reviewsResponse.data.map((review) => {
        const booking = reviewBookings.get(review.booking_id);
        return {
          id: review.id,
          rating: review.rating,
          comment: review.comment,
          createdAt: review.created_at,
          serviceName: booking ? serviceNames.get(booking.service_id) ?? "Skillora service" : "Skillora service",
          providerName: providerNames.get(review.provider_profile_id) ?? "Skillora professional",
        };
      }),
    };
  });

export const createSkilloraReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => skilloraReviewInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: booking, error: bookingError } = await supabaseAdmin
      .from("skillora_bookings")
      .select("id, customer_id, provider_profile_id, status")
      .eq("id", data.bookingId)
      .maybeSingle();

    if (bookingError || !booking || !canReviewBooking({ customerId: booking.customer_id, status: booking.status }, context.userId)) {
      throw new Error("Only your completed services can be reviewed.");
    }

    const { error } = await supabaseAdmin.from("skillora_reviews").insert({
      booking_id: booking.id,
      customer_id: context.userId,
      provider_profile_id: booking.provider_profile_id,
      rating: data.rating,
      comment: data.comment,
    });

    if (error?.code === "23505") {
      throw new Error("You have already reviewed this service.");
    }

    if (error) {
      console.error("Review could not be saved:", error.message);
      throw new Error("Your review could not be saved right now. Please try again.");
    }

    return { saved: true as const };
  });