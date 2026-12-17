import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Modal } from "./Modal.js";

afterEach(() => {
  cleanup();
  document.body.style.overflow = "";
});

describe("Modal", () => {
  it("portals the overlay to the document body", () => {
    const { container } = render(
      <div style={{ transform: "translateY(0)" }}>
        <Modal open>
          <span>Portaled content</span>
        </Modal>
      </div>,
    );

    const dialog = screen.getByRole("dialog");
    const overlay = dialog.parentElement?.parentElement;

    expect(container).not.toContainElement(dialog);
    expect(overlay?.parentElement).toBe(document.body);
  });

  it("keeps body scrolling locked until every open modal closes", () => {
    document.body.style.overflow = "auto";

    const { rerender } = render(
      <>
        <Modal open>
          <span>First modal</span>
        </Modal>
        <Modal open>
          <span>Second modal</span>
        </Modal>
      </>,
    );

    expect(document.body.style.overflow).toBe("hidden");

    rerender(
      <>
        <Modal open>
          <span>First modal</span>
        </Modal>
        <Modal open={false}>
          <span>Second modal</span>
        </Modal>
      </>,
    );

    expect(document.body.style.overflow).toBe("hidden");

    rerender(
      <>
        <Modal open={false}>
          <span>First modal</span>
        </Modal>
        <Modal open={false}>
          <span>Second modal</span>
        </Modal>
      </>,
    );

    expect(document.body.style.overflow).toBe("auto");
  });

  it("supports an explicit stack level for follow-up dialogs", () => {
    render(
      <Modal open zIndex={60}>
        <span>Follow-up modal</span>
      </Modal>,
    );

    const dialog = screen.getByRole("dialog");
    const overlay = dialog.parentElement?.parentElement;

    expect(overlay).toHaveStyle({ zIndex: "60" });
  });
});

it("stops clicks at the dialog and dismisses from the backdrop", () => {
  const outerClick = vi.fn();
  const modalClick = vi.fn();
  const onClose = vi.fn();
  render(<div onClick={outerClick}><Modal open onClose={onClose} onClick={modalClick}><button>Action</button></Modal></div>);
  const dialog = screen.getByRole("dialog");
  fireEvent.click(screen.getByRole("button", { name: "Action" }));
  expect(modalClick).toHaveBeenCalledOnce();
  expect(outerClick).not.toHaveBeenCalled();
  const backdrop = dialog.parentElement!.parentElement!;
  fireEvent.pointerDown(backdrop);
  fireEvent.click(backdrop);
  expect(onClose).toHaveBeenCalledOnce();
  expect(outerClick).not.toHaveBeenCalled();
});

it("captures outside pointer gestures for the nested modal only", () => {
  const parentClose = vi.fn();
  const childClose = vi.fn();
  render(<Modal open aria-label="Parent" onClose={parentClose}>
    <Modal open aria-label="Child" onClose={childClose}><button>Child action</button></Modal>
  </Modal>);
  const child = screen.getByRole("dialog", { name: "Child" });
  const backdrop = child.parentElement!.parentElement!;
  const capture = vi.fn();
  Object.defineProperty(backdrop, "setPointerCapture", { value: capture });
  fireEvent.pointerDown(child);
  expect(capture).not.toHaveBeenCalled();
  fireEvent.pointerDown(backdrop, { pointerId: 1 });
  expect(capture).toHaveBeenCalledOnce();
  fireEvent.click(backdrop);
  expect(childClose).toHaveBeenCalledOnce();
  expect(parentClose).not.toHaveBeenCalled();
});
