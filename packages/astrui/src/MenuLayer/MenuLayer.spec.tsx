import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useRef, useState } from "react";
import { Menu } from "../Menu/index.js";
import { MenuItem } from "../MenuItem/index.js";
import { Modal } from "../Modal/index.js";

afterEach(cleanup);
function Fixture({
  onUnderlying = () => {},
  onDismiss = () => {},
  visible = true,
}: {
  onUnderlying?: () => void;
  onDismiss?: () => void;
  visible?: boolean;
}) {
  const anchor = useRef<HTMLButtonElement>(null);
  const childAnchor = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [child, setChild] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [dialog, setDialog] = useState(false);
  return (
    <div onClick={onUnderlying}>
      <button
        ref={anchor}
        onClick={(event) => {
          event.stopPropagation();
          setOpen(true);
        }}
      >
        Open menu
      </button>
      <button onClick={onUnderlying}>Underlying action</button>
      <Menu
        open={open && visible}
        anchorEl={anchor.current}
        onClose={() => {
          onDismiss();
          setOpen(false);
        }}
        data-testid="parent-menu"
      >
        <MenuItem ref={childAnchor} onClick={() => setChild(true)}>
          Open child
        </MenuItem>
        <MenuItem>Parent action</MenuItem>
        <MenuItem
          onClick={() => {
            setOpen(false);
            setDialog(true);
          }}
        >
          Open dialog
        </MenuItem>
        <Menu
          open={child}
          anchorEl={childAnchor.current}
          onClose={() => setChild(false)}
          data-testid="child-menu"
        >
          <input aria-label="Child name" />
          <MenuItem onClick={() => setConfirm(true)}>Confirm action</MenuItem>
          <Modal open={confirm} onClose={() => setConfirm(false)}>
            <button>Confirm</button>
          </Modal>
        </Menu>
      </Menu>
      <Modal open={dialog} onClose={() => setDialog(false)}>
        <button autoFocus>Dialog action</button>
      </Modal>
    </div>
  );
}
const topBackdrop = () => screen.getAllByTestId("menu-layer-backdrop").at(-1)!;
async function openChild() {
  fireEvent.click(screen.getByText("Open menu"));
  await waitFor(() => expect(screen.getByTestId("parent-menu")).toBeVisible());
  fireEvent.click(screen.getByText("Open child"));
  await waitFor(() =>
    expect(screen.getByRole("textbox", { name: "Child name" })).toBeVisible(),
  );
}
describe("modal menu layers", () => {
  it("consumes the whole outside gesture before dismissing", async () => {
    const underlying = vi.fn();
    const dismiss = vi.fn();
    render(<Fixture onUnderlying={underlying} onDismiss={dismiss} />);
    fireEvent.click(screen.getByText("Open menu"));
    await waitFor(() => expect(topBackdrop()).toBeInTheDocument());
    fireEvent.pointerDown(topBackdrop());
    fireEvent.pointerUp(topBackdrop());
    expect(dismiss).not.toHaveBeenCalled();
    fireEvent.click(topBackdrop());
    expect(dismiss).toHaveBeenCalledOnce();
    expect(underlying).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(screen.queryByTestId("parent-menu")).not.toBeInTheDocument(),
    );
  });
  it("dismisses only the child on an outside click", async () => {
    const dismiss = vi.fn();
    render(<Fixture onDismiss={dismiss} />);
    await openChild();
    fireEvent.click(topBackdrop());
    await waitFor(() =>
      expect(screen.queryByTestId("child-menu")).not.toBeInTheDocument(),
    );
    expect(screen.getByTestId("parent-menu")).toBeVisible();
    expect(dismiss).not.toHaveBeenCalled();
    fireEvent.click(topBackdrop());
    expect(dismiss).toHaveBeenCalledOnce();
  });
  it("places the child overlay above the parent menu and below its child", async () => {
    render(<Fixture />);
    await openChild();
    const parent = screen.getByTestId("parent-menu");
    const child = screen.getByTestId("child-menu");
    expect(Number(topBackdrop().style.zIndex)).toBeGreaterThan(
      Number(parent.style.zIndex),
    );
    expect(Number(child.style.zIndex)).toBeGreaterThan(
      Number(topBackdrop().style.zIndex),
    );
  });
  it("Escape dismisses one layer and restores parent focus", async () => {
    render(<Fixture />);
    await openChild();
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() =>
      expect(screen.queryByTestId("child-menu")).not.toBeInTheDocument(),
    );
    expect(screen.getByTestId("parent-menu")).toContainElement(
      document.activeElement as HTMLElement,
    );
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() =>
      expect(screen.queryByTestId("parent-menu")).not.toBeInTheDocument(),
    );
  });
  it("cycles Tab and Shift+Tab only through the active child", async () => {
    render(<Fixture />);
    await openChild();
    const name = screen.getByRole("textbox", { name: "Child name" });
    name.focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(screen.getByText("Confirm action")).toHaveFocus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(name).toHaveFocus();
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(screen.getByText("Confirm action")).toHaveFocus();
  });
  it("treats confirmation as a child layer", async () => {
    render(<Fixture />);
    await openChild();
    fireEvent.click(screen.getByText("Confirm action"));
    await waitFor(() => expect(screen.getByRole("dialog")).toBeVisible());
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(screen.getByTestId("child-menu")).toBeVisible();
    expect(screen.getByTestId("parent-menu")).toBeVisible();
  });
  it("restores scroll styles and removes all overlays on unmount", async () => {
    const before = document.body.style.overflow;
    const { unmount } = render(<Fixture />);
    await openChild();
    fireEvent.click(screen.getByText("Confirm action"));
    expect(document.body.style.overflow).toBe("hidden");
    unmount();
    expect(document.body.style.overflow).toBe(before);
    expect(screen.queryAllByTestId("menu-layer-backdrop")).toHaveLength(0);
    const button = document.createElement("button");
    document.body.append(button);
    button.focus();
    expect(button).toHaveFocus();
    button.remove();
  });
  it("consumes outside right-clicks as dismissal", async () => {
    const dismiss = vi.fn();
    render(<Fixture onDismiss={dismiss} />);
    fireEvent.click(screen.getByText("Open menu"));
    await waitFor(() => expect(topBackdrop()).toBeInTheDocument());
    fireEvent.contextMenu(topBackdrop());
    expect(dismiss).toHaveBeenCalledOnce();
  });
  it("does not steal focus from a dialog opened by a menu action", async () => {
    render(<Fixture />);
    fireEvent.click(screen.getByText("Open menu"));
    await waitFor(() =>
      expect(screen.getByTestId("parent-menu")).toBeVisible(),
    );
    fireEvent.click(screen.getByText("Open dialog"));
    await waitFor(() =>
      expect(screen.queryByTestId("parent-menu")).not.toBeInTheDocument(),
    );
    expect(screen.getByText("Dialog action")).toHaveFocus();
  });
  it("closes descendants when a mounted ancestor closes", async () => {
    const { rerender } = render(<Fixture />);
    await openChild();
    rerender(<Fixture visible={false} />);
    await waitFor(() =>
      expect(screen.queryAllByTestId("menu-layer-backdrop")).toHaveLength(0),
    );
    rerender(<Fixture visible />);
    await waitFor(() =>
      expect(screen.getByTestId("parent-menu")).toBeVisible(),
    );
    await waitFor(() =>
      expect(screen.queryByTestId("child-menu")).not.toBeInTheDocument(),
    );
  });
});

it("does not let a background layer dismiss when its backdrop receives a click", async () => {
  const dismiss = vi.fn();
  render(<Fixture onDismiss={dismiss} />);
  await openChild();
  fireEvent.click(screen.getAllByTestId("menu-layer-backdrop")[0]);
  expect(dismiss).not.toHaveBeenCalled();
  expect(screen.getByTestId("child-menu")).toBeVisible();
});
