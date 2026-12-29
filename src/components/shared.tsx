import { Copy, Pause, Play, X } from "lucide-react";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CodeViewer } from "./CodeViewer";
export function useReduced() {
  const [reduce, set] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => set(m.matches);
    m.addEventListener("change", change);
    return () => m.removeEventListener("change", change);
  }, []);
  return reduce;
}
export function usePause() {
  const reduce = useReduced();
  const [paused, set] = useState(reduce);
  useEffect(() => set(reduce), [reduce]);
  return { paused, toggle: () => set(!paused) };
}
export function PauseButton({ paused, toggle }: { paused: boolean; toggle: () => void }) {
  return (
    <button type="button" onClick={toggle}>
      {paused ? <Play /> : <Pause />}
      {paused ? "Reanudar" : "Pausar"}
    </button>
  );
}
export function Panel({
  title,
  close,
  children,
  kind = "",
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  kind?: string;
}) {
  const id = useId(),
    ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    d.setAttribute("closedby", "any");
    d.showModal();
    function backdrop(e: MouseEvent) {
      if (e.target === d) d?.close();
    }
    d.addEventListener("click", backdrop);
    return () => {
      d.removeEventListener("click", backdrop);
      d.close();
    };
  }, []);
  return createPortal(
    <dialog
      data-lenis-prevent=""
      ref={ref}
      className={kind}
      aria-labelledby={id}
      onClose={(e) => {
        if (!e.currentTarget.open) close();
      }}
    >
      <div className="panel">
        <div className="row between panel-head">
          <h2 className={kind === "inspector" ? "sr-only" : undefined} id={id}>
            {title}
          </h2>
          <button type="button" aria-label="Cerrar" onClick={() => ref.current?.close()}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>,
    document.body,
  );
}
export function Code({ text }: { text: string }) {
  const [message, set] = useState("");
  return (
    <div className="code">
      <pre data-lenis-prevent="">
        <code>{text}</code>
      </pre>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            set("Copiado");
          } catch {
            set("Copia manualmente");
          }
        }}
      >
        <Copy />
        <span aria-live="polite">{message || "Copiar"}</span>
      </button>
    </div>
  );
}
export function Choices({
  options,
  value,
  set,
}: {
  options: string[];
  value: string;
  set: (s: string) => void;
}) {
  return (
    <div className="row">
      {options.map((o) => (
        <button type="button" key={o} aria-pressed={value === o} onClick={() => set(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}
export function Cli({ slug }: { slug: string }) {
  const [runner, set] = useState("pnpm dlx");
  const [source, setSource] = useState("Local");
  const origin = source === "Local" ? location.origin : "https://ryukami-motion.pages.dev";
  const url = `${origin}/r/${slug}.json`;
  return (
    <>
      <Choices options={["Local", "Producción"]} value={source} set={setSource} />
      <Choices options={["pnpm dlx", "npx", "bunx"]} value={runner} set={set} />
      <CodeViewer filename={`${slug}.sh`} lang="bash" code={`${runner} shadcn@latest add ${url}`} />
      <a className="link" href={url} target="_blank" rel="noreferrer">
        Ver JSON ↗
      </a>
    </>
  );
}
