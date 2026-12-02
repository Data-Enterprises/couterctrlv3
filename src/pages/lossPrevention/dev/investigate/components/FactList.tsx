interface FactListProps {
  intro?: string;
  rows: { k: string; v: string }[];
}

/** Short facts, a name and what it found, one to a line. */
const FactList = ({ intro, rows }: FactListProps) => (
  <div className="flex flex-col gap-2 min-w-0">
    {intro && <p className="text-[13px] leading-snug text-content">{intro}</p>}
    {rows.map((r) => (
      <div key={r.k} className="grid grid-cols-[150px_minmax(0,1fr)] gap-3 py-1.5 border-b border-line_hair last:border-b-0">
        <span className="text-[12.5px] font-bold text-content">{r.k}</span>
        <span className="text-[12.5px] text-content">{r.v}</span>
      </div>
    ))}
  </div>
);

export default FactList;
