export type ReviewableBooking = {
  customerId: string;
  status: string;
};

export function canReviewBooking(booking: ReviewableBooking, customerId: string): boolean {
  return booking.customerId === customerId && booking.status === "completed";
}