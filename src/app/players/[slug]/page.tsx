import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth/session";
import { createReviewerKey } from "@/lib/reviews";
import { PlayerReviewForm } from "@/components/players/player-review-form";

export const dynamic = "force-dynamic";

export default async function PublicPlayerPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const session = await getSession();
  const player = await db.player.findUnique({
    where: { slug },
    include: {
      statistics: true,
      suspensions: { where: { active: true } },
      reviewsReceived: {
        orderBy: { updatedAt: "desc" },
        select: { rating: true, comment: true, updatedAt: true, reviewerKey: true },
      },
    },
  });
  if (!player) notFound();

  const reviewer = session ? await db.player.findUnique({ where: { userId: session.userId }, select: { id: true } }) : null;
  const canReview = Boolean(session && reviewer && reviewer.id !== player.id);
  const ownKey = canReview && session ? createReviewerKey(session.userId, player.id) : null;
  const ownReview = ownKey ? player.reviewsReceived.find((review) => review.reviewerKey === ownKey) : undefined;
  const reviews = player.reviewsReceived;
  const average = reviews.length ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : 0;
  const comments = reviews.filter((review) => review.comment);
  const stats = player.statistics!;

  return (
    <main className="min-h-screen bg-[#07100d] p-5 text-white sm:p-10">
      <div className="mx-auto max-w-4xl">
        <Link href="/players" className="text-sm text-emerald-400">← كل اللاعبين</Link>
        <section className="mt-8 rounded-[2rem] border border-white/10 bg-white/[.04] p-7">
          <div className="flex flex-col items-center gap-7 sm:flex-row">
            <div className="relative size-44 overflow-hidden rounded-3xl bg-white/5"><Image src={player.imageUrl ?? "https://images.unsplash.com/photo-1526232761682-d26e03ac148e?w=400"} alt={player.fullName} fill sizes="176px" className="object-cover" unoptimized /></div>
            <div className="flex-1"><p className="text-sm text-emerald-400">قميص رقم {player.shirtNumber}</p><h1 className="mt-2 text-5xl font-black">{player.nickname}</h1><p className="mt-3 text-white/40">{player.fullName}</p>{player.suspensions.length > 0 && <span className="mt-4 inline-block rounded-full bg-red-400/10 px-3 py-1 text-xs text-red-300">موقوف حاليًا</span>}</div>
            <div className="min-w-32 rounded-3xl border border-amber-300/20 bg-amber-300/[.06] p-5 text-center"><p className="text-4xl font-black text-amber-300">{reviews.length ? average.toFixed(1) : "—"}</p><p className="mt-1 text-xs text-white/40">من 10</p><p className="mt-2 text-xs text-white/30">{reviews.length} تقييم</p></div>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 border-t border-white/10 pt-7 sm:grid-cols-4">{[["المباريات",stats.appearances],["الفوز",stats.wins],["الأهداف",stats.goals],["التمريرات",stats.assists],["نجم المباراة",stats.motmAwards],["الشباك النظيفة",stats.cleanSheets],["إنذارات",stats.yellowCards],["التقييم التراكمي",reviews.length ? average.toFixed(1) : "—"]].map(([label,value]) => <div className="rounded-2xl bg-black/20 p-4 text-center" key={label}><p className="text-2xl font-black">{String(value)}</p><p className="text-xs text-white/40">{label}</p></div>)}</div>
        </section>

        <aside className="my-6 rounded-2xl border border-amber-300/20 bg-amber-300/[.06] px-5 py-4 text-sm leading-7 text-amber-100/80"><span className="font-black text-amber-300">تنويه:</span> برجاء تقييم اللاعب بجدية وموضوعية بناءً على مستواه وأدائه، دون عاطفة أو مجاملة أو مزاح. جميع التقييمات والتعليقات مجهولة أمام اللاعبين.</aside>

        {canReview && <PlayerReviewForm slug={slug} initialRating={ownReview?.rating} initialComment={ownReview?.comment ?? undefined} />}
        {!session && <div className="rounded-3xl border border-white/10 bg-white/[.03] p-6 text-center text-sm text-white/50"><Link href="/login" className="font-bold text-emerald-400">سجّل الدخول برقم الهاتف</Link> لتقييم هذا اللاعب وكتابة تعليق.</div>}
        {session && reviewer?.id === player.id && <div className="rounded-3xl border border-white/10 bg-white/[.03] p-6 text-center text-sm text-white/40">لا يمكنك تقييم نفسك، ويمكنك تقييم باقي اللاعبين من صفحاتهم.</div>}

        <section className="mt-8">
          <div className="flex items-end justify-between"><div><p className="text-xs font-bold tracking-[.25em] text-emerald-400">آراء اللاعبين</p><h2 className="mt-2 text-2xl font-black">تعليقات مجهولة</h2></div><span className="text-sm text-white/30">{comments.length} تعليق</span></div>
          <div className="mt-5 space-y-3">
            {comments.length ? comments.map((review, index) => <article key={`${review.updatedAt.toISOString()}-${index}`} className="rounded-2xl border border-white/10 bg-white/[.035] p-5"><div className="flex items-center justify-between"><span className="rounded-full bg-white/5 px-3 py-1 text-xs text-white/40">لاعب مجهول</span><span className="font-black text-amber-300">{review.rating}/10</span></div><p className="mt-4 whitespace-pre-wrap leading-8 text-white/70">{review.comment}</p></article>) : <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center text-sm text-white/30">لا توجد تعليقات بعد. كن أول من يكتب رأيًا موضوعيًا.</div>}
          </div>
        </section>
      </div>
    </main>
  );
}
