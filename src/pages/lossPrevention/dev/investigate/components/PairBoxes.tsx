interface PairBoxesProps {
  boxes: { title: string; tone: "mine" | "theirs"; stats: { label: string; value: string; hot?: boolean }[] }[];
}

/** Two boxes side by side, one per store or person, each with its figures: the same figures in the same order. */
const PairBoxes = ({ boxes }: PairBoxesProps) => (
  <div className={`grid gap-3 ${boxes.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
    {boxes.map((b) => (
      <div key={b.title} className="rounded-md bg-bkg px-3.5 py-2.5 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${b.tone === "mine" ? "bg-store_open" : "bg-store_compare"}`} />
          <span className="text-[12px] font-bold text-content truncate">{b.title}</span>
        </div>
        <div className="mt-2 flex gap-5 flex-wrap">
          {b.stats.map((s) => (
            <span key={s.label} className="flex flex-col min-w-0">
              <span className="cc-caps text-[10px]">{s.label}</span>
              <span className={`text-[15px] font-bold tabular-nums ${s.hot ? "text-delta_negative_text" : "text-content"}`}>{s.value}</span>
            </span>
          ))}
        </div>
      </div>
    ))}
  </div>
);

export default PairBoxes;
