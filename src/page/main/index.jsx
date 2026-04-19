import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Ball } from "../../components/Ball";
import { getLottoSets, getWeightedLottoSets } from "../../lottoNumbers";
import { LOTTO_FREQUENCY, TOTAL_ROUNDS } from "../../data/lottoFrequency";

const LEGEND = [
  { label: "1–10", color: "from-amber-300 to-amber-500" },
  { label: "11–20", color: "from-sky-400 to-blue-600" },
  { label: "21–30", color: "from-rose-400 to-red-600" },
  { label: "31–40", color: "from-slate-500 to-slate-700" },
  { label: "41–45", color: "from-emerald-400 to-green-600" },
];

const TABS = [
  { id: "random", label: "랜덤 추첨", desc: "완전 무작위" },
  { id: "weighted", label: "빈도 기반", desc: `1~${TOTAL_ROUNDS}회차 통계` },
];

const REVEAL_INTERVAL = 110;

export default function MainPage() {
  const [tab, setTab] = useState("random");
  const [sets, setSets] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [numSets, setNumSets] = useState(5);
  const cancelledRef = useRef(false);

  useEffect(
    () => () => {
      cancelledRef.current = true;
    },
    []
  );

  useEffect(() => {
    cancelledRef.current = true;
    setSets([]);
    setIsDrawing(false);
    cancelledRef.current = false;
  }, [tab]);

  const { topNumbers, bottomNumbers } = useMemo(() => {
    const ranked = Object.entries(LOTTO_FREQUENCY)
      .map(([num, count]) => ({ num: Number(num), count }))
      .sort((a, b) => b.count - a.count);
    return {
      topNumbers: ranked.slice(0, 10),
      bottomNumbers: ranked.slice(-10).reverse(),
    };
  }, []);

  const draw = useCallback(async () => {
    setIsDrawing(true);
    cancelledRef.current = false;

    const newSets =
      tab === "weighted"
        ? getWeightedLottoSets(numSets, LOTTO_FREQUENCY)
        : getLottoSets(numSets);

    setSets(newSets.map((s) => ({ ...s, revealed: 0 })));

    for (let i = 0; i < newSets.length; i++) {
      for (let j = 1; j <= 7; j++) {
        await new Promise((r) => setTimeout(r, REVEAL_INTERVAL));
        if (cancelledRef.current) return;
        setSets((prev) =>
          prev.map((s, idx) => (idx === i ? { ...s, revealed: j } : s))
        );
      }
    }
    setIsDrawing(false);
  }, [tab, numSets]);

  const activeTab = TABS.find((t) => t.id === tab);

  return (
    <div className="relative min-h-screen bg-slate-950 text-stone-100 font-body overflow-hidden">
      <div className="glow absolute inset-0 pointer-events-none" />
      <div className="grain absolute inset-0 pointer-events-none" />

      <div className="relative max-w-3xl mx-auto px-6 py-12 md:py-16">
        <header className="mb-12 flex items-end justify-between border-b border-slate-800 pb-8">
          <div>
            <div className="text-[10px] md:text-xs tracking-widest text-amber-200/70 uppercase mb-3">
              — CREATEDATE 2026-04-19 —
            </div>
            <h1 className="font-display text-5xl md:text-6xl font-light text-stone-100 leading-none">
               <span className="italic text-amber-200">로또 추첨 ^^</span>
            </h1>
          </div>
          <div className="text-right hidden sm:block">
            <div className="font-num text-2xl text-slate-300">1 / 8,145,060</div>
            <div className="text-[10px] tracking-widest text-slate-500 uppercase mt-1">
              1등 확률
            </div>
          </div>
        </header>

        {/* Tabs */}
        <div className="mb-8 flex items-end gap-1 border-b border-slate-800">
          {TABS.map((t) => {
            const active = t.id === tab;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`relative px-5 py-3 text-sm transition-colors ${
                  active ? "text-amber-200" : "text-slate-500 hover:text-slate-300"
                }`}
              >
                <span className="font-display italic">{t.label}</span>
                <span className="ml-2 text-[10px] tracking-widest uppercase text-slate-600">
                  {t.desc}
                </span>
                {active && (
                  <span className="absolute left-0 right-0 -bottom-px h-0.5 bg-amber-200" />
                )}
              </button>
            );
          })}
        </div>

        {tab === "weighted" && (
          <div className="mb-8 rounded-xl border border-slate-800 bg-slate-900/50 p-4 md:p-5">
            <div className="flex items-baseline justify-between mb-4">
              <div className="text-[11px] tracking-widest uppercase text-slate-500">
                번호별 누적 출현
              </div>
              <div className="text-[10px] text-slate-600">
                1~{TOTAL_ROUNDS}회차
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <div className="text-[10px] tracking-widest uppercase text-amber-200/70 mb-3">
                  ▲ 자주 나온 TOP 10
                </div>
                <div className="flex gap-3 flex-wrap">
                  {topNumbers.map(({ num, count }) => (
                    <div
                      key={num}
                      className="flex flex-col items-center gap-1"
                    >
                      <Ball num={num} size="sm" />
                      <span className="text-[10px] text-slate-500 font-num">
                        {count}회
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[10px] tracking-widest uppercase text-slate-400/70 mb-3">
                  ▼ 적게 나온 BOTTOM 10
                </div>
                <div className="flex gap-3 flex-wrap">
                  {bottomNumbers.map(({ num, count }) => (
                    <div
                      key={num}
                      className="flex flex-col items-center gap-1 opacity-70"
                    >
                      <Ball num={num} size="sm" />
                      <span className="text-[10px] text-slate-500 font-num">
                        {count}회
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* <div className="mt-5 pt-4 border-t border-slate-800/80 text-[11px] text-slate-600 leading-relaxed">
              1~{TOTAL_ROUNDS}회 누적 출현 횟수에{" "}
              <code className="font-num">(freq+1)⁸</code> 가중치를 적용해 6개 +
              보너스 1개를 중복 없이 추출합니다. 최다 34번이 최소 9번보다 약
              7.6배 자주 뽑히도록 증폭했습니다. 재미 요소일 뿐, 실제 당첨 확률엔
              영향을 주지 않습니다.
            </div> */}
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10">
          <div className="flex items-center gap-3">
            <span className="text-xs tracking-widest uppercase text-slate-500">
              게임 수
            </span>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  onClick={() => setNumSets(n)}
                  disabled={isDrawing}
                  className={`w-9 h-9 rounded-full text-sm font-num transition-all ${
                    numSets === n
                      ? "bg-amber-200 text-slate-950 shadow-md shadow-amber-200/20"
                      : "bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={draw}
            disabled={isDrawing}
            className="group relative self-start sm:self-auto px-7 py-3 bg-amber-200 text-slate-950 rounded-full font-medium tracking-wide hover:bg-amber-100 disabled:opacity-60 disabled:cursor-not-allowed transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-amber-200/20"
          >
            {isDrawing ? "추첨 중…" : sets.length ? "다시 뽑기" : "번호 뽑기"}
            <span className="ml-2 inline-block group-hover:translate-x-1 transition-transform">
              →
            </span>
          </button>
        </div>

        <div className="space-y-3 mb-12">
          {sets.length === 0 ? (
            <div className="border border-dashed border-slate-800 rounded-2xl p-16 text-center">
              <div className="font-display italic text-slate-600 text-lg">
                {activeTab.label} 대기 중…
              </div>
              <div className="text-slate-700 text-xs mt-2 tracking-widest uppercase">
                Press draw to begin
              </div>
            </div>
          ) : (
            sets.map((set, i) => (
              <div
                key={i}
                className="bg-gradient-to-r from-slate-900 to-slate-900/40 border border-slate-800 rounded-2xl p-4 md:p-5 flex items-center gap-3 md:gap-5"
              >
                <div className="font-num text-slate-500 text-sm w-8 shrink-0">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div className="flex-1 flex items-center gap-1.5 md:gap-3 flex-wrap">
                  {set.main.map((n, idx) => (
                    <Ball key={idx} num={n} isRevealed={set.revealed > idx} />
                  ))}
                  <div className="text-slate-600 mx-0.5 md:mx-1 text-2xl font-light">
                    +
                  </div>
                  <Ball num={set.bonus} isRevealed={set.revealed > 6} />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="flex items-center gap-3 md:gap-5 text-xs text-slate-500 flex-wrap">
          <span className="tracking-widest uppercase">구간</span>
          {LEGEND.map(({ label, color }) => (
            <div key={label} className="flex items-center gap-2">
              <span
                className={`w-2.5 h-2.5 rounded-full bg-gradient-to-br ${color}`}
              />
              <span className="font-num tracking-wider">{label}</span>
            </div>
          ))}
        </div>

        <footer className="mt-16 text-center text-[10px] tracking-widest text-slate-700 uppercase">
          KANGIN^^
        </footer>
      </div>
    </div>
  );
}
