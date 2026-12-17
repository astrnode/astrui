import { lazy, Suspense, useEffect, useState, type MouseEvent } from "react";
import { AppBar } from "@astrnode/astrui/AppBar";
import { AppLogo } from "@astrnode/astrui/AppLogo";
import {
  ThemeSwitch,
  useDocumentTheme,
  type ThemePreference,
} from "@astrnode/astrui/Appearance";
import { catalog, componentPath } from "./catalog";
import { CatalogSidebar } from "./CatalogSidebar";
import { brandImage } from "./brand";

const ComponentPage = lazy(() => import("./docs/ComponentPage"));
const buttonPath = componentPath("button");

function getComponentPath() {
  return window.location.pathname.replace(/\/$/, "") || buttonPath;
}

function getInitialTheme(): ThemePreference {
  const saved = window.localStorage.getItem("astrui-preview-theme");
  return saved === "light" || saved === "dark" ? saved : "system";
}

export function App() {
  const [path, setPath] = useState(getComponentPath);
  const [theme, setTheme] = useState<ThemePreference>(getInitialTheme);
  const [defaultAccent] = useState(() =>
    getComputedStyle(document.documentElement)
      .getPropertyValue("--color-accent")
      .trim(),
  );
  const [accent, setAccent] = useState(
    () =>
      window.sessionStorage.getItem("astrui-preview-accent") ?? defaultAccent,
  );
  const current = catalog.find(
    ({ slug, aliases }) =>
      componentPath(slug) === path ||
      aliases?.some((alias) => componentPath(alias) === path),
  );

  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    ) {
      return;
    }

    event.preventDefault();
    const { href } = event.currentTarget;
    if (href === window.location.href) return;

    window.history.pushState(null, "", href);
    setPath(getComponentPath());
  }

  useDocumentTheme(theme);
  useEffect(() => {
    const onPopState = () => setPath(getComponentPath());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--color-accent", accent);
    window.sessionStorage.setItem("astrui-preview-accent", accent);
    return () => {
      root.style.removeProperty("--color-accent");
    };
  }, [accent]);
  useEffect(
    () => window.localStorage.setItem("astrui-preview-theme", theme),
    [theme],
  );
  useEffect(() => {
    document.title = current
      ? `${current.name} · Astrui`
      : "Component not found · Astrui";
  }, [current]);

  return (
    <>
      <a className="preview-skip" href="#catalog">
        Skip to component
      </a>
      <AppBar
        className="preview-header"
        brand={
          <a className="preview-brand" href={buttonPath} onClick={navigate}>
            <span className="preview-brand-icon">
              <AppLogo src={brandImage} alt="" invertInDark />
            </span>
            <span>Astrui</span>
          </a>
        }
        actions={
          <>
            <span className="preview-header-label">Component library</span>
            <ThemeSwitch value={theme} onChange={setTheme} />
          </>
        }
      />
      <div className="preview-layout">
        <CatalogSidebar selection={current?.slug} onNavigate={navigate} />
        <main className="preview-main" id="catalog" tabIndex={-1}>
          <Suspense fallback={<p role="status">Loading component…</p>}>
            {current ? (
              <ComponentPage
                doc={current}
                accent={accent}
                defaultAccent={defaultAccent}
                onAccentChange={setAccent}
              />
            ) : (
              <article className="component-doc">
                <h1>Component not found</h1>
                <a href={buttonPath} onClick={navigate}>
                  Open Button
                </a>
              </article>
            )}
          </Suspense>
        </main>
      </div>
    </>
  );
}
