"use client";
import { useRef } from "react";
import { useCanvasLight } from "./useCanvasLight";
export function HeroAtmosphere({ paused, className }: { paused?: boolean; className?: string }) {
  const grain = useRef<CanvasPattern | null>(null);
  const ref = useCanvasLight((c, w, h, t, x, y) => {
    const sky = c.createLinearGradient(0, h, w, 0);
    sky.addColorStop(0, "#3B1607");
    sky.addColorStop(0.59, "#071122");
    sky.addColorStop(1, "#03050A");
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    c.save();
    c.scale(w, h);
    c.translate(0.016 * x, 0.014 * y);
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4 + t * 0.07,
        u = 0.13 + 0.26 * Math.cos(a),
        v = 0.96 - 0.25 * Math.sin(a) - i * 0.015;
      const radius = 0.4 + 0.12 * Math.sin(i);
      const g = c.createRadialGradient(u, v, 0, u, v, radius);
      g.addColorStop(0, i % 3 ? "#8A3A1244" : "#ffbd7628");
      g.addColorStop(1, "#8A3A1200");
      c.fillStyle = g;
      c.fillRect(u - radius, v - radius, radius * 2, radius * 2);
    }
    const flare = c.createRadialGradient(0.05, 1, 0, 0.05, 1, 0.58);
    flare.addColorStop(0, "#D96B27");
    flare.addColorStop(1, "#D96B2700");
    c.fillStyle = flare;
    c.fillRect(-0.1, -0.1, 1.2, 1.2);
    c.restore();
    if (!grain.current) {
      const tile = document.createElement("canvas");
      tile.width = tile.height = 160;
      const ink = tile.getContext("2d");
      if (ink) {
        for (let i = 0; i < 16000; i++) {
          ink.fillStyle = i % 2 ? "#ffffff08" : "#00000012";
          ink.fillRect(Math.floor(Math.random() * 160), Math.floor(Math.random() * 160), 1, 1);
        }
        grain.current = c.createPattern(tile, "repeat");
      }
    }
    if (grain.current) {
      c.fillStyle = grain.current;
      c.fillRect(0, 0, w, h);
    }
    for (let i = 0; i < 190; i++) {
      c.globalAlpha = 0.24 + 0.2 * Math.sin(i + t);
      c.fillStyle = i % 13 ? "#ffda91" : "#68edff";
      c.beginPath();
      c.arc(
        ((i * 0.618034) % 1) * w + 8 * x + Math.sin(t * 0.2 + i) * 9,
        h * (1 - ((i * 0.427 + t * 0.007) % 1)) + 6 * y,
        0.4 + (i % 5) * 0.14,
        0,
        Math.PI * 2,
      );
      c.fill();
    }
  }, paused);
  return (
    <canvas
      ref={ref}
      className={className}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    />
  );
}
export default HeroAtmosphere;
