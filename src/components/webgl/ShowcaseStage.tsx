"use client";
import { useEffect, useRef, useState } from "react";
import * as T from "three";

import { useCanvasLight } from "./useCanvasLight";
export type ShowcaseId =
  | Edition
  | "vitrina-cristal"
  | "autodromo-86"
  | "mesa-criolla"
  | "huella-dither"
  | "orbita-sabores"
  | "cupula-360";
interface Props {
  sceneId: ShowcaseId;
  paused?: boolean;
  interactive?: boolean;
  fullPage?: boolean;
  scrollProgress?: number;
  className?: string;
  ariaLabel?: string;
}
const glass = ["Satín", "Acanalado", "Ópalo"];
const menu = ["Ceviche", "Brasas", "Pasta", "Ramen", "Postres"];
const flavors = ["Lúcuma", "Maracuyá", "Pistacho", "Chicha", "Matcha", "Cacao"];
const colors = ["#ffad22", "#ff6036", "#91d958", "#aa64ff", "#32d5aa", "#a75338"];
const finishes = ["#FF5A24", "#0F5A45", "#1E3A8A"];
const tau = Math.PI * 2;
function paper(w = 1024, h = 512) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ink = c.getContext("2d");
  if (!ink) throw Error("Lienzo no disponible");
  return ink;
}
type Ink = CanvasRenderingContext2D;
function label(
  c: Ink,
  s: string,
  x: number,
  y: number,
  size: number,
  color: string,
  font = "sans-serif",
) {
  c.fillStyle = color;
  c.font = `900 ${size}px ${font}`;
  c.textAlign = "center";
  c.fillText(s, x, y);
}
function oval(c: Ink, x: number, y: number, r: number, b: number, color: string, a = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, r, b, a, 0, tau);
  c.fill();
}
function vitrine(c: Ink, source: Ink, w: number, h: number, index: number, x: number, t: number) {
  const u = Math.min(w, h),
    mid = w * (0.5 + 0.29 * x + 0.035 * Math.sin(t));
  c.fillStyle = finishes[index];
  c.fillRect(0, 0, w, h);
  const size = Math.min(w / (index === 1 ? 5.7 : 3), h * 0.46);
  label(c, glass[index].toLowerCase(), w / 2, h * 0.5 + size * 0.32, size, "#fff6dc");
  label(c, `V I T R I N A    /    0${index + 1}`, w / 2, h * 0.24, u * 0.033, "white");
  source.filter = ["blur(2px)", "none", "blur(5px)"][index];
  source.drawImage(c.canvas, 0, 0);
  const width = w * 0.34,
    left = mid - width / 2,
    period = u * [0.016, 0.052, 0.09][index];
  c.save();
  c.beginPath();
  c.roundRect(left, h * 0.15, width, h * 0.7, u * 0.026);
  c.clip();

  for (let j = 0; j < width; j += 2) {
    const s = (j / period) * tau,
      dx = Math.sin(s) * period * 0.34;
    c.drawImage(source.canvas, left + j + dx, h * 0.05, 2, h * 0.9, left + j, 0, 2.5, h);
  }

  for (let j = 0; j < width; j += period) {
    const g = c.createLinearGradient(left + j, 0, left + j + period, 0);
    g.addColorStop(0, "#ffffff72");
    g.addColorStop(0.35, "#ffffff12");
    g.addColorStop(1, "#33111133");
    c.fillStyle = g;
    c.fillRect(left + j, 0, period, h);
  }
  c.strokeStyle = "white";
  c.lineWidth = 3;
  c.stroke();
  c.restore();
  for (let i = 0; i <= 40; i++) {
    c.fillStyle = "#fff9";
    c.fillRect(w * 0.927, h * (0.22 + i * 0.014), u * (i % 5 ? 0.012 : 0.034), 1.5);
  }
}
function dish(c: Ink, n: number) {
  const food = ["#ffe4be", "#943f21", "#ffb120", "#ffd673", "#faabc0"][n];
  c.translate(500, 500);
  c.shadowColor = "#59341165";
  c.shadowBlur = 55;
  c.shadowOffsetY = 32;
  oval(c, 0, 0, 422, 422, "#fffcf1");
  c.shadowColor = "transparent";
  for (const r of [400, 391, 335, 329]) {
    c.strokeStyle = "#125855";
    c.lineWidth = r === 391 ? 6 : 2;
    c.beginPath();
    c.arc(0, 0, r, 0, tau);
    c.stroke();
  }
  for (let i = 0; i < 96; i++) {
    c.rotate(tau / 96);
    oval(c, 0, 363, 4, 13, "#d65c33", 0.5);
  }
  oval(c, 0, 0, 317, 317, ["#ffc662", "#e79b55", "#ce4e20", "#a94818", "#ffe2bb"][n]);
  let seed = 41;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 255; i++) {
    const a = rand() * tau,
      r = Math.sqrt(rand()) * 255;
    c.save();
    c.translate(Math.cos(a) * r, Math.sin(a) * r);
    c.rotate(rand() * tau);
    if (i < 90) {
      if (n === 2 || n === 3) {
        c.beginPath();
        c.arc(0, 0, 35 + rand() * 36, 0, 5);
        c.strokeStyle = food;
        c.lineWidth = 9;
        c.stroke();
      } else {
        c.fillStyle = i % 3 ? food : ["#ff9072", "#612514", "", "", "#793025"][n];
        c.beginPath();
        c.roundRect(-44, -32, 88, 64, n === 4 ? 32 : 12);
        c.fill();
        c.strokeStyle = "#67270f77";
        c.lineWidth = 4;
        c.stroke();
        if (n === 1)
          for (let k = -28; k <= 28; k += 18) {
            c.fillStyle = "#331812";
            c.fillRect(k, -29, 5, 58);
          }
        else oval(c, -9, -20, 23, 5, "#fff9");
      }
    } else if (i < 120) {
      c.beginPath();
      c.arc(0, 0, 49, 0, 3.9);
      c.strokeStyle = n === 4 ? "#fff3db" : "#a03569";
      c.lineWidth = 7;
      c.stroke();
    } else {
      oval(c, 0, 0, 18, 8, ["#176342", "#74ae33", "#fff4b8", "#df3519"][i % 4]);
      oval(c, 0, 0, 12, 1.5, "#fff9");
    }
    c.restore();
  }
  if (n === 3) {
    oval(c, 120, -90, 93, 72, "#fff6dc", 0.5);
    oval(c, 117, -86, 49, 49, "orange");
  }
  if (!n)
    for (let j = 0; j < 2; j++) {
      c.translate(-178, -96 + j * 250);
      oval(c, 0, 0, 76, 76, "#539624");
      oval(c, 0, 0, 68, 68, "#fff8bf");
      for (let k = 0; k < 9; k++) {
        c.rotate(tau / 9);
        oval(c, 0, 37, 10, 25, "#c8db53");
      }
    }
}

// Conserva la interacción en dispositivos sin contexto WebGL.
function illustration(
  c: Ink,
  id: ShowcaseId,
  t: number,
  a: number,
  n: number,
  x: number,
  y: number,
) {
  const w = c.canvas.width,
    h = c.canvas.height;
  c.clearRect(0, 0, w, h);
  c.save();
  c.translate(w / 2, h / 2);
  const scale = Math.min(w / 700, h / 450);
  c.scale(scale, scale);
  if (id === "autodromo-86") {
    const g = c.createLinearGradient(-370, 0, 370, 0);
    ["#ff1d93", "#8e16ed", "#2057fa", "#00ecd7"].forEach((color, i) => {
      g.addColorStop(i / 3, color);
    });
    c.fillStyle = g;
    c.fillRect(-w / scale, -h / scale, (w * 2) / scale, h / scale + 68);
    c.strokeStyle = "#15123877";
    c.lineWidth = 2;
    for (let i = -24; i < 25; i++) {
      c.beginPath();
      c.moveTo(i * 38, -500);
      c.lineTo(i * 38, 68);
      c.lineTo(i * 110, 350);
      c.stroke();
    }
    for (let i = 0; i < 16; i++) {
      c.fillStyle = "#14183f88";
      c.fillRect(-1200, 68 - i * 38, 2400, 2);
      c.fillStyle = "#8969f744";
      c.fillRect(-1200, 68 + i * i * 3, 2400, 1);
    }
    c.scale(Math.cos(a) < 0 ? -1 : 1, 1);
    c.transform(1, 0, 0.42 * Math.sin(a), 1, 0, 0);
    oval(c, 0, 97, 287, 20, "#04051b");
    const shape = (s: string, color: string) => {
      c.fillStyle = color;
      c.fill(new Path2D(s));
    };
    shape("M-264 63L-257 -13L-172 -22L-103 -77L27 -77L122 -19L244 7L270 27L270 69Z", "#fffaf0");
    shape("M-151 -21L-99 -69L22 -69L101 -16Z", "#1d2150");
    shape("M-245 -5L120 -11L229 7L-246 17Z", "#cfcbdf");
    c.fillStyle = "#15132d";
    c.fillRect(-265, 39, 539, 11);
    c.fillRect(-272, -38, 75, 7);
    c.fillRect(-239, -31, 6, 27);
    c.fillRect(-67, -71, 8, 56);
    for (const u of [-166, 162]) {
      oval(c, u, 59, 48, 48, "#131325");
      oval(c, u, 59, 34, 34, "#83849c");
      oval(c, u, 59, 29, 29, "#131325");
      for (let i = 0; i < 8; i++) oval(c, u, 59, 27, 2, "#ddd9ef", (i * tau) / 16);
    }
    c.shadowColor = "#ffed66";
    c.shadowBlur = n ? 0 : 24;
    c.fillStyle = n ? "#333" : "#fff897";
    c.fillRect(218, 19, 43, 14);
  } else if (id === "huella-dither") {
    for (let j = -78; j < 78; j++) {
      const r =
        j < -31
          ? 138 + j * 0.5
          : j < -12
            ? 34
            : Math.sqrt(Math.max(0, 1 - ((j - 32) / 46) ** 2)) * 72;
      for (let k = 0; k < 72; k++) {
        const angle = (k * tau) / 72 + a + t * 0.25;
        const u = r * Math.cos(angle) + 5 * Math.sin(t * 2 + j * 0.17),
          v = -j * 2.3;
        const push = Math.max(0, 1 - Math.hypot(u - x * 260, v - y * 210) / 70);
        c.fillStyle = Math.sin(angle) > 0.1 ? "#ffeae1" : "#331368";
        c.fillRect(u + push * 65 * Math.cos(k * 34), v + push * 52 * Math.sin(j * k), 2.3, 2.3);
      }
    }
  } else if (id === "orbita-sabores") {
    oval(c, 0, 96, 283, 54, "#173cd9");
    oval(c, 0, 87, 283, 52, "#5677ff");
    const tubs = flavors
      .map((text, i) => ({ text, i, b: ((i - n) * tau) / 6 }))
      .sort((l, r) => Math.cos(l.b) - Math.cos(r.b));
    for (const { text, i, b } of tubs) {
      c.save();
      c.translate(214 * Math.sin(b), 32 + 60 * Math.cos(b));
      const size = 0.87 + 0.19 * Math.cos(b);
      c.scale(size, size);
      c.fillStyle = colors[i];
      c.fill(new Path2D("M-73 -76L73 -76L62 58Q0 82 -62 58Z"));
      oval(c, 0, -69, 78, 19, "#251452");
      oval(c, 0, -76, 78, 19, colors[i]);
      oval(c, 0, -80, 72, 14, "#ffffff55");
      label(c, "Ó R B I T A", 0, -25, 11, "#251452");
      label(c, text, 0, 9, 24, "white", "serif");
      label(c, "350 ml", 0, 38, 11, "#251452");
      c.restore();
    }
  } else {
    for (let i = 0; i < 12; i++) {
      const b = (i * tau) / 12 + a + t * 0.09;
      if (Math.cos(b) < -0.25) continue;
      c.save();
      c.translate(475 * Math.sin(b), 0);
      c.scale(0.95 * Math.cos(b) + 0.05, 1 + 0.32 * (1 - Math.cos(b)));
      c.beginPath();
      c.roundRect(-118, -140, 236, 253, 6);
      c.clip();
      c.fillStyle = colors[i % 6];
      c.fillRect(-120, -140, 240, 260);
      for (let k = 0; k < 18; k++)
        oval(
          c,
          35 * Math.sin(t + i),
          -12,
          149 - k * 8,
          116 - k * 6,
          k % 2 ? "#1c0c31" : colors[(i + 2) % 6],
          k * 0.084 + t * 0.3,
        );
      label(c, String(i + 1).padStart(2, "0"), 0, 7, 65, "white");
      c.restore();
    }
    oval(c, 0, 0, 13, 16, "#090719");
    oval(c, 0, 48, 22, 39, "#090719");
    for (const sign of [-1, 1]) oval(c, sign * 10, 102, 8, 44, "#090719", -0.06 * sign);
  }
  c.restore();
}

function world(canvas: HTMLCanvasElement, id: ShowcaseId) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(41, 1, 0.05, 80);
  const root = new T.Group();
  scene.add(root);
  const textures: T.Texture[] = [];
  function texture(c: Ink) {
    const map = new T.CanvasTexture(c.canvas);
    map.colorSpace = T.SRGBColorSpace;
    textures.push(map);
    return map;
  }
  function mesh(parent: T.Object3D, g: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0) {
    const o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }
  const solid = (color: string) =>
    new T.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.15 });
  const flat = (color: string) => new T.MeshBasicMaterial({ color, side: T.DoubleSide });
  const box = (
    p: T.Object3D,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) => mesh(p, new T.BoxGeometry(w, h, d), m, x, y, z);
  scene.add(new T.HemisphereLight(0xffffff, 0xb2acfe, 2));
  const sun = new T.DirectionalLight(0xfff8ea, 3);
  sun.position.set(3, 6, 5);
  scene.add(sun);
  let distance = 7,
    elevation = 2,
    target = 0,
    span = 2.7;
  let animate: (t: number, x: number, y: number, angle: number, index: number) => void = () => {};
  function floor() {
    const mat = flat("#101328");
    mat.transparent = true;
    mat.opacity = 0.78;
    mat.depthWrite = false;
    mesh(scene, new T.PlaneGeometry(60, 60), mat).rotation.x = -Math.PI / 2;
  }
  if (id === "autodromo-86") {
    distance = 8;
    elevation = 2.35;
    target = 1.1;
    span = 3.35;
    const c = paper(1536, 768),
      g = c.createLinearGradient(0, 0, 1536, 400);
    ["#ff1693", "#871aff", "#1249fa", "#00ffe3"].forEach((s, i) => {
      g.addColorStop(i / 3, s);
    });
    c.fillStyle = g;
    c.fillRect(0, 0, 1536, 768);
    for (let i = 0; i < 32; i++)
      for (let j = 0; j < 16; j++) {
        c.fillStyle = `rgba(255,255,255,${0.12 + 0.12 * Math.sin(i * 35 + j * 84)})`;
        c.fillRect(i * 48, j * 48, 46, 46);
        c.strokeStyle = "#17073d99";
        c.strokeRect(i * 48, j * 48, 48, 48);
      }
    const wall = new T.MeshBasicMaterial({ map: texture(c), side: T.DoubleSide });
    for (const sign of [1, -1])
      mesh(scene, new T.PlaneGeometry(32, 16), wall, 0, sign * 8, -5).scale.y = sign;
    floor();
    scene.add(new T.GridHelper(32, 32, 0x8888ff, 0x554578));
    const white = solid("#fffbef"),
      black = solid("#10101a"),
      glassMat = solid("#24355a"),
      rim = solid("#bfc9dd"),
      lamp = flat("#fffcca");
    function wedge(points: number[][], depth: number, m: T.Material) {
      const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
      mesh(
        root,
        new T.ExtrudeGeometry(shape, {
          depth,
          bevelThickness: 0.035,
          bevelSize: 0.035,
          bevelSegments: 1,
        }),
        m,
        0,
        0,
        -depth / 2,
      );
    }
    wedge(
      [
        [-2.4, 0.3],
        [2.4, 0.3],
        [2.4, 0.61],
        [1, 0.91],
        [-2.4, 1],
      ],
      1.92,
      white,
    );
    wedge(
      [
        [-1.95, 0.96],
        [-1, 1.52],
        [0.14, 1.52],
        [1.13, 0.89],
      ],
      1.69,
      glassMat,
    );
    box(root, white, -0.43, 1.57, 0, 1.25, 0.066, 1.8);
    box(root, black, 0, 0.46, 0, 4.91, 0.093, 2.03);
    box(root, black, -2.23, 1.31, 0, 0.4, 0.085, 2.24);
    for (const s of [-1, 1]) {
      box(root, black, -2.2, 1.14, s * 0.7, 0.11, 0.31, 0.08);
      box(root, black, -0.85, 1.26, s * 0.893, 0.085, 0.6, 0.045);
      box(root, lamp, 2.45, 0.59, s * 0.63, 0.06, 0.135, 0.55);
      const light = new T.PointLight(0xffe59a, 3, 3);
      light.position.set(2.68, 0.54, s * 0.63);
      root.add(light);
      for (const x of [-1.55, 1.47]) {
        for (const [r, d, m] of [
          [0.445, 0.35, black],
          [0.302, 0.37, rim],
          [0.238, 0.39, black],
          [0.086, 0.43, rim],
        ] as const)
          mesh(root, new T.CylinderGeometry(r, r, d, 36), m, x, 0.45, s * 0.95).rotation.x =
            Math.PI / 2;
        for (let k = 0; k < 7; k++)
          box(root, rim, x, 0.45, s * 1.156, 0.047, 0.51, 0.022).rotation.z = (k * Math.PI) / 7;
      }
    }
    const mirror = root.clone();
    mirror.scale.y = -1;
    scene.add(mirror);
    animate = (t, x, _, a, n) => {
      root.rotation.y = mirror.rotation.y = -0.67 + a + 0.12 * Math.sin(t * 0.65) + x * 0.06;
      lamp.color.set(n ? "#282136" : "#fffca6");
      for (const o of root.children) if (o instanceof T.PointLight) o.visible = !n;
      for (const o of mirror.children) if (o instanceof T.PointLight) o.visible = false;
    };
  } else if (id === "huella-dither") {
    elevation = 0;
    distance = 6;
    span = 1.95;
    const geo = new T.BufferGeometry(),
      base: number[] = [],
      rgb: number[] = [];
    for (let j = 0; j < 154; j++) {
      const y = j * 0.023 - 1.75;
      const r =
        y < -0.6
          ? 1.48 - (y + 1.75) * 0.34
          : y < -0.24
            ? 0.39
            : Math.sqrt(Math.max(0, 1 - ((y - 0.71) / 1.02) ** 2)) * 0.79;
      for (let k = 0; k < 175; k++) {
        const a = (tau * k) / 175,
          fac = 1 / Math.cos((a % (tau / 9)) - tau / 18),
          x = Math.sin(a) * r * fac;
        const nose = Math.max(0, 1 - Math.abs(x) * 5 - Math.abs(y - 0.56) * 2.6);
        const z = Math.cos(a) * r * fac + (Math.cos(a) > 0 ? nose * 0.33 : 0);
        base.push(x, y, z);
        const glow = 0.52 + 0.48 * Math.cos(a + 1.1 + y * 0.65);
        rgb.push(glow, 0.19 + glow * 0.8, 0.58 + glow * 0.42);
      }
    }
    const pos = new T.Float32BufferAttribute(base, 3);
    geo.setAttribute("position", pos);
    geo.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
    root.add(new T.Points(geo, new T.PointsMaterial({ size: 0.023, vertexColors: true })));
    animate = (t, x, y, a) => {
      root.rotation.y = a + 0.48 * Math.sin(t * 0.55) + 0.34;
      for (let i = 0; i < base.length; i += 3) {
        const u = base[i],
          v = base[i + 1],
          push = Math.max(0, 1 - Math.hypot(u - x * 2, v + y * 2) * 1.45);
        pos.setXYZ(
          i / 3,
          u + 0.055 * Math.sin(8 * v + t * 2) + push * Math.sin(i) * 0.8,
          v + push * Math.cos(i),
          base[i + 2] + push,
        );
      }
      pos.needsUpdate = true;
    };
  } else if (id === "orbita-sabores") {
    elevation = 3.4;
    distance = 8;
    target = 1;
    span = 3.45;
    const blue = solid("#1645de");
    mesh(root, new T.CylinderGeometry(3, 3, 0.18, 96), blue);
    mesh(root, new T.TorusGeometry(2.93, 0.05, 12, 96), flat("#95edff"), 0, 0.11).rotation.x =
      Math.PI / 2;
    flavors.forEach((name, i) => {
      const p = new T.Group(),
        a = (i * tau) / 6;
      root.add(p);
      p.position.set(2.12 * Math.sin(a), 1, 2.12 * Math.cos(a));
      p.rotation.y = a;
      const c = paper();
      c.fillStyle = colors[i];
      c.fillRect(0, 0, 1024, 512);
      for (let j = 0; j < 21; j++) oval(c, j * 54, 414 + Math.sin(j) * 36, 46, 94, "#fff5", 0.45);
      label(c, "Ó R B I T A", 512, 119, 35, "#251452");
      label(c, name, 512, 256, 72, "white", "serif");
      label(c, "CREMA HELADA  ·  350 ml", 512, 316, 21, "#251452");
      mesh(
        p,
        new T.CylinderGeometry(0.71, 0.6, 1.55, 64, 1, true, Math.PI),
        new T.MeshStandardMaterial({ map: texture(c) }),
      );
      mesh(p, new T.CylinderGeometry(0.76, 0.76, 0.17, 64), solid(colors[i]), 0, 0.85);
      mesh(p, new T.CylinderGeometry(0.73, 0.73, 0.055, 64), flat("white"), 0, 0.74);
    });
    animate = (t, _, __, a, n) => {
      root.rotation.y = (-n * tau) / 6 + a + 0.045 * Math.sin(t);
    };
  } else {
    distance = 4.6;
    elevation = 1.65;
    target = 1.54;
    span = 1.65;
    floor();
    const panels: T.Mesh[] = [];
    for (let i = 0; i < 12; i++) {
      const c = paper(512, 768);
      c.fillStyle = colors[i % 6];
      c.fillRect(0, 0, 512, 768);
      for (let j = 0; j < 35; j++)
        oval(
          c,
          256 + Math.sin(i + j * 0.12) * 106,
          390,
          285 - j * 8,
          320 - j * 9,
          j % 2 ? "#150b39" : colors[(i + 2) % 6],
          i + j * 0.061,
        );
      label(c, String(i + 1).padStart(2, "0"), 256, 450, 165, "white");
      label(c, "C Ú P U L A    /    L U Z", 256, 710, 25, "white");
      const mat = new T.MeshBasicMaterial({ map: texture(c), side: T.DoubleSide });
      const geometry = new T.CylinderGeometry(5, 5, 4, 24, 1, true, (i * tau) / 12, 0.51);
      geometry.scale(-1, 1, 1);
      for (const s of [1, -1]) {
        const p = mesh(root, geometry, mat, 0, s * 2.34);
        p.scale.y = s;
        if (s === 1) panels.push(p);
      }
    }
    const ink = flat("#09071a");
    mesh(scene, new T.SphereGeometry(0.155, 24, 16), ink, 0, 1.68).scale.y = 1.18;
    mesh(scene, new T.CapsuleGeometry(0.23, 0.48), ink, 0, 1.08).scale.z = 0.64;
    for (const s of [-1, 1]) {
      mesh(scene, new T.CapsuleGeometry(0.082, 0.72), ink, s * 0.113, 0.44).rotation.z = s * 0.06;
      mesh(scene, new T.CapsuleGeometry(0.064, 0.61), ink, s * 0.244, 1.055).rotation.z = s * 0.1;
    }
    animate = (t, _, __, a) => {
      root.rotation.y = a + t * 0.09;
      panels.forEach((p, i) => {
        p.position.y = 2.34 + 0.12 * Math.sin(i + t * 1.6);
        (p.material as T.MeshBasicMaterial).color.setScalar(0.78 + 0.22 * Math.sin(i + t * 2));
      });
    };
  }
  return {
    resize(w: number, h: number) {
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = Math.max(41, (2 * Math.atan(span / (distance * camera.aspect)) * 180) / Math.PI);
      camera.position.set(0, elevation, distance);
      camera.lookAt(0, target, 0);
      camera.updateProjectionMatrix();
    },
    draw(t: number, x: number, y: number, a: number, n: number) {
      animate(t, x, y, a, n);
      renderer.render(scene, camera);
    },
    dispose() {
      const resources = new Set<T.BufferGeometry | T.Material | T.Texture>(textures);
      scene.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.Points || o instanceof T.Line) {
          resources.add(o.geometry);
          for (const m of [o.material].flat()) resources.add(m);
        }
      });
      resources.forEach((r) => {
        r.dispose();
      });
      renderer.dispose();
    },
  };
}

const editions = {
  "cronografo-andes": [
    "CALIBRE 04 · ANDES",
    "TIEMPO. REDEFINIDO.",
    ["Nocturno", "Titanio", "Cobre"],
  ],
  "atelier-cacao": ["ATELIER · CACAO", "ORIGEN PURO.", ["Piura", "Cusco", "Amazonas"]],
  "casa-mirador": [
    "CASA MIRADOR · COSTA",
    "Una villa frente al mar, un scroll de distancia.",
    ["Ocaso", "Noche", "Alba"],
  ],
  "vinilo-noche": ["ESTUDIO · ANALÓGICO", "NOCHE 02 · 33 RPM", ["Lado A", "Lado B"]],
  "tostador-sur": ["TOSTADOR · SUR", "Horneado al alba", ["Mantequilla", "Cardamomo", "Cacao"]],
  "vuelo-pacifico": [
    "VUELO · PACÍFICO",
    "Elige el cielo en el que viajas.",
    ["Alba", "Mediodía", "Crepúsculo"],
  ],
} as const;
type Edition = keyof typeof editions;
function illustrate(c: Ink, id: Edition, n: number, t: number, p: number) {
  const watch = id === "cronografo-andes",
    record = id === "vinilo-noche",
    bread = id === "tostador-sur",
    villa = id === "casa-mirador",
    flight = id === "vuelo-pacifico";
  function stops(g: CanvasGradient, colors: string[]) {
    colors.forEach((color, i) => {
      g.addColorStop(i / (colors.length - 1), color);
    });
    return g;
  }
  const linear = (y: number, b: number, ...colors: string[]) =>
    stops(c.createLinearGradient(0, y, 0, b), colors);
  function rect(x: number, y: number, w: number, h: number, color: string | CanvasGradient) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function shape(path: string, color: string | CanvasGradient, width = 0) {
    const d = new Path2D(path);
    if (width) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke(d);
    } else {
      c.fillStyle = color;
      c.fill(d);
    }
  }
  function disk(r: number, color: string | CanvasGradient) {
    c.beginPath();
    c.arc(0, 0, r, 0, tau);
    c.fillStyle = color;
    c.fill();
  }
  function glow(x: number, y: number, r: number, color: string) {
    rect(
      x - r,
      y - r,
      2 * r,
      2 * r,
      stops(c.createRadialGradient(x, y, 0, x, y, r), [color, `${color.slice(0, 7)}00`]),
    );
  }
  // Coordenadas locales alrededor del producto, con margen para pantallas panorámicas.
  const base = watch ? "#06090F" : record ? "#14100D" : bread ? "#F5E9C9" : "#0C2E24";
  rect(-4000, -4000, 8000, 8000, bread ? linear(-300, 300, base, "#EDD7A3") : base);
  if (villa || flight) {
    const top = flight
      ? ["#2F5A96", "#166ba5", "#251e50"][n]
      : ["#0B1622", "#040b22", "#354b70"][n];
    const horizon = flight
      ? ["#E59B78", "#bcefff", "#fa795e"][n]
      : ["#d78c65", "#344970", "#f9c89a"][n];
    rect(-4000, -4000, 8000, 8000, linear(-340, 125, top, flight ? top : "#1E3548", horizon));
    const sun = -125 - n * 25;
    glow(-165, sun, 205, "#ffb461aa");
    oval(c, -165, sun, 29, 29, n === 1 ? "#ddf7ff" : "#fff3c5");
    if (flight) {
      for (let j = 0; j < 4; j++) {
        c.save();
        c.globalAlpha = 0.38 + j * 0.12;
        for (let i = 0; i < 50; i++) {
          const x = 1150 - ((i * 153.37 + t * (3 + j * 3) + p * 110 * j) % 2550);
          const y = 45 + j * 92 + Math.sin(i * 31 + j) * 50;
          c.fillStyle = linear(y - 60, y + 50, "#fff5e5", "#fff0df00");
          c.beginPath();
          c.ellipse(x, y, 125, 35 + 24 * Math.sin(i), 0, 0, tau);
          c.fill();
        }
        c.restore();
      }
      shape("M-850 -55L25 -130L-310 -86Z", "#fff5e566");
      shape(
        "M-390 475L92 -94L126 -207L146 -215L135 -73L520 475Z",
        linear(-215, 360, "#fbdebf", "#536780", "#e8eff2", "#64758e", "#263751"),
      );
      shape("M-390 475L92 -94L126 -207L106 -88Z", "#ffdaa7");
      shape(
        "M-245 475L112 -82L146 -215M-42 105L267 116M-161 245L367 258M115 -70L305 430",
        "#25375299",
        2,
      );
      glow(96, -92, 80, "#ffdb96dc");
    } else {
      for (let j = 0; j < 4; j++) {
        c.beginPath();
        c.moveTo(-1400, 120);
        for (let i = -140; i <= 140; i++)
          c.lineTo(
            i * 10,
            10 +
              j * 29 -
              85 * Math.abs(Math.sin(i * 0.039 + j)) +
              7 * Math.sin(i * 0.25 + j) +
              3 * Math.cos(i * 2) +
              p * j * 4,
          );
        c.lineTo(1400, 120);
        c.fillStyle = ["#79809466", "#51647899", "#273d50", "#162b39"][j];
        c.fill();
      }
      rect(-4000, 110, 8000, 3900, linear(110, 340, "#567080", "#102534", "#07111b"));
      for (let i = 0; i < 300; i++) {
        const y = i * 0.85;
        rect(
          110 + ((i * 137) % 310) - 155 + Math.sin(t * 2 + i) * 16,
          113 + y,
          12 + (i % 44),
          1.6,
          i % 3 ? "#ffb35c66" : "#fff4ce33",
        );
      }
      shape("M-95 38L213 10L390 116L247 142L27 125L-26 94Z", "#09151e");
      for (let j = 0; j < 2; j++) {
        c.save();
        c.translate(j * 40, -j * 85);
        rect(-93, -35, 275, 73, linear(-35, 38, "#985034", "#FFB35C", "#ffe0a5"));
        for (let i = 0; i < 10; i++) {
          rect(i * 28 - 93, -35, 5, 75, "#271f20");
          rect(i * 28 - 88, -35, 10, 75, "#29160455");
        }
        shape("M182 -35L258 -7V58L182 38Z", "#17222a");
        shape("M-135 -49H194L275 -15V-4L185 -33H-135Z", "#090f17");
        rect(-135, -49, 329, 5, "#bda99a");
        rect(-130, 38, 330, 12, "#151c24");
        glow(46, 0, 158, "#ffae4233");
        c.restore();
      }
    }
    return;
  }
  c.save();
  c.scale(1 + p * 0.09, 1 + p * 0.09);
  if (watch || record) {
    const accent = record ? (n ? "#72b9af" : "#E07A3A") : ["#2EE8B6", "#cedfed", "#f29964"][n];
    glow(0, 0, 390, record ? "#E07A3A99" : `${accent}55`);
    const metal = stops(c.createConicGradient(0.2 + t * 0.09, 0, 0), [
      "#354151",
      "#fff",
      "#455263",
      accent,
      "#10151c",
      "#ddd",
      "#354151",
    ]);
    if (watch) {
      rect(-89, -430, 178, 860, "#101720");
      for (let i = -8; i < 8; i++)
        rect(-84, i * 48, 168, 44, linear(i * 48, i * 48 + 44, "#434f5b", "#171e27", "#090c10"));
      rect(224, -23, 28, 46, linear(-23, 23, "#aaa", "#222", "#999"));
    }
    disk(235, metal);
    disk(226, "#080b10");
    if (watch) {
      disk(214, metal);
      disk(203, linear(-200, 200, "#0b1018", "#263442", "#06090F"));
      for (let i = 0; i < 60; i++) {
        rect(-1, -199, 2, 7, "#ddd");
        if (i % 5 === 0) rect(-4, -185, 8, 21, accent);
        c.rotate(tau / 60);
      }
      for (const [x, y] of [
        [-92, 0],
        [92, 0],
        [0, 95],
      ]) {
        c.save();
        c.translate(x, y);
        disk(47, metal);
        disk(44, "#070e16");
        for (let i = 0; i < 30; i++) {
          rect(0, -41, 1, 5, "#abc");
          c.rotate(tau / 30);
        }
        c.rotate(t * 0.39 + x);
        rect(-1, -32, 2, 40, accent);
        c.restore();
      }
      label(c, "ANDES", 0, -98, 16, "#eee");
      for (const [a, length, width] of [
        [-1 + (t * tau) / 43200, 112, 11],
        [1 + (t * tau) / 3600, 154, 8],
        [3 + (t * tau) / 60, 186, 2],
      ]) {
        c.save();
        c.rotate(a);
        rect(-width / 2, -length, width, length + 29, width === 2 ? "#38BDF8" : accent);
        c.restore();
      }
      disk(11, metal);
      disk(
        226,
        stops(c.createConicGradient(t * 0.52, 0, 0), [
          "#ffffff00",
          "#ffffff40",
          "#ffffff00",
          ...Array(14).fill("#ffffff00"),
        ]),
      );
    } else {
      for (let i = 86; i < 225; i += 3) {
        c.beginPath();
        c.arc(0, 0, i, 0, tau);
        c.strokeStyle = i % 2 ? "#303034" : "#1d1d21";
        c.lineWidth = 1;
        c.stroke();
      }
      disk(
        224,
        stops(
          c.createConicGradient(t * 3.456, 0, 0),
          Array.from({ length: 17 }, (_, i) => (i % 8 === 2 ? "#ffffff63" : "#ffffff00")),
        ),
      );
      c.save();
      c.rotate(t * 3.456);
      disk(76, accent);
      disk(68, "#15100d");
      disk(66, accent);
      label(c, n ? "B" : "A", 0, -23, 28, "#201510");
      disk(8, "#ddd");
      c.restore();
      shape("M215 -174L182 52L125 116", "#000", 19);
      shape("M215 -174L182 52L125 116", "#dbd2c8", 10);
      oval(c, 215, -174, 31, 31, "#888");
      oval(c, 215, -174, 24, 24, "#292828");
      shape("M146 91L115 129", "#ddd", 24);
      for (let i = 0; i < 24; i++)
        rect(
          -221 + i * 7,
          243,
          4,
          -10 - 30 * Math.abs(Math.sin(i * 0.42 + t * (3 + n))),
          "#ffad56",
        );
    }
  } else if (bread) {
    c.scale(0.94, 0.94);
    for (let i = 0; i < 3; i++) {
      const x = i * 60 - 60;
      shape(`M${x} -105q${35 * Math.sin(t + i)} -40 0 -75t0 -80`, "#ffffffaa", 4);
    }
    for (let i = 0; i < 30; i++) oval(c, 0, 152, 290 - i * 4, 57 - i, "#67320d06");
    for (let i = 10; i >= 0; i--) {
      for (const side of i ? [1, -1] : [1]) {
        c.save();
        const a = i * 0.145;
        c.translate(side * Math.sin(a) * 222, 130 - 175 * Math.cos(a));
        c.rotate(side * (a - 0.14));
        const r = 118 - i * 9;
        c.scale(r / 115, r / 115);
        const pastry = "M-58 -85Q-37 -138 47 -108Q84 -94 66 13Q48 126 -7 115Q-52 107 -64 36Z";
        shape(
          pastry,
          linear(
            -120,
            120,
            "#ae4e12",
            "#ffcf69",
            ["#d8650d", "#bd7525", "#6b2f13"][n],
            "#ffb536",
            "#76300c",
          ),
        );
        shape(
          pastry,
          stops(c.createLinearGradient(-66, 0, 68, 0), [
            "#512007bb",
            "#ffd77322",
            "#45110000",
            "#652308aa",
          ]),
        );
        for (let k = 0; k < 9; k++)
          shape(
            `M${-52 + k * 4} -84Q${-75 + k * 4} 17 ${-20 + k * 3} 106`,
            k % 2 ? "#70250540" : "#ffedb577",
            2,
          );
        c.restore();
      }
    }
  } else {
    glow(0, -65, 370, "#9fba6366");
    for (let i = 0; i < 100; i++)
      oval(
        c,
        340 * Math.sin(i * 51),
        320 - ((i * 127 + t * 12) % 650),
        1 + (i % 3),
        1 + (i % 3),
        "#E4C178aa",
      );
    c.rotate(-0.32 + 0.06 * Math.sin(t * 0.5));
    c.transform(1, 0.06, -0.06, 1, 0, 0);
    rect(-150, -207, 311, 449, "#220c09");
    for (let i = 0; i < 12; i++) {
      c.save();
      c.translate((i % 3) * 101 - 150, Math.floor(i / 3) * 109 - 217);
      rect(
        0,
        0,
        100,
        108,
        linear(0, 108, "#c78452", ["#653121", "#44201a", "#873f21"][n], "#1c0806"),
      );
      shape("M0 0L13 13V93L0 108Z", "#eda97755");
      shape("M100 0L86 13V93L100 108Z", "#15050299");
      rect(13, 13, 73, 80, linear(13, 93, "#38100b99", "#fbab6122"));
      shape("M32 75Q14 39 68 30Q85 68 32 75ZM32 75Q44 51 68 30", "#e8aa6e88", 2);
      c.restore();
    }
  }
  c.restore();
}
function EditorialStage({
  sceneId,
  paused,
  interactive = true,
  fullPage,
  ariaLabel,
  className,
  scrollProgress = 0,
}: Props & { sceneId: Edition }) {
  const [n, choose] = useState(0);
  const [kicker, title, options] = editions[sceneId];
  const light = sceneId === "tostador-sur";
  const serif = light || sceneId === "casa-mirador" || sceneId === "atelier-cacao";
  const ref = useCanvasLight(
    (c, w, h, t, x, y) => {
      const portrait = w < h;
      const scale = Math.min(w / (portrait ? 675 : 1050), h / (portrait ? 1320 : 675));
      c.save();
      c.translate(
        w * (portrait ? 0.5 : 0.73) + x * scale * 7,
        h * (portrait ? 0.61 : 0.5) + y * scale * 7,
      );
      c.scale(scale, scale);
      illustrate(c, sceneId, n, t, scrollProgress);
      c.restore();
      if (!light) {
        const shade = c.createLinearGradient(0, 0, portrait ? 0 : w, portrait ? h : 0);
        shade.addColorStop(0, "#02070cc9");
        shade.addColorStop(portrait ? 0.44 : 0.55, "#02070c00");
        c.fillStyle = shade;
        c.fillRect(0, 0, w, h);
      }
    },
    paused,
    interactive && fullPage,
  );
  return (
    <section
      className={className}
      aria-label={ariaLabel || title}
      style={{
        position: "relative",
        width: "100%",
        height: fullPage ? "100dvh" : "100%",
        overflow: "hidden",
        containerType: "size",
        color: light ? "#23170F" : "#fffaf1",
      }}
    >
      <canvas ref={ref} style={{ width: "100%", height: "100%", display: "block" }} />
      <div
        style={{
          position: "absolute",
          left: "6%",
          top: "clamp(23cqh, 150cqw - 110cqh, 50cqh)",
          transform: "translateY(-50%)",
          width: "clamp(40cqw, 600cqh - 540cqw, 88cqw)",
          textShadow: light ? "none" : "0 2px 16px #0009",
        }}
      >
        <div
          style={{
            font: "600 min(2cqw, 3.4cqh) monospace",
            letterSpacing: ".09em",
            marginBottom: "2cqw",
          }}
        >
          {kicker}
        </div>
        <div
          style={{
            fontFamily: serif ? "Georgia,serif" : "system-ui,sans-serif",
            fontWeight: serif ? 500 : 800,
            fontSize: sceneId === "casa-mirador" ? "min(4.55cqw,7cqh)" : "min(5.55cqw,9cqh)",
            letterSpacing: "-.055em",
            lineHeight: 1.03,
            textWrap: "balance",
          }}
        >
          {title}
        </div>
      </div>
      {interactive && fullPage && (
        <div
          style={{
            position: "absolute",
            bottom: "5%",
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            borderRadius: 40,
            padding: 5,
            background: "#090a0eec",
            border: "1px solid #ffffff50",
          }}
        >
          {options.map((option, i) => (
            <button
              key={option}
              type="button"
              aria-pressed={i === n}
              onClick={() => choose(i)}
              style={{
                borderRadius: 32,
                padding: "12px min(2.5cqw,24px)",
                whiteSpace: "nowrap",
                fontSize: "min(3.3cqw,15px)",
                color: i === n ? "#101116" : "#fff",
                background: i === n ? "#fff2da" : "transparent",
                cursor: "pointer",
              }}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

export function ShowcaseStage(props: Props) {
  if (props.sceneId in editions)
    return <EditorialStage key={props.sceneId} {...props} sceneId={props.sceneId as Edition} />;
  return <Stage key={props.sceneId} {...props} />;
}
function Stage({
  sceneId: id,
  paused,
  interactive = true,
  fullPage = false,
  scrollProgress = 0,
  className,
  ariaLabel,
}: Props) {
  const backup = useRef<HTMLCanvasElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    plate = useRef<HTMLCanvasElement>(null),
    bars = useRef<HTMLDivElement>(null);
  const [choice, set] = useState(0),
    [count, add] = useState(0),
    [failed, fail] = useState(false);
  const vit = id === "vitrina-cristal",
    mesa = id === "mesa-criolla",
    dots = id === "huella-dither",
    car = id === "autodromo-86",
    ice = id === "orbita-sabores";
  const n = ice ? ((choice % 6) + 6) % 6 : choice;
  const state = useRef({ choice, paused, scrollProgress }),
    wake = useRef(() => {}),
    pointer = useRef({ x: dots ? 2 : 0, y: 0, angle: 0 });
  useEffect(() => {
    state.current = { choice, paused, scrollProgress };
    wake.current();
  }, [choice, paused, scrollProgress]);
  useEffect(() => {
    if (mesa && plate.current) {
      const c = plate.current.getContext("2d");
      if (!c) return;
      c.resetTransform();
      c.clearRect(0, 0, 1000, 1000);
      dish(c, n);
    }
  }, [mesa, n]);
  useEffect(() => {
    if (!canvas.current?.parentElement) return;
    const el = canvas.current,
      host = canvas.current.parentElement,
      media = matchMedia("(prefers-reduced-motion: reduce)");
    let gpu: ReturnType<typeof world> | undefined,
      visible = false,
      frame = 0,
      last = 0,
      t = 0,
      w = 1,
      h = 1,
      angle = 0,
      x = pointer.current.x,
      y = 0,
      selected = 0;
    const ink = vit ? el.getContext("2d") : null;
    let source: Ink | undefined;
    let fallback: Ink | null = null;
    function stop() {
      cancelAnimationFrame(frame);
      frame = last = 0;
    }
    function lost() {
      stop();
      gpu?.dispose();
      gpu = undefined;
      fallback = backup.current?.getContext("2d") ?? null;
      fail(true);
      resize();
    }
    function paint(now: number) {
      frame = 0;
      const s = state.current,
        p = pointer.current,
        still = s.paused ?? media.matches;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (!still) t += dt;
      const ease = still || mesa ? 1 : 1 - Math.exp(-dt * 10);
      x += (p.x - x) * ease;
      y += (p.y - y) * ease;
      angle += (p.angle - angle) * ease;
      selected += (s.choice - selected) * ease;
      if (ink && source) vitrine(ink, source, w, h, s.choice, x, t);
      if (plate.current && !still)
        plate.current.style.transform = `perspective(800px) rotateX(${-y * 15}deg) rotateY(${x * 17}deg)`;
      if (bars.current)
        Array.from(bars.current.children).forEach((b, i) => {
          (b as HTMLElement).style.transform = `scaleY(${0.56 + 0.44 * Math.sin(i * 3.7 + t * 4)})`;
        });
      if (fallback)
        illustration(
          fallback,
          id,
          t,
          angle + (id === "cupula-360" ? s.scrollProgress * tau : 0),
          ice ? selected : s.choice,
          x,
          y,
        );
      gpu?.draw(
        t,
        x,
        y,
        angle + (id === "cupula-360" ? s.scrollProgress * tau : 0),
        ice ? selected : s.choice,
      );
      if (!still && !mesa) request();
      else last = 0;
    }
    function request() {
      if (visible && !frame) frame = requestAnimationFrame(paint);
    }
    function resize() {
      const d = Math.min(devicePixelRatio, 1.5);
      w = Math.max(1, Math.round(host.clientWidth * d));
      h = Math.max(1, Math.round(host.clientHeight * d));
      if (ink) {
        source = paper(w, h);
        el.width = w;
        el.height = h;
      }
      if (fallback) {
        fallback.canvas.width = w;
        fallback.canvas.height = h;
      }
      gpu?.resize(w / d, h / d);
      request();
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) return stop();
      if (!vit && !mesa && !gpu && !fallback) {
        try {
          gpu = world(el, id);
        } catch {
          lost();
          return;
        }
      }
      resize();
    });
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    io.observe(host);
    wake.current = request;
    media.addEventListener("change", request);
    el.addEventListener("webglcontextlost", lost);
    return () => {
      visible = false;
      stop();
      io.disconnect();
      ro.disconnect();
      media.removeEventListener("change", request);
      el.removeEventListener("webglcontextlost", lost);
      gpu?.dispose();
    };
  }, [id, mesa, vit, ice]);
  const dark = mesa || ice,
    fg = dark ? "#162f51" : "#fff";
  const list = vit ? glass : mesa ? menu : [];
  return (
    <section
      className={className}
      aria-label={ariaLabel || id}
      style={{
        position: "relative",
        width: "100%",
        height: fullPage ? "100dvh" : "100%",
        overflow: "hidden",
        containerType: "size",
        background: vit
          ? finishes[n]
          : mesa
            ? "#F2EED8"
            : dots
              ? "#6D00E8"
              : ice
                ? "#E9F4FA"
                : "#0a0818",
        color: fg,
        font: "bold clamp(11px,2.7cqh,16px) sans-serif",
        userSelect: "none",
      }}
    >
      {dots && (
        <div
          style={{
            position: "absolute",
            top: "30%",
            width: "100%",
            textAlign: "center",
            font: "1000 min(13cqw,21cqh)/.95 sans-serif",
            letterSpacing: "-.08em",
            color: "#ffa7ed",
          }}
        >
          MEMORIA
          <br />
          <span style={{ fontSize: "72%" }}>DESCONOCIDO</span>
        </div>
      )}
      {ice && (
        <div
          style={{
            position: "absolute",
            top: "14%",
            width: "100%",
            textAlign: "center",
            font: "italic bold min(15cqw,16cqh) serif",
            color: "#2446ca",
          }}
        >
          {flavors[n]}
        </div>
      )}
      {mesa && (
        <>
          <div
            style={{
              position: "absolute",
              top: "16%",
              left: "8%",
              padding: "2cqh",
              background: "white",
              boxShadow: "2px 8px 25px #52351133",
              transform: "rotate(-10deg)",
              font: "italic bold 5cqh serif",
            }}
          >
            <svg
              viewBox="0 0 160 130"
              style={{ width: "27cqw", maxWidth: "38cqh" }}
              role="img"
              aria-label="Costa al atardecer"
            >
              <path fill="#ff7848" d="M0 0H160V130H0Z" />
              <circle cx="95" cy="60" r="34" fill="#ffe566" />
              {Array.from({ length: 8 }, (_, i) => i * 8).map((offset) => (
                <path
                  key={offset}
                  transform={`translate(0 ${offset})`}
                  fill={offset % 16 ? "#124943" : "#75bcb0"}
                  d="M0 70Q30 50 77 68T160 62V130H0Z"
                />
              ))}
            </svg>
            <br />
            Mesa Criolla
          </div>
          <canvas
            ref={plate}
            width={1000}
            height={1000}
            style={{
              position: "absolute",
              width: "min(86cqw,83cqh)",
              height: "auto",
              minHeight: 0,
              left: "50%",
              top: "47%",
              translate: "-50% -50%",
            }}
          />
          <div
            style={{
              position: "absolute",
              right: "6%",
              top: "21%",
              background: "#ffe66d",
              padding: "3cqh",
              transform: "rotate(9deg)",
              font: "italic bold min(4cqw,4.5cqh) cursive",
              boxShadow: "0 6px 14px #41210930",
            }}
          >
            Hoy sale
            <br />
            {menu[n]}!
          </div>
          <div
            style={{
              position: "absolute",
              right: "12%",
              bottom: "24%",
              background: "#cba06b",
              padding: "1cqh 4cqh",
              transform: "rotate(-9deg)",
              font: "bold 5cqh monospace",
            }}
          >
            ° S/34
          </div>
        </>
      )}
      <canvas
        ref={canvas}
        aria-label={ariaLabel || id}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: failed ? 0 : 1,
          touchAction: interactive ? "pan-y" : "auto",
          cursor: interactive ? "grab" : "auto",
        }}
        onPointerLeave={() => {
          if (dots) {
            pointer.current.x = 2;
            wake.current();
          }
        }}
        onPointerDown={(e) => {
          if (interactive) e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!interactive || paused) return;
          const r = e.currentTarget.getBoundingClientRect(),
            p = pointer.current;
          p.x = Math.max(-1, Math.min(1, (2 * (e.clientX - r.left)) / r.width - 1));
          p.y = (2 * (e.clientY - r.top)) / r.height - 1;
          if (e.currentTarget.hasPointerCapture(e.pointerId) && !ice)
            p.angle += (e.movementX * 6) / r.width;
          wake.current();
        }}
      />
      <canvas
        ref={backup}
        aria-label="Ilustración interactiva en dos dimensiones"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          display: failed ? "block" : "none",
        }}
      />
      {vit && interactive && (
        <input
          type="range"
          aria-label="Desplazar el cristal"
          min="-100"
          max="100"
          defaultValue="0"
          onChange={(e) => {
            pointer.current.x = +e.target.value / 100;
            wake.current();
          }}
          style={{
            position: "absolute",
            writingMode: "vertical-lr",
            height: "56%",
            right: "8%",
            padding: 0,
            width: 16,
            top: "22%",
            accentColor: "white",
            opacity: 0.7,
          }}
        />
      )}
      {dots && (
        <>
          <div style={{ position: "absolute", left: "4%", bottom: "12%" }}>01 / RASTRO</div>
          <div
            ref={bars}
            style={{ position: "absolute", bottom: "12%", right: "5%", display: "flex", gap: 3 }}
          >
            {Array.from({ length: 22 }, (_, i) => 40 + i * 25).map((hz) => (
              <i key={hz} style={{ background: "white", width: 3, height: "8cqh" }} />
            ))}
          </div>
        </>
      )}
      <div
        style={{
          position: "absolute",
          bottom: "5%",
          width: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: "1cqw",
          flexWrap: "wrap",
          fontSize: "clamp(10px,2.65cqw,15px)",
        }}
      >
        {car && <span>210 km/h · 4 cil · 1.11m</span>}
        {ice && <span>ÓRBITA · 0{n + 1} / 06</span>}
        {interactive && (fullPage || mesa) && (
          <>
            {list.map((name, i) => (
              <button
                key={name}
                type="button"
                aria-pressed={n === i}
                style={{
                  fontSize: "inherit",
                  background: n === i ? fg : "#1113",
                  color: n === i ? (dark ? "white" : "#111") : fg,
                  padding: ".6em",
                  borderRadius: 22,
                }}
                onClick={() => set(i)}
              >
                {name}
              </button>
            ))}
            {car && (
              <button
                type="button"
                style={{ background: "#212035", color: "white" }}
                onClick={() => set(1 - n)}
              >
                {n ? "Encender" : "Apagar"} faros
              </button>
            )}
            {ice && (
              <>
                {[-1, 1].map((d) => (
                  <button
                    type="button"
                    key={d}
                    aria-label={d < 0 ? "Sabor anterior" : "Sabor siguiente"}
                    style={{ background: "#1237bc", color: "white", padding: 10 }}
                    onClick={() => set((v) => v + d)}
                  >
                    {d < 0 ? "<" : ">"}
                  </button>
                ))}
                <button
                  type="button"
                  style={{ background: "#1237bc", color: "white", padding: 10 }}
                  onClick={() => add((v) => v + 1)}
                >
                  + Añadir <span aria-live="polite">{count}</span>
                </button>
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
export default ShowcaseStage;
