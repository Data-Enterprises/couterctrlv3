// Hooks
import { useCartStores } from "../../hooks/carts";

// Interfaces
import type { CartMeasure } from "../../interfaces";

// Components
import CartStores from "./CartStores";
import DealTable from "./DealTable";

interface CartSlideProps {
  measure: CartMeasure;
}

/** One measure of each list's deal baskets against its regular ones, then the same at every store of a group. */
const CartSlide = ({ measure }: CartSlideProps) => {
  const stores = useCartStores();
  return (
    <>
      <DealTable measure={measure} />
      {stores && <CartStores measure={measure} stores={stores} />}
    </>
  );
};

export default CartSlide;
