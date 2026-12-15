// Hooks
import { useNewTicketForm } from "../../components/newTicket/hooks/newTicket";

// Interfaces
import type { Ticket } from "../../../../../api/tickets";

// Components
import { XMarkIcon } from "@heroicons/react/20/solid";
import HeaderIconButton from "../../../../../components-dev/HeaderIconButton";
import Checkbox from "../../../../../components-dev/Checkbox";
import TextField from "../../../../../components-dev/inputs/TextField";
import SelectFilter from "../../../../../components-dev/filters/SelectFilter";
import DescriptionField from "../../components/newTicket/components/DescriptionField";
import NewTicketStores from "../../components/newTicket/components/NewTicketStores";
import NewTicketAttachments from "../../components/newTicket/components/NewTicketAttachments";

interface ClientNewTicketProps {
  /** The closed ticket this follows up on, or null for a new one. */
  about: Ticket | null;
}

/** A client's new ticket, in the middle panel: category, title, what happened, the stores, files and whether a store is stopped. Title, what happened and a store answer are needed. */
const ClientNewTicket = ({ about }: ClientNewTicketProps) => {
  const {
    ctx,
    list,
    optionsError,
    listed,
    onlyStore,
    accessPage,
    picker,
    limits,
    addFiles,
    close,
    ready,
    categories,
    picked,
    setPicked,
    notAbout,
    setNotAbout,
    setShowAllStores,
    title,
    setTitle,
    description,
    setDescription,
    priority,
    setPriority,
    category,
    setCategory,
    files,
    setFiles,
    internal,
    setInternal,
    fileError,
    sendError,
    send,
  } = useNewTicketForm({ from: null, about });

  return (
    <section className="cc-panel max-h-full w-[600px] flex-none self-start shadow-lg xl:w-[660px]">
      <div className="cc-navy-panel-header flex min-h-[26px] flex-none items-center gap-2 pt-2">
        <span className="flex-1 text-[13px] cc-navy-title">
          {about ? `New ticket about ${about.ticket_number}` : "New ticket"}
        </span>
        <HeaderIconButton onClick={close} title="Cancel the new ticket">
          <XMarkIcon className="h-3.5 w-3.5" />
        </HeaderIconButton>
      </div>

      <div className="cc-scroll flex flex-col gap-3.5 p-4">
        {ctx.canFileInternal && (
          <Checkbox
            checked={internal}
            onChange={setInternal}
            label={
              <span className="text-[12.5px] font-medium text-content">
                Internal: DCR only
              </span>
            }
          />
        )}
        <label className="flex flex-col gap-1">
          <span className="text-[12px] font-medium text-content">
            Category <span className="font-normal">(optional)</span>
          </span>
          <SelectFilter
            plain
            searchable
            searchPlaceholder="Find a category..."
            placeholder="None"
            options={categories}
            value={category}
            onChange={setCategory}
            className="w-full"
          />
        </label>
        <TextField
          label="Title"
          value={title}
          placeholder="Saturday sales missing for one store"
          onChange={setTitle}
        />
        <DescriptionField
          label="What happened?"
          value={description}
          onChange={setDescription}
          placeholder="What you expected to see, and what you saw instead."
        />
        <NewTicketStores
          onlyStore={onlyStore}
          listed={listed}
          total={list.length}
          picked={picked}
          setPicked={setPicked}
          notAbout={notAbout}
          setNotAbout={setNotAbout}
          loadError={optionsError}
          onShowAll={() => setShowAllStores(true)}
          accessPage={accessPage}
        />
        <NewTicketAttachments
          picker={picker}
          limits={limits}
          addFiles={addFiles}
          files={files}
          setFiles={setFiles}
          fileError={fileError}
        />
        <Checkbox
          checked={priority === "urgent"}
          onChange={(on) => setPriority(on ? "urgent" : "normal")}
          label={
            <span className="text-[12.5px] text-content">
              This is stopping a store from working
            </span>
          }
        />
      </div>

      <div className="flex flex-none items-center gap-2 border-t border-line_hair px-4 py-3">
        {sendError && (
          <p role="alert" className="m-0 mr-auto text-[11.5px] text-brand_danger">
            {sendError}
          </p>
        )}
        <div className="flex-1" />
        <button
          type="button"
          onClick={close}
          className="cc-btn-outline text-[12.5px]"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={send}
          disabled={!ready || ctx.working}
          className="cc-btn-primary text-[12.5px] disabled:cursor-not-allowed"
        >
          {ctx.working
            ? files.length
              ? "Sending and attaching..."
              : "Sending..."
            : "Send ticket"}
        </button>
      </div>
    </section>
  );
};

export default ClientNewTicket;
