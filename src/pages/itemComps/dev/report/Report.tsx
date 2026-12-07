// Hooks
import { useItemCompsCtx } from "../hooks";
import { useLoadWeeks } from "../hooks/weeks";

// Components
import Deals from "../deals/Deals";
import Movement from "../movement/Movement";
import StoreList from "../storeList/StoreList";
import Vendors from "../vendors/Vendors";
import FigureStrip from "./components/FigureStrip";
import ListBar from "./components/ListBar";
import LoadNotice from "./components/LoadNotice";
import ReportHeader from "./components/ReportHeader";
import ReportTabs from "./components/ReportTabs";
import WeeksGate from "./components/WeeksGate";

interface ReportProps {
  onOpenSearch: () => void;
}

/** List A against List B: a group's stores on the left, and the store picked, or all of them, on the right. */
const Report = ({ onOpenSearch }: ReportProps) => {
  const { searched, tab } = useItemCompsCtx();
  useLoadWeeks();

  return (
    <div className="w-full p-4 select-none min-h-[calc(100vh-3rem)] max-h-[calc(100vh-3rem)] overflow-hidden">
      <div className="flex gap-4 h-[calc(100vh-5rem)]">
        {searched?.group && <StoreList onOpenSearch={onOpenSearch} />}
        <section className="cc-panel shadow-lg flex-1 min-w-0">
          <ReportHeader onOpenSearch={onOpenSearch} />
          <ListBar />
          <FigureStrip />
          <ReportTabs />
          <LoadNotice />
          {(tab === "movement" || tab === "deals") && <WeeksGate>{tab === "movement" ? <Movement /> : <Deals />}</WeeksGate>}
          {tab === "vendors" && <Vendors />}
        </section>
      </div>
    </div>
  );
};

export default Report;
