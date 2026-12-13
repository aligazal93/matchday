import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth/session";
import { OtpForm } from "@/components/auth/otp-form";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  if (await getSession()) redirect("/profile");
  return <main className="grid min-h-screen place-items-center bg-[#07100d] p-5 text-white"><section className="w-full max-w-md rounded-[2rem] border border-white/10 bg-white/[.04] p-7 shadow-2xl"><Link href="/" className="text-xs font-bold tracking-[.3em] text-emerald-400">LIFA</Link><h1 className="mt-5 text-3xl font-black">انضم إلى LiFA</h1><p className="mb-8 mt-3 text-sm leading-7 text-white/50">اكتب رقم موبايلك، ثم جهّز بطاقة اللاعب إذا كان الرقم جديدًا.</p><OtpForm purpose="REGISTRATION" /><p className="mt-6 text-center text-sm text-white/40">عندك حساب؟ <Link href="/login" className="text-emerald-400">سجّل دخول</Link></p></section></main>;
}
