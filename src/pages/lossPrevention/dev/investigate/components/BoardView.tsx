// Hooks
import { useState } from "react";

// Interfaces
import type { ReceiptRef } from "../../interfaces";
import type { Board } from "../interfaces";

// Components
import Carousel from "../../../../../components-dev/Carousel";
import FindingCard from "./FindingCard";
import SlideBody from "./SlideBody";

interface BoardViewProps {
  board: Board;
  onReceipt: (r: ReceiptRef) => void;
  onGo: (go: string) => void;
}

/**
 * One step, laid out as Sales Investigate's: on the left the finding card and the lower card under it; on the right
 * the evidence, one slide per row. Picking a row turns the right-hand card to its slide, and turning the card picks
 * the row that slide belongs to.
 */
const BoardView = ({ board, onReceipt, onGo }: BoardViewProps) => {
  const [picked, setPicked] = useState<string | null>(null);
  const keys = board.slides.map((s) => s.key);
  const rowKey = picked ?? board.defaultPick;
  const slideKey = picked && keys.includes(picked) ? picked : (board.defaultSlide ?? board.defaultPick);
  const at = Math.max(0, keys.indexOf(slideKey));

  return (
    <div className="flex-1 min-h-0 overflow-auto thin-scrollbar bg-custom-white px-4 py-5 flex flex-col">
      <div className="flex-1 min-h-[560px] grid grid-rows-[minmax(0,1fr)] gap-5" style={{ gridTemplateColumns: "minmax(0,0.76fr) minmax(0,1fr)" }}>
        <div className="flex flex-col gap-5 min-w-0 min-h-0 overflow-y-auto thin-scrollbar -m-1 p-1">
          <FindingCard board={board} picked={rowKey} onPick={setPicked} />
          <div className="flex-1 min-h-[240px] flex flex-col">
            <Carousel fill slides={board.lower.map((s) => ({ label: s.label, body: <SlideBody slide={s} onReceipt={onReceipt} onGo={onGo} /> }))} />
          </div>
        </div>
        <Carousel
          fill
          at={at}
          onAt={(i) => setPicked(keys[i])}
          slides={board.slides.map((s) => ({ label: s.label, body: <SlideBody slide={s} onReceipt={onReceipt} onGo={onGo} /> }))}
        />
      </div>
    </div>
  );
};

export default BoardView;
