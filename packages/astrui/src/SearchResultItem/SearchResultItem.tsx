import { forwardRef, type ReactNode } from "react";
import { MenuItem, type MenuItemProps } from "../MenuItem/index.js";

export type SearchResultItemProps = Omit<
  MenuItemProps,
  "title" | "children"
> & {
  title: ReactNode;
  description?: string;
  location?: ReactNode;
  category?: ReactNode;
  query?: string;
};

export const SearchResultItem = forwardRef<
  HTMLButtonElement,
  SearchResultItemProps
>(({ title, description, location, category, query, ...props }, ref) => {
  const text = description?.trim() ?? "";
  const search = query?.trim();
  const match = search ? text.toLowerCase().indexOf(search.toLowerCase()) : -1;
  const start = Math.max(0, match - 20);
  const end = search && match >= 0 ? match + search.length : 0;

  return (
    <MenuItem {...props} ref={ref}>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate font-medium">{title}</span>
        {text && (
          <span className="line-clamp-2 text-xs text-txt-muted">
            {match >= 0 ? (
              <>
                {start > 0 && "…"}
                {text.slice(start, match)}
                <mark className="rounded bg-accent text-accent-text">
                  {text.slice(match, end)}
                </mark>
                {text.slice(end, end + 40)}
                {text.length > end + 40 && "…"}
              </>
            ) : (
              text
            )}
          </span>
        )}
        {location && (
          <span className="truncate text-xs text-txt-muted">{location}</span>
        )}
      </div>
      {category && (
        <span className="ms-2 shrink-0 rounded bg-surface-border px-1.5 py-0.5 text-xs">
          {category}
        </span>
      )}
    </MenuItem>
  );
});

SearchResultItem.displayName = "SearchResultItem";
