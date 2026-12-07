// Interfaces
import type { Check } from "../interfaces";

// Components
import { CheckIcon, XMarkIcon } from "@heroicons/react/20/solid";

interface CheckTileProps {
  check: Check;
}

/** One check on the Summary: the question, and the answer with what it rests on; red points somewhere to look, green rules it out. */
const CheckTile = ({ check }: CheckTileProps) => {
  const look = check.state === "look";
  return (
    <div className={`flex items-center gap-2.5 rounded-md px-3 py-2 min-w-0 ${look ? "bg-severity_critical_bg text-severity_critical_text" : "bg-severity_healthy_bg text-severity_healthy_text"}`}>
      <span className={`w-[17px] h-[17px] flex-none rounded-full flex items-center justify-center text-custom-white ${look ? "bg-red-500" : "bg-emerald-500"}`}>
        {look ? <XMarkIcon className="w-3 h-3" /> : <CheckIcon className="w-3 h-3" />}
      </span>
      <span className="min-w-0">
        <span className="block text-[10px] font-bold uppercase tracking-wide leading-tight">{check.q}</span>
        <span className="block text-[12.5px] font-semibold mt-1 leading-tight truncate" title={check.a}>
          {check.a}
        </span>
      </span>
    </div>
  );
};

export default CheckTile;
