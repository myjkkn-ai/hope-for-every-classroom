import { describe, expect, it } from "vitest";

import { canCancelBooking, canCompleteBooking, canRespondToBookingRequest, computeQuotedAmount, isSkilloraPaymentMethod } from "@/lib/skillora-booking-rules";

describe("computeQuotedAmount", () => {
  it("uses the flat price for a fixed-price service", () => {
    expect(computeQuotedAmount({ pricingModel: "fixed", priceAmount: 500 })).toBe(500);
  });

  it("multiplies the hourly rate by the requested duration", () => {
    expect(computeQuotedAmount({ pricingModel: "hourly", priceAmount: 300, durationHours: 3 })).toBe(900);
  });

  it("defaults an hourly booking with no duration to one hour", () => {
    expect(computeQuotedAmount({ pricingModel: "hourly", priceAmount: 300 })).toBe(300);
  });
});

describe("booking status rules", () => {
  it("lets a customer cancel while a booking is requested, accepted, or scheduled", () => {
    expect(canCancelBooking("requested")).toBe(true);
    expect(canCancelBooking("accepted")).toBe(true);
    expect(canCancelBooking("scheduled")).toBe(true);
  });

  it("does not let a customer cancel a completed or already cancelled booking", () => {
    expect(canCancelBooking("completed")).toBe(false);
    expect(canCancelBooking("cancelled")).toBe(false);
  });

  it("only lets a professional respond to a requested booking", () => {
    expect(canRespondToBookingRequest("requested")).toBe(true);
    expect(canRespondToBookingRequest("accepted")).toBe(false);
  });

  it("only lets a professional complete an accepted, scheduled, or in-progress booking", () => {
    expect(canCompleteBooking("accepted")).toBe(true);
    expect(canCompleteBooking("scheduled")).toBe(true);
    expect(canCompleteBooking("in_progress")).toBe(true);
    expect(canCompleteBooking("requested")).toBe(false);
    expect(canCompleteBooking("completed")).toBe(false);
  });
});

describe("isSkilloraPaymentMethod", () => {
  it("accepts the known payment methods and rejects others", () => {
    expect(isSkilloraPaymentMethod("cash_on_completion")).toBe(true);
    expect(isSkilloraPaymentMethod("upi_on_completion")).toBe(true);
    expect(isSkilloraPaymentMethod("credit_card")).toBe(false);
  });
});
