import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConfirmationModal } from "./ConfirmationModal.js";

afterEach(cleanup);

describe("ConfirmationModal", () => {
  it("keeps failed actions open and lets users retry", async () => {
    const onClose = vi.fn();
    const onConfirm = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(new Error("Save failed"))
      .mockResolvedValueOnce(undefined);
    render(
      <ConfirmationModal
        open
        title="Save draft"
        onClose={onClose}
        onConfirm={onConfirm}
      >
        Continue?
      </ConfirmationModal>,
    );

    const confirm = screen.getByRole("button", { name: "Confirm" });
    fireEvent.click(confirm);
    expect(confirm).toBeDisabled();
    expect(await screen.findByRole("alert")).toHaveTextContent("Save failed");
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(confirm);
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    expect(onConfirm).toHaveBeenCalledTimes(2);
  });
});
