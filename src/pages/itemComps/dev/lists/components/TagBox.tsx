// Interfaces
import type { ItemTag } from "../interfaces";

// Components
import Checkbox from "../../../../../components-dev/Checkbox";

interface TagBoxProps {
  tag: ItemTag;
  /** Ticks all of its items in or out. */
  onTick: (on: boolean) => void;
}

/** A tag over a list's items: a click leaves all of its items out, and another puts them back. */
const TagBox = ({ tag: { name, total, on }, onTick }: TagBoxProps) => (
  <Checkbox
    checked={on === total}
    mixed={on > 0 && on < total}
    onChange={() => onTick(on === 0)}
    label={
      <span className="flex items-center gap-1.5 text-[12px] text-content">
        <span className={`font-semibold ${on ? "" : "line-through"}`}>
          {name}
        </span>{" "}
        <span className="tabular-nums">
          {on > 0 && on < total ? `${on} of ${total}` : total}
        </span>
      </span>
    }
    className={`h-[26px] px-2 rounded-md border ${
      on
        ? "border-brand_line_2 hover:border-brand_slate bg-custom-white"
        : "border-line_field bg-fill_muted"
    }`}
  />
);

export default TagBox;
