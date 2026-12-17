import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import memoizeOne from "memoize-one";
import invariant from "tiny-invariant";

import type { Instruction, ItemMode } from "@atlaskit/pragmatic-drag-and-drop-hitbox/tree-item";
import * as liveRegion from "@atlaskit/pragmatic-drag-and-drop-live-region";
import { combine } from "@atlaskit/pragmatic-drag-and-drop/dist/cjs/entry-point/combine.js";
import { monitorForElements } from "@atlaskit/pragmatic-drag-and-drop/dist/cjs/entry-point/element/adapter.js";
import { DefaultDragPreviewProps } from "./DefaultDragPreview.js";
import { NodeRenderProps } from "./DefaultNodeRender.js";
import { tree, TreeAction, type TreeItem as TreeItemType } from "./tree.js";
import {
  DependencyContext,
  TreeContext,
  TreeContextValue,
} from "./tree-context.js";
import TreeItem from "./tree-item.js";

type CleanupFn = () => void;

function createTreeItemRegistry() {
  const registry = new Map<
    string,
    { element: HTMLElement; actionMenuTrigger: HTMLElement }
  >();

  const registerTreeItem = ({
    itemId,
    element,
    actionMenuTrigger,
  }: {
    itemId: string;
    element: HTMLElement;
    actionMenuTrigger: HTMLElement;
  }): CleanupFn => {
    registry.set(itemId, { element, actionMenuTrigger });
    return () => {
      registry.delete(itemId);
    };
  };

  return { registry, registerTreeItem };
}

function createNodeRenderRegistry() {
  const registry = new Map<string, { element: HTMLElement }>();

  const registerTreeItem = ({
    itemId,
    element,
  }: {
    itemId: string;
    element: HTMLElement;
  }): CleanupFn => {
    registry.set(itemId, { element });
    return () => {
      registry.delete(itemId);
    };
  };

  return { registry, registerTreeItem };
}
type OnReparent = {
  currentLevel: number;
  indentPerLevel: number;
  desiredLevel: number;
  itemId: string;
  targetId: string;
};

type MakeChild = {
  currentLevel: number;
  indentPerLevel: number;
  itemId: string;
  targetId: string;
};

type ReorderAbove = {
  currentLevel: number;
  indentPerLevel: number;
  itemId: string;
  targetId: string;
};

type ReorderBelow = {
  currentLevel: number;
  indentPerLevel: number;
  itemId: string;
  targetId: string;
};

export type TreeProps<T extends object> = {
  id?: string;
  data: TreeItemType<T>[];
  expandedItems?: string[];
  onExpand?: (item: TreeItemType<T>) => void;
  onCollapse?: (item: TreeItemType<T>) => void;
  onReparent?: (args: OnReparent) => void;
  onMakeChild?: (args: MakeChild) => void;
  onReorderAbove?: (args: ReorderAbove) => void;
  onReorderBelow?: (args: ReorderBelow) => void;
  NodeRender?: React.ComponentType<NodeRenderProps<T>>;
  DragPreview?: React.ComponentType<DefaultDragPreviewProps<T>>;
  disableDnd?: boolean;
};

export const Tree = <T extends object>(props: TreeProps<T>) => {
  const {
    onReparent,
    onMakeChild,
    onReorderAbove,
    onReorderBelow,
    disableDnd,
  } = props;
  // const [state, updateState] = useReducer(
  //   treeStateReducer,
  //   null,
  //   getInitialTreeState
  // );

  const ref = useRef<HTMLDivElement>(null);
  const { extractInstruction } = useContext(DependencyContext);
  const [{ registry, registerTreeItem }] = useState(createTreeItemRegistry);
  const [{ registry: nodeRegistry, registerTreeItem: registerNodeItem }] =
    useState(createNodeRenderRegistry);
  const [lastAction, setLastAction] = useState<TreeAction | null>(null);

  const lastStateRef = useRef<TreeItemType<T>[]>(props.data);

  useEffect(() => {
    lastStateRef.current = props.data;
  }, [props.data]);

  useEffect(() => {
    if (lastAction === null) {
      return;
    }

    if (lastAction.type === "instruction") {
      const { element } = nodeRegistry.get(lastAction.itemId) ?? {};
      if (element) {
        element.animate(
          [
            {
              backgroundColor: "var(--color-surface-active)",
            },
            {},
          ],
          {
            duration: 300,
            easing: "cubic-bezier(0.25, 0.1, 0.25, 1.0)",
            iterations: 1,
          },
        );
      }
    }
  }, [lastAction, nodeRegistry]);

  useEffect(() => {
    return () => {
      liveRegion.cleanup();
    };
  }, []);

  /**
   * Returns the items that the item with `itemId` can be moved to.
   *
   * Uses a depth-first search (DFS) to compile a list of possible targets.
   */
  const getMoveTargets = useCallback(({ itemId }: { itemId: string }) => {
    const data = lastStateRef.current;

    const targets = [];

    const searchStack = Array.from(data);
    while (searchStack.length > 0) {
      const node = searchStack.pop();

      if (!node) {
        continue;
      }

      /**
       * If the current node is the item we want to move, then it is not a valid
       * move target and neither are its children.
       */
      if (node.id === itemId) {
        continue;
      }

      targets.push(node);

      node.children.forEach((childNode) => searchStack.push(childNode));
    }

    return targets;
  }, []);

  const getChildrenOfItem = useCallback((itemId: string) => {
    const data = lastStateRef.current;

    /**
     * An empty string is representing the root
     */
    if (itemId === "") {
      return data;
    }

    const item = tree.find(data, itemId);
    invariant(item);
    return item.children;
  }, []);

  const context = useMemo<TreeContextValue>(
    () => ({
      dispatch: () => {},
      uniqueContextId: Symbol("unique-id"),
      // memoizing this function as it is called by all tree items repeatedly
      // An ideal refactor would be to update our data shape
      // to allow quick lookups of parents
      getPathToItem: memoizeOne(
        (targetId: string) =>
          tree.getPathToItem({ current: lastStateRef.current, targetId }) ?? [],
      ),
      getMoveTargets,
      getChildrenOfItem,
      registerTreeItem,
      registerNodeItem,
    }),
    [getChildrenOfItem, getMoveTargets, registerTreeItem, registerNodeItem],
  );

  useEffect(() => {
    if (disableDnd) return;
    invariant(ref.current);
    return combine(
      monitorForElements({
        canMonitor: ({ source }) =>
          source.data.uniqueContextId === context.uniqueContextId,
        onDrop(args) {
          const { location, source } = args;
          // didn't drop on anything
          if (!location.current.dropTargets.length) {
            return;
          }

          if (source.data.type === "tree-item") {
            const itemId = source.data.id as string;

            const target = location.current.dropTargets[0];
            if (!target) return;
            const targetId = target.data.id as string;

            const instruction: Instruction | null = extractInstruction(
              target.data,
            );

            // if (itemId === target.data.id) {
            //   return;
            // }

            if (instruction !== null) {
              setLastAction({
                type: "instruction",
                instruction,
                itemId,
                targetId,
              });
              if (instruction.type === "reparent") {
                const { currentLevel, indentPerLevel, desiredLevel } =
                  instruction;
                onReparent?.({
                  currentLevel,
                  indentPerLevel,
                  desiredLevel,
                  itemId,
                  targetId,
                });
                return;
              }

              if (instruction.type === "make-child" && itemId !== targetId) {
                const { currentLevel, indentPerLevel } = instruction;
                onMakeChild?.({
                  currentLevel,
                  indentPerLevel,
                  itemId,
                  targetId,
                });
                return;
              }

              if (instruction.type === "reorder-above") {
                const { currentLevel, indentPerLevel } = instruction;
                onReorderAbove?.({
                  currentLevel,
                  indentPerLevel,
                  itemId,
                  targetId,
                });
                return;
              }

              if (instruction.type === "reorder-below") {
                const { currentLevel, indentPerLevel } = instruction;
                onReorderBelow?.({
                  currentLevel,
                  indentPerLevel,
                  itemId,
                  targetId,
                });
                return;
              }
            }
          }
        },
      }),
    );
  }, [
    context,
    extractInstruction,
    onReparent,
    onMakeChild,
    onReorderAbove,
    onReorderBelow,
    disableDnd,
  ]);

  return (
    <TreeContext.Provider value={context}>
      <div
        id={props.id ?? "tree"}
        ref={disableDnd ? null : ref}
        className="h-full"
      >
        {props.data.map((item, index, array) => {
          // const type: ItemMode = (() => {
          //   const isExpanded = props.expandedItems?.includes(item.id);

          //   if (item.children.length && isExpanded) {
          //     return 'expanded';
          //   }

          //   if (index === array.length - 1) {
          //     return 'last-in-group';
          //   }

          //   return 'standard';
          // })();

          return (
            <TreeItem
              key={item.id}
              item={item}
              level={0}
              // mode={type}
              siblings={array}
              index={index}
              onExpand={props.onExpand}
              onCollapse={props.onCollapse}
              expandedItems={props.expandedItems}
              NodeRender={props.NodeRender}
              DragPreview={props.DragPreview}
              disableDnd={disableDnd}
            />
          );
        })}
      </div>
    </TreeContext.Provider>
  );
};
