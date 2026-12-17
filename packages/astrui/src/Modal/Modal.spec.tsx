import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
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
