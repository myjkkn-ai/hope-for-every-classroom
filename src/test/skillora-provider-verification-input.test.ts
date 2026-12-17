import { describe, expect, it } from "vitest";

import { providerVerificationInput } from "@/lib/skillora-provider-verification.functions";

describe("professional verification input", () => {
  const providerId = "00000000-0000-0000-0000-000000000000";

  it("only permits an administrator to approve or reject a professional", () => {
    expect(providerVerificationInput.safeParse({ providerId, status: "approved" }).success).toBe(
      true,
    );
    expect(providerVerificationInput.safeParse({ providerId, status: "rejected" }).success).toBe(
      true,
    );
    expect(providerVerificationInput.safeParse({ providerId, status: "suspended" }).success).toBe(
      false,
    );
  });
});
