import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { LogoutButton } from "@/components/auth/logout-button";

export const dynamic = "force-dynamic";

const positionNames = { GOALKEEPER: "حارس مرمى", DEFENDER: "مدافع", MIDFIELDER: "وسط", FORWARD: "مهاجم" };

export default async function ProfilePage() {
  const session = await getSession(); if (!session) redirect("/login");
  const player = await db.player.findUnique({ where: { userId: session.userId }, include: { statistics: true, suspensions: { where: { active: true } }, telegramConnection: true } });
  if (!player) redirect("/profile/setup");
  const stats = player.statistics!;
  const cards = [["المباريات", stats.appearances], ["الفوز", stats.wins], ["الأهداف", stats.goals], ["التمريرات", stats.assists], ["نجم المباراة", stats.motmAwards], ["التقييم", Number(stats.averageRating).toFixed(1)]];
  return <main className="min-h-screen bg-[#07100d] p-5 text-white sm:p-10"><div className="mx-auto max-w-5xl"><header className="flex items-center justify-between"><Link href="/" className="text-xs font-bold tracking-[.3em] text-emerald-400">LIFA</Link><div className="flex gap-2"><Link href="/profile/setup" className="rounded-full border border-white/10 px-4 py-2 text-sm">تعديل البيانات</Link><LogoutButton /></div></header><section className="mt-10 overflow-hidden rounded-[2rem] border border-white/10 bg-white/[.04]"><div className="grid gap-8 p-7 md:grid-cols-[220px_1fr]"><div className="relative aspect-square overflow-hidden rounded-3xl bg-emerald-500/10"><Image src={player.imageUrl ?? "https://images.unsplash.com/photo-1526232761682-d26e03ac148e?w=400"} alt={player.fullName} fill sizes="220px" className="object-cover" unoptimized /></div><div className="flex flex-col justify-center"><div className="flex items-center gap-3"><span className="text-5xl font-black text-emerald-400">{player.shirtNumber}</span><div><p className="text-sm text-white/40">{positionNames[player.preferredPosition]}</p><h1 className="text-4xl font-black">{player.nickname}</h1></div></div><p className="mt-4 text-white/50">{player.fullName}</p><div className="mt-5 flex flex-wrap gap-2"><span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs text-emerald-300">{player.suspensions.length ? "موقوف" : "متاح للمشاركة"}</span><span className="rounded-full bg-white/5 px-3 py-1 text-xs text-white/50">تيليجرام: {player.telegramConnection?.linkedAt ? "متصل" : "غير متصل"}</span></div></div></div><div className="grid grid-cols-2 border-t border-white/10 sm:grid-cols-3 lg:grid-cols-6">{cards.map(([label,value]) => <div className="border-l border-white/10 p-5 text-center last:border-0" key={label}><p className="text-2xl font-black">{String(value)}</p><p className="mt-1 text-xs text-white/40">{label}</p></div>)}</div></section></div></main>;
}
