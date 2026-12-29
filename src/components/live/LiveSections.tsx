import { useState } from "react";
import { Choices } from "../shared";
export function HeroKinetic() {
  return (
    <section className="demo cover">
      <small>Estudio independiente / Lima</small>
      <h2>Materia en movimiento.</h2>
      <p>Dirección de arte y sistemas 3D para marcas digitales.</p>
      <a className="btn primary" href="/library">
        Ver proyectos ↗
      </a>
    </section>
  );
}
export function BentoFeatures() {
  return (
    <section className="demo">
      <h2>Del boceto al píxel</h2>
      <div className="tiles">
        {["Modela en 3D", "Pinta con GLSL", "Exporta en WebM"].map((t, i) => (
          <a className="sample" href={["/library", "/shaders", "/videos"][i]} key={t}>
            0{i + 1} / {t} ↗
          </a>
        ))}
      </div>
    </section>
  );
}
export function PricingMatrix() {
  const [term, set] = useState("Mensual"),
    [plan, choose] = useState("");
  return (
    <section className="demo">
      <h2>Planes del estudio</h2>
      <Choices options={["Mensual", "Anual"]} value={term} set={set} />
      <div className="tiles">
        {["Solo", "Equipo", "Agencia"].map((t, i) => (
          <div className="sample" key={t}>
            <h3>{t}</h3>
            <p>
              {(i + 1) * (term === "Anual" ? 90 : 9)} USD / {term === "Anual" ? "año" : "mes"}
            </p>
            <button type="button" onClick={() => choose(t)}>
              {plan === t ? "Seleccionado" : `Elegir ${t}`}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
export function TestimonialsRail() {
  const [n, set] = useState(0);
  return (
    <section className="demo">
      <small>Voces del taller / 0{n + 1}</small>
      <blockquote aria-live="polite">
        <h2>
          {
            [
              "«Por fin pude diseñar con luz.»",
              "«La maqueta se convirtió en la portada.»",
              "«Probamos tres ritmos en una tarde.»",
            ][n]
          }
        </h2>
        — {["Lía, diseño", "Paz, ingeniería", "Mar, dirección"][n]}
      </blockquote>
      <div className="row">
        <button type="button" onClick={() => set((n + 2) % 3)}>
          ← Anterior
        </button>
        <button type="button" onClick={() => set((n + 1) % 3)}>
          Siguiente →
        </button>
      </div>
    </section>
  );
}
export function ChangelogTimeline() {
  return (
    <section className="demo">
      <h2>Notas de versión</h2>
      {["Exportación WebM", "Controles de matiz", "Primer estudio 3D"].map((t, i) => (
        <details key={t}>
          <summary>
            v1.{2 - i} · {["Jun", "May", "Abr"][i]} 2026
          </summary>
          {t}
        </details>
      ))}
    </section>
  );
}
export function CtaPortal() {
  return (
    <section className="demo cover">
      <h2>Abre el taller.</h2>
      <a className="btn" href="/components">
        Explorar componentes →
      </a>
    </section>
  );
}
export function renderLiveSection(id: string) {
  switch (id) {
    case "hero-kinetic":
      return <HeroKinetic />;
    case "bento-features":
      return <BentoFeatures />;
    case "pricing-matrix":
      return <PricingMatrix />;
    case "testimonials-rail":
      return <TestimonialsRail />;
    case "changelog-timeline":
      return <ChangelogTimeline />;
    default:
      return <CtaPortal />;
  }
}
