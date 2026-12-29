"use client";
import { useEffect, useRef } from "react";
import type { MotionLoopId } from "../../data/catalog";
import { animateCanvas, fondo, usePlayback } from "./ShaderCanvas";

export async function exportWebm(canvas: HTMLCanvasElement, durationMs = 6000): Promise<Blob> {
  if (
    !canvas.captureStream ||
    typeof MediaRecorder === "undefined" ||
    !MediaRecorder.isTypeSupported?.("video/webm")
  )
    throw Error("Este navegador no admite grabación de lienzo en WebM.");
  const stream = canvas.captureStream(30);
  let timer: number | undefined;
  try {
    const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
    return await new Promise<Blob>((resolve, reject) => {
      const parts: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size) parts.push(e.data);
      };
      recorder.onerror = () => reject(Error("Falló la grabación WebM"));
      recorder.onstop = () =>
        parts.length
          ? resolve(new Blob(parts, { type: "video/webm" }))
          : reject(Error("No se capturaron fotogramas"));
      recorder.start();
      timer = window.setTimeout(() => recorder.stop(), durationMs);
    });
  } finally {
    clearTimeout(timer);
    for (const track of stream.getTracks()) track.stop();
  }
}
interface MotionLoopCanvasProps {
  loopId: MotionLoopId;
  speed?: number;
  paused?: boolean;
  ratio?: "16:9" | "9:16";
  className?: string;
  ariaLabel?: string;
  canvasRef?: React.RefObject<HTMLCanvasElement | null>;
}
export function MotionLoopCanvas({
  loopId,
  speed = 1,
  paused,
  ratio = "16:9",
  className,
  ariaLabel = "Bucle procedural",
  canvasRef,
}: MotionLoopCanvasProps) {
  const local = useRef<HTMLCanvasElement>(null),
    ref = canvasRef ?? local;
  const playback = usePlayback(paused);
  const rate = useRef(speed);
  useEffect(() => {
    rate.current = speed;
  }, [speed]);
  useEffect(() => {
    const c = ref.current,
      g = c?.getContext("2d");
    if (!c || !g) return;
    const tau = 2 * Math.PI;
    let previous = 0,
      elapsed = 0;
    return animateCanvas(c, playback, (time) => {
      elapsed += (time - previous) * rate.current;
      previous = time;
      const w = c.width,
        h = c.height,
        s = Math.min(w, h),
        phase = (((elapsed / 6) % 1) + 1) % 1,
        t = phase * tau;
      g.fillStyle = "#080913";
      g.fillRect(0, 0, w, h);
      g.save();
      g.translate(w / 2, h / 2);
      g.scale(s, s);
      g.lineWidth = 0.003;
      const count = {
        "pulse-rings": 12,
        "particle-stream": 320,
        "warp-lines": 180,
        "matrix-grid": 625,
        "orbital-nodes": 24,
        "waveform-ribbon": 32,
      }[loopId];
      for (let i = 0; i < count; i++) {
        const a = i * 2.39996,
          p = (phase + i * 0.618034) % 1;
        g.strokeStyle = g.fillStyle = ["#49efff", "#ff3462", "#ffc16a"][i % 3];
        g.globalAlpha = 0.75;
        g.beginPath();
        switch (loopId) {
          case "pulse-rings": {
            const r = (phase + i / count) % 1;
            g.globalAlpha = (1 - r) * Math.sin(r * Math.PI);
            g.arc(0, 0, r, 0, tau);
            break;
          }
          case "particle-stream":
            g.arc(
              2 * p - 1,
              0.23 * Math.sin(tau * p + t) + 0.13 * Math.cos(a),
              0.002 + (0.006 * (i % 7)) / 7,
              0,
              tau,
            );
            g.fill();
            continue;
          case "warp-lines": {
            const r = p * p,
              x = Math.cos(a),
              y = Math.sin(a);
            g.globalAlpha = Math.sin(p * Math.PI);
            g.moveTo(x * r, y * r);
            g.lineTo(x * r * 1.23, y * r * 1.23);
            break;
          }
          case "matrix-grid": {
            const x = ((i % 25) - 12) * 0.075,
              y = (Math.floor(i / 25) - 12) * 0.075,
              d = 0.034 + 0.025 * Math.sin(Math.hypot(x, y) * 17 - t);
            g.fillRect(x - d / 2, y - d / 2, d, d);
            continue;
          }
          case "orbital-nodes": {
            const b = t * (1 + (i % 3)) + a,
              r = 0.2 + 0.01 * i,
              x = r * Math.cos(b),
              y = r * Math.sin(b);
            g.moveTo(0, 0);
            g.lineTo(x, y);
            g.stroke();
            g.beginPath();
            g.arc(x, y, 0.013, 0, tau);
            g.fill();
            continue;
          }
          case "waveform-ribbon":
            g.globalAlpha = 0.36;
            for (let j = -120; j <= 120; j++) {
              const x = j / 120;
              g.lineTo(
                x,
                0.28 * Math.sin(8 * x + t + i * 0.07) * Math.cos(3 * x - t) + 0.004 * (i - 16),
              );
            }
        }
        g.stroke();
      }
      g.restore();
    });
  }, [ref, loopId, playback]);
  return (
    <canvas
      ref={ref}
      className={className}
      aria-label={ariaLabel}
      style={{
        display: "block",
        width: "100%",
        height: "auto",
        aspectRatio: ratio.replace(":", "/"),
        background: fondo,
      }}
    />
  );
}
