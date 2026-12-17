import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HexColorPicker, normalizeHexColor } from "./HexColorPicker.js";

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
    <button
      aria-label="Mock color picker"
      data-alpha-disabled={disableAlpha}
      data-color={color}
      onClick={() => onChange({ hex: "#AbC" })}
    >
      Pick
    </button>
  ),
}));

describe("normalizeHexColor", () => {
  it.each([
    ["#ABCDEF", "#abcdef"],
    ["#AbC", "#aabbcc"],
    ["invalid", "#ffffff"],
  ])("normalizes %s to %s", (input, expected) => {
    expect(normalizeHexColor(input)).toBe(expected);
  });
});

describe("HexColorPicker", () => {
  it("disables alpha and emits lowercase six-digit hex values", () => {
    const onChange = vi.fn();
    render(
      <HexColorPicker
        aria-label="Test color"
        color="#ABC"
        onChange={onChange}
      />,
    );

    const picker = screen.getByRole("button", { name: "Mock color picker" });
    expect(picker).toHaveAttribute("data-alpha-disabled", "true");
    expect(picker).toHaveAttribute("data-color", "#aabbcc");

    fireEvent.click(picker);
    expect(onChange).toHaveBeenCalledWith("#aabbcc");
  });
});
