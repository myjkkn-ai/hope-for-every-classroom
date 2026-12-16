import { describe, expect, it } from "vitest";

import { skilloraReviewInput } from "@/lib/skillora-reviews.functions";
import { canReviewBooking } from "@/lib/skillora-review-rules";

const bookingId = "8f8df70d-1df3-4e00-9a84-1ef95c56b20d";

describe("Skillora review input", () => {
  it("accepts ratings from 1 to 5 for a completed booking", () => {
    expect(skilloraReviewInput.safeParse({ bookingId, rating: 1 }).success).toBe(true);
    expect(skilloraReviewInput.safeParse({ bookingId, rating: 5 }).success).toBe(true);
    expect(skilloraReviewInput.safeParse({ bookingId, rating: 0 }).success).toBe(false);
    expect(skilloraReviewInput.safeParse({ bookingId, rating: 6 }).success).toBe(false);
  });

  it("limits written customer feedback to 1,500 characters", () => {
    expect(skilloraReviewInput.safeParse({ bookingId, rating: 4, comment: "a".repeat(1500) }).success).toBe(true);
    expect(skilloraReviewInput.safeParse({ bookingId, rating: 4, comment: "a".repeat(1501) }).success).toBe(false);
  });

  it("allows a review only for the customer’s completed booking", () => {
    expect(canReviewBooking({ customerId: "customer-1", status: "completed" }, "customer-1")).toBe(true);
    expect(canReviewBooking({ customerId: "customer-1", status: "scheduled" }, "customer-1")).toBe(false);
    expect(canReviewBooking({ customerId: "customer-1", status: "completed" }, "customer-2")).toBe(false);
  });
});