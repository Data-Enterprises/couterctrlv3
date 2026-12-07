// Utils
import { SIDE_RULE } from "../../utils";
import { CART_FIGURES } from "../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CartSums } from "../../../../../interfaces/itemComps";

// Components
import ListBadge from "../../../../../components-dev/compare/ListBadge";

interface CartCardProps {
  side: Side;
  name: string;
  sums: CartSums;
}

/** The carts that held one list. */
const CartCard = ({ side, name, sums }: CartCardProps) => (
  <div className="min-w-0 px-4 pt-2.5">
    <div className={`flex items-center gap-1.5 pb-1.5 border-b-2 ${SIDE_RULE[side]}`}>
      <ListBadge side={side} />
      <span className="truncate text-[13px] font-bold text-content">{name}</span>
    </div>
    <div className="grid grid-cols-4 divide-x divide-line_hair pt-2 pb-2.5">
      {CART_FIGURES.map((f) => (
        <div key={f.label} className="text-center">
          <div className="text-[10px] cc-caps-strong">{f.label}</div>
          <div className="mt-0.5 text-[14px] font-bold text-content tabular-nums">{f.of(sums)}</div>
        </div>
      ))}
    </div>
  </div>
);

export default CartCard;
