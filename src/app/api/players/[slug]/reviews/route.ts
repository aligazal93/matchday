import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth/session";
import { createReviewerKey } from "@/lib/reviews";

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(10),
  comment: z.string().trim().max(500).optional().transform((value) => value || null),
});

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "سجّل الدخول أولًا" }, { status: 401 });

  const parsed = reviewSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "التقييم يجب أن يكون من 1 إلى 10 والتعليق بحد أقصى 500 حرف" }, { status: 400 });

  const { slug } = await params;
  const [target, reviewer] = await Promise.all([
    db.player.findUnique({ where: { slug }, select: { id: true } }),
    db.player.findUnique({ where: { userId: session.userId }, select: { id: true } }),
  ]);
  if (!target) return NextResponse.json({ error: "اللاعب غير موجود" }, { status: 404 });
  if (!reviewer) return NextResponse.json({ error: "أكمل ملفك الشخصي أولًا" }, { status: 403 });
  if (reviewer.id === target.id) return NextResponse.json({ error: "لا يمكنك تقييم نفسك" }, { status: 400 });

  const reviewerKey = createReviewerKey(session.userId, target.id);
  await db.playerReview.upsert({
    where: { playerId_reviewerKey: { playerId: target.id, reviewerKey } },
    update: parsed.data,
    create: { playerId: target.id, reviewerKey, ...parsed.data },
  });

  revalidatePath(`/players/${slug}`);
  return NextResponse.json({ ok: true });
}
