// Interfaces
import type { ReceiptRef } from "../../interfaces";
import type { Slide } from "../interfaces";

// Components
import EvidenceBlock from "./EvidenceBlock";

interface SlideBodyProps {
  slide: Slide;
  onReceipt: (r: ReceiptRef) => void;
  onGo: (go: string) => void;
}

/** One slide: its claim in bold with the lighter line under it, then its evidence top to bottom, the last taking the height left. */
const SlideBody = ({ slide, onReceipt, onGo }: SlideBodyProps) => (
  <div className="h-full min-h-0 flex flex-col gap-4 min-w-0">
    {slide.claim && (
      <p className="text-[15px] font-semibold leading-snug text-content">
        {slide.claim}
        {slide.sub && <span className="block mt-0.5 text-[13px] font-normal text-content/95">{slide.sub}</span>}
      </p>
    )}
    {slide.blocks.map((b, i) => (
      <div key={`${b.kind}-${i}`} className={i === slide.blocks.length - 1 ? "flex-1 min-h-0 flex flex-col" : "flex-none"}>
        <EvidenceBlock block={b} onReceipt={onReceipt} onGo={onGo} />
      </div>
    ))}
    {slide.blocks.length === 0 && <p className="text-[13px] text-content/95">Nothing to show here this week.</p>}
  </div>
);

export default SlideBody;
