import { useRef, useState } from "react";
import { downloadFile } from "../components/CodeViewer";
import { animated, ItemPreview, type Ratio } from "../components/ItemPreview";
import { Choices, Cli, PauseButton, usePause } from "../components/shared";
import { exportWebm } from "../components/webgl/MotionLoopCanvas";
import type { ThreeMaterial } from "../components/webgl/ThreeStage";
import { CATALOG, CATEGORY_META, type CatalogCategory, type CatalogItem } from "../data/catalog";
export type Inspect = { onOpenDemo?: (slug: string) => void; inspect: (i: CatalogItem) => void };
export function Card({ item, inspect, onOpenDemo }: { item: CatalogItem } & Inspect) {
  const play = usePause(),
    box = useRef<HTMLDivElement>(null);
  const [speed, setSpeed] = useState(1),
    [scale, setScale] = useState(1),
    [hue, setHue] = useState(0),
    [ratio, setRatio] = useState("16:9"),
    [device, setDevice] = useState("Desktop"),
    [editing, setEditing] = useState(false),
    [fragment, setFragment] = useState(item.glsl ?? ""),
    [error, setError] = useState<string | null | undefined>(),
    [material, setMaterial] = useState<ThreeMaterial>("obsidian"),
    [status, set] = useState("");
  const busy = status === "Grabando…";
  async function save() {
    const canvas = box.current?.querySelector("canvas");
    if (!canvas) return;
    set("Grabando…");
    try {
      const url = URL.createObjectURL(await exportWebm(canvas));
      const a = document.createElement("a");
      a.download = `${item.slug}.webm`;
      a.href = url;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      set("Descarga iniciada");
    } catch (e) {
      set(String(e));
    }
  }
  function slider(label: string, n: number, change: (n: number) => void, max: number, min = 0.1) {
    return (
      <label>
        {label} · {n}
        <input
          type="range"
          min={min}
          max={max}
          step=".05"
          value={n}
          onChange={(e) => change(+e.target.value)}
        />
      </label>
    );
  }
  const video = item.category === "videos";
  return (
    <article className="card">
      <div ref={box}>
        <ItemPreview
          item={item}
          material={material}
          customFragment={item.glsl ? (fragment.trim() ? fragment : "// GLSL") : undefined}
          onCompileError={setError}
          {...play}
          speed={speed}
          scale={scale}
          hue={hue}
          ratio={ratio as Ratio}
          mobile={device === "Mobile"}
        />
      </div>
      <div className="body">
        <div className="row between">
          <h3>{item.title}</h3>
          {animated(item) && <PauseButton {...play} />}
        </div>
        <p>{item.summary}</p>
        {item.category === "sections" && (
          <Choices options={["Desktop", "Mobile"]} value={device} set={setDevice} />
        )}
        {item.category === "shadcn" && <Cli slug={item.slug} />}
        {item.previewType === "three" && (
          <label className="row">
            Material
            <select value={material} onChange={(e) => setMaterial(e.target.value as ThreeMaterial)}>
              <option value="obsidian">Obsidiana</option>
              <option value="glass">Vidrio</option>
              <option value="chrome">Cromo</option>
              <option value="wireframe">Wireframe</option>
            </select>
          </label>
        )}
        {item.glsl && (
          <>
            <button type="button" aria-expanded={editing} onClick={() => setEditing(!editing)}>
              {editing ? "Cerrar editor" : "Editar GLSL"}
            </button>
            {editing && (
              <>
                <textarea
                  className="fragment"
                  data-lenis-prevent=""
                  spellCheck={false}
                  aria-label={`GLSL de ${item.title}`}
                  value={fragment}
                  onChange={(e) => setFragment(e.target.value)}
                />
                <output className="compile" data-error={!!error}>
                  {error === undefined ? "Compilando…" : (error ?? "Compilado en GPU")}
                </output>
                <div className="row">
                  <button type="button" onClick={() => setFragment(item.glsl ?? "")}>
                    Restaurar
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadFile(fragment, `${item.slug}.frag.glsl`)}
                  >
                    Descargar .frag.glsl
                  </button>
                </div>
              </>
            )}
          </>
        )}
        {(item.glsl || video) && (
          <fieldset disabled={busy} className="row">
            {slider("Velocidad", speed, setSpeed, 3)}
            {item.glsl && (
              <>
                {slider("Escala", scale, setScale, 4)}
                {slider("Matiz", hue, setHue, 6.3, 0)}
              </>
            )}
            {video && <Choices options={["16:9", "9:16"]} value={ratio} set={setRatio} />}
          </fieldset>
        )}
        <div className="row between">
          <button type="button" onClick={() => inspect(item)}>
            Inspeccionar ↗
          </button>
          {item.category === "library" && onOpenDemo && (
            <button type="button" onClick={() => onOpenDemo(item.slug)}>
              Abrir demo ↗
            </button>
          )}
          {video && (
            <button type="button" disabled={busy || play.paused} onClick={save}>
              Exportar .webm
            </button>
          )}
        </div>
        {video && (
          <small role="status">
            {status || (play.paused ? "Reanuda para exportar" : "6 s · WebM a 30 fps")}
          </small>
        )}
      </div>
    </article>
  );
}
export function Gallery({
  category,
  onOpenDemo,
  inspect,
  title,
}: { category: CatalogCategory; title: string } & Inspect) {
  const items = CATALOG.filter((i) => i.category === category),
    [filter, set] = useState("Todo");
  return (
    <div className="wrap page">
      <small>Archivo / {items.length} piezas</small>
      <h1>
        {title}
        <em>.</em>
      </h1>
      <p>{CATEGORY_META[category].description}</p>
      {category === "library" && (
        <Choices
          value={filter}
          set={set}
          options={["Todo", ...new Set(items.map((i) => i.subcategory))]}
        />
      )}
      <div className={`gallery ${category}`}>
        {items
          .filter((i) => filter === "Todo" || i.subcategory === filter)
          .map((i) => (
            <Card key={i.slug} item={i} inspect={inspect} onOpenDemo={onOpenDemo} />
          ))}
      </div>
    </div>
  );
}
