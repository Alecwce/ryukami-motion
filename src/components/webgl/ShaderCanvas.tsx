"use client";
import { useEffect, useRef } from "react";
import { SHADER_SOURCES, type ShaderPreset } from "../../data/catalog";

export const fondo =
  "radial-gradient(ellipse at 18% 10%,#145063,transparent 55%),linear-gradient(135deg,#080913 45%,#651735)";
export function usePlayback(paused?: boolean) {
  const control = useRef<{ paused?: boolean; refresh?: () => void }>({ paused });
  useEffect(() => {
    control.current.paused = paused;
    control.current.refresh?.();
  }, [paused]);
  return control;
}
export function animateCanvas(
  canvas: HTMLCanvasElement,
  control: ReturnType<typeof usePlayback>,
  draw: (time: number, x: number, y: number) => void,
  resize?: (w: number, h: number) => void,
) {
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = true,
    id = 0,
    last = 0,
    time = 0,
    x = 0.5,
    y = 0.5,
    tx = x,
    ty = y;
  function frame(now: number) {
    if (!visible) return;
    const moving = !(control.current.paused ?? media.matches);
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    if (!last || dt >= 0.015) {
      time += dt;
      last = now;
      x += (tx - x) * 0.09;
      y += (ty - y) * 0.09;
      draw(time, x, y);
    }
    if (moving) id = requestAnimationFrame(frame);
  }
  function refresh() {
    cancelAnimationFrame(id);
    last = 0;
    if (visible) id = requestAnimationFrame(frame);
  }
  let width = 0,
    height = 0;
  function size() {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(canvas.clientWidth * d)),
      h = Math.max(1, Math.round(canvas.clientHeight * d));
    if (width === w && height === h) return;
    width = w;
    height = h;
    if (resize) resize(w, h);
    else {
      canvas.width = w;
      canvas.height = h;
    }
    refresh();
  }
  function point(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    tx = (e.clientX - r.left) / Math.max(1, r.width);
    ty = 1 - (e.clientY - r.top) / Math.max(1, r.height);
  }
  const io = new IntersectionObserver(([entry]) => {
    if (visible === entry.isIntersecting) return;
    visible = entry.isIntersecting;
    refresh();
  });
  const ro = new ResizeObserver(size);
  control.current.refresh = refresh;
  io.observe(canvas);
  ro.observe(canvas);
  window.addEventListener("resize", size);
  media.addEventListener("change", refresh);
  canvas.addEventListener("pointermove", point);
  size();
  return () => {
    control.current.refresh = undefined;
    visible = false;
    cancelAnimationFrame(id);
    io.disconnect();
    ro.disconnect();
    window.removeEventListener("resize", size);
    media.removeEventListener("change", refresh);
    canvas.removeEventListener("pointermove", point);
  };
}
export interface ShaderCanvasProps {
  preset: ShaderPreset;
  speed?: number;
  scale?: number;
  hue?: number;
  paused?: boolean;
  className?: string;
  ariaLabel?: string;
}
export function ShaderCanvas({
  preset,
  speed = 1,
  scale = 1,
  hue = 0,
  paused,
  className,
  ariaLabel = "Composición de luz procedural",
}: ShaderCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const playback = usePlayback(paused);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const modern = c.getContext("webgl2");
    const gl = modern ?? c.getContext("webgl");
    if (!gl) return;
    const activate = gl.useProgram.bind(gl);
    const program = gl.createProgram(),
      buffer = gl.createBuffer();
    const shaders: WebGLShader[] = [];
    let stop: (() => void) | undefined;
    function clean() {
      stop?.();
      activate(null);
      gl?.deleteBuffer(buffer);
      gl?.deleteProgram(program);
      for (const s of shaders) gl?.deleteShader(s);
    }
    try {
      if (!program || !buffer) throw Error("Sin memoria gráfica");
      const vertex =
        (modern ? "#version 300 es\nin" : "attribute") +
        " vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
      const fragment = modern
        ? "#version 300 es\nout mediump vec4 colorFinal;\n" +
          SHADER_SOURCES[preset].replaceAll("gl_FragColor", "colorFinal")
        : SHADER_SOURCES[preset];
      for (const [kind, source] of [
        [gl.VERTEX_SHADER, vertex],
        [gl.FRAGMENT_SHADER, fragment],
      ] as const) {
        const s = gl.createShader(kind);
        if (!s) throw Error("Sin sombreador");
        shaders.push(s);
        gl.shaderSource(s, source);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
          throw Error(gl.getShaderInfoLog(s) ?? "Error GLSL");
        gl.attachShader(program, s);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error("Enlace GLSL");
      activate(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(program, "p");
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      const [t, r, m, v, z, h] = ["time", "resolution", "mouse", "speed", "scale", "hue"].map((k) =>
        gl.getUniformLocation(program, `u_${k}`),
      );
      gl.uniform1f(v, speed);
      gl.uniform1f(z, scale);
      gl.uniform1f(h, hue);
      stop = animateCanvas(c, playback, (time, x, y) => {
        gl.viewport(0, 0, c.width, c.height);
        gl.uniform1f(t, time);
        gl.uniform2f(r, c.width, c.height);
        gl.uniform2f(m, x, y);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      });
    } catch {
      clean();
      return;
    }
    return clean;
  }, [preset, speed, scale, hue, playback]);
  return (
    <canvas
      ref={ref}
      className={className}
      aria-label={ariaLabel}
      style={{ display: "block", width: "100%", height: "100%", background: fondo }}
    />
  );
}
