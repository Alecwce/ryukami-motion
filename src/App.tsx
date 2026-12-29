import Lenis from "lenis";
import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { CommandSearch } from "./components/CommandSearch";
import { Footer } from "./components/Footer";
import { Navbar, path, routes } from "./components/Navbar";
import { PreviewModal } from "./components/PreviewModal";
import { useReduced } from "./components/shared";
import { CATALOG, type CatalogItem } from "./data/catalog";
import { ComponentsView } from "./pages/ComponentsView";
import { HomeView } from "./pages/HomeView";
import { LibraryView } from "./pages/LibraryView";

import { SectionsView } from "./pages/SectionsView";
import { ShadcnView } from "./pages/ShadcnView";
import { ShadersView } from "./pages/ShadersView";
import { UiView } from "./pages/UiView";
import { VideosView } from "./pages/VideosView";

const McpView = lazy(() => import("./pages/McpView").then((m) => ({ default: m.McpView })));
const DemoView = lazy(() => import("./pages/DemoView").then((m) => ({ default: m.DemoView })));
function linkedItem() {
  const slug = new URL(location.href).searchParams.get("item");
  return CATALOG.find((i) => i.slug === slug);
}
function route() {
  const demo = location.pathname.match(/^\/demo\/([^/]+)\/?$/);
  if (demo) return { slug: demo[1], section: "Library" };
  return {
    slug: "",
    section: routes.find((t) => path(t) === location.pathname.replace(/\/$/, "")) ?? "Inicio",
  };
}
export default function App() {
  const [{ section: current, slug }, setCurrent] = useState(route),
    [item, setItem] = useState<CatalogItem | undefined>(linkedItem),
    [search, setSearch] = useState<string | null>(null),
    reduce = useReduced();
  useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({
      autoRaf: true,
      prevent: () => !!document.querySelector("dialog[open]"),
    });
    return () => lenis.destroy();
  }, [reduce]);
  const go = useCallback(() => {
    setCurrent(route());
    setItem(linkedItem());
    setSearch(null);
    window.scrollTo(0, 0);
  }, []);
  const navigate = useCallback(
    (url: string) => {
      history.pushState(null, "", url);
      go();
    },
    [go],
  );
  useEffect(() => {
    function link(e: MouseEvent) {
      const a = e.target instanceof Element ? e.target.closest("a") : null;
      if (
        !a ||
        a.target ||
        a.origin !== location.origin ||
        e.ctrlKey ||
        e.shiftKey ||
        e.metaKey ||
        e.altKey ||
        e.button ||
        e.defaultPrevented
      )
        return;
      e.preventDefault();
      navigate(a.href);
    }
    function open() {
      setSearch("");
    }
    function key(e: KeyboardEvent) {
      if (
        (e.key === "/" &&
          !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) ||
        ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")
      ) {
        e.preventDefault();
        open();
      }
    }
    window.addEventListener("search-catalog", open);
    window.addEventListener("keydown", key);
    window.addEventListener("popstate", go);
    document.addEventListener("click", link);
    return () => {
      window.removeEventListener("search-catalog", open);
      window.removeEventListener("keydown", key);
      window.removeEventListener("popstate", go);
      document.removeEventListener("click", link);
    };
  }, [go, navigate]);
  const View = [
    HomeView,
    LibraryView,
    ComponentsView,
    ShadcnView,
    ShadersView,
    VideosView,
    SectionsView,
    UiView,
    McpView,
  ][routes.indexOf(current)];
  function closeItem() {
    const url = new URL(location.href);
    if (url.searchParams.has("item")) {
      url.searchParams.delete("item");
      history.replaceState(history.state, "", url);
    }
    setItem(undefined);
  }
  function inspect(i: CatalogItem) {
    if (item) closeItem();
    setSearch(null);
    setItem(i);
  }
  return (
    <>
      <Suspense fallback={<p role="status">Cargando…</p>}>
        {slug ? (
          <DemoView slug={slug} onBack={() => navigate("/library")} onInspect={inspect} />
        ) : (
          <>
            <Navbar current={current} open={() => setSearch("")} />
            <main>
              <View inspect={inspect} onOpenDemo={(id) => navigate(`/demo/${id}`)} />
            </main>
            <Footer />
          </>
        )}
      </Suspense>
      {item && (
        <PreviewModal
          key={item.slug}
          item={item}
          close={closeItem}
          onSearch={(tag) => {
            closeItem();
            setSearch(tag);
          }}
          onNavigate={navigate}
        />
      )}
      {search !== null && (
        <CommandSearch initial={search} close={() => setSearch(null)} inspect={inspect} />
      )}
    </>
  );
}
