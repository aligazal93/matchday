import Link from "next/link";

const teams = [
  { name: "فريق الساحر", code: "SAH", color: "from-emerald-400 to-emerald-700" },
  { name: "فريق كوتو", code: "KOT", color: "from-amber-300 to-orange-600" },
];

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#07100d] px-5 py-10 text-white sm:px-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(16,185,129,.18),transparent_32%),radial-gradient(circle_at_85%_80%,rgba(245,158,11,.12),transparent_30%)]" />
      <div className="relative mx-auto flex min-h-[calc(100vh-5rem)] max-w-6xl flex-col">
        <header className="flex items-center justify-between border-b border-white/10 pb-6">
          <div>
            <p className="text-xs font-bold tracking-[0.28em] text-emerald-400">LIFA</p>
            <h1 className="text-xl font-black"> مباراة الساحر و كـوتو </h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-3"><Link href="/players" className="rounded-full border border-white/10 px-4 py-2 text-xs font-bold transition hover:border-emerald-400/40">اللاعبون</Link><Link href="/login" className="rounded-full bg-emerald-400 px-4 py-2 text-xs font-black text-[#07100d]">دخول اللاعبين</Link><span className="hidden rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-xs text-emerald-200 sm:inline">2027</span></div>
        </header>

        <section className="grid flex-1 items-center gap-12 py-14 lg:grid-cols-[1.1fr_.9fr]">
          <div>
            <p className="mb-4 text-sm font-bold text-emerald-400">المنافسة تبدأ من هنا</p>
            <h2 className="max-w-3xl text-5xl font-black leading-[1.2] sm:text-7xl">كل مباراة لها <span className="text-emerald-400">حكاية.</span></h2>
            <p className="mt-7 max-w-2xl text-lg leading-9 text-white/65">منصة احترافية لإدارة المباريات والحجوزات والإحصائيات، بقرارات رياضية عادلة مبنية على البيانات.</p>
            <div className="mt-10 rounded-2xl border border-white/10 bg-white/[.04] p-5 text-sm leading-7 text-white/60 backdrop-blur">
              تُدار المنافسة بالكامل بواسطة الذكاء الاصطناعي، لضمان العدالة والحيادية وتكافؤ الفرص بين جميع اللاعبين. القرارات الرياضية المعتمدة نهائية، ويجب على جميع اللاعبين احترامها     .
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/[.04] p-6 shadow-2xl backdrop-blur-sm">
            <div className="mb-7 flex items-center justify-between">
              <div><p className="text-xs text-white/40">المواجهة الدائمة</p><h3 className="mt-1 font-bold">قمة LiFA</h3></div>
              <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-white/50">قريبًا</span>
            </div>
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
              {teams.map((team, index) => (
                <div key={team.code} className={index === 1 ? "order-3 text-center" : "text-center"}>
                  <div className={`mx-auto grid size-24 place-items-center rounded-3xl bg-gradient-to-br ${team.color} text-2xl font-black shadow-xl`}>{team.code}</div>
                  <p className="mt-4 font-bold">{team.name}</p>
                </div>
              ))}
              <div className="order-2 text-center"><p className="text-3xl font-black text-white/25">VS</p></div>
            </div>
            <div className="mt-8 rounded-2xl bg-black/20 px-5 py-4 text-center text-sm text-white/50">سيتم الإعلان عن المباراة القادمة بعد اعتماد الموعد</div>
          </div>
        </section>
      </div>
    </main>
  );
}
