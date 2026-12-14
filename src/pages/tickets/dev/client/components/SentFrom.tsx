interface SentFromProps {
  /** The page, the store or group, the dates: already without ids. */
  items: string[];
}

/** Where a ticket was sent from, as chips under its facts. Nothing when it says nothing. */
const SentFrom = ({ items }: SentFromProps) => {
  if (items.length === 0) return null;
  return (
    <div className="flex flex-none flex-col gap-1.5 border-b border-brand_line px-5 py-2.5">
      <span className="cc-caps text-[10.5px]">Sent from</span>
      <span className="flex flex-wrap gap-1.5">
        {items.map((item) => (
          <span
            key={item}
            className="rounded border border-brand_line bg-brand_paper px-2 py-0.5 text-[12.5px]"
          >
            {item}
          </span>
        ))}
      </span>
    </div>
  );
};

export default SentFrom;
