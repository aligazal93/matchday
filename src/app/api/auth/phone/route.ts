import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { egyptianPhoneSchema } from "@/lib/auth/phone";
import { createSession } from "@/lib/auth/session";

const inputSchema = z.object({ phone: egyptianPhoneSchema });

export async function POST(request: Request) {
  const parsed = inputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "رقم الهاتف المصري غير صحيح" }, { status: 400 });
  }

  const user = await db.user.upsert({
    where: { phone: parsed.data.phone },
    update: { isActive: true },
    create: { phone: parsed.data.phone },
  });
  const player = await db.player.findUnique({
    where: { userId: user.id },
    select: { id: true },
  });

  await createSession(user);
  return NextResponse.json({ ok: true, needsProfile: !player });
}
