"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function OtpForm({ purpose = "LOGIN" }: { purpose?: "LOGIN" | "REGISTRATION" }) {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [busy, setBusy] = useState(false);
  const [devCode, setDevCode] = useState<string>();

  async function requestCode(event: React.FormEvent) {
    event.preventDefault(); setBusy(true);
    const response = await fetch("/api/auth/otp/request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone, purpose }) });
    const data = await response.json(); setBusy(false);
    if (!response.ok) return toast.error(data.error);
    setDevCode(data.developmentCode); setStep("code"); toast.success("تم إرسال كود الدخول");
  }

  async function verifyCode(event: React.FormEvent) {
    event.preventDefault(); setBusy(true);
    const response = await fetch("/api/auth/otp/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone, code }) });
    const data = await response.json(); setBusy(false);
    if (!response.ok) return toast.error(data.error);
    router.push(data.needsProfile ? "/profile/setup" : "/profile"); router.refresh();
  }

  return (
    <form onSubmit={step === "phone" ? requestCode : verifyCode} className="space-y-5">
      {step === "phone" ? <label className="block"><span className="mb-2 block text-sm text-white/60">رقم الموبايل</span><input required dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01012345678" className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-left outline-none focus:border-emerald-400" /></label> : <><label className="block"><span className="mb-2 block text-sm text-white/60">كود التحقق</span><input required inputMode="numeric" maxLength={6} dir="ltr" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} placeholder="••••••" className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-center text-2xl tracking-[.5em] outline-none focus:border-emerald-400" /></label>{devCode && <button type="button" onClick={() => setCode(devCode)} className="w-full rounded-xl bg-amber-400/10 p-3 text-sm text-amber-300">وضع التطوير: استخدم الكود {devCode}</button>}</>}
      <button disabled={busy} className="w-full rounded-2xl bg-emerald-500 px-5 py-4 font-black text-[#07100d] disabled:opacity-50">{busy ? "جاري التنفيذ..." : step === "phone" ? "إرسال كود الدخول" : "تأكيد ودخول"}</button>
      {step === "code" && <button type="button" onClick={() => setStep("phone")} className="w-full text-sm text-white/50">تغيير رقم الهاتف</button>}
    </form>
  );
}
