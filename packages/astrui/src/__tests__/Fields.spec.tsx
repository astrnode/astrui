import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CopyField } from "../CopyField/CopyField.js";
import { DatePicker } from "../DatePicker/DatePicker.js";
import { LinkEditorPopover } from "../EditorPopover/EditorPopover.js";
import { FileDropzone } from "../FileDropzone/FileDropzone.js";
import { TextArea } from "../TextArea/TextArea.js";
import { VerificationCodeForm } from "../VerificationCodeForm/VerificationCodeForm.js";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("input workflows", () => {
  it("copies the current field value and offers a selection fallback", async () => {
    const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("Denied"));
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    try {
      const { rerender } = render(<CopyField label="Invite" value="first" />);
      const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Invite" });
      expect(input).toHaveAttribute("readonly");
      fireEvent.click(screen.getByRole("button", { name: "Copy invite" }));
      await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Copied to the clipboard"));
      expect(writeText).toHaveBeenLastCalledWith("first");
      rerender(<CopyField label="Invite" value="second" />);
      expect(screen.getByRole("status")).toBeEmptyDOMElement();
      fireEvent.click(screen.getByRole("button", { name: "Copy invite" }));
      await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Text selected"));
      expect(input).toHaveFocus();
      expect(input.selectionStart).toBe(0);
      expect(input.selectionEnd).toBe(6);
      expect(writeText).toHaveBeenLastCalledWith("second");
    } finally {
      Reflect.deleteProperty(navigator, "clipboard");
      if (original) Object.defineProperty(navigator, "clipboard", original);
    }
  });

  it("filters dropped and browsed files, honoring multiple and disabled states", () => {
    const onFiles = vi.fn();
    const pdf = new File(["document"], "letter.PDF", { type: "application/pdf" });
    const png = new File(["image"], "photo.png", { type: "image/png" });
    const text = new File(["text"], "note.txt", { type: "text/plain" });
    const { rerender } = render(<FileDropzone onFiles={onFiles} accept=".pdf, image/*, text/plain, " multiple />);
    const input = screen.getByLabelText("Choose files or drop them here");
    const zone = input.parentElement!;
    expect(input).toHaveAttribute("multiple");
    fireEvent.change(input, { target: { files: [] } });
    fireEvent.dragOver(zone, { dataTransfer: { types: ["text/plain"] } });
    expect(zone).not.toHaveClass("border-accent");
    fireEvent.dragOver(zone, { dataTransfer: { types: ["Files"] } });
    expect(zone).toHaveClass("border-accent");
    fireEvent.dragLeave(zone);
    expect(zone).not.toHaveClass("border-accent");
    fireEvent.drop(zone, { dataTransfer: { files: [pdf, png, text] } });
    expect(onFiles).toHaveBeenLastCalledWith([pdf, png, text]);
    rerender(<FileDropzone onFiles={onFiles} accept=".png" children={null} />);
    fireEvent.change(input, { target: { files: [pdf, text] } });
    expect(onFiles).toHaveBeenCalledTimes(1);
    fireEvent.change(input, { target: { files: [pdf, png, png] } });
    expect(onFiles).toHaveBeenLastCalledWith([png]);
    rerender(<FileDropzone onFiles={onFiles} disabled>Browse</FileDropzone>);
    const transfer = { types: ["Files"], files: [pdf], dropEffect: "" };
    fireEvent.dragOver(zone, { dataTransfer: transfer });
    fireEvent.drop(zone, { dataTransfer: transfer });
    expect(transfer.dropEffect).toBe("none");
    expect(screen.getByLabelText("Browse")).toBeDisabled();
    expect(onFiles).toHaveBeenCalledTimes(2);
    rerender(<FileDropzone onFiles={onFiles}>Browse</FileDropzone>);
    fireEvent.change(input, { target: { files: [pdf] } });
    expect(onFiles).toHaveBeenLastCalledWith([pdf]);
  });

  it("resizes an uncontrolled textarea and exposes its DOM node", () => {
    const ref = createRef<HTMLTextAreaElement>();
    const onChange = vi.fn();
    const { rerender } = render(<TextArea ref={ref} aria-label="Message" defaultValue="Draft" onChange={onChange} />);
    const input = screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Message" });
    expect(ref.current).toBe(input);
    Object.defineProperty(input, "scrollHeight", { configurable: true, value: 64 });
    fireEvent.change(input, { target: { value: "A longer note" } });
    expect(input).toHaveValue("A longer note");
    expect(input.style.height).toBe("64px");
    expect(onChange).toHaveBeenCalledOnce();
    rerender(<TextArea ref={ref} aria-label="Message" defaultValue="Draft" autoResize={false} disabled />);
    expect(input.style.height).toBe("");
    expect(input).toBeDisabled();
  });

  it("fires change events for a controlled textarea and retains the supplied value", () => {
    const onChange = vi.fn();
    const { rerender } = render(<TextArea value="One" onChange={onChange} />);
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "Two" } });
    expect(onChange).toHaveBeenCalledOnce();
    expect(input).toHaveValue("One");
    rerender(<TextArea value="Two" readOnly />);
    expect(input).toHaveValue("Two");
  });

  it("forwards a selected date and input properties to the picker", () => {
    const selected = new Date(2026, 11, 17);
    render(<DatePicker selected={selected} onChange={vi.fn()} dateFormat="yyyy-MM-dd" id="scheduled" />);
    expect(screen.getByRole("textbox")).toHaveAttribute("id", "scheduled");
    expect(screen.getByRole("textbox")).toHaveValue("2026-12-17");
  });

  it("validates a URL, falls back to a trimmed URL for its text, and closes on save", () => {
    const onApply = vi.fn();
    const onClose = vi.fn();
    const anchorEl = document.createElement("button");
    document.body.append(anchorEl);
    try {
      const { rerender } = render(<LinkEditorPopover anchorEl={null} onApply={onApply} onClose={onClose} />);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      rerender(<LinkEditorPopover anchorEl={anchorEl} onApply={onApply} onClose={onClose} />);
      const input = screen.getByRole("textbox", { name: "URL" });
      for (const value of ["bad value", "ftp://example.com"]) {
        fireEvent.change(input, { target: { value } });
        fireEvent.click(screen.getByRole("button", { name: "Apply" }));
        expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid link");
      }
      fireEvent.change(input, { target: { value: " https://example.com/guide " } });
      expect(input).not.toHaveAttribute("aria-invalid");
      fireEvent.click(screen.getByRole("button", { name: "Apply" }));
      expect(onApply).toHaveBeenCalledExactlyOnceWith({ text: "https://example.com/guide", href: "https://example.com/guide" });
      expect(onClose).toHaveBeenCalledOnce();
    } finally {
      anchorEl.remove();
    }
  });

  it("preserves a custom link label and supports removal", () => {
    const anchorEl = document.createElement("button");
    document.body.append(anchorEl);
    const onApply = vi.fn();
    const onRemove = vi.fn();
    const onClose = vi.fn();
    try {
      render(<LinkEditorPopover anchorEl={anchorEl} value={{ text: "  Contact ", href: "mailto:someone@example.com" }} onApply={onApply} onRemove={onRemove} onClose={onClose} applyLabel="Save" />);
      fireEvent.change(screen.getByRole("textbox", { name: "Link text" }), { target: { value: " Contact " } });
      fireEvent.click(screen.getByRole("button", { name: "Save" }));
      expect(onApply).toHaveBeenCalledExactlyOnceWith({ text: "Contact", href: "mailto:someone@example.com" });
      fireEvent.click(screen.getByRole("button", { name: "Remove link" }));
      expect(onRemove).toHaveBeenCalledOnce();
      expect(onClose).toHaveBeenCalledTimes(2);
    } finally {
      anchorEl.remove();
    }
  });

  it("normalizes a code and prevents duplicate verification while a request is pending", async () => {
    let resolveVerification!: () => void;
    const pending = new Promise<void>((resolve) => { resolveVerification = resolve; });
    const onVerify = vi.fn().mockReturnValue(pending);
    render(<VerificationCodeForm destination="phone" onVerify={onVerify} onResend={vi.fn()} resendDelaySeconds={0} />);
    const input = screen.getByRole("textbox", { name: "Verification code" });
    const form = input.closest("form")!;
    fireEvent.submit(form);
    expect(onVerify).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: "12-34-56-78" } });
    expect(input).toHaveValue("123456");
    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(onVerify).toHaveBeenCalledExactlyOnceWith("123456");
    expect(input).toBeDisabled();
    await act(async () => { resolveVerification(); });
    expect(input).toBeEnabled();
  });

  it("resends after the cooldown, resets the code, and announces restart errors", async () => {
    vi.useFakeTimers();
    const onResend = vi.fn().mockResolvedValue(undefined);
    const onRestart = vi.fn().mockRejectedValueOnce(new Error("Restart unavailable")).mockRejectedValueOnce("invalid");
    render(<VerificationCodeForm destination="email" digits={4} resendDelaySeconds={1} onVerify={vi.fn()} onResend={onResend} onRestart={onRestart} />);
    const input = screen.getByRole("textbox", { name: "Verification code" });
    fireEvent.change(input, { target: { value: "1234" } });
    expect(screen.getByRole("button", { name: "Resend code in 1s" })).toBeDisabled();
    await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Resend code" })); });
    expect(onResend).toHaveBeenCalledOnce();
    expect(input).toHaveValue("");
    expect(screen.getByRole("button", { name: "Resend code in 1s" })).toBeDisabled();
    const restart = screen.getByRole("button", { name: "Use a different address" });
    await act(async () => { fireEvent.click(restart); });
    expect(screen.getByRole("alert")).toHaveTextContent("Restart unavailable");
    expect(input).toHaveAttribute("aria-describedby", screen.getByRole("alert").id);
    await act(async () => { fireEvent.click(restart); });
    expect(screen.getByRole("alert")).toHaveTextContent("Verification failed");
  });
});
