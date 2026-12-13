import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth/session";
import { OtpForm } from "@/components/auth/otp-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getSession()) redirect("/profile");
  return <main className="grid min-h-screen place-items-center bg-[#07100d] p-5 text-white"><section className="w-full max-w-md rounded-[2rem] border border-white/10 bg-white/[.04] p-7 shadow-2xl"><Link href="/" className="text-xs font-bold tracking-[.3em] text-emerald-400">LIFA</Link><h1 className="mt-5 text-3xl font-black">ادخل إلى الملعب</h1><p className="mb-8 mt-3 text-sm leading-7 text-white/50">تسجيل آمن برقم الموبايل من غير كلمة مرور.</p><OtpForm /><p className="mt-6 text-center text-sm text-white/40">لاعب جديد؟ <Link href="/register" className="text-emerald-400">أنشئ ملفك</Link></p></section></main>;
}
