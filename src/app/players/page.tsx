import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function PlayersPage() {
  const players = await db.player.findMany({ where: { user: { isActive: true } }, include: { statistics: true }, orderBy: { nickname: "asc" } });
  return <main className="min-h-screen bg-[#07100d] p-5 text-white sm:p-10"><div className="mx-auto max-w-6xl"><header className="flex items-center justify-between"><div><Link href="/" className="text-xs font-bold tracking-[.3em] text-emerald-400">LIFA</Link><h1 className="mt-3 text-4xl font-black">اللاعبون</h1></div><Link href="/login" className="rounded-full border border-white/10 px-4 py-2 text-sm">ملفي</Link></header><section className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{players.map((player) => <Link href={`/players/${player.slug}`} key={player.id} className="group flex items-center gap-5 rounded-3xl border border-white/10 bg-white/[.04] p-5 transition hover:border-emerald-400/50"><div className="relative size-20 overflow-hidden rounded-2xl bg-white/5"><Image src={player.imageUrl ?? "https://images.unsplash.com/photo-1526232761682-d26e03ac148e?w=200"} alt={player.fullName} fill sizes="80px" className="object-cover" unoptimized /></div><div className="flex-1"><p className="text-xs text-emerald-400">#{player.shirtNumber}</p><h2 className="text-xl font-black group-hover:text-emerald-400">{player.nickname}</h2><p className="mt-1 text-xs text-white/40">{player.statistics?.appearances ?? 0} مباراة · {player.statistics?.goals ?? 0} هدف</p></div></Link>)}</section></div></main>;
}
