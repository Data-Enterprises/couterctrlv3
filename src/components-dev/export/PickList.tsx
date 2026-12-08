// Utils
import { PICKED_ROW } from "./utils";

// Interfaces
import type { PickOption } from "./interfaces";

// Components
import PickBox from "./components/PickBox";
import ExportGroup from "./ExportGroup";

interface PickListProps<K extends string> {
  title: string;
  options: PickOption<K>[];
  on: (key: K) => boolean;
  onPick: (key: K) => void;
  /** Only one can be picked. */
  radio?: boolean;
  onAll?: (on: boolean) => void;
  /** Two columns, where the window has the width for it. */
  wide?: boolean;
  /** Long lists, such as stores, scroll inside their card. */
  scroll?: boolean;
}

/** A short list to tick in an export window: a data source, what to group by, columns, days or stores. */
const PickList = <K extends string>({ title, options, on, onPick, radio = false, onAll, wide = false, scroll = false }: PickListProps<K>) => (
  <ExportGroup title={title} onAll={onAll} allOn={options.every((o) => o.disabled || on(o.key))}>
    <div className={`${wide ? "grid grid-cols-2" : ""} ${scroll ? "max-h-[168px] overflow-y-auto thin-scrollbar" : ""}`}>
      {options.map((o) => (
        <label
          key={o.key}
          className={`flex items-center gap-2.5 px-3 py-[7px] ${on(o.key) ? PICKED_ROW : ""} ${
            o.disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
          }`}
        >
          <PickBox small checked={on(o.key)} onChange={() => onPick(o.key)} disabled={o.disabled} radio={radio} />
          <span className="flex-1 min-w-0 text-[13px] leading-tight text-content">{o.label}</span>
          {o.note && <span className="font-mono text-[10.5px] font-semibold text-brand_slate whitespace-nowrap">{o.note}</span>}
        </label>
      ))}
    </div>
  </ExportGroup>
);

export default PickList;
