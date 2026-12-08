// Interfaces
import type { NotebookStep } from "./interfaces";

// Components
import Bar from "../skeleton/Bar";

interface NotebookTabsProps<K extends string> {
  steps: NotebookStep<K>[];
  tab: K;
  onTab: (k: K) => void;
}

/** A notebook's steps as tabs, each showing its conclusion once it has one, or a waiting bar until then. */
const NotebookTabs = <K extends string>({ steps, tab, onTab }: NotebookTabsProps<K>) => (
  <div
    data-help="tabs"
    className="flex-shrink-0 grid grid-cols-4 border-b border-brand_navy/15 animate-nb-drop motion-reduce:animate-none"
    style={{ animationDelay: "70ms" }}
  >
    {steps.map((t) => {
      const waiting = t.answer === null;
      const on = tab === t.key;
      return (
        <button
          key={t.key}
          onClick={() => onTab(t.key)}
          aria-current={on}
          className={`text-left px-4 py-2 border-b-2 transition-colors min-w-0 ${
            on ? "border-brand_navy bg-custom-white" : "border-transparent hover:bg-fill_soft"
          }`}
        >
          <span className="flex items-center gap-2">
            {/* Ready or not, without spending a numeral on it. */}
            <span
              className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                waiting ? "border border-content/40" : on ? "bg-brand_navy" : "bg-content/40"
              }`}
            />
            <span className="text-[13.5px] font-bold text-content">{t.title}</span>
          </span>
          {waiting ? (
            <span className="block mt-1.5 mb-1 pl-[15px]">
              <Bar w="72%" h={10} />
            </span>
          ) : (
            <span className="block text-[12px] mt-0.5 truncate text-content/95">{t.answer}</span>
          )}
        </button>
      );
    })}
  </div>
);

export default NotebookTabs;
