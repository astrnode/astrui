import { MenuItemRow } from "../MenuItem/index.js";
import type { TreeItem } from "./tree.js";

export type DefaultDragPreviewProps<T extends object> = {
  item: TreeItem<T>;
};

export const DefaultDragPreview = <T extends object>(
  props: DefaultDragPreviewProps<T>,
) => {
  const { item } = props;

  return (
    <MenuItemRow compact role="presentation" tabIndex={-1}>
      <div className="flex items-center gap-1">
        <span className="flex size-6 items-center justify-center" aria-hidden>
          ▤
        </span>
        <div>{item.id}</div>
      </div>
    </MenuItemRow>
  );
};
