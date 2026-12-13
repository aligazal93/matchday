import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { ProfileForm } from "@/components/profile/profile-form";

export const dynamic = "force-dynamic";

export default async function ProfileSetupPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const player = await db.player.findUnique({ where: { userId: session.userId } });
  return <main className="min-h-screen bg-[#07100d] p-5 text-white sm:p-10"><section className="mx-auto max-w-3xl"><Link href="/" className="text-xs font-bold tracking-[.3em] text-emerald-400">LIFA</Link><div className="my-8"><p className="text-sm text-emerald-400">خطوتك الأخيرة</p><h1 className="mt-2 text-4xl font-black">{player ? "تعديل الملف الشخصي" : "جهّز بطاقة اللاعب"}</h1><p className="mt-3 text-white/50">بياناتك الشخصية قابلة للتعديل، أما الإحصائيات الرياضية فيحدّثها النظام فقط.</p></div><div className="rounded-[2rem] border border-white/10 bg-white/[.04] p-6"><ProfileForm initial={player ?? {}} /></div></section></main>;
}
