import { type PointerEvent, useEffect, useState } from "react";
import { PauseButton, usePause, useReduced } from "../shared";

function xy(e: PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  return [(e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5];
}
function reset(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.transform = "";
}
export function MagneticButton() {
  const reduced = useReduced();
  const [n, set] = useState(0);
  return (
    <button
      type="button"
      className="primary kinetic"
      onPointerMove={(e) => {
        if (reduced) return reset(e);
        const [x, y] = xy(e);
        e.currentTarget.style.transform = `translate(${x * 38}px,${y * 28}px)`;
      }}
      onPointerLeave={reset}
      onClick={() => set(n + 1)}
    >
      Impulso ↗ {n || ""}
    </button>
  );
}
export function SpotlightBentoCard() {
  return (
    <a
      href="/shaders"
      className="sample spot"
      onPointerMove={(e) => {
        const [x, y] = xy(e);
        e.currentTarget.style.setProperty("--x", `${x * 100 + 50}%`);
        e.currentTarget.style.setProperty("--y", `${y * 100 + 50}%`);
      }}
    >
      06 / Luz procedural ↗
    </a>
  );
}
type Props = { paused?: boolean; toggle?: () => void; search?: () => void };
export function KineticMarquee(p: Props) {
  const local = usePause();
  return (
    <div className="marquee">
      <div style={{ animationPlayState: (p.paused ?? local.paused) ? "paused" : "running" }}>
        {[1, 2].map((i) => (
          <span key={i}>RYUKAMI ✳ MOTION ✳ LABS ✳ </span>
        ))}
      </div>
      <PauseButton paused={p.paused ?? local.paused} toggle={p.toggle ?? local.toggle} />
    </div>
  );
}
export function ScrambleText() {
  const reduced = useReduced();
  const [frame, set] = useState(7);
  useEffect(() => {
    if (frame >= 7) return;
    const timer = setTimeout(() => set(frame + 1), 75);
    return () => clearTimeout(timer);
  }, [frame]);
  return (
    <button
      type="button"
      className="scramble"
      aria-label="Mezclar Ryukami"
      onClick={() => set(reduced ? (frame === 7 ? 8 : 7) : 0)}
    >
      {frame === 8
        ? "R¥U#∆M!"
        : "RYUKAMI"
            .split("")
            .map((c, i) => (i < frame ? c : "%*#@!?+".at((frame + i) % 7)))
            .join("")}{" "}
      ↻
    </button>
  );
}
function MetricCounter() {
  const reduced = useReduced();
  const [value, set] = useState(56);
  useEffect(() => {
    if (value >= 56) return;
    const timer = setTimeout(() => set(value + 1), 20);
    return () => clearTimeout(timer);
  }, [value]);
  return (
    <button type="button" className="scramble" onClick={() => set(reduced ? 56 : 0)}>
      {value} ítems ↻
    </button>
  );
}
function GlowButton() {
  const [on, set] = useState(false);
  return (
    <button type="button" className="glow" aria-pressed={on} onClick={() => set(!on)}>
      Encender halo
    </button>
  );
}
export function TiltGlassCard() {
  const reduced = useReduced();
  return (
    <a
      className="sample kinetic glass"
      href="/library"
      onPointerLeave={reset}
      onPointerMove={(e) => {
        if (reduced) return reset(e);
        const [x, y] = xy(e);
        e.currentTarget.style.transform = `perspective(400px) rotateX(${-y * 35}deg) rotateY(${x * 35}deg)`;
      }}
    >
      RM / 001 ↗
    </a>
  );
}
export function ElasticDock() {
  return (
    <div className="row dock">
      {["UI", "MCP", "Videos"].map((t) => (
        <a className="btn kinetic" key={t} href={`/${t.toLowerCase()}`}>
          {t}
        </a>
      ))}
    </div>
  );
}
export function CommandPaletteTrigger({ search }: Props) {
  return (
    <button
      type="button"
      onClick={search ?? (() => window.dispatchEvent(new Event("search-catalog")))}
    >
      Buscar piezas ⌘ K
    </button>
  );
}
export function ScrollProgressRail() {
  const [n, set] = useState(0);
  return (
    <div>
      <progress value={n} max={1} />
      <div
        data-lenis-prevent=""
        style={{ maxHeight: 100, overflow: "auto" }}
        onScroll={(e) => {
          const a = e.currentTarget;
          set(a.scrollTop / (a.scrollHeight - a.clientHeight));
        }}
      >
        {Array.from({ length: 20 }, (_, i) => (
          <p key={String(i + 1)}>Fotograma {i + 1}</p>
        ))}
      </div>
    </div>
  );
}
export function renderLiveComponent(id: string, p: Props = {}) {
  switch (id) {
    case "magnetic-button":
      return <MagneticButton />;
    case "glow-button":
      return <GlowButton />;
    case "kinetic-card":
      return (
        <a className="sample lift kinetic" href="/library">
          <strong>Archivo tridimensional ↗</strong>
          <p>Cuatro escenas de estudio</p>
        </a>
      );
    case "tilt-glass":
      return <TiltGlassCard />;
    case "kinetic-marquee":
      return <KineticMarquee {...p} />;
    case "scramble-text":
      return <ScrambleText />;
    case "elastic-dock":
      return <ElasticDock />;
    case "metric-counter":
      return <MetricCounter />;
    case "command-modal":
    case "command-trigger":
      return <CommandPaletteTrigger {...p} />;
    case "scroll-progress-rail":
      return <ScrollProgressRail />;
    case "bento-grid":
      return (
        <div className="tiles mosaic">
          <SpotlightBentoCard />
          <a className="sample" href="/videos">
            Vídeos ↗
          </a>
          <a className="sample" href="/ui">
            UI ↗
          </a>
        </div>
      );
    default:
      return <SpotlightBentoCard />;
  }
}
