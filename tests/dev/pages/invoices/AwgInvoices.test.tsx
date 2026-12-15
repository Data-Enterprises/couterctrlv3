import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { setupStore } from "@/store";
import { setInvoicesFile } from "@/features/dev/devInvoicesSlice";
import { setAssignedStores } from "@/features/userSlice";
import type { Store } from "@/interfaces";
import AwgInvoices from "@/pages/invoices/dev/AwgInvoices";

const info = vi.fn();
const success = vi.fn();
const warn = vi.fn();
vi.mock("@/components/toasts/hooks/useToast", () => ({
  useToast: () => ({
    error: () => {},
    success,
    info,
    warning: () => {},
    warn,
  }),
}));

const send = vi.fn();
vi.mock("@/api/invoices", async (actual) => ({
  ...(await actual<typeof import("@/api/invoices")>()),
  sendAwgInvoiceLines: (...args: unknown[]) => send(...args),
}));

/** One AWG invoice from the sample file: a billed line, its two deals, the
 *  delivery charge record and the invoice total. */
const FILE = [
  "0190980210986010202008310002H000000151998{00000000N0000000000000000101020865000000     G MEDAL FLOUR IRC      0224985FN G914545 LB  0028H00{000000{007060B00197685F0000{4687I0001000000000{0002H000000000000",
  "0290980210986010202008310002H000000000000{00000000N0000000000000000101020865000000     1234961  2020082920200928 0052500G914545 LB  0028H00{000000{007060B00197685F0000{4687I000101REG0000{0002H000000000000",
  "0290980210986010202008310002H000000000000{00000000N0000000000000000101020865000000     1234961  2020082920200928 0404376G914545 LB  0028H00{000000{007060B00197685F0000{4687I000102REG0000{0002H000000000000",
  "1190980210986010202008310000{000000000000{00000000N               0000000000000000                            00000000              0000{00{000000{                          0000000000000{0000000          ",
  "1990980210986010202008310002H000000151998{00000000N               0101000000000000                            0000456876            0000{00{000000{000000{00197685F000000000{0000000224985F0000000",
].join("\n");

const STORES = [
  { storeid: 1008, store_number: "1008", store_name: "Main Street", company: 1, company_name: "Co" },
  { storeid: 2002, store_number: "2002", store_name: "Elm Street", company: 1, company_name: "Co" },
] as Store[];

/** The page with `file` open for Main Street, or on its entry card when null. */
const show = (file: string | null = FILE) => {
  const store = setupStore();
  store.dispatch(setAssignedStores(STORES));
  if (file !== null) {
    store.dispatch(
      setInvoicesFile({ fileName: "ELVC9100.txt", fileText: file, storeid: 1008 }),
    );
  }
  const { container } = render(
    <Provider store={store}>
      <MemoryRouter>
        <AwgInvoices />
      </MemoryRouter>
    </Provider>,
  );
  return { store, container };
};

const extCost = () =>
  screen.getByRole("button", { name: /^Line 1 extended cost/ });

const correct = async (user: ReturnType<typeof userEvent.setup>, value: string) => {
  await user.click(extCost());
  const input = screen.getByRole("textbox", { name: "Line 1 extended cost" });
  await user.clear(input);
  await user.type(input, `${value}{Enter}`);
};

describe("AwgInvoices: Ctrl+Z", () => {
  it("steps back the last correction typed by hand, one at a time", async () => {
    const user = userEvent.setup();
    show();
    await user.click(screen.getByText("Invoice 0210986"));
    const printed = extCost().textContent;

    await correct(user, "100.00");
    await correct(user, "120.00");
    expect(extCost().textContent).toBe("120.00");

    await user.keyboard("{Control>}z{/Control}");
    expect(extCost().textContent).toBe("100.00");
    expect(info).toHaveBeenLastCalledWith(
      "Undid the last change | invoice 0210986, line 1",
    );

    await user.keyboard("{Control>}z{/Control}");
    expect(extCost().textContent).toBe(printed);
    expect(extCost().getAttribute("aria-label")).toBe("Line 1 extended cost");
  });

  it("leaves a field being typed in to its own undo", async () => {
    const user = userEvent.setup();
    const { store } = show();
    await user.click(screen.getByText("Invoice 0210986"));
    await correct(user, "100.00");

    await user.type(screen.getByLabelText("Filter invoices"), "9");
    await user.keyboard("{Control>}z{/Control}");
    expect(store.getState().dev.invoices.edits).toHaveLength(1);
  });
});

describe("AwgInvoices: the store comes first", () => {
  const awgFile = () =>
    new File([FILE], "ELVC9100.txt", { type: "text/plain" });

  it("reads nothing until a store is chosen", async () => {
    const user = userEvent.setup();
    const { store, container } = show(null);
    expect(screen.getByText("Select a store first")).toBeTruthy();

    const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    await user.upload(input, awgFile());
    await new Promise((done) => setTimeout(done, 20));
    expect(store.getState().dev.invoices.fileText).toBe("");
  });

  it("reads the file for the chosen store", async () => {
    const user = userEvent.setup();
    const { store, container } = show(null);
    await user.click(screen.getByTestId("single-select-trigger-0"));
    await user.click(screen.getByText("Elm Street"));
    expect(screen.getByText(/Reading for/).textContent).toBe("Reading for Elm Street");

    const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    await user.upload(input, awgFile());
    await waitFor(() => expect(screen.getByText("Invoice 0210986")).toBeTruthy());
    expect(store.getState().dev.invoices.storeid).toBe(2002);
  });

  it("warns when the file holds more than one AWG store", () => {
    const other = FILE.split("\n").map((line) => `${line.slice(0, 2)}9099${line.slice(6)}`);
    show(`${FILE}\n${other.join("\n")}`);
    expect(
      screen.getByText(/This file holds 2 AWG store numbers/).textContent,
    ).toContain("Every line exports and sends as Main Street.");
  });

  it("says nothing about stores when the file holds one", () => {
    show();
    expect(screen.queryByText(/AWG store numbers/)).toBeNull();
  });
});

describe("AwgInvoices: Send", () => {
  /** Opens Export or send, picks Send and sends. */
  const sendFile = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(screen.getByRole("button", { name: "Export or send" }));
    await user.click(screen.getByRole("checkbox", { name: "Send" }));
    await user.click(screen.getByRole("button", { name: "Send" }));
  };

  it("posts every line under the chosen store, whatever AWG numbers it", async () => {
    const user = userEvent.setup();
    send.mockResolvedValueOnce({
      data: { error: 0, success: true, msg: "Success", key: "k.csv", line_count: 2, invoice_count: 2 },
    });
    const other = FILE.split("\n").map((line) => `${line.slice(0, 2)}9099${line.slice(6)}`);
    const { store } = show(`${FILE}\n${other.join("\n")}`);
    await sendFile(user);

    await waitFor(() => expect(send).toHaveBeenCalledTimes(1));
    const body = send.mock.calls[0][2];
    expect(body.storeid).toBe(1008);
    expect(body.awg_file_name).toBe("ELVC9100.txt");
    expect(body.lines.map((l: Record<string, unknown>) => l.store_nbr)).toEqual(["9098", "9099"]);
    expect(body.lines[0]).not.toHaveProperty("storeid");
    expect(body.lines[0]).not.toHaveProperty("awg_file_name");
    await waitFor(() => expect(success).toHaveBeenLastCalledWith("Sent 2 lines on 2 invoices."));
    expect(store.getState().dev.invoices.sentKey).toBe("k.csv");
  });

  it("names the line the server would not take", async () => {
    const user = userEvent.setup();
    send.mockRejectedValueOnce({
      response: {
        data: { detail: [{ loc: ["body", "lines", 0, "retail_dept"], msg: "too long" }] },
      },
    });
    const { store } = show();
    await sendFile(user);

    await waitFor(() =>
      expect(warn).toHaveBeenLastCalledWith("Invoice 0210986, line 1, retail_dept: too long"),
    );
    expect(store.getState().dev.invoices.sentAt).toBeNull();
  });
});
