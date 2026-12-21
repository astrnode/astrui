import { useState, type MouseEventHandler } from "react";
import { BetaChip } from "@astrnode/astrui/BetaChip";
import { Button } from "@astrnode/astrui/Button";
import { SearchField } from "@astrnode/astrui/SearchField";
import { catalog, componentPath } from "./catalog";

type CatalogSidebarProps = {
  selection?: string;
  onNavigate: MouseEventHandler<HTMLAnchorElement>;
};

export function CatalogSidebar({ selection, onNavigate }: CatalogSidebarProps) {
  const [expanded, setExpanded] = useState(true);
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const term = query.trim().toLowerCase();
  const entries = catalog.filter(({ name, exports }) =>
    `${name} ${exports}`.toLowerCase().includes(term),
  );

  function updateQuery(value: string) {
    setQuery(value);
    setExpanded(true);
  }

  return (
    <aside className="preview-sidebar" data-mobile-open={mobileOpen}>
      <Button
        className="catalog-mobile-toggle"
        variant="text"
        aria-controls="component-navigation"
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        Browse components
        <span className="catalog-disclosure-arrow" data-icon="inline-end" aria-hidden="true">›</span>
      </Button>
      <nav
        id="component-navigation"
        className="catalog-sidebar-nav"
        aria-label="Components"
      >
        <SearchField
          className="catalog-search"
          aria-label="Filter components"
          placeholder="Filter components…"
          value={query}
          onChange={(event) => updateQuery(event.currentTarget.value)}
          onClear={() => updateQuery("")}
        />
        <Button
          className="catalog-tree-branch"
          variant="text"
          aria-controls="catalog-tree"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          <span className="catalog-disclosure-arrow" data-icon="inline-start" aria-hidden="true">›</span>
          Components
        </Button>
        <div id="catalog-tree" hidden={!expanded}>
          {entries.length > 0 ? (
            <ul>
              {entries.map(({ slug, name, isNew }) => (
                <li key={slug}>
                  <a
                    className="catalog-tree-leaf"
                    href={componentPath(slug)}
                    onClick={onNavigate}
                    aria-current={slug === selection ? "page" : undefined}
                  >
                    {name}
                    {isNew && <BetaChip>New</BetaChip>}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="catalog-empty" role="status">No matching components.</p>
          )}
        </div>
      </nav>
    </aside>
  );
}
