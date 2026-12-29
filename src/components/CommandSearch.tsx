import { useEffect, useRef, useState } from "react";
import { CATALOG } from "../data/catalog";
import type { Inspect } from "../pages/Gallery";
import { Panel } from "./shared";

function norm(s: string) {
  return s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}
export function search(q: string) {
  const words = norm(q.trim()).split(/\s+/);
  return CATALOG.filter((i) => {
    const text = norm(
      [i.title, i.slug, i.category, i.summary, i.subcategory, ...i.tags, ...i.stack].join(" "),
    );
    return words.every((w) => text.includes(w));
  });
}
export function CommandSearch({
  close,
  inspect,
  initial = "",
}: { initial?: string; close: () => void } & Inspect) {
  const [q, set] = useState(initial),
    [n, select] = useState(0),
    ref = useRef<HTMLInputElement>(null);
  const items = search(q),
    active = items[n];
  useEffect(() => {
    ref.current?.focus();
  }, []);
  useEffect(() => {
    if (active)
      document.getElementById(`result-${active.slug}`)?.scrollIntoView({ block: "nearest" });
  }, [active]);
  return (
    <Panel title="Buscar en el archivo" close={close}>
      <input
        ref={ref}
        aria-label="Buscar"
        placeholder="Nombre, tecnología o etiqueta…"
        value={q}
        onChange={(e) => {
          set(e.target.value);
          select(0);
        }}
        onKeyDown={(e) => {
          if (!active) return;
          if (e.key === "Enter") inspect(active);
          if (["ArrowUp", "ArrowDown"].includes(e.key)) {
            e.preventDefault();
            select((n + (e.key === "ArrowUp" ? -1 : 1) + items.length) % items.length);
          }
        }}
      />
      <small aria-live="polite">
        {items.length} resultados · {active?.title}
      </small>
      <div className="results">
        {items.map((i) => (
          <button
            type="button"
            key={i.slug}
            id={`result-${i.slug}`}
            aria-current={i === active}
            onClick={() => inspect(i)}
          >
            {i.title}
            <small>{i.category}</small>
          </button>
        ))}
      </div>
    </Panel>
  );
}
