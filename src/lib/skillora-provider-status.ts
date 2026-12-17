export const skilloraVerificationStatuses = ["draft", "pending", "approved", "rejected", "suspended"] as const;

export type SkilloraVerificationStatus = (typeof skilloraVerificationStatuses)[number];

export type ProviderVerificationSummary = { label: string; description: string };

export function describeProviderVerification(status: SkilloraVerificationStatus): ProviderVerificationSummary {
  switch (status) {
    case "draft":
      return { label: "Account created", description: "Your professional account is set up. An administrator will review it before customers can book you." };
    case "pending":
      return { label: "Verification pending", description: "Your professional account is waiting for administrator review." };
    case "approved":
      return { label: "Verified professional", description: "Customers can find your profile and request your services." };
    case "rejected":
      return { label: "Verification declined", description: "Your professional account needs changes before it can be approved." };
    case "suspended":
      return { label: "Account suspended", description: "Your professional account is temporarily inactive." };
    default:
      return { label: "Account created", description: "Your professional account is set up." };
  }
}
