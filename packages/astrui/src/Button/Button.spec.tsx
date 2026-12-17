import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "./Button.js";

describe("Button", () => {
  afterEach(cleanup);

  it("applies the native disabled state and blocks clicks", () => {
    const onClick = vi.fn();

    render(
      <Button disabled onClick={onClick}>
        Confirm
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Confirm" });
    expect(button).toBeDisabled();

    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("uses the default size and filled style when omitted", () => {
    render(<Button>Continue</Button>);

    const button = screen.getByRole("button", { name: "Continue" });
    expect(button).toHaveClass(
      "min-h-8",
      "bg-surface-button",
      "text-surface-button-text",
    );
  });

  it.each([
    ["xs", "min-h-6"],
    ["sm", "min-h-7"],
    ["default", "min-h-8"],
    ["lg", "min-h-9"],
    ["icon-xs", "size-6"],
    ["icon-sm", "size-7"],
    ["icon", "size-8"],
    ["icon-lg", "size-9"],
  ] as const)("supports the %s size", (size, sizeClass) => {
    render(<Button size={size} aria-label="Continue" />);

    const button = screen.getByRole("button", { name: "Continue" });
    expect(button).toHaveClass(sizeClass);
    expect(button).not.toHaveAttribute("size");
  });

  it("passes through the ref, inline styles, and click events for icon sizes", () => {
    const ref = createRef<HTMLButtonElement>();
    const onClick = vi.fn();
    const onParentClick = vi.fn();
    render(
      <div onClick={onParentClick}>
        <Button
          size="icon"
          aria-label="Edit"
          onClick={onClick}
          ref={ref}
          style={{ width: 24 }}
        />
      </div>,
    );

    const button = screen.getByRole("button", { name: "Edit" });
    expect(ref.current).toBe(button);
    expect(button).toHaveStyle({ width: "24px" });
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
    expect(onParentClick).toHaveBeenCalledOnce();
  });

  it.each([
    { variant: "default", classes: ["bg-accent", "text-accent-text"] },
    { variant: "outlined", classes: ["border-accent", "text-accent"] },
    { variant: "text", classes: ["text-accent"] },
  ] as const)(
    "applies the theme accent to $variant buttons",
    ({ variant, classes }) => {
      render(
        <Button
          variant={variant === "default" ? undefined : variant}
          color="accent"
        >
          Accent action
        </Button>,
      );

      const button = screen.getByRole("button", { name: "Accent action" });
      expect(button).toHaveClass(...classes);
      expect(button).not.toHaveClass("bg-surface-button");
      expect(button).not.toHaveClass("text-surface-button-text");
      expect(button).not.toHaveAttribute("color");
    },
  );
});
