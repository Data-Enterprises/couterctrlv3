// Hooks
import { useItemCompsCtx } from "../../hooks";

// Utils
import { shorterForms } from "../utils";

interface NothingFoundProps {
  text: string;
  onTry: (text: string) => void;
}

/** A search that found nothing, with shorter forms to try: receipts often cut names down (Folgers is FLGR). */
const NothingFound = ({ text, onTry }: NothingFoundProps) => {
  const { weeks } = useItemCompsCtx();
  const forms = shorterForms(text);
  return (
    <div className="flex-1 min-h-0 flex flex-col items-center gap-1 pt-[72px] px-4 text-center text-content">
      <span className="text-[14px] font-semibold">
        No items named "{text}" sold here in these {weeks} weeks, the {weeks} before or last year
      </span>
      {forms.length > 0 && (
        <>
          <span className="text-[12px]">Receipts often shorten names. Try a shorter form:</span>
          <span className="flex gap-1.5 mt-2">
            {forms.map((f) => (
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
        </>
      )}
    </div>
  );
};

export default NothingFound;
