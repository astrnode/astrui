import { colorPalette } from "./palette.js";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { ColorPicker } from "./ColorPicker.js";
import { Menu } from "../Menu/Menu.js";

vi.mock("@uiw/react-color", () => ({
  Colorful: ({
    color,
    disableAlpha,
    onChange,
  }: {
    color: string;
    disableAlpha?: boolean;
    onChange: (color: { hex: string }) => void;
  }) => (
    <>
      <button
        aria-label="Pick custom test color"
        data-alpha-disabled={disableAlpha}
        data-color={color}
        onClick={() => onChange({ hex: "#ABCDEF" })}
      >
        Pick
      </button>
      <button
        aria-label="Pick white"
        onClick={() => onChange({ hex: "#FFFFFF" })}
      >
        White
      </button>
    </>
  ),
}));

const ControlledPicker = ({ initialValue }: { initialValue: string }) => {
  const [value, setValue] = useState(initialValue);
  return (
    <div role="menu">
      <ColorPicker value={value} onChange={(color) => setValue(color.hex)} />
      <output aria-label="selected color">{value}</output>
    </div>
  );
};

describe("ColorPicker", () => {
  it("renders the ordered palette and custom action in a four-column grid", () => {
    render(
      <div role="menu">
        <ColorPicker value={colorPalette[0].hex} onChange={vi.fn()} />
      </div>,
    );

    const grid = screen.getByTestId("color-picker-grid");
    expect(grid).toHaveClass("grid-cols-4");
    expect(within(grid).getAllByRole("button")).toHaveLength(12);
    expect(
      within(grid)
        .getAllByRole("button")
        .map((button) => button.getAttribute("aria-label")),
    ).toEqual([
      ...colorPalette.map((color) => `Choose ${color.name} color`),
      "Choose custom color. Current color #ffffff",
    ]);
  });

  it("selects a preset immediately", () => {
    const onChange = vi.fn();
    render(
      <div role="menu">
        <ColorPicker value={colorPalette[0].hex} onChange={onChange} />
      </div>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Choose Cyan color" }));
    expect(onChange).toHaveBeenCalledWith({ name: "Cyan", hex: "#4eae9b" });
  });

  it("previews a custom color and commits it on outside press", () => {
    const onChange = vi.fn();
    render(
      <div role="menu">
        <ColorPicker value={colorPalette[0].hex} onChange={onChange} />
      </div>,
    );

    fireEvent.click(screen.getByTestId("custom-color-swatch"));
    const dialog = screen.getByRole("dialog", { name: "Custom color picker" });
    expect(screen.getByRole("menu")).toContainElement(dialog);

    fireEvent.click(
      screen.getByRole("button", { name: "Pick custom test color" }),
    );
    expect(screen.getByTestId("custom-color-swatch-fill")).toHaveStyle({
      backgroundColor: "#abcdef",
    });
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.pointerDown(document.body);
    expect(onChange).toHaveBeenCalledWith({
      name: "Custom",
      hex: "#abcdef",
    });
  });

  it("reverts a changed draft before Escape closes the picker", () => {
    render(<ControlledPicker initialValue={colorPalette[0].hex} />);
    fireEvent.click(screen.getByTestId("custom-color-swatch"));
    fireEvent.click(
      screen.getByRole("button", { name: "Pick custom test color" }),
    );

    fireEvent.keyDown(
      screen.getByRole("dialog", { name: "Custom color picker" }),
      { key: "Escape" },
    );
    expect(
      screen.getByRole("dialog", { name: "Custom color picker" }),
    ).toBeVisible();
    expect(screen.getByTestId("custom-color-swatch-fill")).toHaveStyle({
      backgroundColor: "#ffffff",
    });

    fireEvent.keyDown(
      screen.getByRole("dialog", { name: "Custom color picker" }),
      { key: "Escape" },
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("allows white to be selected as a custom color", () => {
    const onChange = vi.fn();
    render(
      <div role="menu">
        <ColorPicker value={colorPalette[0].hex} onChange={onChange} />
      </div>,
    );

    fireEvent.click(screen.getByTestId("custom-color-swatch"));
    fireEvent.click(screen.getByRole("button", { name: "Pick white" }));
    fireEvent.pointerDown(document.body);

    expect(onChange).toHaveBeenCalledWith({ name: "Custom", hex: "#ffffff" });
  });

  it("cancels a custom draft when selecting a preset and resets the tile", () => {
    render(<ControlledPicker initialValue="#123456" />);
    expect(screen.getByTestId("custom-color-swatch-fill")).toHaveStyle({
      backgroundColor: "#123456",
    });

    fireEvent.click(screen.getByTestId("custom-color-swatch"));
    fireEvent.click(
      screen.getByRole("button", { name: "Pick custom test color" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Choose Red color" }));

    expect(screen.getByLabelText("selected color")).toHaveTextContent(
      "#dc5741",
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByTestId("custom-color-swatch-fill")).toHaveStyle({
      backgroundColor: "#ffffff",
    });
  });
});

it("closes an untouched custom picker without changing the stored color", () => {
  const onChange = vi.fn();
  render(<ColorPicker value="#123456" onChange={onChange} />);
  const swatch = screen.getByTestId("custom-color-swatch");
  fireEvent.click(swatch);
  expect(screen.getByRole("dialog", { name: "Custom color picker" })).toBeInTheDocument();
  fireEvent.click(swatch);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(onChange).not.toHaveBeenCalled();
});

it("dismisses a nested custom picker on the first Escape and keeps the parent menu open", () => {
  const anchor = document.createElement("button");
  document.body.append(anchor);
  const onChange = vi.fn();
  const onClose = vi.fn();
  try {
    render(<Menu anchorEl={anchor} open aria-label="Colors" onClose={onClose}>
      <ColorPicker value="#123456" onChange={onChange} />
    </Menu>);
    fireEvent.click(screen.getByTestId("custom-color-swatch"));
    fireEvent.click(screen.getByRole("button", { name: "Pick custom test color" }));
    fireEvent.keyDown(screen.getByRole("dialog", { name: "Custom color picker" }), { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("menu", { name: "Colors" })).toBeInTheDocument();
    expect(screen.getByTestId("custom-color-swatch-fill")).toHaveStyle({ backgroundColor: "#123456" });
    expect(onClose).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  } finally {
    anchor.remove();
  }
});
