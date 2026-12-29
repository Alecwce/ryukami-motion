import { lazy, Suspense } from "react";
import type { CatalogItem, MotionLoopId, ShaderPreset, ThreeSceneId } from "../data/catalog";
import { renderLiveComponent } from "./live/LiveComponents";
import { renderLiveSection } from "./live/LiveSections";
import { renderLiveUi } from "./live/LiveUiPrimitives";
import { MotionLoopCanvas } from "./webgl/MotionLoopCanvas";
import { ShaderCanvas } from "./webgl/ShaderCanvas";
import type { ShowcaseId } from "./webgl/ShowcaseStage";
import type { ThreeMaterial } from "./webgl/ThreeStage";
export const LazyShowcaseStage = lazy(() => import("./webgl/ShowcaseStage"));
export const LazyThreeStage = lazy(() =>
  import("./webgl/ThreeStage").then((m) => ({ default: m.ThreeStage })),
);
export type Ratio = "16:9" | "9:16";
export function animated(i: CatalogItem) {
  return (
    ["showcase", "shader", "three", "video"].includes(i.previewType) || i.slug === "shader-backdrop"
  );
}
export function ItemPreview({
  item,
  paused,
  toggle,
  speed,
  scale,
  hue,
  ratio,
  mobile,
  material,
  customFragment,
  onCompileError,
}: {
  item: CatalogItem;
  paused: boolean;
  toggle: () => void;
  speed?: number;
  scale?: number;
  hue?: number;
  ratio?: Ratio;
  mobile?: boolean;
  material?: ThreeMaterial;
  customFragment?: string;
  onCompileError?: (err: string | null) => void;
}) {
  const { previewId: id, previewType: type } = item;
  const content =
    type === "showcase" ? (
      <Suspense fallback="Cargando escena…">
        <LazyShowcaseStage
          key={id}
          sceneId={id as ShowcaseId}
          paused={paused}
          ariaLabel={item.title}
        />
      </Suspense>
    ) : type === "three" ? (
      <Suspense fallback="Cargando escena…">
        <LazyThreeStage sceneId={id as ThreeSceneId} paused={paused} material={material} />
      </Suspense>
    ) : type === "shader" || id === "shader-backdrop" ? (
      <ShaderCanvas
        customFragment={customFragment}
        onCompileError={onCompileError}
        paused={paused}
        preset={id === "shader-backdrop" ? "obsidian-waves" : (id as ShaderPreset)}
        speed={speed}
        scale={scale}
        hue={hue}
      />
    ) : type === "video" ? (
      <MotionLoopCanvas paused={paused} speed={speed} ratio={ratio} loopId={id as MotionLoopId} />
    ) : type === "section" ? (
      renderLiveSection(id)
    ) : type === "ui" ? (
      renderLiveUi(id)
    ) : (
      renderLiveComponent(id, { paused, toggle })
    );
  return (
    <div
      className={
        "stage " +
        (mobile ? "mobile " : "") +
        (ratio === "9:16" ? "portrait " : "") +
        (animated(item) ? (type === "video" ? "film" : "scene") : "")
      }
    >
      {content}
      {type !== "showcase" && (item.category === "library" || id === "shader-backdrop") && (
        <div className="caption">
          <small>{item.subcategory}</small>
        </div>
      )}
    </div>
  );
}
