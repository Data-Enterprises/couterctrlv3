// Hooks
import { useItemCompsCtx } from "../../hooks";
import { useReport, useSideNames, useWeekLoad } from "../../hooks/report";

// Utils
import { figuresOf } from "../utils";

// Components
import Figures from "../../components/Figures";

/** The five figures across the report, for the store picked or the whole group. */
const FigureStrip = () => {
  const { metric } = useItemCompsCtx();
  const { lists } = useReport();
  const load = useWeekLoad();
  const names = useSideNames();

  return (
    <Figures
      help="figures"
      className="border-b border-line_field bg-fill_soft"
      figures={figuresOf(lists, load, metric, names)}
      ready={load.state.now === "in"}
    />
  );
};

export default FigureStrip;
