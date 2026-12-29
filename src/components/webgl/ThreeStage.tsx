"use client";
import { useEffect, useRef } from "react";
import * as T from "three";
import type { ThreeSceneId } from "../../data/catalog";
import { animateCanvas, fondo, usePlayback } from "./ShaderCanvas";

export interface ThreeStageProps {
  sceneId: ThreeSceneId;
  paused?: boolean;
  className?: string;
  ariaLabel?: string;
}
export function ThreeStage({
  sceneId,
  paused,
  className,
  ariaLabel = "Escena tridimensional interactiva",
}: ThreeStageProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const playback = usePlayback(paused);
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
      [0xffac35, 0, -3, -2],
    ]) {
      const light = new T.DirectionalLight(color, 4);
      light.position.set(x, y, z);
      scene.add(light);
    }
    const stars = sceneId === "starfield-warp",
      terrain = sceneId === "terrain-wave";
    const geo = stars
      ? new T.BufferGeometry()
      : terrain
        ? new T.PlaneGeometry(16, 11, 108, 82)
        : sceneId === "obsidian-crystal"
          ? new T.OctahedronGeometry(1.45, 1).scale(0.77, 1.48, 0.84)
          : new T.TorusKnotGeometry(1.12, 0.32, 240, 36, 3, 5);
    if (stars) {
      const data = new Float32Array(2400 * 3);
      for (let i = 0; i < data.length; i += 3) {
        const angle = i * 2.4,
          r = 0.4 + 10 * (((i * 137) % 2399) / 2399);
        data[i] = r * Math.cos(angle);
        data[i + 1] = r * Math.sin(angle);
        data[i + 2] = -i / 180;
      }
      geo.setAttribute("position", new T.BufferAttribute(data, 3));
    }
    const obj = stars
      ? new T.Points(
          geo,
          new T.PointsMaterial({
            color: 0x9befff,
            size: 0.055,
            transparent: true,
            blending: T.AdditiveBlending,
          }),
        )
      : new T.Mesh(
          geo,
          new T.MeshStandardMaterial({
            color: terrain ? 0x73c4cc : 0x716783,
            metalness: 0.48,
            roughness: 0.25,
            flatShading: sceneId === "obsidian-crystal",
            wireframe: terrain,
          }),
        );
    scene.add(obj);
    const pos = geo.getAttribute("position");
    const stop = animateCanvas(
      canvas,
      playback,
      (t, x, y) => {
        obj.rotation.y = (x - 0.5) * 0.8;
        obj.rotation.x = (0.5 - y) * 0.6;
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
        } else if (stars) {
          for (let i = 0; i < pos.count; i++)
            pos.setZ(i, 5.9 - ((i / 60 + 40 - ((t * 7) % 40)) % 40));
          pos.needsUpdate = true;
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
      obj.material.dispose();
      renderer.dispose();
    };
  }, [sceneId, playback]);
  return (
    <canvas
      ref={ref}
      className={className}
      aria-label={ariaLabel}
      style={{ display: "block", width: "100%", height: "100%", background: fondo }}
    />
  );
}
