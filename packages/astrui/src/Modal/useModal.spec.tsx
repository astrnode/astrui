import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { Modal } from "./Modal.js";
import { useModalContext } from "./ModalContext.js";
import { useModal } from "./useModal.js";

it("provides a state controller for opening and closing a modal", () => {
  const { result } = renderHook(useModal);
  expect(result.current.open).toBe(false);
  act(() => result.current.setOpen(true));
  expect(result.current.open).toBe(true);
  act(() => result.current.onClose());
  expect(result.current.open).toBe(false);
});

it("lets a descendant dismiss its nearest modal through context", () => {
  const close = vi.fn();
  function Content() {
    const { open, onClose } = useModalContext();
    return <button onClick={onClose}>{open ? "Close" : "Closed"}</button>;
  }
  const view = render(<Content />);
  fireEvent.click(screen.getByRole("button", { name: "Closed" }));
  view.rerender(<Modal open onClose={close}><Content /></Modal>);
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(close).toHaveBeenCalledOnce();
});
