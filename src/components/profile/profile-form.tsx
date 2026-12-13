"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type Initial = { fullName?: string; nickname?: string; imageUrl?: string | null; preferredPosition?: string; secondaryPosition?: string | null; shirtNumber?: number };
const positions = [["GOALKEEPER", "حارس مرمى"], ["DEFENDER", "مدافع"], ["MIDFIELDER", "وسط"], ["FORWARD", "مهاجم"]];
const fallbackImage = "https://images.unsplash.com/photo-1526232761682-d26e03ac148e?w=400";

export function ProfileForm({ initial = {} }: { initial?: Initial }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState(initial.imageUrl ?? fallbackImage);

  async function uploadImage(file?: File) {
    if (!file) return;
    setUploading(true);
    const form = new FormData();
    form.set("file", file);
    const response = await fetch("/api/uploads/profile-image", { method: "POST", body: form });
    const data = await response.json();
    setUploading(false);
    if (!response.ok) return toast.error(data.error);
    setImageUrl(data.imageUrl);
    toast.success("تم رفع الصورة، اضغط حفظ الملف لتأكيدها");
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const body: Record<string, string | null> = Object.fromEntries(Array.from(form.entries()).map(([key, value]) => [key, String(value)]));
    body.secondaryPosition ||= null;
    const response = await fetch("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) return toast.error(data.error);
    toast.success("تم حفظ الملف الشخصي");
    router.push("/profile");
    router.refresh();
  }

  const field = "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-emerald-400";
  return (
    <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2 flex flex-col items-center gap-5 rounded-3xl border border-white/10 bg-black/15 p-5 sm:flex-row">
        <div className="relative size-28 shrink-0 overflow-hidden rounded-3xl border border-white/10 bg-white/5"><Image src={imageUrl} alt="معاينة الصورة الشخصية" fill sizes="112px" className="object-cover" unoptimized /></div>
        <div className="flex-1 text-center sm:text-right"><p className="font-black">الصورة الشخصية</p><p className="mt-1 text-xs leading-6 text-white/40">JPG أو PNG أو WebP، وبحد أقصى 5 ميجابايت.</p><label className={`mt-4 inline-flex cursor-pointer rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm font-bold text-emerald-300 transition hover:bg-emerald-400/15 ${uploading ? "pointer-events-none opacity-50" : ""}`}><input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => uploadImage(event.target.files?.[0])} />{uploading ? "جاري رفع الصورة..." : "اختيار صورة من الجهاز"}</label></div>
        <input type="hidden" name="imageUrl" value={imageUrl} />
      </div>
      <label><span className="mb-2 block text-sm text-white/60">الاسم الكامل</span><input name="fullName" defaultValue={initial.fullName} required className={field} /></label>
      <label><span className="mb-2 block text-sm text-white/60">اسم الشهرة</span><input name="nickname" defaultValue={initial.nickname} required className={field} /></label>
      <label><span className="mb-2 block text-sm text-white/60">المركز الأساسي</span><select name="preferredPosition" defaultValue={initial.preferredPosition ?? "MIDFIELDER"} className={field}>{positions.map(([value,label]) => <option className="bg-[#07100d]" value={value} key={value}>{label}</option>)}</select></label>
      <label><span className="mb-2 block text-sm text-white/60">المركز الثانوي</span><select name="secondaryPosition" defaultValue={initial.secondaryPosition ?? ""} className={field}><option className="bg-[#07100d]" value="">بدون</option>{positions.map(([value,label]) => <option className="bg-[#07100d]" value={value} key={value}>{label}</option>)}</select></label>
      <label><span className="mb-2 block text-sm text-white/60">رقم القميص</span><input name="shirtNumber" type="number" min="1" max="99" defaultValue={initial.shirtNumber ?? 10} required className={field} /></label>
      <button disabled={busy || uploading} className="self-end rounded-xl bg-emerald-500 px-5 py-3 font-black text-[#07100d] disabled:opacity-50">{busy ? "جاري الحفظ..." : "حفظ الملف"}</button>
    </form>
  );
}
