import { useId, useRef, useState } from "react";
import { Code, Panel } from "../shared";
export function AccessibleDialog() {
  const [open, set] = useState(false);
  return (
    <>
      <button type="button" onClick={() => set(true)}>
        Abrir diálogo
      </button>
      {open && (
        <Panel title="Notas del estudio" close={() => set(false)}>
          <p>La sesión está lista. Pulsa Escape para volver.</p>
        </Panel>
      )}
    </>
  );
}
export function AnimatedTabs() {
  const [n, set] = useState(0),
    id = useId();
  return (
    <div>
      <div role="tablist" aria-label="Proceso" className="row">
        {["Idea", "Forma", "Luz"].map((t, i) => (
          <button
            type="button"
            key={t}
            role="tab"
            id={id + i}
            aria-controls={id}
            aria-selected={i === n}
            tabIndex={i === n ? 0 : -1}
            onClick={() => set(i)}
            onKeyDown={(e) => {
              const next: Record<string, number> = {
                ArrowRight: (i + 1) % 3,
                ArrowLeft: (i + 2) % 3,
                Home: 0,
                End: 2,
              };
              if (e.key in next) {
                e.preventDefault();
                set(next[e.key]);
                document.getElementById(id + next[e.key])?.focus();
              }
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="enter" key={n} role="tabpanel" id={id} aria-labelledby={id + n}>
        {["Dibuja la trayectoria.", "Extruye el contorno.", "Ajusta el contraste."][n]}
      </div>
    </div>
  );
}
export function ToastStack() {
  const [list, set] = useState<number[]>([]),
    id = useRef(0);
  return (
    <div>
      <button type="button" onClick={() => set([...list.slice(-2), ++id.current])}>
        Crear aviso
      </button>
      <aside aria-live="polite">
        {list.map((n) => (
          <button type="button" key={n} onClick={() => set(list.filter((i) => i !== n))}>
            Guardado #{n} ×
          </button>
        ))}
      </aside>
    </div>
  );
}
export function StatTicker() {
  const [n, set] = useState(124);
  return (
    <div>
      <small>Sesiones</small>
      <h2 aria-live="polite">
        {n} · +{n - 100}%
      </h2>
      <button type="button" onClick={() => set(n + 4)}>
        Sumar 4
      </button>
    </div>
  );
}
export function CodeCopyBar() {
  return <Code text="pnpm run dev" />;
}
export function renderLiveUi(id: string) {
  switch (id) {
    case "accessible-dialog":
      return <AccessibleDialog />;
    case "animated-tabs":
      return <AnimatedTabs />;
    case "toast-stack":
      return <ToastStack />;
    case "stat-ticker":
      return <StatTicker />;
    default:
      return <CodeCopyBar />;
  }
}
