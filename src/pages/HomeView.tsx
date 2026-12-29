import { useState } from "react";
import { animated, ItemPreview } from "../components/ItemPreview";
import { Code, PauseButton, usePause } from "../components/shared";
import { HeroAtmosphere } from "../components/webgl/HeroAtmosphere";
import { CATALOG, type CatalogItem } from "../data/catalog";
import { type Inspect, Showcase } from "./Gallery";

export function HomeView({ inspect, onOpenDemo }: Inspect) {
  const play = usePause();
  return (
    <>
      <section className="cinema">
        <HeroAtmosphere paused={play.paused} />
        <div className="wrap">
          <small>NUEVO MUNDO CADA SEMANA · MIT</small>
          <h1>
            Construye webs que
            <br />
            se mueven con <em>vida.</em>
          </h1>
          <p>
            Biblioteca curada de escenas 3D, shaders GLSL y componentes listos para copiar o
            conectar vía MCP en tus proyectos.
          </p>
          <div className="row calls">
            <a className="btn pearl" href="/library">
              Explorar biblioteca →
            </a>
            <a className="btn" href="/mcp">
              Conectar MCP
            </a>
          </div>
          <div className="trust">
            <span aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
            {CATALOG.length} piezas open source · MIT · React 19 + Three.js
          </div>
          <PauseButton {...play} />
        </div>
      </section>
      <Marquee />
      <div className="wrap">
        <Showcase home inspect={inspect} onOpenDemo={onOpenDemo} />
        <Pieces inspect={inspect} />
        <section className="quick" aria-label="Acceso rápido">
          <a href="/shaders">
            Shaders GLSL <sup>06</sup> ↗
          </a>
          <a href="/videos">
            Vídeos WebM <sup>05</sup> ↗
          </a>
          <div>
            <a href="/mcp">
              Servidor MCP <sup>stdio</sup> ↗
            </a>
            <Code text="node mcp/server.mjs" />
          </div>
        </section>
      </div>
    </>
  );
}

const selection = [
  "magnetic-button",
  "glow-button",
  "tilt-glass",
  "spotlight-bento",
  "elastic-dock",
  "animated-tabs",
  "kinetic-card",
  "bento-grid",
  "command-modal",
  "code-copy-bar",
  "metric-counter",
  "shader-backdrop",
];
const pieces = CATALOG.filter((item) => item.pieceType && item.previewType !== "three");
const featured = pieces
  .filter((item) => selection.includes(item.slug))
  .sort((a, b) => selection.indexOf(a.slug) - selection.indexOf(b.slug));
const palettes = [
  ["light", "#F4F2EC"],
  ["light", "#F5D656"],
  ["warm", "#EE6B4B"],
  ["dark", "#1B1E28"],
  ["dark", "#0B0C10"],
  ["dark", "radial-gradient(ellipse at 50% 70%, #64331988, transparent 68%), #1E110B"],
];
function Pieces({ inspect }: Inspect) {
  const [filter, set] = useState("Todo");
  const items = filter === "Todo" ? featured : pieces.filter((i) => i.pieceType === filter);
  return (
    <section className="shelf">
      <div className="row between">
        <div>
          <small>COMPONENTES EN LA BIBLIOTECA</small>
          <h2>Una pieza a la vez</h2>
        </div>
        <p>
          No todo proyecto necesita una página completa. Un botón que responde, una tarjeta 3D o un
          campo de luz listo para pegar.
        </p>
      </div>
      <div className="shortcuts">
        {["Todo", "Button", "3D", "Navigation", "Card", "Input", "Loader", "Background"].map(
          (t) => (
            <button key={t} type="button" aria-pressed={filter === t} onClick={() => set(t)}>
              {t}
            </button>
          ),
        )}
      </div>
      <div className="worlds">
        {items.map((item, index) => (
          <Piece key={item.slug} item={item} index={index} inspect={inspect} />
        ))}
      </div>
    </section>
  );
}
function Piece({ item, index, inspect }: Inspect & { item: CatalogItem; index: number }) {
  const play = usePause();
  const [tone, background] = palettes[index % palettes.length];
  return (
    <article className="piece">
      <div className="piece-stage" data-tone={tone} style={{ background }}>
        <ItemPreview item={item} {...play} />
      </div>
      <div className="row between legend">
        <div>
          <h3>{item.title}</h3>
          <span>{item.pieceType}</span>
        </div>
        {animated(item) && <PauseButton {...play} />}
        <button type="button" onClick={() => inspect(item)}>
          Inspeccionar ↗
        </button>
      </div>
    </article>
  );
}

function Marquee() {
  const play = usePause();
  const stack =
    "VITE ✦ REACT 19 ✦ TAILWIND 4 ✦ THREE.JS ✦ WEBGL ✦ GLSL ✦ MOTION ✦ LENIS ✦ SHIKI ✦ MCP ✦ CLOUDFLARE ✦";
  return (
    <div className="ticker">
      <div>
        <div style={{ animationPlayState: play.paused ? "paused" : "running" }}>
          <span>{stack}</span>
          <span aria-hidden="true">{stack}</span>
        </div>
      </div>
      <PauseButton {...play} />
    </div>
  );
}
