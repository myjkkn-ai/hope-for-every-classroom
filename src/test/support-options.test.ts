import { describe, expect, it } from "vitest";

import { smallFinancialSupportRange, supportOptions } from "@/lib/support-options";

describe("EduHope support options", () => {
  it("keeps financial help small and between ₹500 and ₹1,500", () => {
    expect(smallFinancialSupportRange).toBe("₹500–₹1,500");
  });

  it("includes book and stationery support", () => {
    expect(supportOptions.some((option) => option.id === "book-kit")).toBe(true);
  });
});