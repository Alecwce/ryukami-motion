import { Suspense, useEffect, useState } from "react";
import { LazyShowcaseStage, LazyThreeStage } from "../components/ItemPreview";
import { MotionLoopCanvas } from "../components/webgl/MotionLoopCanvas";
import { ShaderCanvas } from "../components/webgl/ShaderCanvas";
import type { ShowcaseId } from "../components/webgl/ShowcaseStage";
import type { ThreeMaterial } from "../components/webgl/ThreeStage";
import {
  CATALOG,
  type CatalogItem,
  type MotionLoopId,
  type ShaderPreset,
  type ThreeSceneId,
} from "../data/catalog";
import "./DemoView.css";

interface Props {
  slug: string;
  onBack: () => void;
  onInspect: (item: CatalogItem) => void;
}
const finishes = [
  ["Perla", 0, 0.55],
  ["Cobre", 2.1, 0.85],
  ["Índigo", 4.5, 1.2],
] as const;
const labels: Record<string, string> = {
  "Website 3D": "Sitio 3D",
  "Landing Page": "Página de destino",
  "Hero Section": "Portada",
  Portfolio: "Portafolio",
  Ecommerce: "Tienda",
  Background: "Fondo ambiental",
};
const editions: Record<string, [string, string, string]> = {
  "cronografo-andes": ["#06090F", "#2EE8B6", "El pulso del calibre"],
  "atelier-cacao": ["#0C2E24", "#E4C178", "Tres tierras de cacao"],
  "casa-mirador": ["#0B1622", "#FFB35C", "Las horas de la bahía"],
  "vinilo-noche": ["#14100D", "#E07A3A", "La otra cara"],
  "tostador-sur": ["#23170F", "#EDD7A3", "Tres hornadas"],
  "vuelo-pacifico": ["#071122", "#E59B78", "La luz en altura"],
};
const forms: Record<string, string> = {
  "torus-knot-kinetic":
    "Un tubo se enrolla tres veces alrededor del eje y cinco alrededor de la sección del toro. Sigue el reflejo desde el borde hasta el centro.",
  "obsidian-crystal":
    "Un octaedro alargado fragmenta el reflejo en caras triangulares. Gira la gema para buscar el filo blanco.",
  "starfield-warp":
    "2 400 pequeñas estrellas comparten una geometría. Cada una vuelve al fondo al cruzar la cámara.",
  "terrain-wave":
    "Dos ondas deforman una malla plana. Las normales se recalculan para que la luz recorra las crestas.",
};
export function DemoView({ slug, onBack, onInspect }: Props) {
  const item = CATALOG.find((row) => row.slug === slug && row.category === "library");
  if (!item)
    return (
      <main className="rv-missing">
        <h1>Esta demo no está disponible en Library</h1>
        <button type="button" onClick={onBack}>
          Volver a Library
        </button>
      </main>
    );
  return <Experience key={slug} item={item} onBack={onBack} onInspect={onInspect} />;
}
function Experience({ item, onBack, onInspect }: Omit<Props, "slug"> & { item: CatalogItem }) {
  const { slug, title, subcategory, summary, previewId, previewType } = item;
  const three = previewType === "three";
  const [material, setMaterial] = useState<ThreeMaterial>("obsidian");
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [finish, setFinish] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [tone, setTone] = useState(0);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPaused(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!three && previewType !== "showcase") return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      setProgress(
        Math.min(
          1,
          Math.max(
            0,
            window.scrollY /
              Math.max(1, document.documentElement.scrollHeight - window.innerHeight),
          ),
        ),
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [three, previewType]);
  const inspect = (
    <button type="button" className="rv-primary" onClick={() => onInspect(item)}>
      Inspeccionar código
    </button>
  );
  const edition = editions[slug];
  if (previewType === "showcase")
    return (
      <main className="rv" style={{ background: edition?.[0] }}>
        <header className="rv-tools">
          <button type="button" onClick={onBack}>
            ← Volver a Library
          </button>
          <div>{title}</div>
          <button type="button" onClick={() => setPaused((v) => !v)}>
            {paused ? "Reanudar" : "Pausar"}
          </button>
          {inspect}
        </header>
        <div className="rv-stage">
          <Suspense fallback="Cargando escena…">
            <LazyShowcaseStage
              sceneId={slug as ShowcaseId}
              fullPage
              paused={paused}
              scrollProgress={progress}
              ariaLabel={title}
            />
          </Suspense>
        </div>
        <div className="rv-story rv-chapters">
          {summary.split("\n").map((line, i) => (
            <section key={line}>
              {edition && (
                <small style={{ color: edition[1] }}>
                  0{i + 1} / {labels[subcategory]} · {title}
                </small>
              )}
              <h2>{i ? (edition?.[2] ?? "En movimiento") : title}</h2>
              <p>{line}</p>
            </section>
          ))}
        </div>
      </main>
    );
  const shop = slug === "edicion-cromo";
  const radar = slug === "radar";
  function chapters() {
    switch (slug) {
      case "luz-boreal":
        return (
          <>
            <section>
              <h2>Laboratorio de color</h2>
              <p>
                Mezcla pigmentos digitales, dibuja una aurora con el cursor y prepara una portada
                que responda al movimiento.
              </p>
              <ul>
                <li>Paletas por temperatura</li>
                <li>Ritmo y densidad de filamentos</li>
                <li>Composición para móvil</li>
              </ul>
            </section>
            <section>
              <h2>Agenda del taller</h2>
              <p>
                09:00 · Boceto cromático
                <br />
                10:30 · Luz procedural
                <br />
                12:00 · Proyección colectiva
              </p>
            </section>
          </>
        );
      case "umbral":
        return (
          <>
            <section>
              <h2 className="rv-display">
                El sol
                <br />
                por dentro.
              </h2>
              <p>
                Una corona de luz se repliega sobre su propio centro. Mueve el puntero para cambiar
                el encuadre.
              </p>
            </section>
            <section>
              <h2>Sala orbital</h2>
              <p>
                Del 14 al 28 de junio · 18:00 a 22:00
                <br />
                Una proyección nueva en cada recorrido.
              </p>
            </section>
          </>
        );
      case "archivo-tinta":
        return (
          <>
            <section>
              <h2>Obras seleccionadas</h2>
              <div className="rv-cases">
                {[
                  "Delta · Aguafuerte",
                  "Marea · Serigrafía",
                  "Cauce · Monotipo",
                  "Bruma · Risografía",
                ].map((name, i) => (
                  <article key={name}>
                    <small>Serie 0{i + 1}</small>
                    <h3>{name}</h3>
                  </article>
                ))}
              </div>
            </section>
            <section>
              <h2>De la pantalla al papel</h2>
              <p>
                Cuatro capas de turbulencia abren surcos en la tinta. Cada impresión fija un
                instante distinto del mismo flujo.
              </p>
            </section>
          </>
        );
      case "edicion-cromo":
        return (
          <>
            <section>
              <h2>Elige el acabado</h2>
              <p>La luz y el ritmo cambian con cada muestra.</p>
              <div className="rv-actions">
                {finishes.map(([name], i) => (
                  <button
                    type="button"
                    aria-pressed={finish === i}
                    key={name}
                    onClick={() => setFinish(i)}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </section>
            <section>
              <h2>Serie {finishes[finish][0]}</h2>
              <p>
                Lámina numerada · 42 × 59,4 cm
                <br />
                Papel metalizado de 300 g/m² · Tirada de 50 ejemplares.
              </p>
            </section>
          </>
        );
      case "radar":
      case "eco-sonoro":
        return (
          <>
            <section>
              <h2>{radar ? "Frecuencia de pulso" : "Ritmo de escucha"}</h2>
              <label>
                Velocidad · {speed.toLocaleString("es-PE")}×
                <input
                  type="range"
                  min=".25"
                  max="2"
                  step=".05"
                  value={speed}
                  onChange={(e) => setSpeed(e.currentTarget.valueAsNumber)}
                />
              </label>
              <label>
                Tono · {tone}°
                <input
                  type="range"
                  min="0"
                  max="360"
                  value={tone}
                  onChange={(e) => setTone(e.currentTarget.valueAsNumber)}
                />
              </label>
            </section>
            <section>
              <h2>{radar ? "Escenario central" : "Sesiones de escucha"}</h2>
              <p>
                {radar
                  ? "20:00 · Primer contacto / 22:00 · Órbita baja / 00:00 · Señal de cierre"
                  : "17:00 · Cintas de campo / 18:30 · Resonancias / 20:00 · Mar abierto"}
              </p>
            </section>
          </>
        );
      default:
        return (
          <>
            <section>
              <h2>Arquitectura y materiales</h2>
              <p>{forms[slug]}</p>
              <p>
                Alterna entre el brillo de la obsidiana, la transparencia del vidrio y el reflejo
                del cromo. Wireframe revela los triángulos.
              </p>
            </section>
            <section>
              <h2>Física y rendimiento</h2>
              <p>
                Arrastra para orbitar. La cámara suaviza cada giro y gana altura con el
                desplazamiento. El lienzo limita la densidad de píxeles y suspende el bucle al salir
                de la vista.
              </p>
            </section>
          </>
        );
    }
  }
  return (
    <main className="rv">
      <header className="rv-tools">
        <button type="button" onClick={onBack}>
          ← Volver a Library
        </button>
        <div>
          <strong>{title}</strong>
          <small>{labels[subcategory]}</small>
        </div>
        {three && (
          <select
            aria-label="Material"
            value={material}
            onChange={(e) => setMaterial(e.target.value as ThreeMaterial)}
          >
            <option value="obsidian">Obsidiana</option>
            <option value="glass">Vidrio</option>
            <option value="chrome">Cromo</option>
            <option value="wireframe">Wireframe</option>
          </select>
        )}
        <button type="button" onClick={() => setPaused(!paused)}>
          {paused ? "Reanudar" : "Pausar"}
        </button>
        {inspect}
      </header>
      <div className="rv-stage" style={{ filter: tone ? `hue-rotate(${tone}deg)` : undefined }}>
        {three ? (
          <Suspense fallback="Cargando escena…">
            <LazyThreeStage
              sceneId={previewId as ThreeSceneId}
              material={material}
              scrollProgress={progress}
              paused={paused}
            />
          </Suspense>
        ) : previewType === "shader" ? (
          <ShaderCanvas
            preset={previewId as ShaderPreset}
            paused={paused}
            hue={shop ? finishes[finish][1] : 0}
            speed={shop ? finishes[finish][2] : 1}
          />
        ) : (
          <MotionLoopCanvas loopId={previewId as MotionLoopId} paused={paused} speed={speed} />
        )}
      </div>
      <div className="rv-story">
        <section>
          <h1 className="rv-display">{title}</h1>
          <p>{summary}</p>
          <small>{three ? "Arrastra para girar · " : ""}Desplázate para explorar ↓</small>
        </section>
        {chapters()}
        <section>
          <h2>Siguiente paso</h2>
          <p>Explora cómo se construyó «{title}» o descubre otra experiencia.</p>
          <div className="rv-actions">
            {inspect}
            <button type="button" onClick={onBack}>
              Volver a Library
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
export default DemoView;
