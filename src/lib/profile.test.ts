import { describe, expect, it } from "vitest";
import { playerProfileSchema, slugifyPlayer } from "./profile";

describe("player profiles", () => {
  it("creates stable Arabic slugs", () => expect(slugifyPlayer("أحمد الساحر 10")).toBe("أحمد-الساحر-10"));
  it("rejects invalid shirt numbers", () => expect(playerProfileSchema.safeParse({ fullName: "أحمد علي", nickname: "أحمد", imageUrl: "https://example.com/a.jpg", preferredPosition: "FORWARD", shirtNumber: 100 }).success).toBe(false));
});
