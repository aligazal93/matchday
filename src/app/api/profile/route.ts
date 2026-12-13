import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth/session";
import { playerProfileSchema, slugifyPlayer } from "@/lib/profile";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const player = await db.player.findUnique({ where: { userId: session.userId }, include: { statistics: true, telegramConnection: true } });
  return NextResponse.json({ player });
}

export async function PUT(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const parsed = playerProfileSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "بيانات الملف غير صحيحة", details: parsed.error.flatten() }, { status: 400 });
  const current = await db.player.findUnique({ where: { userId: session.userId }, select: { id: true, slug: true } });
  let slug = current?.slug ?? slugifyPlayer(parsed.data.nickname);
  if (!current) {
    const conflict = await db.player.findUnique({ where: { slug }, select: { id: true } });
    if (conflict) slug = `${slug}-${session.userId.slice(-6)}`;
  }
  const player = await db.player.upsert({
    where: { userId: session.userId },
    update: parsed.data,
    create: { ...parsed.data, userId: session.userId, slug, statistics: { create: {} } },
  });
  await db.auditLog.create({ data: { actorId: session.userId, action: current ? "PLAYER_PROFILE_UPDATED" : "PLAYER_PROFILE_CREATED", entityType: "Player", entityId: player.id } });
  return NextResponse.json({ player });
}
