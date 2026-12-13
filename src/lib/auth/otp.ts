import { createHash, randomInt } from "node:crypto";

export const OTP_TTL_MINUTES = 5;
export const OTP_MAX_ATTEMPTS = 5;

export function generateOtp() {
  return randomInt(100000, 1000000).toString();
}

export function hashOtp(phone: string, code: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is required");
  return createHash("sha256").update(`${phone}:${code}:${secret}`).digest("hex");
}

export function isMockOtpAllowed() {
  return process.env.NODE_ENV !== "production" && process.env.MOCK_OTP_ENABLED === "true";
}
