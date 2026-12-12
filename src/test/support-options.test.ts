import { describe, expect, it } from "vitest";

import { smallFinancialSupportRange, stationeryItems, supportOptions } from "@/lib/support-options";
import { stationeryOrderStatuses, supportRequestStatuses } from "@/lib/request-statuses";

describe("EduHope support options", () => {
  it("keeps financial help small and between ₹500 and ₹1,500", () => {
    expect(smallFinancialSupportRange).toBe("₹500–₹1,500");
  });

  it("includes book and stationery support", () => {
    expect(supportOptions.some((option) => option.id === "book-kit")).toBe(true);
  });

  it("lists the core books and supplies available to order", () => {
    expect(stationeryItems.map((item) => item.id)).toEqual([
      "notebook-pack",
      "pen-pencil-set",
      "math-set",
      "subject-textbooks",
      "reference-book",
    ]);
  });

  it("keeps fulfilment statuses limited to the approved request flows", () => {
    expect(supportRequestStatuses).toEqual(["received", "reviewing", "approved", "completed", "unavailable"]);
    expect(stationeryOrderStatuses).toEqual(["received", "packing", "dispatched", "delivered"]);
  });
});