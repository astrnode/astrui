import { act, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { ImageCropDialog } from "./ImageCropDialog.js";

vi.mock("react-image-crop", () => ({
  default: ({ children, disabled, onChange }: {
    children: ReactNode;
    disabled: boolean;
    onChange: (pixel: object, percent: { x: number; y: number; width: number; height: number }) => void;
  }) => (
    <div>
      {children}
      <button disabled={disabled} onClick={() => onChange({}, { x: 10, y: 20, width: 50, height: 50 })}>Adjust crop</button>
    </div>
  ),
}));

function loadSource() {
  const source = screen.getAllByRole("img", { name: "Photo" })[0];
  Object.defineProperties(source, { naturalWidth: { value: 400 }, naturalHeight: { value: 300 } });
  fireEvent.load(source);
}

describe("ImageCropDialog", () => {
  it("waits for the source image, resets a custom crop, then saves the default", async () => {
    const onSave = vi.fn();
    const onClose = vi.fn();
    const props = { src: "/photo.png", alt: "Photo", aspect: 1, onSave, onClose };
    const { rerender } = render(<ImageCropDialog {...props} open={false} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    rerender(<ImageCropDialog {...props} open />);
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Reset" })).toBeDisabled();
    loadSource();
    fireEvent.click(screen.getByRole("button", { name: "Adjust crop" }));
    expect(screen.getByRole("button", { name: "Reset" })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByRole("button", { name: "Reset" })).toBeDisabled();
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Save" })); });
    expect(onSave).toHaveBeenCalledExactlyOnceWith(null);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("preserves a crop across save errors and prevents dismissal while pending", async () => {
    let rejectSave!: (error: unknown) => void;
    const first = new Promise<void>((_resolve, reject) => { rejectSave = reject; });
    const onSave = vi.fn().mockReturnValueOnce(first).mockRejectedValueOnce("invalid").mockResolvedValueOnce(undefined);
    const onClose = vi.fn();
    const value = { x: 10, y: 20, width: 50, height: 50 };
    render(<ImageCropDialog open src="/photo.png" alt="Photo" aspect={1} value={value} onSave={onSave} onClose={onClose} title="Crop avatar" />);
    expect(screen.getByRole("dialog", { name: "Crop avatar" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByRole("button", { name: "Saving…" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
    await act(async () => { rejectSave(new Error("Try a smaller crop")); });
    expect(screen.getByRole("alert")).toHaveTextContent("Try a smaller crop");
    expect(onClose).not.toHaveBeenCalled();
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Save" })); });
    expect(screen.getByRole("alert")).toHaveTextContent("The crop could not be saved");
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Save" })); });
    expect(onSave.mock.calls).toEqual([[value], [value], [value]]);
    expect(onClose).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

it("keeps a synchronous save callback from starting a second save", async () => {
  const onClose = vi.fn();
  const onSave = vi.fn(() => fireEvent.click(screen.getByRole("button", { name: "Save" })));
  render(<ImageCropDialog open src="/photo.png" alt="Photo" aspect={1} onSave={() => { onSave(); }} onClose={onClose} />);
  loadSource();
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Save" })); });
  expect(onSave).toHaveBeenCalledOnce();
  expect(onClose).toHaveBeenCalledOnce();
});
