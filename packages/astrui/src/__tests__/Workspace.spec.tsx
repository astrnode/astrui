import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  Disclosure,
  FileDropzone,
  Panel,
  Slider,
  TimelineTrack,
  TransparencyPreview,
} from "../index.js";

describe("workspace components", () => {
  it("forwards accessible panel and disclosure attributes", () => {
    render(
      <Panel aria-label="Workspace" className="example-panel">
        <Disclosure label="Notes" open>
          Frame notes
        </Disclosure>
      </Panel>,
    );
    expect(screen.getByRole("region", { name: "Workspace" })).toHaveClass("example-panel");
    expect(screen.getByText("Notes").parentElement).toHaveAttribute("open");
    expect(screen.getByText("Frame notes")).toBeVisible();
  });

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

  it("renders a preview and aligns an optional overlay", () => {
    const onLoad = vi.fn();
    const { rerender } = render(<TransparencyPreview src="/drawing.png" alt="Drawing" imageProps={{ onLoad }} overlay={<canvas data-testid="guide" />} />);
    const image = screen.getByRole("img", { name: "Drawing" });
    expect(image).toHaveAttribute("src", "/drawing.png");
    fireEvent.load(image);
    expect(onLoad).toHaveBeenCalledOnce();
    expect(screen.getByTestId("guide")).toBeInTheDocument();
    rerender(<TransparencyPreview src="" alt="Drawing" />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.queryByTestId("guide")).not.toBeInTheDocument();
  });

  it("clips timeline segments to the interval and reports the chosen segment", () => {
    const onSegmentClick = vi.fn();
    const first = { id: 1, label: "First", start: 0, end: 5, active: true };
    const second = { id: 2, label: "Second", start: 5, end: 12, description: "Second segment" };
    const outside = { id: 3, label: "Outside", start: 15, end: 20 };
    const { rerender } = render(<TimelineTrack start={1} end={11} segments={[first, second, outside]} onSegmentClick={onSegmentClick} />);
    const a = screen.getByRole("button", { name: "First" });
    const b = screen.getByRole("button", { name: "Second segment" });
    expect(a).toHaveStyle({ left: "0%", width: "40%" });
    expect(a).toHaveAttribute("aria-pressed", "true");
    expect(b).toHaveStyle({ left: "40%", width: "60%" });
    expect(screen.queryByRole("button", { name: "Outside" })).not.toBeInTheDocument();
    fireEvent.click(b);
    expect(onSegmentClick).toHaveBeenCalledWith(second);
    rerender(<TimelineTrack start={1} end={1} segments={[first]} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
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
