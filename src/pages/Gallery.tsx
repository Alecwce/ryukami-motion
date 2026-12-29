import { useRef, useState } from "react";
import { animated, ItemPreview, type Ratio } from "../components/ItemPreview";
import { Choices, Cli, Code, PauseButton, usePause } from "../components/shared";
import { exportWebm } from "../components/webgl/MotionLoopCanvas";
import { CATALOG, CATEGORY_META, type CatalogCategory, type CatalogItem } from "../data/catalog";
export type Inspect = { inspect: (i: CatalogItem) => void };
export function Card({ item, inspect }: { item: CatalogItem } & Inspect) {
  const play = usePause(),
    box = useRef<HTMLDivElement>(null);
  const [speed, setSpeed] = useState(1),
    [scale, setScale] = useState(1),
    [hue, setHue] = useState(0),
    [ratio, setRatio] = useState("16:9"),
    [device, setDevice] = useState("Desktop"),
    [tab, setTab] = useState("Preview"),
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
        {tab === "GLSL" ? (
          <Code text={item.glsl ?? ""} />
        ) : (
          <ItemPreview
            item={item}
            {...play}
            speed={speed}
            scale={scale}
            hue={hue}
            ratio={ratio as Ratio}
            mobile={device === "Mobile"}
          />
        )}
      </div>
      <div className="body">
        <div className="row between">
          <h3>{item.title}</h3>
          {animated(item) && tab === "Preview" && <PauseButton {...play} />}
        </div>
        <p>{item.summary}</p>
        {item.category === "sections" && (
          <Choices options={["Desktop", "Mobile"]} value={device} set={setDevice} />
        )}
        {item.category === "shadcn" && <Cli slug={item.slug} />}
        {item.glsl && <Choices options={["Preview", "GLSL"]} value={tab} set={setTab} />}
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
            <Card key={i.slug} item={i} inspect={inspect} />
          ))}
      </div>
    </div>
  );
}
