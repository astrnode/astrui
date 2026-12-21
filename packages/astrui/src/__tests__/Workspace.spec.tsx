import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  FileDropzone,
  Slider,
} from "../index.js";

describe("workspace components", () => {
  it("uses a native range input with refs and change events", () => {
    const ref = createRef<HTMLInputElement>();
    const onChange = vi.fn();
    const { rerender } = render(<Slider ref={ref} aria-label="Frame" min={1} max={24} defaultValue={8} onChange={onChange} />);
    const slider = screen.getByRole("slider", { name: "Frame" });
    expect(ref.current).toBe(slider);
    fireEvent.change(slider, { target: { value: 12 } });
    expect(onChange).toHaveBeenCalledOnce();
    rerender(<Slider aria-label="Frame" disabled />);
    expect(slider).toBeDisabled();
  });

  it("uses a custom browse action and reports rejected drops", () => {
    const onBrowse = vi.fn();
    const onFiles = vi.fn();
    const onRejected = vi.fn();
    const { rerender } = render(<FileDropzone accept=".clip" onBrowse={onBrowse} onFiles={onFiles} onRejected={onRejected} dragging>Browse</FileDropzone>);
    const button = screen.getByRole("button", { name: "Browse" });
    const zone = button.parentElement!;
    expect(zone).toHaveClass("border-accent");
    fireEvent.click(button);
    expect(onBrowse).toHaveBeenCalledOnce();
    const invalid = new File(["image"], "photo.png");
    fireEvent.drop(zone, { dataTransfer: { files: [invalid] } });
    expect(onRejected).toHaveBeenCalledWith([invalid]);
    const valid = new File(["clip"], "drawing.CLIP");
    fireEvent.drop(zone, { dataTransfer: { files: [valid] } });
    expect(onFiles).toHaveBeenCalledWith([valid]);
    rerender(<FileDropzone accept=".clip" onBrowse={onBrowse} onFiles={onFiles} disabled>Browse</FileDropzone>);
    expect(button).toBeDisabled();
    expect(zone).not.toHaveClass("border-accent");
  });
});
