import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useRef, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  Popover,
  type PopoverCloseReason,
  type PopoverProps,
} from "./Popover.js";

const PopoverHarness = ({
  onClose,
  blockingBackdrop = false,
}: {
  onClose: (reason: PopoverCloseReason) => void;
  blockingBackdrop?: boolean;
}) => {
  const anchorRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const handleClose: PopoverProps["onClose"] = (_event, reason) => {
    onClose(reason);
    setOpen(false);
  };

  return (
    <>
      <button ref={anchorRef} onClick={() => setOpen(true)}>
        Open
      </button>
      <Popover
        blockingBackdrop={blockingBackdrop}
        anchorEl={anchorRef.current}
        aria-label="Test popover"
        onClose={handleClose}
        open={open}
      >
        Content
      </Popover>
    </>
  );
};

describe("Popover", () => {
  it("positions against a virtual anchor", async () => {
    const anchor = {
      contextElement: document.body,
      getBoundingClientRect: () => new DOMRect(120, 80, 40, 20),
    };

    render(
      <Popover anchorEl={anchor} aria-label="Virtual popover" open>
        Content
      </Popover>,
    );

    const popover = screen.getByRole("dialog", { name: "Virtual popover" });
    await waitFor(() => expect(popover.style.transform).toContain("translate"));
    expect(popover.style.transform).not.toBe("translate(0px, 0px)");
  });

  it("closes with the outside-press reason", () => {
    const onClose = vi.fn();
    render(<PopoverHarness onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: "Open" }));

    expect(
      screen.getByRole("dialog", { name: "Test popover" }),
    ).toBeInTheDocument();
    fireEvent.pointerDown(document.body);

    expect(onClose).toHaveBeenCalledWith("outsidePress");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("consumes the outside gesture before dismissing a blocking popover", async () => {
    const onClose = vi.fn();
    const onUnderlying = vi.fn();
    render(
      <div onClick={onUnderlying}>
        <PopoverHarness onClose={onClose} blockingBackdrop />
      </div>,
    );
    screen.getByRole("button", { name: "Open" }).focus();
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    onUnderlying.mockClear();
    const backdrop = await screen.findByTestId("menu-layer-backdrop");
    fireEvent.pointerDown(backdrop);
    fireEvent.pointerUp(backdrop);
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.click(backdrop);
    expect(onClose).toHaveBeenCalledWith("outsidePress");
    expect(onUnderlying).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByTestId("menu-layer-backdrop")).not.toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Open" })).toHaveFocus(),
    );
  });

  it("captures Escape and reports it without bubbling", async () => {
    const onClose = vi.fn();
    const onParentKeyDown = vi.fn();
    render(
      <div onKeyDown={onParentKeyDown}>
        <PopoverHarness onClose={onClose} />
      </div>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    fireEvent.keyDown(screen.getByRole("dialog", { name: "Test popover" }), {
      key: "Escape",
    });

    expect(onClose).toHaveBeenCalledWith("escapeKeyDown");
    expect(onParentKeyDown).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Open" })).toHaveFocus(),
    );
  });
});

it("reports Escape from a child overlay without closing its parent", () => {
  const onClose = vi.fn();
  render(
    <Popover anchorEl={document.body} aria-label="Parent" blockingBackdrop open>
      <Popover anchorEl={document.body} aria-label="Child" onClose={onClose} open>Nested content</Popover>
    </Popover>,
  );
  fireEvent.keyDown(screen.getByRole("dialog", { name: "Child" }), { key: "ArrowDown" });
  expect(onClose).not.toHaveBeenCalled();
  fireEvent.keyDown(screen.getByRole("dialog", { name: "Child" }), { key: "Escape" });
  expect(onClose).toHaveBeenCalledWith(expect.any(Event), "escapeKeyDown");
});

it("ignores unrelated keys and handles outside clicks when there is no callback", () => {
  render(<Popover open anchorEl={document.body} aria-label="Persistent">Content</Popover>);
  const dialog = screen.getByRole("dialog", { name: "Persistent" });
  fireEvent.keyDown(dialog, { key: "ArrowDown" });
  fireEvent.pointerDown(document.body);
  expect(dialog).toBeInTheDocument();
});
