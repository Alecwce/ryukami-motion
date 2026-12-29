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
import { Card, type Inspect } from "./Gallery";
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
      <div className="wrap">
        <div className="metrics">
          {["44 ítems", "6 shaders GLSL", "4 escenas 3D", "MCP stdio"].map((s) => (
            <div key={s}>
              <b>{s.split(" ")[0]}</b> {s.slice(s.indexOf(" "))}
            </div>
          ))}
        </div>
        <section className="blocky">
          <small>01 / Directorio</small>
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
          <small>02 / Selección del estudio</small>
          <h2>Destacados</h2>
          <div className="gallery featured">
            {CATALOG.filter((i) => i.featured).map((i) => (
              <Card key={i.slug} item={i} inspect={inspect} />
            ))}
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
