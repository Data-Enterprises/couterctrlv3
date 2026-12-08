// Components
import BasketsCard from "./components/BasketsCard";
import DealsCard from "./components/DealsCard";
import MovementCard from "./components/MovementCard";
import VendorsCard from "./components/VendorsCard";

/**
 * Each tab's answer on one screen, laid out as Sales' Summary is: three cards, then
 * Movement across the rest of the height. Each fills in as its own data arrives.
 */
const Summary = () => (
  <div className="cc-scroll flex flex-col p-3" data-help="summary">
    <div className="flex-1 grid gap-3 grid-cols-3 grid-rows-[auto_minmax(min-content,1fr)]">
      <DealsCard />
      <BasketsCard />
      <VendorsCard />
      <MovementCard />
    </div>
  </div>
);

export default Summary;
