import { useEffect, useId, useRef, useState } from "react";
import { CATALOG, type CatalogItem } from "../data/catalog";
import { CodeViewer } from "./CodeViewer";
import { animated, ItemPreview } from "./ItemPreview";
import { Cli, Panel, PauseButton, usePause } from "./shared";

const storageKey = "ryukami-motion-favorites";
function favorites(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(value) ? value.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
}
function CopyAction({ label, text }: { label: string; text: string }) {
  const [feedback, setFeedback] = useState("");
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(""), 2000);
    return () => clearTimeout(timer);
  }, [feedback]);
  return (
    <button
      type="button"
      aria-live="polite"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setFeedback("Copiado");
        } catch {
          setFeedback("No se pudo copiar");
        }
      }}
    >
      {feedback || label}
    </button>
  );
}
type Props = {
  item: CatalogItem;
  close: () => void;
  onSearch: (tag: string) => void;
  onNavigate: (url: string) => void;
};
export function PreviewModal({ item, close, onSearch, onNavigate }: Props) {
  const id = useId(),
    tabs = ["Código TSX", "AI Prompt", ...(item.glsl ? ["GLSL"] : []), "shadcn CLI"];
  const [tab, set] = useState(tabs[0]),
    play = usePause();
  const [favorite, save] = useState(() => favorites().includes(item.slug));
  const [error, setError] = useState(false);
  const banner = useRef<HTMLDivElement>(null);
  const url = new URL(location.href);
  url.searchParams.set("item", item.slug);
  function toggleFavorite() {
    const next = new Set(favorites());
    if (favorite) next.delete(item.slug);
    else next.add(item.slug);
    try {
      localStorage.setItem(storageKey, JSON.stringify([...next]));
      save(!favorite);
      setError(false);
    } catch {
      setError(true);
    }
  }
  function tryItem() {
    if (play.paused) play.toggle();
    banner.current?.scrollIntoView({ block: "center" });
    const target = banner.current?.querySelector<HTMLElement>(
      ".stage button,.stage input,.stage [tabindex='0']",
    );
    (target ?? banner.current)?.focus({ preventScroll: true });
  }
  return (
    <Panel kind="inspector" title={item.title} close={close}>
      <div className="panorama" ref={banner} tabIndex={-1}>
        <ItemPreview item={item} {...play} />
        {animated(item) && <PauseButton {...play} />}
      </div>
      <div className="story">
        <div className="row licenses">
          <span>{item.licenseNote ?? "Open Source · MIT"}</span>
          <span>Uso personal y comercial</span>
        </div>
        <h2>{item.title}</h2>
        <p>{item.summary}</p>
        <div className="row actions">
          {item.category === "library" ? (
            <a className="btn primary" href={`/demo/${item.slug}`}>
              Abrir demo completa →
            </a>
          ) : (
            <button className="primary" type="button" onClick={tryItem}>
              Probar interactivo
            </button>
          )}
          <CopyAction label="Copiar AI Prompt" text={item.prompt} />
          <button type="button" aria-pressed={favorite} onClick={toggleFavorite}>
            Favorito ♥
          </button>
          <CopyAction label="Copiar enlace" text={url.href} />
          {error && <span role="alert">No se pudo guardar el favorito.</span>}
        </div>
        <div className="row topics">
          {[...new Set([...item.tags, ...item.stack])].map((tag) => (
            <button key={tag} type="button" onClick={() => onSearch(tag)}>
              {tag}
            </button>
          ))}
        </div>
        <small>DEL PROMPT AL SITIO EN VIVO</small>
        <ol className="steps">
          {["Copia el prompt", "Pégalo en tu agente", "Lanza en vivo"].map((step, i) => (
            <li key={step}>
              <small>0{i + 1}</small>
              {step}
            </li>
          ))}
        </ol>
        <div className="row" role="tablist" aria-label="Inspector">
          {tabs.map((name, i) => (
            <button
              key={name}
              type="button"
              role="tab"
              id={id + i}
              aria-selected={name === tab}
              aria-controls={id}
              tabIndex={name === tab ? 0 : -1}
              onClick={() => set(name)}
              onKeyDown={(e) => {
                const next: Record<string, number> = {
                  ArrowRight: (i + 1) % tabs.length,
                  ArrowLeft: (i + tabs.length - 1) % tabs.length,
                  Home: 0,
                  End: tabs.length - 1,
                };
                if (Object.hasOwn(next, e.key)) {
                  e.preventDefault();
                  set(tabs[next[e.key]]);
                  document.getElementById(id + next[e.key])?.focus();
                }
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <div
          className="tabcontent"
          role="tabpanel"
          id={id}
          aria-labelledby={id + tabs.indexOf(tab)}
        >
          {tab === "shadcn CLI" ? (
            <Cli slug={item.slug} />
          ) : tab === "Código TSX" ? (
            <CodeViewer lang="tsx" filename={`${item.slug}.tsx`} code={item.code} />
          ) : tab === "GLSL" && item.glsl ? (
            <CodeViewer lang="glsl" filename={`${item.slug}.frag.glsl`} code={item.glsl} />
          ) : (
            <CodeViewer lang="text" filename={`${item.slug}.txt`} code={item.prompt} />
          )}
        </div>
        <div className="row between connect">
          <strong>¿Quieres conectar las {CATALOG.length} piezas directo a tu agente IA?</strong>
          <button type="button" onClick={() => onNavigate("/mcp")}>
            Explorar MCP
          </button>
        </div>
      </div>
    </Panel>
  );
}
