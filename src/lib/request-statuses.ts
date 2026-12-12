export const supportRequestStatuses = ["received", "reviewing", "approved", "completed", "unavailable"] as const;
export const stationeryOrderStatuses = ["received", "packing", "dispatched", "delivered"] as const;
export const donationPledgeStatuses = ["pledged", "received", "refunded"] as const;

export type SupportRequestStatus = (typeof supportRequestStatuses)[number];
export type StationeryOrderStatus = (typeof stationeryOrderStatuses)[number];
export type DonationPledgeStatus = (typeof donationPledgeStatuses)[number];