// Utils
import { storeFullText, storesOf } from "../../utils";
import { stepsOf } from "../utils";

// Interfaces
import type { Ticket } from "../../../../../api/tickets";

interface AboutTicketProps {
  ticket: Ticket;
}

/** The right-hand panel on a client's open ticket: where it stands, step by step, and the stores it is about. */
const AboutTicket = ({ ticket }: AboutTicketProps) => {
  const steps = stepsOf(ticket);
  return (
    <aside className="cc-panel hidden h-full w-[340px] flex-none shadow-lg xl:flex">
      <div className="cc-navy-panel-header flex-none py-3 text-[14px] cc-navy-title">
        About this ticket
      </div>
      <div className="cc-scroll">
        <div className="flex flex-col px-4 pb-2 pt-4">
          <span className="cc-caps pb-2.5 text-[10.5px]">Where it stands</span>
          {steps.map((s, i) => (
            <div key={s.key} className="flex gap-3">
              <span className="flex w-[18px] flex-col items-center">
                <span
                  className={`h-3.5 w-3.5 flex-none rounded-full ${
                    s.done
                      ? "bg-brand_navy ring-[3px] ring-brand_line"
                      : "border-2 border-line_strong bg-custom-white"
                  }`}
                />
                {i < steps.length - 1 && (
                  <span
                    className={`min-h-[18px] w-0.5 flex-1 ${
                      steps[i + 1].done ? "bg-brand_navy" : "bg-brand_line"
                    }`}
                  />
                )}
              </span>
              <span className="flex flex-1 flex-col gap-0.5 pb-3.5">
                <span
                  className={`text-[13px] ${s.done ? "font-semibold" : "font-medium"}`}
                >
                  {s.name}
                </span>
                {s.sub && <span className="text-[12px]">{s.sub}</span>}
              </span>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-1 border-t border-brand_line px-4 py-3">
          <span className="cc-caps text-[10.5px]">Stores</span>
          <span className="text-[13px] font-semibold">
            {storeFullText(storesOf(ticket))}
          </span>
        </div>
      </div>
    </aside>
  );
};

export default AboutTicket;
