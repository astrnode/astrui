import type { Instruction, ItemMode } from "@atlaskit/pragmatic-drag-and-drop-hitbox/tree-item";
import { combine } from "@atlaskit/pragmatic-drag-and-drop/dist/cjs/entry-point/combine.js";
import {
  draggable,
  dropTargetForElements,
  monitorForElements,
} from "@atlaskit/pragmatic-drag-and-drop/dist/cjs/entry-point/element/adapter.js";
import { pointerOutsideOfPreview } from "@atlaskit/pragmatic-drag-and-drop/dist/cjs/entry-point/element/pointer-outside-of-preview.js";
import { setCustomNativeDragPreview } from "@atlaskit/pragmatic-drag-and-drop/dist/cjs/entry-point/element/set-custom-native-drag-preview.js";
import type { DragLocationHistory } from "@atlaskit/pragmatic-drag-and-drop/types";
import {
  Fragment,
  memo,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createRoot } from "react-dom/client";
import invariant from "tiny-invariant";
import { indentPerLevel } from "./constants.js";
import {
  DefaultDragPreview,
  DefaultDragPreviewProps,
} from "./DefaultDragPreview.js";
import { DefaultNodeRender, NodeRenderProps } from "./DefaultNodeRender.js";
import { type TreeItem as TreeItemType } from "./tree.js";
import { DependencyContext, TreeContext } from "./tree-context.js";

function getParentLevelOfInstruction(instruction: Instruction): number {
  if (instruction.type === "instruction-blocked") {
    return getParentLevelOfInstruction(instruction.desired);
  }
  if (instruction.type === "reparent") {
    return instruction.desiredLevel - 1;
  }
  return instruction.currentLevel - 1;
}

function delay({
  waitMs: timeMs,
  fn,
}: {
  waitMs: number;
  fn: () => void;
}): () => void {
  let timeoutId: number | null = window.setTimeout(() => {
    timeoutId = null;
    fn();
  }, timeMs);
  return function cancel() {
    if (timeoutId) {
      window.clearTimeout(timeoutId);
      timeoutId = null;
    }
  };
}

export type TreeItemStates =
  | "idle"
  | "dragging"
  | "preview"
  | "parent-of-instruction";

export type TreeItemProps = {
  item: TreeItemType<object>;
  level: number;
  index: number;
  NodeRender?: React.ComponentType<NodeRenderProps<any>>;
  DragPreview?: React.ComponentType<DefaultDragPreviewProps<any>>;
  siblings: TreeItemType<object>[];
  // TODO: remove these and get them from the context
  // mode: ItemMode;
  expandedItems?: string[];
  onExpand?: (item: TreeItemType<any>) => void;
  onCollapse?: (item: TreeItemType<any>) => void;
  disableDnd?: boolean;
};

const TreeItem = memo(function TreeItem({
  item,
  // mode,
  level,
  index,
  NodeRender = DefaultNodeRender,
  DragPreview = DefaultDragPreview,
  expandedItems,
  onExpand,
  onCollapse,
  disableDnd,
  siblings,
}: TreeItemProps) {
  const buttonRef = useRef<HTMLDivElement>(null);

  const [state, setState] = useState<TreeItemStates>("idle");
  const [instruction, setInstruction] = useState<Instruction | null>(null);

  /**
   * calculate the item mode here
   */

  const mode: ItemMode = useMemo(() => {
    const isExpanded = expandedItems?.includes(item.id);

    if (item.children.length && isExpanded) {
      return "expanded";
    }

    if (index === siblings.length - 1) {
      return "last-in-group";
    }

    return "standard";
  }, [item, siblings, expandedItems]);

  const isExpanded = useMemo(() => {
    return expandedItems?.includes(item.id);
  }, [expandedItems, item]);

  const cancelExpandRef = useRef<(() => void) | null>(null);

  const { uniqueContextId, getPathToItem, registerTreeItem } =
    useContext(TreeContext);
  const { DropIndicator, attachInstruction, extractInstruction } =
    useContext(DependencyContext);

  useEffect(() => {
    if (disableDnd) return;
    invariant(buttonRef.current);
    return registerTreeItem({
      itemId: item.id,
      element: buttonRef.current,
      actionMenuTrigger: null as any,
    });
  }, [item.id, registerTreeItem, disableDnd]);

  const cancelExpand = useCallback(() => {
    cancelExpandRef.current?.();
    cancelExpandRef.current = null;
  }, []);

  const clearParentOfInstructionState = useCallback(() => {
    setState((current) =>
      current === "parent-of-instruction" ? "idle" : current,
    );
  }, []);

  // When an item has an instruction applied
  // we are highlighting it's parent item for improved clarity
  const shouldHighlightParent = useCallback(
    (location: DragLocationHistory): boolean => {
      const target = location.current.dropTargets[0];

      if (!target) {
        return false;
      }

      const instruction = extractInstruction(target.data);

      if (!instruction) {
        return false;
      }

      const targetId = target.data.id;
      invariant(typeof targetId === "string");

      const path = getPathToItem(targetId);
      const parentLevel: number = getParentLevelOfInstruction(instruction);
      const parentId = path[parentLevel];
      return parentId === item.id;
    },
    [getPathToItem, extractInstruction, item],
  );

  useEffect(() => {
    if (disableDnd) return;
    invariant(buttonRef.current);

    function updateIsParentOfInstruction({
      location,
    }: {
      location: DragLocationHistory;
    }) {
      if (shouldHighlightParent(location)) {
        setState("parent-of-instruction");
        return;
      }
      clearParentOfInstructionState();
    }

    return combine(
      draggable({
        element: buttonRef.current,
        getInitialData: () => ({
          id: item.id,
          type: "tree-item",
          isOpenOnDragStart: isExpanded,
          uniqueContextId,
        }),
        onGenerateDragPreview: ({ nativeSetDragImage }) => {
          setCustomNativeDragPreview({
            getOffset: pointerOutsideOfPreview({ x: "16px", y: "8px" }),
            render: ({ container }) => {
              const root = createRoot(container);

              root.render(
                <div className="w-48">
                  <DragPreview item={item} />
                </div>,
              );
              return () => root.unmount();
            },
            nativeSetDragImage,
          });
        },
        onDragStart: ({ source }) => {
          setState("dragging");
          // collapse open items during a drag
          if (source.data.isOpenOnDragStart) {
            onCollapse?.(item);
          }
        },
        onDrop: ({ source }) => {
          setState("idle");
          if (source.data.isOpenOnDragStart) {
            onExpand?.(item);
          }
        },
      }),
      dropTargetForElements({
        element: buttonRef.current,
        getData: ({ input, element }) => {
          const data = { id: item.id };

          return attachInstruction(data, {
            input,
            element,
            indentPerLevel,
            currentLevel: level,
            mode,
            block: [],
            // block: item.isDraft ? ["make-child"] : [],
          });
        },
        canDrop: ({ source }) =>
          source.data.type === "tree-item" &&
          source.data.uniqueContextId === uniqueContextId,
        getIsSticky: () => true,
        onDrag: ({ self, source }) => {
          const instruction = extractInstruction(self.data);

          if (source.data.id !== item.id) {
            // expand after 500ms if still merging
            if (
              instruction?.type === "make-child" &&
              item.children.length &&
              !isExpanded &&
              !cancelExpandRef.current
            ) {
              cancelExpandRef.current = delay({
                waitMs: 500,
                fn: () => {
                  onExpand?.(item);
                  // dispatch({ type: "expand", itemId: item.id });
                },
              });
            }
            if (instruction?.type !== "make-child" && cancelExpandRef.current) {
              cancelExpand();
            }

            setInstruction(instruction);
            return;
          }
          if (instruction?.type === "reparent") {
            setInstruction(instruction);
            return;
          }
          setInstruction(null);
        },
        onDragLeave: () => {
          cancelExpand();
          setInstruction(null);
        },
        onDrop: () => {
          cancelExpand();
          setInstruction(null);
        },
      }),
      monitorForElements({
        canMonitor: ({ source }) =>
          source.data.uniqueContextId === uniqueContextId,
        onDragStart: updateIsParentOfInstruction,
        onDrag: updateIsParentOfInstruction,
        onDrop() {
          clearParentOfInstructionState();
        },
      }),
    );
  }, [
    // dispatch,
    isExpanded,
    item,
    mode,
    level,
    expandedItems,
    cancelExpand,
    uniqueContextId,
    extractInstruction,
    attachInstruction,
    getPathToItem,
    clearParentOfInstructionState,
    shouldHighlightParent,
    onExpand,
    onCollapse,
    DragPreview,
    disableDnd,
  ]);

  useEffect(
    function mount() {
      return function unmount() {
        cancelExpand();
      };
    },
    [cancelExpand],
  );

  return (
    <Fragment>
      <div style={{ position: "relative" }}>
        <div
          id={`tree-item-${item.id}`}
          ref={disableDnd ? null : buttonRef}
          data-index={index}
          data-level={level}
          data-testid={`tree-item-${item.id}`}
          className="relative w-full"
        >
          <div>
            {
              <NodeRender
                item={item}
                level={level}
                indentPerLevel={indentPerLevel}
                state={state}
                onExpand={onExpand}
                onCollapse={onCollapse}
                isExpanded={isExpanded}
              />
            }
          </div>
          {instruction ? <DropIndicator instruction={instruction} /> : null}
        </div>
      </div>
      {item.children.length && isExpanded ? (
        <div>
          {item.children.map((child, index, array) => {
            // const childType: ItemMode = (() => {
            //   if (child.children.length && expandedItems?.includes(child.id)) {
            //     return 'expanded';
            //   }

            //   if (index === array.length - 1) {
            //     return 'last-in-group';
            //   }

            //   return 'standard';
            // })();
            return (
              <TreeItem
                item={child}
                key={child.id}
                level={level + 1}
                // mode={childType}
                index={index}
                onCollapse={onCollapse}
                onExpand={onExpand}
                expandedItems={expandedItems}
                NodeRender={NodeRender}
                DragPreview={DragPreview}
                disableDnd={disableDnd}
                siblings={array}
              />
            );
          })}
        </div>
      ) : null}
    </Fragment>
  );
});

export default TreeItem;
