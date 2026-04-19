export const getBallStyle = (num) => {
  if (num <= 10) return "from-amber-300 to-amber-500 text-amber-950 shadow-amber-500/30";
  if (num <= 20) return "from-sky-400 to-blue-600 text-white shadow-blue-500/30";
  if (num <= 30) return "from-rose-400 to-red-600 text-white shadow-red-500/30";
  if (num <= 40) return "from-slate-500 to-slate-700 text-white shadow-slate-500/30";
  return "from-emerald-400 to-green-600 text-white shadow-green-500/30";
};

const SIZES = {
  sm: { box: "w-7 h-7", text: "text-[11px]", animate: false },
  md: {
    box: "w-11 h-11 md:w-14 md:h-14",
    text: "text-xl md:text-2xl",
    animate: true,
  },
};

export const Ball = ({ num, isRevealed = true, size = "md" }) => {
  const { box, text, animate } = SIZES[size] ?? SIZES.md;

  if (!isRevealed) {
    return (
      <div
        className={`${box} rounded-full border border-dashed border-slate-700 bg-slate-900/40`}
      />
    );
  }
  return (
    <div
      className={`relative ${box} rounded-full bg-gradient-to-br ${getBallStyle(
        num
      )} shadow-lg flex items-center justify-center ${
        animate ? "animate-ball-in" : ""
      }`}
    >
      <span className="absolute inset-0.5 rounded-full bg-gradient-to-tr from-white/40 via-white/5 to-transparent" />
      <span className={`relative font-num ${text}`}>{num}</span>
    </div>
  );
};
