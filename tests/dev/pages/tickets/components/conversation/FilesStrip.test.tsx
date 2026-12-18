import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import type { TicketAttachment } from "@/api/tickets";
import FilesStrip from "@/pages/tickets/dev/components/conversation/FilesStrip";

const file = (id: number, name: string) =>
  ({
    id,
    original_filename: name,
    file_size: 2048,
    uploaded_by_name: "Erica Tech",
  }) as TicketAttachment;

/** The strip with its open flag held, the way the thread holds it. */
const Harness = ({ open }: { open: (id: number) => void }) => {
  const [filesOpen, setFilesOpen] = useState<boolean>(false);
  return (
    <FilesStrip
      attachments={[file(1, "register-3.png"), file(2, "totals.csv")]}
      openAttachment={open}
      filesOpen={filesOpen}
      setFilesOpen={setFilesOpen}
    />
  );
};

describe("FilesStrip", () => {
  it("counts the files and opens to list them", async () => {
    render(<Harness open={vi.fn()} />);
    const bar = screen.getByRole("button", { name: /Files/ });
    expect(bar).toHaveTextContent("2");
    expect(bar).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(bar);
    expect(bar).toHaveAttribute("aria-expanded", "true");
  });

  it("opens the file that was clicked", async () => {
    const open = vi.fn();
    render(<Harness open={open} />);
    await userEvent.click(screen.getByRole("button", { name: "totals.csv" }));
    expect(open).toHaveBeenCalledWith(2);
  });
});
