import Lenis from "lenis";
import { useEffect, useState } from "react";
import { CommandSearch } from "./components/CommandSearch";
import { Footer } from "./components/Footer";
import { Navbar, path, routes } from "./components/Navbar";
import { PreviewModal } from "./components/PreviewModal";
import { useReduced } from "./components/shared";
import type { CatalogItem } from "./data/catalog";
import { ComponentsView } from "./pages/ComponentsView";
import { HomeView } from "./pages/HomeView";
import { LibraryView } from "./pages/LibraryView";
import { McpView } from "./pages/McpView";
import { SectionsView } from "./pages/SectionsView";
import { ShadcnView } from "./pages/ShadcnView";
import { ShadersView } from "./pages/ShadersView";
import { UiView } from "./pages/UiView";
import { VideosView } from "./pages/VideosView";

function route() {
  return routes.find((t) => path(t) === location.pathname.replace(/\/$/, "")) ?? "Inicio";
}
export default function App() {
  const [current, setCurrent] = useState(route),
    [item, setItem] = useState<CatalogItem>(),
    [search, setSearch] = useState(false),
    reduce = useReduced();
  useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({
      autoRaf: true,
      prevent: () => !!document.querySelector("dialog[open]"),
    });
    return () => lenis.destroy();
  }, [reduce]);
  useEffect(() => {
    function go() {
      setCurrent(route());
      setItem(undefined);
      setSearch(false);
      window.scrollTo(0, 0);
    }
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
      history.pushState(null, "", a.href);
      go();
    }
    function open() {
      setSearch(true);
    }
    function key(e: KeyboardEvent) {
      if (
        (e.key === "/" && !(e.target instanceof HTMLInputElement)) ||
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
  }, []);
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
  function inspect(i: CatalogItem) {
    setSearch(false);
    setItem(i);
  }
  return (
    <>
      <Navbar current={current} open={() => setSearch(true)} />
      <main>
        <View inspect={inspect} />
      </main>
      <Footer />
      {item && <PreviewModal key={item.slug} item={item} close={() => setItem(undefined)} />}
      {search && <CommandSearch close={() => setSearch(false)} inspect={inspect} />}
    </>
  );
}
