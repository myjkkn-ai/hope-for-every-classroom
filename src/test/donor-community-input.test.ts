import { describe, expect, it } from "vitest";

import { communityPostInput, communityProfileInput } from "@/lib/donor-community.functions";

describe("donor community input", () => {
  it("requires a 2 to 80 character public name", () => {
    expect(communityProfileInput.safeParse({ displayName: "Al" }).success).toBe(true);
    expect(communityProfileInput.safeParse({ displayName: "A" }).success).toBe(false);
    expect(communityProfileInput.safeParse({ displayName: "a".repeat(81) }).success).toBe(false);
  });

  it("limits donor introductions to 240 characters", () => {
    expect(communityProfileInput.safeParse({ displayName: "Ari", bio: "a".repeat(240) }).success).toBe(true);
    expect(communityProfileInput.safeParse({ displayName: "Ari", bio: "a".repeat(241) }).success).toBe(false);
  });

  it("limits community updates to 1,000 characters", () => {
    expect(communityPostInput.safeParse({ body: "a".repeat(1000) }).success).toBe(true);
    expect(communityPostInput.safeParse({ body: "a".repeat(1001) }).success).toBe(false);
  });
});