import { describe, expect, it } from "vitest";

import { serviceInput } from "@/lib/skillora-services.functions";

describe("Skillora service input", () => {
  it("requires the same 20-character service description enforced for published listings", () => {
    const sharedInput = { title: "Electrical repair", pricingModel: "fixed", priceAmount: 500 };

    expect(serviceInput.safeParse({ ...sharedInput, description: "Brief service info" }).success).toBe(false);
    expect(serviceInput.safeParse({ ...sharedInput, description: "Electrical repair at home" }).success).toBe(true);
  });
});