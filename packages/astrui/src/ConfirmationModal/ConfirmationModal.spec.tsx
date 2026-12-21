import {
  act,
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

it("provides a fallback for rejected actions without a usable error message", async () => {
  const onClose = vi.fn();
  const onConfirm = vi.fn().mockRejectedValueOnce(new Error("")).mockRejectedValueOnce("unknown");
  render(<ConfirmationModal open type="delete" failureMessage="Delete failed" onClose={onClose} onConfirm={onConfirm}>Remove this file?</ConfirmationModal>);
  const confirm = screen.getByRole("button", { name: "Delete Permanently" });
  for (let attempt = 0; attempt < 2; attempt++) {
    fireEvent.click(confirm);
    expect(await screen.findByRole("alert")).toHaveTextContent("Delete failed");
  }
  expect(onConfirm).toHaveBeenCalledTimes(2);
  expect(onClose).not.toHaveBeenCalled();
});

it("respects controlled pending, disabled, and error states", () => {
  const onClose = vi.fn();
  const onConfirm = vi.fn();
  const props = { open: true, onClose, onConfirm, children: "Update this file?" };
  const { rerender } = render(<ConfirmationModal {...props} pending error="Retry later" />);
  expect(screen.getByRole("alert")).toHaveTextContent("Retry later");
  expect(screen.getByRole("button", { name: "Confirm" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
  rerender(<ConfirmationModal {...props} confirmDisabled />);
  fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
  expect(onConfirm).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(onClose).toHaveBeenCalledOnce();
  rerender(<ConfirmationModal {...props} closeOnConfirm={false} />);
  fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
  expect(onConfirm).toHaveBeenCalledOnce();
  expect(onClose).toHaveBeenCalledOnce();
});

it.each(["resolve", "reject"] as const)("ignores a stale action that %ss after the dialog closes", async (outcome) => {
  let finish!: () => void;
  const promise = new Promise<void>((resolve, reject) => {
    finish = () => outcome === "resolve" ? resolve() : reject(new Error("Late error"));
  });
  const onClose = vi.fn();
  const onConfirm = vi.fn().mockReturnValue(promise);
  const props = { onClose, onConfirm, children: "Save?" };
  const { rerender } = render(<ConfirmationModal {...props} open />);
  fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
  rerender(<ConfirmationModal {...props} open={false} />);
  rerender(<ConfirmationModal {...props} open />);
  await act(async () => { finish(); });
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Confirm" })).toBeEnabled();
  expect(onClose).not.toHaveBeenCalled();
});

it("uses one confirmation attempt even when the callback synchronously triggers another click", () => {
  const onClose = vi.fn();
  const onConfirm = vi.fn(() => {
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
  });
  render(<ConfirmationModal open onClose={onClose} onConfirm={onConfirm}>Confirm this action</ConfirmationModal>);
  fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
  expect(onConfirm).toHaveBeenCalledOnce();
  expect(onClose).toHaveBeenCalledOnce();
});
