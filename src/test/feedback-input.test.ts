import { describe, expect, it } from "vitest";

import { feedbackInput } from "@/lib/feedback.functions";

describe("feedback input", () => {
  it("accepts ratings from 1 to 5 only", () => {
    expect(feedbackInput.safeParse({ rating: 1 }).success).toBe(true);
    expect(feedbackInput.safeParse({ rating: 5 }).success).toBe(true);
    expect(feedbackInput.safeParse({ rating: 0 }).success).toBe(false);
    expect(feedbackInput.safeParse({ rating: 6 }).success).toBe(false);
  });

  it("limits written feedback to 1,000 characters", () => {
    expect(feedbackInput.safeParse({ rating: 4, comment: "a".repeat(1000) }).success).toBe(true);
    expect(feedbackInput.safeParse({ rating: 4, comment: "a".repeat(1001) }).success).toBe(false);
  });

  it("accepts an optional uploaded feedback photo path", () => {
    expect(feedbackInput.safeParse({ rating: 4, photoPath: "user-id/photo.jpg" }).success).toBe(
      true,
    );
    expect(feedbackInput.safeParse({ rating: 4, photoPath: "a".repeat(301) }).success).toBe(false);
  });
});
