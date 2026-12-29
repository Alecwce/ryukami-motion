"use client";
import { useEffect, useRef } from "react";
import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { ThreeSceneId } from "../../data/catalog";
import { animateCanvas, fondo, usePlayback } from "./ShaderCanvas";

export type ThreeMaterial = "obsidian" | "glass" | "chrome" | "wireframe";
export interface ThreeStageProps {
  material?: ThreeMaterial;
  scrollProgress?: number;
  sceneId: ThreeSceneId;
  paused?: boolean;
  className?: string;
  ariaLabel?: string;
}
export function ThreeStage({
  sceneId,
  material = "obsidian",
  scrollProgress = 0,
  paused,
  className,
  ariaLabel = "Escena tridimensional interactiva",
}: ThreeStageProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const playback = usePlayback(paused);
  const settings = useRef({ material, scrollProgress });
  useEffect(() => {
    const changed = settings.current.material !== material;
    settings.current = { material, scrollProgress };
    if (changed) playback.current.refresh?.();
  }, [material, scrollProgress, playback]);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      return;
    }
    const scene = new T.Scene(),
      cam = new T.PerspectiveCamera(48, 1, 0.1, 90);
    cam.position.z = 6;
    scene.add(new T.HemisphereLight(0xcedfff, 0x130921, 1.6));
    for (const [color, x, y, z] of [
      [0xff184b, -4, 2, 2],
      [0x22edff, 4, 1, 3],
      [0xffffff, 1, 3, -5],
    ]) {
      const light = new T.DirectionalLight(color, 4);
      light.position.set(x, y, z);
      scene.add(light);
    }
    const stars = sceneId === "starfield-warp",
      terrain = sceneId === "terrain-wave";
    const geo = stars
      ? new T.OctahedronGeometry(0.065)
      : terrain
        ? new T.PlaneGeometry(16, 11, 108, 82)
        : sceneId === "obsidian-crystal"
          ? new T.OctahedronGeometry(1.45, 1).scale(0.77, 1.48, 0.84)
          : new T.TorusKnotGeometry(1.12, 0.32, 240, 36, 3, 5);
    // Paneles luminosos reflejados incluso con fondo transparente.
    const studio = new RoomEnvironment();
    const generator = new T.PMREMGenerator(renderer);
    const reflection = generator.fromScene(studio);
    scene.environment = reflection.texture;
    studio.dispose();
    generator.dispose();
    const materials = {
      obsidian: new T.MeshStandardMaterial({ color: 0x39354c, metalness: 0.83, roughness: 0.22 }),
      glass: new T.MeshPhysicalMaterial({
        color: 0xbffaff,
        roughness: 0.06,
        transmission: 0.65,
        thickness: 0.55,
        ior: 1.48,
        clearcoat: 1,
        transparent: true,
        opacity: 0.8,
      }),
      chrome: new T.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.045 }),
      wireframe: new T.MeshBasicMaterial({ wireframe: true, vertexColors: true }),
    };
    const pos = geo.getAttribute("position");
    const colors = new Float32Array(pos.count * 3);
    const cyan = new T.Color(0x22eeff),
      crimson = new T.Color(0xff1749);
    for (let i = 0; i < pos.count; i++) (pos.getX(i) > 0 ? cyan : crimson).toArray(colors, i * 3);
    geo.setAttribute("color", new T.BufferAttribute(colors, 3));
    const initial = materials[settings.current.material];
    const swarm = stars ? new T.InstancedMesh(geo, initial, 2400) : null;
    const obj = swarm ?? new T.Mesh(geo, initial);
    const matrix = new T.Matrix4();
    if (swarm) {
      swarm.frustumCulled = false;
      swarm.instanceMatrix.setUsage(T.DynamicDrawUsage);
      for (let i = 0; i < swarm.count; i++) {
        const r = 0.4 + 10 * (((i * 137) % 2399) / 2399);
        swarm.setMatrixAt(
          i,
          matrix.makeTranslation(r * Math.cos(i * 2.4), r * Math.sin(i * 2.4), 0),
        );
      }
    }
    scene.add(obj);
    let pointer: number | null = null,
      px = 0,
      py = 0,
      yaw = 0,
      pitch = 0,
      azimuth = 0,
      elevation = 0,
      progress = 0;
    const down = (e: PointerEvent) => {
      if (pointer !== null || e.button !== 0) return;
      canvas.setPointerCapture(e.pointerId);
      pointer = e.pointerId;
      px = e.clientX;
      py = e.clientY;
      canvas.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      if (pointer !== e.pointerId) return;
      yaw -= (e.clientX - px) * 0.008;
      pitch = T.MathUtils.clamp(pitch + (e.clientY - py) * 0.006, -1, 1);
      px = e.clientX;
      py = e.clientY;
    };
    const end = (e: PointerEvent) => {
      if (pointer !== e.pointerId) return;
      pointer = null;
      canvas.style.cursor = "grab";
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    for (const event of ["pointerup", "pointercancel", "lostpointercapture"] as const)
      canvas.addEventListener(event, end);
    const stop = animateCanvas(
      canvas,
      playback,
      (t) => {
        obj.material = materials[settings.current.material];
        progress += 0.08 * (T.MathUtils.clamp(settings.current.scrollProgress, 0, 1) - progress);
        azimuth += 0.12 * (yaw - azimuth);
        elevation += 0.12 * (pitch + progress * 0.42 - elevation);
        cam.position.setFromSphericalCoords(6, Math.PI / 2 - elevation, azimuth);
        cam.lookAt(0, 0, 0);
        obj.rotation.y = progress * (stars ? 0.24 : Math.PI);
        obj.rotation.x = 0;
        if (terrain) {
          obj.rotation.x -= 1.15;
          obj.position.y = -1.25;
          for (let i = 0; i < pos.count; i++)
            pos.setZ(
              i,
              0.45 * Math.sin(pos.getX(i) * 1.7 + t) * Math.cos(pos.getY(i) + t) +
                0.24 * Math.sin(pos.getY(i) * 3 - t),
            );
          pos.needsUpdate = true;
          geo.computeVertexNormals();
        } else if (swarm) {
          for (let i = 0; i < swarm.count; i++) {
            swarm.getMatrixAt(i, matrix);
            matrix.elements[14] = 5.9 - ((i / 60 + 40 - ((t * 7) % 40)) % 40);
            swarm.setMatrixAt(i, matrix);
          }
          swarm.instanceMatrix.needsUpdate = true;
          obj.rotation.z = t * 0.05;
        } else {
          obj.rotation.y += t * 0.52;
          obj.rotation.z = 0.25 * Math.sin(t);
        }
        renderer.render(scene, cam);
      },
      (w, h) => {
        renderer.setSize(w, h, false);
        cam.aspect = w / h;
        cam.zoom = Math.min(1, cam.aspect);
        cam.updateProjectionMatrix();
      },
    );
    return () => {
      stop();
      geo.dispose();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      for (const event of ["pointerup", "pointercancel", "lostpointercapture"] as const)
        canvas.removeEventListener(event, end);
      if (pointer !== null && canvas.hasPointerCapture(pointer))
        canvas.releasePointerCapture(pointer);
      swarm?.dispose();
      for (const mat of Object.values(materials)) mat.dispose();
      reflection.dispose();
      renderer.dispose();
    };
  }, [sceneId, playback]);
  return (
    <canvas
      ref={ref}
      className={className}
      aria-label={ariaLabel}
      style={{
        cursor: "grab",
        touchAction: "pan-y",
        display: "block",
        width: "100%",
        height: "100%",
        background: fondo,
      }}
    />
  );
}
