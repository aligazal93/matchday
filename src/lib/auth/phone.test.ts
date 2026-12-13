import { describe, expect, it } from "vitest";
import { egyptianPhoneSchema } from "./phone";

describe("Egyptian phone normalization", () => {
  it.each([["01012345678", "+201012345678"], ["201112345678", "+201112345678"], ["+201512345678", "+201512345678"]])("normalizes %s", (input, expected) => {
    expect(egyptianPhoneSchema.parse(input)).toBe(expected);
  });
  it("rejects invalid mobile prefixes", () => expect(egyptianPhoneSchema.safeParse("01312345678").success).toBe(false));
});
