import { Menu, Search } from "lucide-react";
import { useState } from "react";
import { CATALOG } from "../data/catalog";
import { Panel } from "./shared";
export const routes = [
  "Inicio",
  "Library",
  "Components",
  "shadcn",
  "Shaders",
  "Videos",
  "Sections",
  "UI",
  "MCP",
];
export function path(t: string) {
  return t === "Inicio" ? "/" : `/${t.toLowerCase()}`;
}
export function Brand() {
  return (
    <a href="/" className="brand">
      <svg width="33" height="32" viewBox="0 0 34 32" fill="currentColor">
        <path d="M1 4h26l6 6-10 9 8 9H20L10 17l9-7H5zM1 14l8 9-5 5H1z" />
      </svg>
      Ryukami Motion
    </a>
  );
}
export function Navbar({ current, open }: { current: string; open: () => void }) {
  const [drawer, setDrawer] = useState(false);
  const nav = (
    <nav>
      {routes.slice(1).map((t) => (
        <a
          key={t}
          aria-current={t === current ? "page" : undefined}
          href={path(t)}
          onClick={() => setDrawer(false)}
        >
          {t}
        </a>
      ))}
    </nav>
  );
  return (
    <header>
      <a className="ribbon" href="/mcp">
        ✦ v4.0 · 12 mundos interactivos + {CATALOG.length} piezas MIT · Explora el registro MCP →
      </a>
      <div className="wrap row between">
        <Brand />
        {nav}
        <div className="row">
          <button type="button" aria-label={`Buscar en ${CATALOG.length} piezas`} onClick={open}>
            <Search />
            {CATALOG.length}
          </button>
          <a href="/mcp" className="btn pearl">
            Conectar MCP
          </a>
          <button type="button" className="menu" aria-label="Menú" onClick={() => setDrawer(true)}>
            <Menu />
          </button>
        </div>
      </div>
      {drawer && (
        <Panel kind="drawer" title="Navegación" close={() => setDrawer(false)}>
          {nav}
        </Panel>
      )}
    </header>
  );
}
