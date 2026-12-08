// Hooks
import { useId } from "react";

// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";
import type { BoxProblem } from "../interfaces";

// Components
import ListBadge from "../../../../components-dev/compare/ListBadge";

interface ListBoxProps {
  side: Side;
  value: string;
  /** How the box was read, when it holds more than one name. */
  note: string;
  placeholder: string;
  /** What was wrong with its last search. */
  problem: BoxProblem | null;
  onChange: (value: string) => void;
  onEnter: () => void;
  /** Puts a shorter form in place of the name that found nothing. */
  onTry: (form: string) => void;
}

/** One list's box on the search card: item names or pasted UPCs, with what went wrong under it. */
const ListBox = ({
  side,
  value,
  note,
  placeholder,
  problem,
  onChange,
  onEnter,
  onTry,
}: ListBoxProps) => {
  const id = useId();
  return (
    <div
      className="flex flex-col gap-1"
      data-help={`list-${side.toLowerCase()}`}
    >
      <div className="flex items-center gap-1.5 text-[13px] font-medium text-content">
        <ListBadge side={side} />
        <label htmlFor={id}>List {side}</label>
        <span className="flex-1 truncate text-right text-[12px]">{note}</span>
      </div>
      {/* A textarea, because an input drops line breaks and would run pasted UPCs together. */}
      <textarea
        id={id}
        rows={1}
        value={value}
        aria-invalid={problem !== null}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          onEnter();
        }}
        placeholder={placeholder}
        className={`h-[38px] resize-none overflow-hidden px-3 py-0 leading-9 rounded-md border bg-custom-white text-sm text-content placeholder:text-brand_placeholder ${
          problem ? "border-brand_danger" : "border-line_strong"
        }`}
      />
      {problem && (
        <div
          role="alert"
          className="px-2.5 py-1.5 rounded-md border border-brand_danger_line bg-brand_danger_bg text-[12px] leading-snug text-content"
        >
          {problem.text}
          {problem.forms && problem.forms.length > 0 && (
            <span className="flex flex-wrap items-center gap-1.5 pt-1 text-content">
              Try
              {problem.forms.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => onTry(f)}
                  className="h-6 px-2.5 rounded-full border border-brand_line_2 hover:border-brand_slate bg-custom-white text-[11.5px] font-semibold"
                >
                  "{f}"
                </button>
              ))}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default ListBox;
