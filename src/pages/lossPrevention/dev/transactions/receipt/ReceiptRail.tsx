// Hooks
import { useToast } from "../../../../../components/toasts/hooks/useToast";
import { useLossPreventionCtx } from "../../hooks";
import { useReceipt } from "../hooks";

// API
import { emailTransaction } from "../../../../../api/lossPrevention";

// Utils
import { formatDateSimple } from "../../../../../utils";
import { exportData } from "../../../../../utils/export";
import { reasonOf } from "../../../../../utils/serverError";
import { RAIL_ICON_BUTTON } from "../utils";

// Interfaces
import type { TxRow } from "../interfaces";

// Components
import LoadingIndicator from "../../../../../components-dev/loading/LoadingIndicator";
import ReceiptPaper from "./components/ReceiptPaper";
import { ArrowDownTrayIcon, EnvelopeIcon, XMarkIcon } from "@heroicons/react/20/solid";

interface ReceiptRailProps {
  row: TxRow;
  storeId: number;
  storeName: string;
  onClose: () => void;
}

/** The receipt rail: the receipt itself slides over the list, the whole transaction, with Email and CSV beside the close button. */
const ReceiptRail = ({ row, storeId, storeName, onClose }: ReceiptRailProps) => {
  const toast = useToast();
  const { url, token } = useLossPreventionCtx();
  const { lines, loading, error } = useReceipt(row.saleId, row.saleDate, storeId);

  const email = () =>
    emailTransaction(url, token, row.saleId)
      .then((resp) => (resp.data.error === 0 ? toast.success("Receipt emailed to you") : toast.warn(resp.data.msg)))
      .catch((err) => toast.error(reasonOf(err)));
  const csv = () =>
    exportData(
      lines,
      [
        { headerName: "Sale Date", field: "sale_date" },
        { headerName: "Register", field: "terminal" },
        { headerName: "Product Code", field: "product_code" },
        { headerName: "Product Description", field: "product_description" },
        { headerName: "Quantity", field: "qty" },
        { headerName: "Net Sales", field: "net_sales" },
        { headerName: "Sale Type", field: "sale_type" },
      ],
      `receipt_${row.number}`,
    );

  return (
    <div className="absolute top-0 right-0 bottom-0 w-[520px] max-w-full bg-brand_paper border-l-2 border-brand_navy/25 shadow-lg flex flex-col z-10">
      <div className="flex items-center gap-2 px-3.5 py-2.5 bg-custom-white border-b border-brand_navy/15 flex-shrink-0">
        <span className="flex-1 min-w-0 flex flex-col">
          <span className="text-[14px] font-bold text-content">Trans #{row.number}</span>
          <span className="text-[12px] text-content/95 truncate">
            {row.type} | {row.lane} | {row.cashier}
          </span>
        </span>
        <button aria-label="Email this receipt" onClick={email} className={RAIL_ICON_BUTTON}>
          <EnvelopeIcon className="w-4 h-4" />
        </button>
        <button aria-label="Download CSV" onClick={csv} disabled={!lines.length} className={RAIL_ICON_BUTTON}>
          <ArrowDownTrayIcon className="w-4 h-4" />
        </button>
        <button aria-label="Close receipt" onClick={onClose} className={RAIL_ICON_BUTTON}>
          <XMarkIcon className="w-4 h-4" />
        </button>
      </div>
      <div className="cc-scroll">
        {error ? (
          <div className="cc-notice text-[12px] m-4">{error}</div>
        ) : loading ? (
          <div className="relative w-full h-40">
            <LoadingIndicator message="Reading the receipt" />
          </div>
        ) : (
          <ReceiptPaper lines={lines} storeName={storeName} when={`${formatDateSimple(row.saleDate)} | ${row.when}`} />
        )}
      </div>
    </div>
  );
};

export default ReceiptRail;
