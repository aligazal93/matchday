import { createHmac } from "node:crypto";

export function createReviewerKey(userId: string, playerId: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 characters");
  }
  return createHmac("sha256", secret).update(`${userId}:${playerId}`).digest("hex");
}
