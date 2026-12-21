interface ShowAllButtonProps {
  total: number;
  all: boolean;
  onToggle: () => void;
}

/** Opens a sub dept list past its first few, and shuts it again. */
const ShowAllButton = ({ total, all, onToggle }: ShowAllButtonProps) => (
  <button
    type="button"
    onClick={onToggle}
    className="mt-1 px-2 text-[12px] underline underline-offset-2 cc-muted-link"
  >
    {all ? "Show fewer" : `Show all ${total} sub depts`}
  </button>
);

export default ShowAllButton;
