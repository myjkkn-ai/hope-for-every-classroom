export const paymentMethods = ["cash_on_completion", "upi_on_completion"] as const;

export type SkilloraPaymentMethod = (typeof paymentMethods)[number];

export function isSkilloraPaymentMethod(value: string): value is SkilloraPaymentMethod {
  return paymentMethods.some((method) => method === value);
}

export function paymentMethodLabel(method: SkilloraPaymentMethod): string {
  switch (method) {
    case "cash_on_completion":
      return "Cash, paid directly to the professional when the work is done";
    case "upi_on_completion":
      return "UPI, paid directly to the professional when the work is done";
    default:
      return "Pay the professional directly";
  }
}

export const bookingTimeSlots = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"] as const;

export const bookingDurationHoursOptions = [1, 2, 3, 4, 6, 8] as const;

export function computeQuotedAmount(input: { pricingModel: string; priceAmount: number; durationHours?: number }): number {
  if (input.pricingModel === "hourly") {
    const hours = input.durationHours && input.durationHours > 0 ? input.durationHours : 1;
    return Math.round(input.priceAmount * hours);
  }
  return input.priceAmount;
}

export function canCancelBooking(status: string): boolean {
  return status === "requested" || status === "accepted" || status === "scheduled";
}

export function canRespondToBookingRequest(status: string): boolean {
  return status === "requested";
}

export function canCompleteBooking(status: string): boolean {
  return status === "accepted" || status === "scheduled" || status === "in_progress";
}

export function bookingStatusLabel(status: string): string {
  switch (status) {
    case "requested":
      return "Waiting for the professional to respond";
    case "accepted":
      return "Confirmed";
    case "declined":
      return "Declined by the professional";
    case "scheduled":
      return "Scheduled";
    case "in_progress":
      return "In progress";
    case "completed":
      return "Completed";
    case "cancelled":
      return "Cancelled";
    case "refunded":
      return "Refunded";
    default:
      return status;
  }
}
