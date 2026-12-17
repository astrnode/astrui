import { Button } from "../Button/index.js";
import { withoutClickPropagation } from "../internal/withoutClickPropagation.js";
import { MenuItemRow } from "../MenuItem/index.js";
import { useMenuItemContext } from "../MenuItem/index.js";
import { cn } from "../internal/cn.js";
import { TreeItem } from "./tree.js";
import { TreeItemStates } from "./tree-item.js";

export type NodeRenderProps<T extends object> = {
  item: TreeItem<T>;
  level: number;
  indentPerLevel: number;
  state: TreeItemStates;
  onExpand?: (item: TreeItem<T>) => void;
  onCollapse?: (item: TreeItem<T>) => void;
  isExpanded?: boolean;
};

function NodeMarker({
  isExpanded,
  hasChildren,
}: {
  isExpanded: boolean | undefined;
  hasChildren: boolean;
}) {
  const { isHovered } = useMenuItemContext();

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-6 items-center justify-center transition-transform",
        hasChildren && isExpanded && "rotate-90",
      )}
    >
      {hasChildren ? "›" : isHovered ? "·" : "▤"}
    </span>
  );
}

export const DefaultNodeRender = <T extends object>(
  props: NodeRenderProps<T>,
) => {
  const {
    item,
    level,
    indentPerLevel,
    state,
    onExpand,
    onCollapse,
    isExpanded,
  } = props;

  return (
    <MenuItemRow
      className={cn(
        state === "parent-of-instruction" && "bg-primary/50",
        state === "dragging" && "opacity-50",
      )}
      compact
    >
      <div
        className="flex items-center gap-1"
        style={{ paddingLeft: level * indentPerLevel }}
      >
        <Button
          size="icon-xs"
          variant="text"
          aria-label={
            item.children.length
              ? isExpanded
                ? `Collapse ${item.id}`
                : `Expand ${item.id}`
              : undefined
          }
          aria-expanded={item.children.length ? Boolean(isExpanded) : undefined}
          disabled={item.children.length === 0}
          onClick={withoutClickPropagation(() => {
            if (isExpanded) {
              onCollapse?.(item);
            } else {
              onExpand?.(item);
            }
          })}
          className={cn(
            item.children.length === 0 && "cursor-default hover:bg-transparent",
          )}
        >
          <NodeMarker
            isExpanded={isExpanded}
            hasChildren={item.children.length > 0}
          />
        </Button>
        <div>{item.id}</div>
      </div>
    </MenuItemRow>
  );
};
