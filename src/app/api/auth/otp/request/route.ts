import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { egyptianPhoneSchema } from "@/lib/auth/phone";
import { generateOtp, hashOtp, isMockOtpAllowed, OTP_TTL_MINUTES } from "@/lib/auth/otp";

const inputSchema = z.object({ phone: egyptianPhoneSchema, purpose: z.enum(["LOGIN", "REGISTRATION"]).default("LOGIN") });

export async function POST(request: Request) {
  const parsed = inputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });
  const recent = await db.oTPVerification.count({ where: { phone: parsed.data.phone, createdAt: { gte: new Date(Date.now() - 10 * 60_000) } } });
  if (recent >= 3) return NextResponse.json({ error: "محاولات كثيرة، حاول بعد عشر دقائق" }, { status: 429 });
  const code = isMockOtpAllowed() ? "123456" : generateOtp();
  await db.oTPVerification.create({ data: { phone: parsed.data.phone, purpose: parsed.data.purpose, codeHash: hashOtp(parsed.data.phone, code), expiresAt: new Date(Date.now() + OTP_TTL_MINUTES * 60_000) } });
  // Production providers are added behind this boundary; mock codes are returned only in development.
  return NextResponse.json({ ok: true, expiresInSeconds: OTP_TTL_MINUTES * 60, ...(isMockOtpAllowed() ? { developmentCode: code } : {}) });
}
