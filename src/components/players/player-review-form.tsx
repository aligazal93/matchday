"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function PlayerReviewForm({ slug, initialRating, initialComment }: { slug: string; initialRating?: number; initialComment?: string }) {
  const router = useRouter();
  const [rating, setRating] = useState(initialRating ?? 0);
  const [comment, setComment] = useState(initialComment ?? "");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!rating) return toast.error("اختر تقييمًا من 1 إلى 10");
    setBusy(true);
    const response = await fetch(`/api/players/${slug}/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, comment }),
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) return toast.error(data.error);
    toast.success(initialRating ? "تم تحديث تقييمك بسرية" : "تم حفظ تقييمك بسرية");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="rounded-3xl border border-emerald-400/20 bg-emerald-400/[.04] p-6">
      <div className="flex items-start justify-between gap-4">
        <div><h2 className="text-xl font-black">قيّم هذا اللاعب</h2><p className="mt-1 text-xs leading-6 text-white/45">التقييم والتعليق مجهولان تمامًا أمام اللاعبين.</p></div>
        {initialRating && <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs text-emerald-300">سبق أن قيّمت</span>}
      </div>
      <div className="mt-5 grid grid-cols-5 gap-2 sm:grid-cols-10" dir="ltr">
        {Array.from({ length: 10 }, (_, index) => index + 1).map((value) => <button type="button" key={value} onClick={() => setRating(value)} className={`aspect-square rounded-xl border text-sm font-black transition ${rating === value ? "border-emerald-400 bg-emerald-400 text-[#07100d]" : "border-white/10 bg-white/5 hover:border-emerald-400/50"}`}>{value}</button>)}
      </div>
      <textarea value={comment} onChange={(event) => setComment(event.target.value)} maxLength={500} rows={4} placeholder="اكتب تعليقًا موضوعيًا عن أداء اللاعب (اختياري)" className="mt-4 w-full resize-none rounded-2xl border border-white/10 bg-black/20 p-4 outline-none placeholder:text-white/25 focus:border-emerald-400" />
      <div className="mt-3 flex items-center justify-between gap-4"><p className="text-xs text-white/30">{comment.length}/500</p><button disabled={busy || !rating} className="rounded-xl bg-emerald-400 px-5 py-3 text-sm font-black text-[#07100d] disabled:opacity-40">{busy ? "جاري الحفظ..." : initialRating ? "تحديث التقييم" : "إرسال التقييم"}</button></div>
    </form>
  );
}
