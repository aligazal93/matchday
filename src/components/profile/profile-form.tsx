"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type Initial = { fullName?: string; nickname?: string; imageUrl?: string | null; preferredPosition?: string; secondaryPosition?: string | null; shirtNumber?: number };
const positions = [["GOALKEEPER", "حارس مرمى"], ["DEFENDER", "مدافع"], ["MIDFIELDER", "وسط"], ["FORWARD", "مهاجم"]];

export function ProfileForm({ initial = {} }: { initial?: Initial }) {
  const router = useRouter(); const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); const form = new FormData(event.currentTarget);
    const body: Record<string, string | null> = Object.fromEntries(Array.from(form.entries()).map(([key, value]) => [key, String(value)])); body.secondaryPosition ||= null;
    const response = await fetch("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); const data = await response.json(); setBusy(false);
    if (!response.ok) return toast.error(data.error); toast.success("تم حفظ الملف الشخصي"); router.push("/profile"); router.refresh();
  }
  const field = "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-emerald-400";
  return <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2"><label><span className="mb-2 block text-sm text-white/60">الاسم الكامل</span><input name="fullName" defaultValue={initial.fullName} required className={field} /></label><label><span className="mb-2 block text-sm text-white/60">اسم الشهرة</span><input name="nickname" defaultValue={initial.nickname} required className={field} /></label><label className="sm:col-span-2"><span className="mb-2 block text-sm text-white/60">رابط الصورة الشخصية</span><input name="imageUrl" type="url" defaultValue={initial.imageUrl ?? "https://images.unsplash.com/photo-1526232761682-d26e03ac148e?w=400"} required dir="ltr" className={field} /></label><label><span className="mb-2 block text-sm text-white/60">المركز الأساسي</span><select name="preferredPosition" defaultValue={initial.preferredPosition ?? "MIDFIELDER"} className={field}>{positions.map(([value,label]) => <option className="bg-[#07100d]" value={value} key={value}>{label}</option>)}</select></label><label><span className="mb-2 block text-sm text-white/60">المركز الثانوي</span><select name="secondaryPosition" defaultValue={initial.secondaryPosition ?? ""} className={field}><option className="bg-[#07100d]" value="">بدون</option>{positions.map(([value,label]) => <option className="bg-[#07100d]" value={value} key={value}>{label}</option>)}</select></label><label><span className="mb-2 block text-sm text-white/60">رقم القميص</span><input name="shirtNumber" type="number" min="1" max="99" defaultValue={initial.shirtNumber ?? 10} required className={field} /></label><button disabled={busy} className="self-end rounded-xl bg-emerald-500 px-5 py-3 font-black text-[#07100d] disabled:opacity-50">{busy ? "جاري الحفظ..." : "حفظ الملف"}</button></form>;
}
