import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Kbd, KbdGroup } from "./Kbd.js";

describe("Kbd", () => {
  afterEach(cleanup);

  it("renders a semantic keyboard key and forwards native props", () => {
    render(
      <Kbd aria-label="Enter key" className="custom-class">
        Enter
      </Kbd>,
    );

    const key = screen.getByLabelText("Enter key");

    expect(key.tagName).toBe("KBD");
    expect(key).toHaveAttribute("data-slot", "kbd");
    expect(key).toHaveTextContent("Enter");
    expect(key).toHaveClass("bg-surface-alt", "custom-class");
  });

  it("groups adjacent keys without changing their semantics", () => {
    render(
      <KbdGroup aria-label="Arrow keys">
        <Kbd>Up</Kbd>
        <Kbd>Down</Kbd>
      </KbdGroup>,
    );

    const group = screen.getByLabelText("Arrow keys");

    expect(group.tagName).toBe("SPAN");
    expect(group).toHaveAttribute("data-slot", "kbd-group");
    expect(group.querySelectorAll("kbd")).toHaveLength(2);
  });
});
