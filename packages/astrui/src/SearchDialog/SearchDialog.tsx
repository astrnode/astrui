import { useEffect, useId, useRef, useState } from "react";
import { Modal } from "../Modal/index.js";
import { SearchField } from "../SearchField/index.js";
import { SearchResultItem } from "../SearchResultItem/index.js";

export type SearchDialogItem = {
  id: string;
  title: string;
  description?: string;
  location?: string;
  category?: string;
};

export type SearchDialogProps<T extends SearchDialogItem = SearchDialogItem> = {
  open: boolean;
  items: readonly T[];
  onSelect: (item: T, query: string) => void;
  onClose: () => void;
  label?: string;
  placeholder?: string;
  emptyMessage?: string;
  filterItem?: (item: T, query: string) => boolean;
};

function includesQuery(item: SearchDialogItem, query: string) {
  return [item.title, item.description, item.location, item.category].some(
    (field) => field?.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
  );
}

export function SearchDialog<T extends SearchDialogItem>({
  open,
  ...props
}: SearchDialogProps<T>) {
  return open ? <OpenSearchDialog {...props} open /> : null;
}

function OpenSearchDialog<T extends SearchDialogItem>({
  items,
  onSelect,
  onClose,
  label = "Search",
  placeholder = "Search items…",
  emptyMessage = "No matching items.",
  filterItem = includesQuery,
}: SearchDialogProps<T>) {
  const listId = useId();
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(0);
  const activeRef = useRef<HTMLButtonElement>(null);
  const term = query.trim();
  const filtered = term
    ? items.filter((item) => filterItem(item, term))
    : items;
  const active = Math.min(highlighted, filtered.length - 1);
  const optionId = (index: number) => `${listId}-${index}`;

  useEffect(() => {
    activeRef.current?.scrollIntoView?.({ block: "nearest" });
  }, [active, filtered[active]?.id]);

  const select = (item: T) => {
    onSelect(item, term);
    onClose();
  };
  const update = (value: string) => {
    setQuery(value);
    setHighlighted(0);
  };

  return (
    <Modal
      open
      aria-label={label}
      onClose={onClose}
      className="flex w-[min(38rem,calc(100vw-2rem))] flex-col gap-2 rounded-lg border border-surface-border p-3 shadow-xl"
    >
      <SearchField
        aria-label={label}
        aria-controls={listId}
        aria-activedescendant={active >= 0 ? optionId(active) : undefined}
        aria-autocomplete="list"
        aria-expanded
        role="combobox"
        placeholder={placeholder}
        value={query}
        onChange={(event) => update(event.currentTarget.value)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing || active < 0) return;
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const delta = event.key === "ArrowDown" ? 1 : -1;
            setHighlighted(
              (active + delta + filtered.length) % filtered.length,
            );
          } else if (event.key === "Enter") {
            event.preventDefault();
            select(filtered[active]);
          }
        }}
        onClear={() => update("")}
      />
      <div
        id={listId}
        aria-label="Results"
        role="listbox"
        className="astrui-scrollbar max-h-80 overflow-auto"
      >
        {filtered.map((item, index) => (
          <SearchResultItem
            id={optionId(index)}
            key={item.id}
            ref={index === active ? activeRef : undefined}
            title={item.title}
            description={item.description}
            category={item.category}
            location={item.location}
            query={term}
            role="option"
            tabIndex={-1}
            aria-selected={index === active}
            selected={index === active}
            onMouseEnter={() => setHighlighted(index)}
            onClick={() => select(item)}
          />
        ))}
      </div>
      {!filtered.length && (
        <p role="status" className="p-2 text-sm text-txt-muted">
          {emptyMessage}
        </p>
      )}
    </Modal>
  );
}
