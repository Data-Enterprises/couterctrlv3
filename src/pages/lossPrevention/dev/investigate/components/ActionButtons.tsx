// Hooks
import { useToast } from "../../../../../components/toasts/hooks/useToast";

// Utils
import { downloadCsv, rowsToCsv } from "../../../../../utils/csvExport";

// Interfaces
import type { BoardAction } from "../interfaces";

interface ActionButtonsProps {
  actions: BoardAction[];
  onGo: (go: string) => void;
}

/** A list's buttons: copy its text, download it as a CSV, or go to where it came from. */
const ActionButtons = ({ actions, onGo }: ActionButtonsProps) => {
  const toast = useToast();
  const run = (a: BoardAction) => {
    if (a.copy !== undefined) {
      navigator.clipboard
        .writeText(a.copy)
        .then(() => toast.success("Copied"))
        .catch(() => toast.warn("Could not copy"));
    } else if (a.csv) {
      downloadCsv(rowsToCsv(a.csv.head, a.csv.rows), a.csv.name);
    } else if (a.go) {
      onGo(a.go);
    }
  };
  return (
    <span className="flex items-center gap-2 flex-wrap">
      {actions.map((a, i) => (
        <button key={a.label} onClick={() => run(a)} className={`${i === 0 ? "cc-btn-primary" : "cc-btn-outline"} text-[12px] px-3 py-1.5`}>
          {a.label}
        </button>
      ))}
    </span>
  );
};

export default ActionButtons;
