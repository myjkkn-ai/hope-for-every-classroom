import { describe, expect, it } from "vitest";

import { providerAccountInput } from "@/lib/skillora-provider-account.functions";
import { describeProviderVerification } from "@/lib/skillora-provider-status";

describe("Skillora professional account input", () => {
  it("requires a business name and headline of at least 2 characters", () => {
    expect(providerAccountInput.safeParse({ businessName: "Ra", headline: "Ok" }).success).toBe(true);
    expect(providerAccountInput.safeParse({ businessName: "R", headline: "Electrician" }).success).toBe(false);
    expect(providerAccountInput.safeParse({ businessName: "Rao Electricals", headline: "O" }).success).toBe(false);
  });

  it("limits the business name to 120 characters and the headline to 140", () => {
    expect(providerAccountInput.safeParse({ businessName: "a".repeat(120), headline: "b".repeat(140) }).success).toBe(true);
    expect(providerAccountInput.safeParse({ businessName: "a".repeat(121), headline: "Electrician" }).success).toBe(false);
    expect(providerAccountInput.safeParse({ businessName: "Rao Electricals", headline: "b".repeat(141) }).success).toBe(false);
  });

  it("treats blank optional fields as not provided", () => {
    const result = providerAccountInput.safeParse({ businessName: "Rao Electricals", headline: "Electrician", bio: "", serviceArea: "" });
    expect(result.success).toBe(true);
    expect(result.success && result.data.bio).toBeNull();
    expect(result.success && result.data.serviceArea).toBeNull();
  });

  it("only shows an approved professional as bookable by customers", () => {
    expect(describeProviderVerification("approved").label).toBe("Verified professional");
    expect(describeProviderVerification("draft").label).not.toBe("Verified professional");
    expect(describeProviderVerification("pending").label).not.toBe("Verified professional");
  });
});
