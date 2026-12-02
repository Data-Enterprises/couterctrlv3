// Hooks
import { useToast } from "../../../../../components/toasts/hooks/useToast";
import { useLossPreventionCtx, useSlideRail } from "../../hooks";
import { useReceipt } from "../hooks";

// API
import { emailTransaction } from "../../../../../api/lossPrevention";

// Utils
import { formatDateSimple } from "../../../../../utils";
import { exportData } from "../../../../../utils/export";
import { reasonOf } from "../../../../../utils/serverError";
import { weekdayOf } from "../../utils/days";
import { RAIL_ICON_BUTTON } from "../utils";

// Interfaces
import type { ReceiptRef } from "../../interfaces";

// Components
import LoadingIndicator from "../../../../../components-dev/loading/LoadingIndicator";
import ReceiptPaper from "./components/ReceiptPaper";
import { ArrowDownTrayIcon, EnvelopeIcon, XMarkIcon } from "@heroicons/react/20/solid";

interface ReceiptRailProps {
  receipt: ReceiptRef;
  storeId: number;
  storeName: string;
  onClose: () => void;
}

/** The receipt rail: the receipt itself slides in over the store panel, under its header, the whole transaction, with Email, CSV and close at its top right. */
const ReceiptRail = ({ receipt: row, storeId, storeName, onClose }: ReceiptRailProps) => {
  const toast = useToast();
  const { url, token } = useLossPreventionCtx();
  const { lines, loading, error } = useReceipt(row.saleId, row.saleDate, storeId);
  const { shown, close } = useSlideRail(onClose);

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

  const actions = (
    <span className="flex items-center gap-2 flex-shrink-0">
      <button aria-label="Email this receipt" onClick={email} className={RAIL_ICON_BUTTON}>
        <EnvelopeIcon className="w-4 h-4" />
      </button>
      <button aria-label="Download CSV" onClick={csv} disabled={!lines.length} className={RAIL_ICON_BUTTON}>
        <ArrowDownTrayIcon className="w-4 h-4" />
      </button>
      <button aria-label="Close receipt" onClick={close} className={RAIL_ICON_BUTTON}>
        <XMarkIcon className="w-4 h-4" />
      </button>
    </span>
  );

  return (
    <div
      className={`absolute top-0 right-0 bottom-0 w-[520px] max-w-full bg-brand_paper border-l-2 border-brand_navy/25 shadow-rail flex flex-col z-30 transition-transform duration-200 ease-out motion-reduce:transition-none ${
        shown ? "translate-x-0" : "translate-x-full"
      }`}
    >
      <div className="cc-scroll">
        {error || loading ? (
          <div className="flex flex-col gap-3 px-6 py-5">
            <div className="flex justify-end">{actions}</div>
            {error ? (
              <div className="cc-notice text-[12px]">{error}</div>
            ) : (
              <div className="relative w-full h-40">
                <LoadingIndicator message="Reading the receipt" />
              </div>
            )}
          </div>
        ) : (
          <ReceiptPaper
            lines={lines}
            storeName={storeName}
            number={row.number}
            date={formatDateSimple(row.saleDate)}
            day={weekdayOf(row.saleDate).slice(0, 3)}
            actions={actions}
          />
        )}
      </div>
    </div>
  );
};

export default ReceiptRail;
