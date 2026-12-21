import type { Instruction } from "@atlaskit/pragmatic-drag-and-drop-hitbox/tree-item";
import type {
  draggable, dropTargetForElements, monitorForElements,
} from "@atlaskit/pragmatic-drag-and-drop/dist/cjs/entry-point/element/adapter.js";
import { act, fireEvent, render, renderHook, screen, waitFor, within } from "@testing-library/react";
import { useContext, useLayoutEffect, useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DefaultNodeRender, type NodeRenderProps } from "./DefaultNodeRender.js";
import { Tree } from "./TreeView.js";
import { DropIndicator } from "./DropIndicator.js";
import { DependencyContext, TreeContext } from "./tree-context.js";

type Drag = Parameters<typeof draggable>[0];
type Target = Parameters<typeof dropTargetForElements>[0];
type Monitor = Parameters<typeof monitorForElements>[0];
type Drop = Parameters<NonNullable<Monitor["onDrop"]>>[0];

const adapter = vi.hoisted(() => ({
  drags: new Map<HTMLElement, Drag>(),
  targets: new Map<Element, Target>(),
  monitors: new Set<Monitor>(),
  renderPreview: vi.fn(),
}));

vi.mock("@atlaskit/pragmatic-drag-and-drop/dist/cjs/entry-point/element/adapter.js", () => ({
  draggable: (registration: Drag) => {
    adapter.drags.set(registration.element, registration);
    return () => adapter.drags.delete(registration.element);
  },
  dropTargetForElements: (registration: Target) => {
    adapter.targets.set(registration.element, registration);
    return () => adapter.targets.delete(registration.element);
  },
  monitorForElements: (registration: Monitor) => {
    adapter.monitors.add(registration);
    return () => adapter.monitors.delete(registration);
  },
}));
vi.mock("@atlaskit/pragmatic-drag-and-drop/dist/cjs/entry-point/element/set-custom-native-drag-preview.js", () => ({
  setCustomNativeDragPreview: adapter.renderPreview,
}));

const data = [
  { id: "projects", children: [{ id: "draft", children: [] }, { id: "notes", children: [] }] },
  { id: "inbox", children: [] },
];

const makeChild: Instruction = { type: "make-child", currentLevel: 1, indentPerLevel: 16 };
const reorderAbove: Instruction = { type: "reorder-above", currentLevel: 1, indentPerLevel: 16 };
const reorderBelow: Instruction = { type: "reorder-below", currentLevel: 1, indentPerLevel: 16 };
const reparent: Instruction = { type: "reparent", desiredLevel: 0, currentLevel: 1, indentPerLevel: 16 };
const blocked: Instruction = { type: "instruction-blocked", desired: reorderBelow };

function contextFromRow(id: string) {
  const drag = adapter.drags.get(screen.getByTestId(`tree-item-${id}`))!;
  return drag.getInitialData!({} as Parameters<NonNullable<Drag["getInitialData"]>>[0]);
}

const input = {
  altKey: false, button: 0, buttons: 1, ctrlKey: false, metaKey: false,
  shiftKey: false, clientX: 0, clientY: 0, pageX: 0, pageY: 0,
};

function event(source: Record<string, unknown>, to?: string, instruction?: Instruction): Drop {
  const target = to ? {
    element: screen.queryByTestId(`tree-item-${to}`) ?? document.body,
    data: { id: to, instruction },
    dropEffect: "move" as const,
    isActiveDueToStickiness: false,
  } : undefined;
  const current = { dropTargets: target ? [target] : [], input };
  return {
    source: { data: source, element: document.body, dragHandle: null },
    location: { current, initial: current, previous: current },
  };
}

function monitorInput(data: Record<string, unknown>) {
  const payload = event(data);
  return { source: payload.source, initial: payload.location.initial };
}

const ContextNode = (props: NodeRenderProps<object>) => {
  const ref = useRef<HTMLDivElement>(null);
  const context = useContext(TreeContext);
  useLayoutEffect(() => context.registerNodeItem({ itemId: props.item.id, element: ref.current! }), [context, props.item.id]);
  return <div ref={ref} data-testid={`node-${props.item.id}`} data-state={props.state}>
    <DefaultNodeRender {...props} />
    <span data-testid={`structure-${props.item.id}`}>
      {context.getPathToItem(props.item.id).join("/")}|
      {context.getMoveTargets({ itemId: props.item.id }).map((node) => node.id).join(",")}|
      {context.getChildrenOfItem(props.item.id).map((node) => node.id).join(",")}|
      {context.getChildrenOfItem("").map((node) => node.id).join(",")}|
      {context.getPathToItem("unknown").join("/")}
    </span>
  </div>;
};

const attach = vi.fn((record: Record<string, unknown>) => record);
const dependency = {
  DropIndicator: ({ instruction }: { instruction: Instruction }) => <span>{instruction.type} target</span>,
  attachInstruction: attach,
  extractInstruction: (record: Record<string, unknown>) => (record.instruction as Instruction) ?? null,
};

beforeEach(() => {
  attach.mockClear();
  adapter.renderPreview.mockReset();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("TreeView", () => {
  it("shows an expanded subtree, triggers folding, and avoids drag registration when disabled", () => {
    const onExpand = vi.fn();
    const onCollapse = vi.fn();
    const { rerender } = render(<Tree data={data} disableDnd expandedItems={[]} onExpand={onExpand} onCollapse={onCollapse} />);
    expect(screen.queryByText("draft")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Expand projects" }));
    expect(onExpand).toHaveBeenCalledExactlyOnceWith(data[0]);
    rerender(<Tree id="work" data={data} disableDnd expandedItems={["projects"]} onExpand={onExpand} onCollapse={onCollapse} />);
    expect(document.getElementById("work")).toBeInTheDocument();
    expect(screen.getByTestId("tree-item-draft")).toHaveAttribute("data-level", "1");
    const leaf = within(screen.getByTestId("tree-item-draft")).getByRole("button", { name: "" });
    expect(leaf).toBeDisabled();
    fireEvent.mouseEnter(within(screen.getByTestId("tree-item-draft")).getByRole("button", { name: "draft" }));
    fireEvent.click(screen.getByRole("button", { name: "Collapse projects" }));
    expect(onCollapse).toHaveBeenCalledExactlyOnceWith(data[0]);
    expect(adapter.drags.size).toBe(0);
  });

  it("publishes the supported drop events and animates the moved row", async () => {
    const onReparent = vi.fn();
    const onMakeChild = vi.fn();
    const onReorderAbove = vi.fn();
    const onReorderBelow = vi.fn();
    render(
      <DependencyContext.Provider value={dependency}>
        <Tree data={data} expandedItems={["projects"]} NodeRender={ContextNode}
          onReparent={onReparent} onMakeChild={onMakeChild} onReorderAbove={onReorderAbove} onReorderBelow={onReorderBelow} />
      </DependencyContext.Provider>,
    );
    expect(screen.getByTestId("structure-projects")).toHaveTextContent("|inbox|draft,notes|projects,inbox");
    expect(screen.getByTestId("structure-draft")).toHaveTextContent("projects|");
    const animate = vi.fn();
    Object.defineProperty(screen.getByTestId("node-inbox"), "animate", { value: animate });
    const source = contextFromRow("inbox");
    const monitor = [...adapter.monitors].find((registration) => !registration.onDrag && registration.onDrop)!;
    expect(monitor.canMonitor!(monitorInput(source))).toBe(true);
    expect(monitor.canMonitor!(monitorInput({ ...source, uniqueContextId: Symbol() }))).toBe(false);
    act(() => monitor.onDrop!(event(source)));
    act(() => monitor.onDrop!(event({ type: "other" }, "draft", makeChild)));
    act(() => monitor.onDrop!(event(source, "draft")));
    act(() => monitor.onDrop!(event(source, "inbox", makeChild)));
    expect(onMakeChild).not.toHaveBeenCalled();
    for (const [instruction, listener] of [
      [reparent, onReparent], [makeChild, onMakeChild], [reorderAbove, onReorderAbove], [reorderBelow, onReorderBelow],
    ] as const) {
      act(() => monitor.onDrop!(event(source, "draft", instruction)));
      expect(listener).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ itemId: "inbox", targetId: "draft" }));
    }
    await waitFor(() => expect(animate).toHaveBeenCalled());
  });

  it("expands a hovered parent after the delay and cancels expansion when dragging elsewhere", () => {
    vi.useFakeTimers();
    const onExpand = vi.fn();
    const onCollapse = vi.fn();
    const { rerender } = render(
      <DependencyContext.Provider value={dependency}><Tree data={data} onExpand={onExpand} onCollapse={onCollapse} /></DependencyContext.Provider>,
    );
    const element = screen.getByTestId("tree-item-projects");
    const target = adapter.targets.get(element)!;
    const source = contextFromRow("inbox");
    const payload = event(source, "projects", makeChild);
    const over = { ...payload, self: payload.location.current.dropTargets[0] } as Parameters<NonNullable<Target["onDrag"]>>[0];
    expect(target.canDrop!({ source: payload.source, input, element })).toBe(true);
    expect(target.canDrop!({ input, element, source: { ...payload.source, data: { ...source, type: "external" } } })).toBe(false);
    expect(target.getIsSticky!({ input, element, source: payload.source })).toBe(true);
    target.getData!({ input, element, source: payload.source });
    expect(attach).toHaveBeenCalledWith({ id: "projects" }, expect.objectContaining({ currentLevel: 0, mode: "standard" }));
    act(() => target.onDrag!(over));
    expect(screen.getByText("make-child target")).toBeInTheDocument();
    act(() => target.onDragLeave!(over));
    act(() => vi.advanceTimersByTime(500));
    expect(onExpand).not.toHaveBeenCalled();
    act(() => target.onDrag!(over));
    act(() => target.onDrag!(over));
    const reorder = event(source, "projects", reorderAbove);
    act(() => target.onDrag!({ ...reorder, self: reorder.location.current.dropTargets[0] } as typeof over));
    act(() => vi.advanceTimersByTime(500));
    expect(onExpand).not.toHaveBeenCalled();
    act(() => target.onDrag!(over));
    act(() => vi.advanceTimersByTime(500));
    expect(onExpand).toHaveBeenCalledExactlyOnceWith(data[0]);
    const current = contextFromRow("projects");
    const selfDrop = event(current, "projects", reparent);
    act(() => target.onDrag!({ ...selfDrop, self: selfDrop.location.current.dropTargets[0] } as typeof over));
    expect(screen.getByText("reparent target")).toBeInTheDocument();
    const ownChild = event(current, "projects", makeChild);
    act(() => target.onDrag!({ ...ownChild, self: ownChild.location.current.dropTargets[0] } as typeof over));
    expect(screen.queryByText(/target$/)).not.toBeInTheDocument();
    act(() => target.onDrop!(over));
    rerender(<DependencyContext.Provider value={dependency}>
      <Tree data={data} expandedItems={["projects"]} onExpand={onExpand} onCollapse={onCollapse} NodeRender={ContextNode} />
    </DependencyContext.Provider>);
    const openSource = contextFromRow("projects");
    const drag = adapter.drags.get(element)!;
    act(() => drag.onDragStart!(event(openSource)));
    expect(onCollapse).toHaveBeenCalledExactlyOnceWith(data[0]);
    expect(screen.getByTestId("node-projects")).toHaveAttribute("data-state", "dragging");
    act(() => drag.onDrop!(event(openSource)));
    expect(onExpand).toHaveBeenCalledTimes(2);
    act(() => drag.onDragStart!(event(contextFromRow("inbox"))));
    act(() => drag.onDrop!(event(contextFromRow("inbox"))));
    expect(onCollapse).toHaveBeenCalledTimes(1);
    expect(onExpand).toHaveBeenCalledTimes(2);
  });

  it("highlights the parent of an active instruction and clears it after drop", () => {
    render(<DependencyContext.Provider value={dependency}><Tree data={data} expandedItems={["projects"]} NodeRender={ContextNode} /></DependencyContext.Provider>);
    const source = contextFromRow("inbox");
    for (const monitor of adapter.monitors) {
      if (!monitor.onDrag) continue;
      expect(monitor.canMonitor!(monitorInput(source))).toBe(true);
      expect(monitor.canMonitor!(monitorInput({ ...source, uniqueContextId: Symbol() }))).toBe(false);
      act(() => monitor.onDragStart!(event(source)));
      act(() => monitor.onDrag!(event(source, "draft")));
      act(() => monitor.onDrag!(event(source, "draft", reparent)));
    }
    expect(screen.getByTestId("node-projects")).toHaveAttribute("data-state", "idle");
    for (const monitor of adapter.monitors) {
      if (monitor.onDrag) act(() => monitor.onDrag!(event(source, "draft", blocked)));
    }
    expect(screen.getByTestId("node-projects")).toHaveAttribute("data-state", "parent-of-instruction");
    for (const monitor of adapter.monitors) {
      if (monitor.onDrag) act(() => monitor.onDrop!(event(source, "draft", blocked)));
    }
    expect(screen.getByTestId("node-projects")).toHaveAttribute("data-state", "idle");
  });
});

describe("drag rendering", () => {
  it("renders and cleans up the native drag preview", () => {
    render(<Tree data={data} />);
    const row = screen.getByTestId("tree-item-inbox");
    const drag = adapter.drags.get(row)!;
    const start = event(contextFromRow("inbox"));
    act(() => drag.onGenerateDragPreview!({ ...start, nativeSetDragImage: null }));
    expect(adapter.renderPreview).toHaveBeenCalledOnce();
    const preview = document.createElement("div");
    document.body.append(preview);
    const renderPreview = adapter.renderPreview.mock.calls[0][0].render;
    let cleanup!: () => void;
    act(() => { cleanup = renderPreview({ container: preview }); });
    expect(preview).toHaveTextContent("inbox");
    act(() => cleanup());
    expect(preview).toBeEmptyDOMElement();
    preview.remove();
  });

  it("styles blocked, reorder, child, and reparent indicators", () => {
    const { rerender, container } = render(<DropIndicator instruction={blocked} />);
    const indicator = container.firstElementChild;
    expect(indicator).toHaveClass("border-orange-500", "border-b-2");
    rerender(<DropIndicator instruction={reorderAbove} />);
    expect(indicator).toHaveClass("border-accent", "border-t-2");
    expect(indicator).toHaveStyle({ insetInlineStart: "16px" });
    rerender(<DropIndicator instruction={makeChild} />);
    expect(indicator).toHaveClass("border-2", "rounded");
    rerender(<DropIndicator instruction={reparent} />);
    expect(parseFloat((indicator as HTMLElement).style.insetInlineStart)).toBe(0);
  });

  it("supplies an empty tree context outside a tree", () => {
    const { result } = renderHook(() => useContext(TreeContext));
    expect(result.current.getPathToItem("outside")).toEqual([]);
    expect(result.current.getMoveTargets({ itemId: "outside" })).toEqual([]);
    expect(result.current.getChildrenOfItem("outside")).toEqual([]);
    const element = document.createElement("button");
    expect(result.current.dispatch({ type: "toggle", itemId: "outside" })).toBeUndefined();
    expect(result.current.registerTreeItem({ itemId: "outside", element, actionMenuTrigger: element })).toBeUndefined();
    expect(result.current.registerNodeItem({ itemId: "outside", element })).toBeUndefined();
  });
});


it("skips missing slots in source data and tolerates drops without a mounted preview node", () => {
  const sparse = data.slice();
  sparse.length = 3;
  const onReorderBelow = vi.fn();
  function TargetNode({ item }: NodeRenderProps<object>) {
    const context = useContext(TreeContext);
    return <span data-testid={`structure-${item.id}`}>
      {context.getMoveTargets({ itemId: item.id }).map(({ id }) => id).join(",")}
    </span>;
  }
  const { rerender } = render(
    <DependencyContext.Provider value={dependency}>
      <Tree data={sparse} onReorderBelow={onReorderBelow} NodeRender={TargetNode} />
    </DependencyContext.Provider>,
  );
  expect(screen.getByTestId("structure-inbox")).toHaveTextContent("notes,draft");
  rerender(<DependencyContext.Provider value={dependency}>
    <Tree data={data} onReorderBelow={onReorderBelow} />
  </DependencyContext.Provider>);
  const monitor = [...adapter.monitors].find((registration) => !registration.onDrag && registration.onDrop)!;
  act(() => monitor.onDrop!(event(contextFromRow("inbox"), "projects", reorderBelow)));
  expect(onReorderBelow).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ itemId: "inbox", targetId: "projects" }));
});


it("keeps expanded items controlled by the caller when a custom row dispatches an action", () => {
  function CustomNode({ item }: NodeRenderProps<object>) {
    const { dispatch } = useContext(TreeContext);
    return <button onClick={() => dispatch({ type: "toggle", itemId: item.id })}>{item.id}</button>;
  }
  render(<Tree data={data} expandedItems={[]} NodeRender={CustomNode} disableDnd />);
  fireEvent.click(screen.getByRole("button", { name: "projects" }));
  expect(screen.queryByRole("button", { name: "draft" })).not.toBeInTheDocument();
});
