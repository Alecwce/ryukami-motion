"use client";
import { useLayoutEffect, useRef as useLightRef } from "react";

type Paint = (
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  x: number,
  y: number,
) => void;
export function useCanvasLight(draw: Paint, paused = false, interactive = true) {
  const ref = useLightRef<HTMLCanvasElement>(null);
  const elapsed = useLightRef(0);
  const paint = useLightRef(draw);
  const stopped = useLightRef(paused);
  const refresh = useLightRef(() => {});
  const restart = useLightRef(() => {});

  useLayoutEffect(() => {
    const el = ref.current,
      c = el?.getContext("2d", { alpha: false });
    if (!el || !c) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false,
      frame = 0,
      last = 0,
      time = elapsed.current,
      x = 0,
      y = 0,
      dx = 0,
      dy = 0,
      w = 0,
      h = 0;
    function render() {
      if (!c || !w || !h) return;
      c.save();
      c.scale(c.canvas.width / w, c.canvas.height / h);
      paint.current(c, w, h, time, x, y);
      c.restore();
    }
    function tick(now: number) {
      time += last ? Math.min(0.05, (now - last) / 1000) : 0;
      elapsed.current = time;
      last = now;
      x += (dx - x) * 0.06;
      y += (dy - y) * 0.06;
      render();
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (media.matches) {
        x = 0;
        y = 0;
      }
      if (media.matches) render();
      if (visible && !stopped.current && !media.matches) frame = requestAnimationFrame(tick);
    }
    function size() {
      if (!el) return;
      if (w === el.clientWidth && h === el.clientHeight) return;
      w = el.clientWidth;
      h = el.clientHeight;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      el.width = Math.round(w * ratio);
      el.height = Math.round(h * ratio);
      render();
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const ro = new ResizeObserver(size);
    const move = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      dx = Math.max(-1, Math.min(1, (2 * (e.clientX - box.left)) / box.width - 1));
      dy = Math.max(-1, Math.min(1, (2 * (e.clientY - box.top)) / box.height - 1));
    };

    refresh.current = () => {
      if (media.matches || stopped.current) render();
    };
    restart.current = sync;
    size();
    io.observe(el);
    ro.observe(el);
    media.addEventListener("change", sync);
    if (interactive) window.addEventListener("pointermove", move);
    return () => {
      refresh.current = () => {};
      restart.current = () => {};
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      media.removeEventListener("change", sync);
      window.removeEventListener("pointermove", move);
    };
  }, [interactive]);
  useLayoutEffect(() => {
    const changed = paint.current !== draw;
    paint.current = draw;
    if (stopped.current !== paused) {
      stopped.current = paused;
      restart.current();
    }
    if (changed) refresh.current();
  }, [draw, paused]);
  return ref;
}
