"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function OtpForm({ purpose = "LOGIN" }: { purpose?: "LOGIN" | "REGISTRATION" }) {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);

  async function continueWithPhone(event: React.FormEvent) {
    event.preventDefault(); setBusy(true);
    const response = await fetch("/api/auth/phone", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone }) });
    const data = await response.json(); setBusy(false);
    if (!response.ok) return toast.error(data.error);
    toast.success(data.needsProfile ? "أنشئ ملف اللاعب" : "تم تسجيل الدخول");
    router.push(data.needsProfile ? "/profile/setup" : "/profile"); router.refresh();
  }

  return (
    <form onSubmit={continueWithPhone} className="space-y-5">
      <label className="block"><span className="mb-2 block text-sm text-white/60">رقم الموبايل</span><input required inputMode="tel" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01012345678" className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-left outline-none focus:border-emerald-400" /></label>
      <button disabled={busy} className="w-full rounded-2xl bg-emerald-500 px-5 py-4 font-black text-[#07100d] disabled:opacity-50">{busy ? "جاري الدخول..." : purpose === "REGISTRATION" ? "إنشاء أو فتح الملف" : "دخول برقم الهاتف"}</button>
    </form>
  );
}
