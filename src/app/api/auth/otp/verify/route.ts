import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { egyptianPhoneSchema } from "@/lib/auth/phone";
import { hashOtp, OTP_MAX_ATTEMPTS } from "@/lib/auth/otp";
import { createSession } from "@/lib/auth/session";

const inputSchema = z.object({ phone: egyptianPhoneSchema, code: z.string().regex(/^\d{6}$/) });

export async function POST(request: Request) {
  const parsed = inputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });
  const verification = await db.oTPVerification.findFirst({ where: { phone: parsed.data.phone, consumedAt: null }, orderBy: { createdAt: "desc" } });
  if (!verification || verification.expiresAt <= new Date() || verification.attempts >= OTP_MAX_ATTEMPTS) return NextResponse.json({ error: "الكود منتهي أو غير صالح" }, { status: 400 });
  if (verification.codeHash !== hashOtp(parsed.data.phone, parsed.data.code)) {
    await db.oTPVerification.update({ where: { id: verification.id }, data: { attempts: { increment: 1 } } });
    return NextResponse.json({ error: "الكود غير صحيح" }, { status: 400 });
  }
  const user = await db.$transaction(async (tx) => {
    await tx.oTPVerification.update({ where: { id: verification.id }, data: { consumedAt: new Date() } });
    return tx.user.upsert({ where: { phone: parsed.data.phone }, update: { isActive: true }, create: { phone: parsed.data.phone } });
  });
  await createSession(user);
  return NextResponse.json({ ok: true, needsProfile: !(await db.player.findUnique({ where: { userId: user.id }, select: { id: true } })) });
}
