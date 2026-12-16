import { describe, expect, it } from "vitest";

import { isSkilloraAdministrator } from "@/lib/skillora-admin-rules";

describe("Skillora administrator access", () => {
  it("allows feedback access only to administrators", () => {
    expect(isSkilloraAdministrator("admin")).toBe(true);
    expect(isSkilloraAdministrator("customer")).toBe(false);
    expect(isSkilloraAdministrator("provider")).toBe(false);
    expect(isSkilloraAdministrator(undefined)).toBe(false);
  });
});