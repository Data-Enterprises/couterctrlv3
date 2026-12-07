// Hooks
import { useItemCompsCtx } from "../hooks";

// Redux
import { setCompWeeks } from "../../../../features/dev/devItemCompsSlice";

// Utils
import { WEEK_CHOICES } from "../utils/weeks";

// Components
import NavySegments from "./NavySegments";

/** 4 wks | 6 wks, in a navy header. */
const WeeksToggle = () => {
  const { dispatch, weeks } = useItemCompsCtx();
  return <NavySegments label="Weeks" help="weeks" options={WEEK_CHOICES} value={weeks} onPick={(w) => dispatch(setCompWeeks(w))} />;
};

export default WeeksToggle;
