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
  customFragment?: string;
  onCompileError?: (err: string | null) => void;
  speed?: number;
  scale?: number;
  hue?: number;
  paused?: boolean;
  className?: string;
  ariaLabel?: string;
}
export function ShaderCanvas({
  preset,
  customFragment,
  onCompileError,
  speed = 1,
  scale = 1,
  hue = 0,
  paused,
  className,
  ariaLabel = "Composición de luz procedural",
}: ShaderCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const playback = usePlayback(paused);
  const params = useRef({ speed, scale, hue, onCompileError });
  const compile = useRef<((source: string) => string | null) | null>(null);
  useEffect(() => {
    const prev = params.current;
    params.current = { speed, scale, hue, onCompileError };
    if (prev.speed !== speed || prev.scale !== scale || prev.hue !== hue)
      playback.current.refresh?.();
  }, [speed, scale, hue, onCompileError, playback]);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const gl = c.getContext("webgl2") ?? c.getContext("webgl");
    const buffer = gl?.createBuffer();
    if (!gl || !buffer) {
      params.current.onCompileError?.("WebGL no está disponible");
      return;
    }
    const activate = gl.useProgram.bind(gl);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    let active: WebGLProgram | null = null;
    let render: ((time: number, x: number, y: number) => void) | undefined;
    compile.current = (source) => {
      const program = gl.createProgram();
      if (!program) return "Sin memoria gráfica";
      const vertex =
        (/^\s*#version\s+300\s+es/.test(source) ? "#version 300 es\nin" : "attribute") +
        " vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
      try {
        for (const [kind, src] of [
          [gl.VERTEX_SHADER, vertex],
          [gl.FRAGMENT_SHADER, source],
        ] as const) {
          const shader = gl.createShader(kind);
          if (!shader) return "Sin memoria para el sombreador";
          try {
            gl.shaderSource(shader, src);
            gl.compileShader(shader);
            if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
              return gl.getShaderInfoLog(shader) ?? "Error GLSL";
            gl.attachShader(program, shader);
          } finally {
            gl.deleteShader(shader);
          }
        }
        gl.bindAttribLocation(program, 0, "p");
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS))
          return gl.getProgramInfoLog(program) ?? "Error de enlace GLSL";
        const [t, r, m, v, z, h] = ["time", "resolution", "mouse", "speed", "scale", "hue"].map(
          (k) => gl.getUniformLocation(program, `u_${k}`),
        );
        activate(program);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        if (active) gl.deleteProgram(active);
        active = program;
        render = (time, x, y) => {
          gl.viewport(0, 0, c.width, c.height);
          gl.uniform1f(t, time);
          gl.uniform2f(r, c.width, c.height);
          gl.uniform2f(m, x, y);
          gl.uniform1f(v, params.current.speed);
          gl.uniform1f(z, params.current.scale);
          gl.uniform1f(h, params.current.hue);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        };
        playback.current.refresh?.();
        return null;
      } finally {
        if (active !== program) gl.deleteProgram(program);
      }
    };
    const stop = animateCanvas(c, playback, (time, x, y) => render?.(time, x, y));
    return () => {
      stop();
      compile.current = null;
      activate(null);
      gl.deleteProgram(active);
      gl.deleteBuffer(buffer);
    };
  }, [playback]);
  useEffect(() => {
    if (!compile.current) return;
    const source = customFragment?.trim() ? customFragment : SHADER_SOURCES[preset];
    const error = compile.current(source);
    params.current.onCompileError?.(error);
  }, [preset, customFragment]);
  return (
    <canvas
      ref={ref}
      className={className}
      aria-label={ariaLabel}
      style={{ display: "block", width: "100%", height: "100%", background: fondo }}
    />
  );
}
