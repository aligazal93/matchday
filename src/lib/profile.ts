import { z } from "zod";

export const playerProfileSchema = z.object({
  fullName: z.string().trim().min(3).max(120),
  nickname: z.string().trim().min(2).max(60),
  imageUrl: z.string().url().max(500),
  preferredPosition: z.enum(["GOALKEEPER", "DEFENDER", "MIDFIELDER", "FORWARD"]),
  secondaryPosition: z.enum(["GOALKEEPER", "DEFENDER", "MIDFIELDER", "FORWARD"]).nullable().optional(),
  shirtNumber: z.coerce.number().int().min(1).max(99),
});

export function slugifyPlayer(value: string) {
  return value.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 60) || "player";
}
