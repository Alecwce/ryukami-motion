import {
  ArrowRight,
  ArrowUpRight,
  Blocks,
  Box,
  Film,
  Layers,
  MousePointer2,
  PanelsTopLeft,
  Terminal,
  Waves,
} from "lucide-react";
import { Suspense } from "react";
import { LazyThreeStage } from "../components/ItemPreview";
import { path, routes } from "../components/Navbar";
import { Code, PauseButton, usePause } from "../components/shared";
import { CATALOG } from "../data/catalog";
import { type Inspect, Showcase } from "./Gallery";
export function HomeView({ inspect }: Inspect) {
  const play = usePause();
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="art">
            <Suspense fallback="Cargando escena…">
              <LazyThreeStage sceneId="torus-knot-kinetic" {...play} />
            </Suspense>
            <small>FIG. 01 &nbsp; / &nbsp; NUDO DE COBRE</small>
            <PauseButton {...play} />
          </div>
          <div className="intro">
            <small>
              <i /> RYUKAMI LABS &nbsp; / &nbsp; ARCHIVO CINÉTICO
            </small>
            <h1>
              Ryukami
              <br />
              Motion<em>.</em>
            </h1>
            <p>
              Escenas 3D, shaders y componentes interactivos para construir interfaces en
              movimiento.
            </p>
            <div className="row">
              <a className="btn primary" href="/library">
                Explorar Library <ArrowRight />
              </a>
              <a className="btn" href="/shaders">
                Probar Shaders <ArrowUpRight />
              </a>
            </div>
          </div>
        </div>
      </section>
      <Marquee />
      <div className="wrap">
        <Showcase home inspect={inspect} />
        <section className="blocky">
          <small>02 / Directorio</small>
          <h2>Explora por categoría</h2>
          <div className="bento">
            {routes.slice(1).map((t, i) => {
              const Icon = [
                Box,
                MousePointer2,
                Blocks,
                Waves,
                Film,
                Layers,
                PanelsTopLeft,
                Terminal,
              ][i];
              return (
                <a key={t} href={path(t)}>
                  <div className="row between">
                    <Icon />
                    <ArrowUpRight />
                  </div>
                  <h3>
                    {t}{" "}
                    <sup>
                      {i === 7
                        ? "stdio"
                        : CATALOG.filter((c) => c.category === t.toLowerCase()).length}
                    </sup>
                  </h3>
                </a>
              );
            })}
          </div>
        </section>
        <section className="blocky">
          <small>03 / MCP</small>
          <h2>El archivo en tu editor</h2>
          <p>Ejecuta el servidor desde la raíz del proyecto.</p>
          <Code text="node mcp/server.mjs" />
          <a className="link" href="/mcp">
            Probar las cinco herramientas ↗
          </a>
        </section>
      </div>
    </>
  );
}

function Marquee() {
  const play = usePause();
  const stack =
    "REACT 19 ✦ VITE 8 ✦ TAILWIND 4 ✦ MOTION ✦ THREE.JS ✦ WEBGL2 ✦ SHADERS ✦ LENIS ✦ SHADCN ✦ MCP ✦";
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
