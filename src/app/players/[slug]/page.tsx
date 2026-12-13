import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function PublicPlayerPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const player = await db.player.findUnique({ where: { slug }, include: { statistics: true, ratings: { orderBy: { createdAt: "desc" }, take: 5 }, suspensions: { where: { active: true } } } });
  if (!player) notFound(); const stats = player.statistics!;
  return <main className="min-h-screen bg-[#07100d] p-5 text-white sm:p-10"><div className="mx-auto max-w-4xl"><Link href="/players" className="text-sm text-emerald-400">← كل اللاعبين</Link><section className="mt-8 rounded-[2rem] border border-white/10 bg-white/[.04] p-7"><div className="flex flex-col items-center gap-7 sm:flex-row"><div className="relative size-44 overflow-hidden rounded-3xl"><Image src={player.imageUrl ?? "https://images.unsplash.com/photo-1526232761682-d26e03ac148e?w=400"} alt={player.fullName} fill sizes="176px" className="object-cover" unoptimized /></div><div><p className="text-sm text-emerald-400">قميص رقم {player.shirtNumber}</p><h1 className="mt-2 text-5xl font-black">{player.nickname}</h1><p className="mt-3 text-white/40">{player.fullName}</p>{player.suspensions.length > 0 && <span className="mt-4 inline-block rounded-full bg-red-400/10 px-3 py-1 text-xs text-red-300">موقوف حاليًا</span>}</div></div><div className="mt-8 grid grid-cols-2 gap-3 border-t border-white/10 pt-7 sm:grid-cols-4">{[["المباريات",stats.appearances],["الفوز",stats.wins],["الأهداف",stats.goals],["التمريرات",stats.assists],["نجم المباراة",stats.motmAwards],["الشباك النظيفة",stats.cleanSheets],["إنذارات",stats.yellowCards],["التقييم",Number(stats.averageRating).toFixed(1)]].map(([label,value]) => <div className="rounded-2xl bg-black/20 p-4 text-center" key={label}><p className="text-2xl font-black">{String(value)}</p><p className="text-xs text-white/40">{label}</p></div>)}</div></section></div></main>;
}
