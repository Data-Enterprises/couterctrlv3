// Hooks
import { useCartStores } from "../../hooks/carts";

// Utils
import { SIDES } from "../../utils";

// Interfaces
import type { CartMeasure } from "../../interfaces";

// Components
import CartStores from "./CartStores";
import DealBlock from "./DealBlock";

interface CartSlideProps {
  measure: CartMeasure;
}

/** One measure of each list's deal baskets against its regular ones, then the same at every store of a group. */
const CartSlide = ({ measure }: CartSlideProps) => {
  const stores = useCartStores();
  return (
    <>
      <div className="flex-none grid grid-cols-2 gap-7">
        {SIDES.map((side) => (
          <DealBlock key={side} side={side} measure={measure} />
        ))}
      </div>
      {stores && <CartStores measure={measure} stores={stores} />}
    </>
  );
};

export default CartSlide;
