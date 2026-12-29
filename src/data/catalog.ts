/// <reference types="vite/client" />

import videoSource from "../components/webgl/MotionLoopCanvas.tsx?raw";
import shaderSource from "../components/webgl/ShaderCanvas.tsx?raw";
import showcaseSource from "../components/webgl/ShowcaseStage.tsx?raw";
import threeSource from "../components/webgl/ThreeStage.tsx?raw";
import lightSource from "../components/webgl/useCanvasLight.tsx?raw";

// Ryukami Labs · Alex II Lazo
export type CatalogCategory =
  "library" | "components" | "shadcn" | "shaders" | "videos" | "sections" | "ui";
export type ShaderPreset =
  | "obsidian-waves"
  | "aurora-ribbon"
  | "kinetic-grid"
  | "solar-flare"
  | "chroma-plasma"
  | "ink-flow";
export type ThreeSceneId =
  "torus-knot-kinetic" | "obsidian-crystal" | "starfield-warp" | "terrain-wave";
export type MotionLoopId =
  | "pulse-rings"
  | "particle-stream"
  | "warp-lines"
  | "matrix-grid"
  | "orbital-nodes"
  | "waveform-ribbon";
export type PieceType = "Button" | "3D" | "Navigation" | "Card" | "Input" | "Loader" | "Background";
const pieceTypes: Record<string, PieceType> = {
  "magnetic-button": "Button",
  "glow-button": "Button",
  "tilt-glass": "3D",
  "spotlight-bento": "3D",
  "elastic-dock": "Navigation",
  "animated-tabs": "Navigation",
  "command-trigger": "Navigation",
  "kinetic-card": "Card",
  "bento-grid": "Card",
  "stat-ticker": "Card",
  "toast-stack": "Card",
  "command-modal": "Input",
  "code-copy-bar": "Input",
  "accessible-dialog": "Input",
  "metric-counter": "Loader",
  "scramble-text": "Loader",
  "shader-backdrop": "Background",
  "kinetic-marquee": "Background",
};
export interface CatalogItem {
  pieceType?: PieceType;
  slug: string;
  title: string;
  category: CatalogCategory;
  subcategory: string;
  summary: string;
  stack: string[];
  tags: string[];
  code: string;
  glsl?: string;
  prompt: string;
  shadcnDeps: string[];
  previewType: "showcase" | "three" | "shader" | "video" | "component" | "section" | "ui";
  previewId: string;
  featured?: boolean;
  popularRank?: number;
  addedOrder?: number;
  licenseNote?: string;
}
export const CATEGORY_META = {
  library: { label: "Biblioteca", description: "Sitios y portadas con profundidad y luz." },
  components: {
    label: "Componentes",
    description: "Interacciones de puntero, texto y navegación.",
  },
  shadcn: { label: "Registro", description: "Piezas instalables para interfaces modulares." },
  shaders: { label: "Sombreadores", description: "Seis campos de luz calculados por píxel." },
  videos: { label: "Vídeos", description: "Bucles generativos exportables en WebM." },
  sections: { label: "Secciones", description: "Bloques de contenido para páginas de producto." },
  ui: { label: "Interfaz", description: "Controles para tareas cotidianas." },
};
function fragment(body: string) {
  return `precision mediump float;
uniform vec2 u_resolution,u_mouse;
uniform float u_time,u_speed,u_scale,u_hue;
void main(){
 vec2 p=(gl_FragCoord.xy-.5*u_resolution)/max(1.,u_resolution.y);
 p=p*max(.01,u_scale)-.35*(u_mouse-.5);
 float t=u_time*u_speed;
 float f=0.;
 ${body}
 vec3 tint=.52+.48*cos(vec3(.1,2.3,4.2)+u_hue+f*2.+p.y);
 gl_FragColor=vec4(vec3(.025,.028,.065)+tint*f,1.);
}`;
}
export const SHADER_SOURCES: Record<ShaderPreset, string> = {
  "obsidian-waves": fragment(`for(int i=0;i<5;i++){
 float k=float(i);
 float d=abs(p.y-.17*sin(5.*p.x+t+k*.32)-.055*cos(9.*p.x-t+k));
 f+=.004/(.016+d);
}`),
  "aurora-ribbon": fragment(`float y=p.y+.21*cos(p.x*4.+t*.6)+.08*sin(10.*p.x-t);
 f=exp(-abs(y)*6.)*(.8+.25*sin(78.*p.x+sin(19.*p.x+t)*4.+y*3.));`),
  "kinetic-grid": fragment(`p.y+=.08*sin(p.x*6.+t);
 vec2 d=abs(fract(p*9.+vec2(0.,t*.35))-.5);
 f=(1.-smoothstep(.01,.06,min(d.x,d.y)))*(.6+.4*cos(length(p)*9.-t));`),
  "solar-flare": fragment(`float r=length(p);
 vec2 q=p/max(.001,r);
 float flare=.018*sin(17.*q.x+t)*cos(21.*q.y-t);
 f=.016/(.014+abs(r-.26-flare))+.4*exp(-4.*r);`),
  "chroma-plasma": fragment(`float a=sin(9.*p.x+t)+cos(7.*p.y-t);
 f=.55+.5*sin(a+11.*length(p+vec2(.2*cos(t),.15*sin(t))));`),
  "ink-flow": fragment(`for(int i=1;i<=4;i++){
 float k=float(i);
 p+=.13*sin(k*3.*p.yx+vec2(t,-t)*.4)/k;
 }
 f=pow(.5+.5*cos(27.*p.y+8.*p.x),3.);`),
};
type Kind = CatalogItem["previewType"];
function item(
  category: CatalogCategory,
  slug: string,
  title: string,
  subcategory: string,
  summary: string,
  previewType: Kind,
  code: string,
  previewId = slug,
): CatalogItem {
  const tech =
    previewType === "three"
      ? "Three.js"
      : previewType === "shader"
        ? "GLSL"
        : previewType === "video"
          ? "Canvas 2D"
          : "CSS";
  return {
    category,
    pieceType: pieceTypes[slug],
    slug,
    title,
    subcategory,
    summary,
    previewType,
    previewId,
    code,
    stack: ["TypeScript", "React", tech],
    tags: [subcategory, tech, ...slug.split("-")],
    shadcnDeps: [],
    featured: ["obsidian-crystal", "aurora-ribbon", "kinetic-card"].includes(slug),
    prompt: `Objetivo: crea «${title}» para la sección «${subcategory}». ${summary} Escribe las instrucciones y los estados de la interfaz en español.
Stack: React, TypeScript estricto y ${tech}. Conserva el identificador ${slug} y usa únicamente las dependencias del ejemplo.
Arquitectura: ${previewType === "three" ? "Separa la cámara, la geometría y los materiales de ThreeStage. Comparte una sola escena al cambiar el acabado." : previewType === "shader" ? `Monta ShaderCanvas con el preset ${previewId}. Actualiza los uniformes sin recompilar y conserva el programa válido si falla el enlace.` : previewType === "video" ? `Usa MotionLoopCanvas con ${previewId}. Calcula la fase sobre seis segundos y sincroniza el tamaño físico con el contenedor.` : `Expón las propiedades tipadas de ${code.match(/export function (\w+)/)?.[1]}. Separa el estado del ejemplo de la API pública. Mantén los datos bajo control del consumidor.`}
Física/Interacción: ${guidance[slug] ?? (previewType === "three" ? "Combina órbita amortiguada, rotación continua y avance vertical de cámara. Suelta la captura al cancelar el gesto." : previewType === "shader" ? "Normaliza el puntero en coordenadas locales. Varía la escala y el tono sin reiniciar el reloj." : "Modula la velocidad sin perder la periodicidad. Compara la posición de cada trazo al inicio y al final del ciclo.")}
Accesibilidad: respeta prefers-reduced-motion desde el primer fotograma. Conserva el foco visible, nombres claros y contraste legible sobre el fondo en todos los estados.
Criterios de verificación: prueba a 375 y 1440 px sin desbordamiento horizontal. ${["three", "video", "shader"].includes(previewType) ? "Alterna la pausa, oculta el lienzo y vuelve a mostrarlo. Desmonta dos veces y comprueba que no queden observadores ni fotogramas pendientes." : "Recorre las acciones con Tab y teclado, repite la interacción y verifica que dos instancias no compartan estado."} Compila sin errores en modo estricto.`,
  };
}
const library: [
  string,
  string,
  string,
  string,
  "three" | "shader" | "video",
  ThreeSceneId | ShaderPreset | MotionLoopId,
  string,
][] = [
  [
    "torus-knot-kinetic",
    "Nudo de cobre",
    "Website 3D",
    "Presenta un estudio de diseño con una escultura entrelazada.",
    "three",
    "torus-knot-kinetic",
    "Ver proyectos",
  ],
  [
    "obsidian-crystal",
    "Cámara de obsidiana",
    "Website 3D",
    "Explora las caras de una gema iluminada desde tres ángulos.",
    "three",
    "obsidian-crystal",
    "Visitar la sala",
  ],
  [
    "starfield-warp",
    "Tránsito sideral",
    "Website 3D",
    "Abre una bitácora de vuelo con un viaje entre estrellas.",
    "three",
    "starfield-warp",
    "Leer bitácora",
  ],
  [
    "terrain-wave",
    "Cordillera digital",
    "Website 3D",
    "Descubre un atlas de relieves que cambian con el tiempo.",
    "three",
    "terrain-wave",
    "Abrir atlas",
  ],
  [
    "luz-boreal",
    "Taller de luz",
    "Landing Page",
    "Reserva una plaza en el laboratorio de color y movimiento.",
    "shader",
    "aurora-ribbon",
    "Reservar plaza",
  ],
  [
    "umbral",
    "Umbral solar",
    "Hero Section",
    "Anuncia el estreno de una exposición de arte generativo.",
    "shader",
    "solar-flare",
    "Ver fechas",
  ],
  [
    "archivo-tinta",
    "Archivo líquido",
    "Portfolio",
    "Recorre una selección de impresiones experimentales.",
    "shader",
    "ink-flow",
    "Explorar obra",
  ],
  [
    "edicion-cromo",
    "Serie cromo",
    "Ecommerce",
    "Elige una lámina numerada de la colección espectral.",
    "shader",
    "chroma-plasma",
    "Comprar lámina",
  ],
  [
    "eco-sonoro",
    "Eco sonoro",
    "Background",
    "Acompaña una sesión de escucha con cintas ondulantes.",
    "video",
    "waveform-ribbon",
    "Ver sesiones",
  ],
  [
    "radar",
    "Radar nocturno",
    "Background",
    "Enmarca la programación de un festival con pulsos concéntricos.",
    "video",
    "pulse-rings",
    "Consultar horarios",
  ],
];
// El ejemplo copiable incluye el motor y solo los datos que necesita.
function engine(kind: "three" | "shader" | "video", id: string) {
  const common = shaderSource.slice(
    shaderSource.indexOf("export const fondo"),
    shaderSource.indexOf("export interface ShaderCanvasProps"),
  );
  const imports = 'import {useEffect,useRef} from "react"';
  if (kind === "shader")
    return `${imports}
const SHADER_SOURCES = ${JSON.stringify({ [id]: SHADER_SOURCES[id as ShaderPreset] }, null, 2)}
type ShaderPreset = keyof typeof SHADER_SOURCES
${shaderSource.slice(shaderSource.indexOf("export const fondo"))}`;
  const three = kind === "three";
  const source = three ? threeSource : videoSource;
  const ids = three
    ? library.filter((row) => row[4] === "three").map((row) => row[5])
    : [...videos.map((row) => row[0]), "waveform-ribbon"];
  return `${source
    .split("\n")
    .filter((line) => /^import .* from "(react|three.*)";/.test(line))
    .join("\n")}
type ${three ? "ThreeSceneId" : "MotionLoopId"} = ${ids.map((value) => JSON.stringify(value)).join(" | ")}
${common}
${source.slice(source.indexOf("export "))}`;
}
function visual(kind: "three" | "shader" | "video", id: string, copy?: [string, string, string]) {
  const [name, prop] = {
    three: ["ThreeStage", "sceneId"],
    shader: ["ShaderCanvas", "preset"],
    video: ["MotionLoopCanvas", "loopId"],
  }[kind];
  const scene = `<${name} ${prop}="${id}" />`;
  return `"use client"

export default function Vista(${copy ? "{ href }: { href: string }" : ""}){
 return ${
   copy
     ? `<header style={{position:"relative",isolation:"isolate",overflow:"hidden",background:"#080913",color:"white",padding:"16vh 7vw"}}>
 <div aria-hidden="true" style={{position:"absolute",inset:0,zIndex:-1,opacity:.68}}>${scene}</div>
 <h1 style={{fontSize:"clamp(2rem,7vw,6rem)",lineHeight:1,maxWidth:"12ch"}}>${copy[0]}</h1>
 <p style={{maxWidth:"36ch"}}>${copy[1]}</p>
 <a style={{display:"inline-block",background:"#9ff",color:"#101221",padding:"1rem",borderRadius:32}} href={href}>${copy[2]}</a>
 </header>`
     : `<div style={{height:"min(75dvh,42rem)"}}>${scene}</div>`
 }
}

${engine(kind, id)}`;
}
const shaders: [ShaderPreset, string, string][] = [
  ["obsidian-waves", "Vetas de obsidiana", "Superpone cinco crestas de luz sobre piedra oscura."],
  ["aurora-ribbon", "Aurora plegada", "Modula el brillo de una cortina con filamentos verticales."],
  ["kinetic-grid", "Malla sísmica", "Desplaza una cuadrícula con ondas de intensidad radial."],
  ["solar-flare", "Corona solar", "Traza un halo irregular alrededor de un disco oscuro."],
  ["chroma-plasma", "Plasma cromático", "Combina interferencias circulares y bandas de color."],
  ["ink-flow", "Tinta al agua", "Deforma líneas de tinta con cuatro capas de turbulencia."],
];
const videos: [MotionLoopId, string, string][] = [
  ["pulse-rings", "Anillos de eco", "Expande doce pulsos con atenuación gradual."],
  [
    "particle-stream",
    "Corriente de chispas",
    "Guía partículas de tres tonos por una corriente sinuosa.",
  ],
  ["warp-lines", "Fuga radial", "Acelera trazos desde un punto de fuga central."],
  ["matrix-grid", "Matriz respirante", "Propaga un pulso de tamaño por una matriz de cuadrados."],
  ["orbital-nodes", "Órbitas enlazadas", "Conecta veinticuatro satélites con un centro común."],
];
type Entry = [string, string, string, string];
const components: Entry[] = [
  [
    "magnetic-button",
    "Botón magnético",
    "Atrae el botón hacia el puntero y recupera su centro al salir.",
    `
export function MagneticButton({onClick}:{onClick:()=>void}){
 return <button type="button" onClick={onClick} style={{padding:"1rem 2rem",transition:"transform .18s"}} onPointerMove={e=>{
 if(matchMedia("(prefers-reduced-motion: reduce)").matches)return
 const r=e.currentTarget.getBoundingClientRect()
 e.currentTarget.style.transform="translate("+((e.clientX-r.left-r.width/2)*.24)+"px,"+((e.clientY-r.top-r.height/2)*.24)+"px)"
 }} onPointerLeave={e=>{e.currentTarget.style.transform=""}}>Explorar</button>
}`,
  ],
  [
    "spotlight-bento",
    "Panel de luz",
    "Ilumina el contenido bajo el cursor con un foco radial.",
    `
export function SpotlightBento({children}:{children:React.ReactNode}){
 return <article style={{padding:32,borderRadius:24,color:"white",backgroundColor:"#10101a"}} onPointerMove={e=>{
 if(matchMedia("(prefers-reduced-motion: reduce)").matches)return
 const r=e.currentTarget.getBoundingClientRect()
 e.currentTarget.style.backgroundImage="radial-gradient(180px at "+(e.clientX-r.left)+"px "+(e.clientY-r.top)+"px,#195568,transparent)"
 }} onPointerLeave={e=>{e.currentTarget.style.backgroundImage=""}}>{children}</article>
}`,
  ],
  [
    "kinetic-marquee",
    "Cinta continua",
    "Desliza una frase en bucle y detén el avance al pasar el cursor.",
    `
export function KineticMarquee({text}:{text:string}){
 return <div style={{overflow:"hidden"}}><style>{'@keyframes rySlide{to{transform:translateX(-50%)}}@media(prefers-reduced-motion:no-preference){.rySlide{animation:rySlide 16s linear infinite}.rySlide:hover{animation-play-state:paused}}'}</style>
 <div className="rySlide" style={{display:"flex",width:"max-content"}}><span style={{minWidth:"100vw"}}>{text}</span><span aria-hidden="true" style={{minWidth:"100vw"}}>{text}</span></div></div>
}`,
  ],
  [
    "scramble-text",
    "Glifos en fuga",
    "Revela una frase letra por letra entre símbolos cambiantes.",
    `
import {useEffect,useState} from "react"
export function ScrambleText({text}:{text:string}){
 const [value,set]=useState(text)
 useEffect(()=>{
 if(matchMedia("(prefers-reduced-motion: reduce)").matches){set(text);return}
 let n=0
 const id=setInterval(()=>{n++;set(text.slice(0,n)+text.slice(n).replace(/\\S/g,()=>"◇○△" [Math.floor(Math.random()*3)]));if(n>=text.length)clearInterval(id)},45)
 return ()=>clearInterval(id)
 },[text])
 return <span role="img" aria-label={text}>{value}</span>
}`,
  ],
  [
    "tilt-glass",
    "Vidrio inclinado",
    "Inclina una tarjeta translúcida con perspectiva local.",
    `
export function TiltGlass({children}:{children:React.ReactNode}){
 return <div style={{padding:32,background:"#ffffff18",backdropFilter:"blur(14px)",transition:"transform .2s"}} onPointerMove={e=>{
 if(matchMedia("(prefers-reduced-motion: reduce)").matches)return
 const r=e.currentTarget.getBoundingClientRect()
 e.currentTarget.style.transform="perspective(650px) rotateY("+((e.clientX-r.left)/r.width*16-8)+"deg) rotateX("+(8-(e.clientY-r.top)/r.height*16)+"deg)"
 }} onPointerLeave={e=>{e.currentTarget.style.transform=""}}>{children}</div>
}`,
  ],
  [
    "elastic-dock",
    "Muelle elástico",
    "Amplía los enlaces próximos al elemento activo.",
    `
import {useState} from "react"
export function ElasticDock({links}:{links:Record<string,string>}){
 const [active,set]=useState(-5)
 return <nav onPointerLeave={()=>set(-5)} onBlur={()=>set(-5)} style={{display:"flex",gap:24,padding:24,flexWrap:"wrap"}}><style>{'@media(prefers-reduced-motion:no-preference){.ryDockLink{transition:transform .3s cubic-bezier(0.16, 1, 0.3, 1)}}@media(prefers-reduced-motion:reduce){.ryDockLink{transform:none!important}}'}</style>{Object.entries(links).map(([label,url],i)=><a key={label} href={url} onFocus={()=>set(i)} onPointerEnter={()=>set(i)} className="ryDockLink" style={{transform:"scale("+(1+Math.max(0,2-Math.abs(active-i))*.11)+")"}}>{label}</a>)}</nav>
}`,
  ],
  [
    "command-trigger",
    "Acceso rápido",
    "Abre el buscador con un botón o con el atajo de teclado.",
    `
import {useEffect} from "react"
export function CommandTrigger({open}:{open:()=>void}){
 useEffect(()=>{
 function key(e:KeyboardEvent){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();open()}}
 window.addEventListener("keydown",key);return ()=>window.removeEventListener("keydown",key)
 },[open])
 return <button type="button" aria-keyshortcuts="Control+k Meta+k" onClick={open}>Buscar <kbd>Ctrl + K</kbd></button>
}`,
  ],
];
const registry: Entry[] = [
  [
    "kinetic-card",
    "Tarjeta cinética",
    "Eleva una tarjeta enlazada al recibir foco o puntero.",
    `
export function KineticCard({href,title,detail}:{href:string;title:string;detail:string}){
 return <a href={href} className="block rounded-3xl border bg-card p-6 text-card-foreground shadow-sm motion-safe:transition-transform motion-safe:hover:-translate-y-2 motion-safe:focus-visible:-translate-y-2"><strong className="text-xl">{title}</strong><p className="mt-3 text-muted-foreground">{detail}</p></a>
}`,
  ],
  [
    "glow-button",
    "Botón incandescente",
    "Destaca una acción con un halo y admite los atributos nativos.",
    `
export function GlowButton({className="",...props}:React.ComponentProps<"button">){
 return <button type="button" className={"rounded-full bg-primary px-6 py-3 text-primary-foreground transition-shadow hover:shadow-[0_0_32px_#18ceda80] focus-visible:ring-2 disabled:opacity-50 "+className} {...props}/>
}`,
  ],
  [
    "bento-grid",
    "Mosaico modular",
    "Distribuye tarjetas y reserva dos columnas para la primera.",
    `
import {Children} from "react"
export function BentoGrid({children}:{children:React.ReactNode}){
 return <div className="grid auto-rows-fr gap-4 sm:grid-cols-2 lg:grid-cols-3">{Children.map(children,child=><div className="rounded-2xl border bg-card p-5 sm:first:col-span-2">{child}</div>)}</div>
}`,
  ],
  [
    "metric-counter",
    "Contador gradual",
    "Anima una métrica entera con desaceleración cúbica.",
    `
import {useEffect,useState} from "react"
export function MetricCounter({value}:{value:number}){
 const [n,set]=useState(value)
 useEffect(()=>{
 if(matchMedia("(prefers-reduced-motion: reduce)").matches){set(value);return}
 const start=performance.now();let id=0
 function tick(now:number){const p=Math.min(1,(now-start)/900);set(Math.round(value*(1-(1-p)**3)));if(p<1)id=requestAnimationFrame(tick)}
 id=requestAnimationFrame(tick);return ()=>cancelAnimationFrame(id)
 },[value])
 return <span className="text-4xl font-bold tabular-nums">{n.toLocaleString("es-PE")}</span>
}`,
  ],
  [
    "shader-backdrop",
    "Velo de luz",
    "Coloca ondas de obsidiana detrás de contenido legible.",
    `
import {ShaderCanvas} from "./ShaderCanvas"
export function ShaderBackdrop({children}:{children:React.ReactNode}){
 return <div className="relative isolate overflow-hidden rounded-3xl bg-black p-8 text-white"><div aria-hidden="true" className="absolute inset-0 -z-10 opacity-60"><ShaderCanvas preset="obsidian-waves"/></div>{children}</div>
}`,
  ],
  [
    "command-modal",
    "Paleta de acciones",
    "Filtra acciones por nombre y ejecuta la seleccionada.",
    `
import {useRef,useState} from "react"
export function CommandModal({actions}:{actions:Record<string,()=>void>}){
 const ref=useRef<HTMLDialogElement>(null),[q,set]=useState("")
 const names=Object.keys(actions).filter(k=>k.toLowerCase().includes(q.toLowerCase()))
 return <><button type="button" onClick={()=>ref.current?.showModal()}>Acciones</button>
 <dialog ref={ref} aria-label="Acciones" onClose={()=>set("")} className="m-auto rounded-xl bg-card p-5 text-card-foreground backdrop:bg-black/60">
 <input className="mb-2 border-b p-2" aria-label="Buscar acción" value={q} onChange={e=>set(e.target.value)}/>
 {names.length===0&&<p>Sin resultados</p>}
 {names.map(k=><button type="button" className="block w-full p-2 hover:bg-accent" key={k} onClick={()=>{ref.current?.close();actions[k]()}}>{k}</button>)}
 <form method="dialog"><button type="submit">Cerrar</button></form></dialog></>
}`,
  ],
];
const sections: Entry[] = [
  [
    "hero-kinetic",
    "Portada en órbita",
    "Introduce un producto con un titular fluido y una llamada a la acción.",
    `
export function HeroKinetic({href}:{href:string}){
 return <header style={{background:"radial-gradient(circle at 80% 40%,#183454,#080916 55%)",color:"white",padding:"12vh 8vw"}}>
 <style>{'@keyframes ryRise{from{opacity:0;transform:translateY(24px)}}@media(prefers-reduced-motion:no-preference){.ryRise{animation:ryRise .65s ease-out}}'}</style>
 <h1 className="ryRise" style={{fontSize:"clamp(3rem,9vw,9rem)",lineHeight:1}}>Forma en<br/>movimiento.</h1><a style={{color:"#73ffff"}} href={href}>Explorar la colección →</a></header>
}`,
  ],
  [
    "bento-features",
    "Mapa de funciones",
    "Agrupa las capacidades del producto en tarjetas adaptables.",
    `
export function BentoFeatures({features}:{features:Record<string,string>}){
 return <section><h2>Herramientas de creación</h2><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,16rem),1fr))",gap:16}}>{Object.entries(features).map(([name,text],i)=><article key={name} style={{padding:24,borderRadius:22,background:i%2?"#151727":"#153039",color:"white"}}><small>0{i+1}</small><h3>{name}</h3><p>{text}</p></article>)}</div></section>
}`,
  ],
  [
    "pricing-matrix",
    "Planes de estudio",
    "Compara cuotas mensuales y anuales con descuento.",
    `
import {useState} from "react"
export function PricingMatrix({choose}:{choose:(plan:string,annual:boolean)=>void}){
 const [annual,set]=useState(false)
 return <section><h2>Elige tu plan</h2><label><input type="checkbox" checked={annual} onChange={e=>set(e.target.checked)}/>Pago anual con dos meses gratis</label>
 <div style={{display:"flex",flexWrap:"wrap",gap:20}}>{["Individual","Estudio","Equipo"].map((plan,i)=><article key={plan} style={{border:"1px solid",padding:24,borderRadius:16}}><h3>{plan}</h3><p>S/ {(i+1)*30*(annual?10:1)} por {annual?"año":"mes"}</p><button type="button" onClick={()=>choose(plan,annual)}>Elegir {plan}</button></article>)}</div></section>
}`,
  ],
  [
    "testimonials-rail",
    "Voces del taller",
    "Desplaza testimonios con ajuste horizontal por tarjeta.",
    `
export function TestimonialsRail({quotes}:{quotes:Record<string,string>}){
 return <section><h2>Voces del taller</h2><div style={{display:"flex",overflowX:"auto",scrollSnapType:"x mandatory"}}>{Object.entries(quotes).map(([author,text])=><figure key={author} style={{flex:"0 0 min(80%,28rem)",scrollSnapAlign:"start",padding:24,borderInlineStart:"3px solid #ff315f"}}><blockquote>{text}</blockquote><figcaption>{author}</figcaption></figure>)}</div></section>
}`,
  ],
  [
    "changelog-timeline",
    "Bitácora de versiones",
    "Organiza novedades por fecha con detalles desplegables.",
    `
export function ChangelogTimeline({entries}:{entries:{version:string;date:string;notes:string}[]}){
 return <section><h2>Historial de cambios</h2>{entries.map(({version,date,notes})=><details key={version} style={{borderLeft:"2px solid #16bacc",padding:16}}><summary>{version} · <time dateTime={date}>{date}</time></summary><p>{notes}</p></details>)}</section>
}`,
  ],
];
const ui: Entry[] = [
  [
    "accessible-dialog",
    "Diálogo nativo",
    "Abre un diálogo con título asociado, cierre y gestión nativa del foco.",
    `
import {useId,useRef} from "react"
export function AccessibleDialog({title,children}:{title:string;children:React.ReactNode}){
 const ref=useRef<HTMLDialogElement>(null),id=useId()
 return <><button type="button" onClick={()=>ref.current?.showModal()}>{title}</button><dialog ref={ref} aria-labelledby={id}><h2 id={id}>{title}</h2>{children}<form method="dialog"><button type="submit">Cerrar</button></form></dialog></>
}`,
  ],
  [
    "animated-tabs",
    "Pestañas deslizantes",
    "Alterna paneles con flechas, inicio y fin.",
    `
import {useState,useId} from "react"
export function AnimatedTabs({tabs}:{tabs:Record<string,React.ReactNode>}){
 const [index,set]=useState(0),id=useId(),keys=Object.keys(tabs),n=keys.length,a=Math.min(index,n-1)
 return <><style>{'@keyframes ryTab{from{transform:translateX(8px);opacity:0}}@media(prefers-reduced-motion:no-preference){.ryTab{animation:ryTab .2s}}'}</style>
 <div role="tablist" aria-label="Vistas">{keys.map((key,i)=><button type="button" key={key} role="tab" id={id+"t"+i} aria-controls={id+"p"+i} aria-selected={a===i} tabIndex={a===i?0:-1} onClick={()=>set(i)} onKeyDown={e=>{
 const next:Record<string,number>={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}
 if(Object.hasOwn(next,e.key)){e.preventDefault();set(next[e.key]);document.getElementById(id+"t"+next[e.key])?.focus()}
 }}>{key}</button>)}</div>
 {keys.map((key,i)=><div key={key} className="ryTab" role="tabpanel" tabIndex={0} hidden={i!==a} id={id+"p"+i} aria-labelledby={id+"t"+i}>{tabs[key]}</div>)}</>
}`,
  ],
  [
    "toast-stack",
    "Avisos apilados",
    "Anuncia mensajes y permite descartarlos de forma independiente.",
    `
export function ToastStack({messages,dismiss}:{messages:Record<string,string>;dismiss:(id:string)=>void}){
 return <aside aria-live="polite" style={{position:"fixed",right:16,bottom:16,display:"grid",gap:8}}>{Object.entries(messages).map(([id,text])=><div key={id} style={{padding:16,background:"#151628",color:"white",borderRadius:12}}>{text} <button type="button" aria-label={"Descartar "+text} onClick={()=>dismiss(id)}>×</button></div>)}</aside>
}`,
  ],
  [
    "stat-ticker",
    "Indicador de tendencia",
    "Compara un valor con su referencia y trata el caso de base cero.",
    `
export function StatTicker({label,value,base}:{label:string;value:number;base:number}){
 const delta=base===0?null:(value-base)/Math.abs(base)
 return <dl><dt>{label}</dt><dd style={{fontVariantNumeric:"tabular-nums"}}>{value.toLocaleString("es-PE")} <small>{delta===null?"Sin referencia":delta.toLocaleString("es-PE",{style:"percent",signDisplay:"always",maximumFractionDigits:1})}</small></dd></dl>
}`,
  ],
  [
    "code-copy-bar",
    "Barra de copia",
    "Copia código y comunica el resultado al lector de pantalla.",
    `
import {useState} from "react"
export function CodeCopyBar({code}:{code:string}){
 const [status,set]=useState("")
 return <div><button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(code);set("Código copiado")}catch{set("Selecciona el texto y cópialo manualmente")}}}>Copiar</button><span role="status">{status}</span><pre style={{overflow:"auto"}}><code>{code}</code></pre></div>
}`,
  ],
];
const guidance: Record<string, string> = {
  "magnetic-button": "Comprueba que el botón regrese al centro al abandonar su área.",
  "spotlight-bento": "Calcula el centro del halo respecto al panel y limpia el degradado al salir.",
  "kinetic-marquee":
    "Duplica la frase solo para la vista. Detén el desplazamiento al pasar el cursor.",
  "scramble-text": "Cancela el intervalo al cambiar la frase y anuncia solo el resultado final.",
  "tilt-glass": "Limita la inclinación a ocho grados por eje y restablece la perspectiva al salir.",
  "elastic-dock":
    "Escala los vecinos según su distancia al enlace enfocado y restaura la escala al perder foco.",
  "command-trigger": "Escucha Ctrl o Meta junto a K y elimina el listener al desmontar.",
  "kinetic-card": "Eleva la tarjeta con foco y puntero sin desplazar las tarjetas contiguas.",
  "glow-button": "Distingue foco y hover. Impide envíos duplicados durante la acción.",
  "bento-grid": "Reserva dos columnas para la primera tarjeta solo cuando haya espacio.",
  "metric-counter":
    "Interpola hasta el entero exacto en 900 ms y cancela el cuadro pendiente al recibir otro valor.",
  "shader-backdrop": "Aísla el lienzo detrás del contenido y verifica que no intercepte los clics.",
  "command-modal": "Filtra sin distinguir mayúsculas y limpia la consulta al cerrar con Escape.",
  "hero-kinetic":
    "Anima el titular una vez y conserva el destino del enlace con el movimiento reducido.",
  "bento-features": "Ajusta las columnas al espacio disponible incluso con descripciones extensas.",
  "pricing-matrix": "Alterna la cuota y confirma que el precio anual equivale a diez meses.",
  "testimonials-rail": "Ajusta cada tarjeta al inicio del carril al terminar el desplazamiento.",
  "changelog-timeline": "Expande cada versión de forma independiente y usa fechas ISO.",
  "accessible-dialog": "Abre con showModal, cierra con Escape y verifica el retorno del foco.",
  "animated-tabs": "Sincroniza selección y foco con flechas, Inicio y Fin. Prueba una lista vacía.",
  "toast-stack": "Descarta por identificador y conserva el resto de avisos.",
  "stat-ticker":
    "Calcula el cambio respecto al valor absoluto de la base y evita dividir por cero.",
  "code-copy-bar":
    "Comunica tanto el éxito del portapapeles como la alternativa manual al denegar permisos.",
};
const examples: Record<string, string> = {
  "magnetic-button": '<MagneticButton onClick={()=>set("Colección abierta")}/>',
  "spotlight-bento":
    '<SpotlightBento><button onClick={()=>set("Luz guardada")}>Guardar luz</button></SpotlightBento>',
  "kinetic-marquee":
    '<KineticMarquee text={value||"Carteles • Tipografía • Movimiento"}/><button onClick={()=>set("Ediciones del taller")}>Cambiar frase</button>',
  "scramble-text":
    '<ScrambleText text={value||"Archivo"}/><button onClick={()=>set("Archivo abierto")}>Revelar</button>',
  "tilt-glass":
    '<TiltGlass><button onClick={()=>set("Guardado")}>Guardar tarjeta</button></TiltGlass>',
  "elastic-dock": '<ElasticDock links={{Inicio:"#inicio",Obra:"#obra",Equipo:"#equipo"}}/>',
  "command-trigger":
    '<CommandTrigger open={()=>set("Buscar")}/>{value&&<input aria-label="Buscar" type="search"/>}',
  "kinetic-card": '<KineticCard href="#obra" title="Estudio de tinta" detail="Ver obra"/>',
  "glow-button":
    '<GlowButton disabled={!!value} onClick={()=>set("Publicado")}>Publicar</GlowButton>',
  "bento-grid":
    '<BentoGrid><button onClick={()=>set("Serie elegida")}>Serie principal</button><p>Ediciones</p></BentoGrid>',
  "metric-counter":
    '<MetricCounter value={Number(value||1200)}/><button onClick={()=>set("2400")}>Duplicar meta</button>',
  "shader-backdrop":
    '<ShaderBackdrop><button onClick={()=>set("Inscripción abierta")}>Participar</button></ShaderBackdrop>',
  "command-modal":
    '<CommandModal actions={{Guardar:()=>set("Guardado"),Cerrar:()=>set("Cerrado")}}/>',
  "hero-kinetic": '<HeroKinetic href="#obra"/>',
  "bento-features": '<BentoFeatures features={{Luz:"Modula el brillo",Forma:"Ajusta la curva"}}/>',
  "pricing-matrix":
    '<PricingMatrix choose={(plan,annual)=>set(plan+(annual?" anual":" mensual"))}/>',
  "testimonials-rail":
    '<TestimonialsRail quotes={{Ana:"La luz guía la mirada.",Luis:"Cada gesto cuenta."}}/>',
  "changelog-timeline":
    '<ChangelogTimeline entries={[{version:"2.0",date:"2026-12-01",notes:"Nuevos materiales"}]}/>',
  "accessible-dialog":
    '<AccessibleDialog title="Revisar edición"><button onClick={()=>set("Aprobada")}>Aprobar</button></AccessibleDialog>',
  "animated-tabs": '<AnimatedTabs tabs={{Obra:"Serie lunar",Ficha:"Tinta sobre papel"}}/>',
  "toast-stack":
    '<ToastStack messages={value?{}:{uno:"Archivo listo"}} dismiss={()=>set("Descartado")}/>',
  "stat-ticker":
    '<StatTicker label="Visitas" value={420} base={value?0:300}/><button onClick={()=>set("Sin base")}>Quitar referencia</button>',
  "code-copy-bar": '<CodeCopyBar code="const velocidad = 0.8"/>',
};
function interactive(slug: string, title: string, code: string) {
  const scope = `ry-${slug}`;
  const backdrop = slug === "shader-backdrop";
  return `"use client"
import {useState as useExampleState} from "react"
${code.replace('import {ShaderCanvas} from "./ShaderCanvas"', "")}
export default function Ejemplo(){
 const [value,set]=useExampleState("")
 const [revision,restart]=useExampleState(0)
 return <section className="${scope}" aria-label="${title}">
 <style>{" .${scope}{display:grid;gap:1rem;max-width:100%;overflow-wrap:anywhere} .${scope} :focus-visible{outline:3px solid #18ceda;outline-offset:3px} @media(prefers-reduced-motion:reduce){.${scope} *{animation:none!important;transition:none!important;transform:none!important}}"}</style>
 <div key={revision}>${examples[slug]}</div>
 <output aria-live="polite">{value}</output>
 <button type="button" onClick={()=>{set("");restart(n=>n+1)}}>Restablecer</button>
 </section>
}
${backdrop ? engine("shader", "obsidian-waves") : ""}`;
}
function modules(category: "components" | "sections" | "ui" | "shadcn", entries: Entry[]) {
  return entries.map(([slug, title, summary, code]) =>
    item(
      category,
      slug,
      title,
      CATEGORY_META[category].label,
      summary,
      category === "sections" ? "section" : category === "ui" ? "ui" : "component",
      interactive(slug, title, code),
    ),
  );
}
const worlds = [
  [
    "vitrina-cristal",
    "Vitrina",
    "Una palabra gigante mide la transparencia de tres cristales.\nDesliza el panel sobre las letras y cambia de satín a acanalado u ópalo.",
    "vidrio refracción estrías satín acanalado óptica tipografía puntero regla opacidad",
    "Sobre bermellón, esmeralda y cobalto, desplaza franjas verticales de la imagen con una onda sinusoidal. Gradúa el desenfoque y vincula la regla lateral al centro del panel.",
  ],
  [
    "autodromo-86",
    "Autódromo 86",
    "Un deportivo blanco corta el reflejo de una pared de luz.\nArrastra la carrocería para recorrer su perfil en cuña y enciende los faros.",
    "automóvil chasis órbita estudio reflejos extrusión ruedas faros grilla retro",
    "Extruye dos perfiles para formar el chasis y la cabina. Coloca cuatro ruedas con radios, alerón y faros con luz puntual. Refleja la silueta bajo la cuadrícula y pinta celdas desde magenta hasta turquesa.",
  ],
  [
    "mesa-criolla",
    "Mesa Criolla",
    "La carta se abre como un cuaderno de viaje junto al mar.\nElige uno de cinco platos y mueve el puntero para inclinar la vajilla.",
    "gastronomía carta ilustración perspectiva pestañas textura vajilla receta táctil collage",
    "Dibuja sobre papel crema una postal costera, una nota amarilla y el precio en kraft. Usa semillas deterministas para las guarniciones y diferencia los cortes de pescado de los fideos, las brasas y los dulces.",
  ],
  [
    "huella-dither",
    "Huella",
    "Un retrato de puntos flota entre dos palabras eléctricas.\nAcerca el puntero al rostro y observa cómo se deshace y vuelve a reunirse.",
    "partículas busto semitono dispersión espectro puntos geometría memoria dither ondas",
    "Construye un busto por anillos facetados sobre púrpura eléctrico. Conserva las coordenadas iniciales en un arreglo y actualiza las posiciones por distancia al puntero. Sincroniza las barras con la oscilación.",
  ],
  [
    "orbita-sabores",
    "Órbita Sabores",
    "Seis envases de helado giran sobre una plataforma azul.\nAvanza por la rueda desde la lúcuma hasta el cacao y añade tu elección al pedido.",
    "heladería carrusel cilindro etiquetas envases sabores rotación producto contador tienda",
    "Diseña seis etiquetas con nombre, volumen y motivos de crema. Orienta los cilindros hacia afuera y gira el conjunto en pasos de sesenta grados. Conserva el contador entre cambios de sabor.",
  ],
  [
    "cupula-360",
    "Cúpula 360",
    "Doce pantallas curvas rodean una figura a escala humana.\nGira la sala al arrastrar o recorre sus reflejos mientras lees.",
    "galería cilindro pantallas inmersión scroll panorámica silueta reflejo instalación rotación",
    "Distribuye doce segmentos cilíndricos abiertos con una pequeña junta oscura. Dibuja anillos excéntricos y numeración en sus mapas. Haz que la lectura vertical complete una vuelta y conserva el giro manual.",
  ],
  [
    "cronografo-andes",
    "Cronógrafo Andes",
    "El acero recoge una línea de luz al pie de los Andes.\nAlterna entre Nocturno, Titanio y Cobre y sigue el segundero sobre las subesferas.",
    "relojería acero lujo cian bisel precisión esfera metal mecánica luminiscencia",
    "Graba sesenta índices en un bisel de acero obsidiana. Cruza dos agujas esmeralda y cian sobre los contadores y sincroniza el barrido de luz con el avance del segundero.",
    "Landing Page",
  ],
  [
    "atelier-cacao",
    "Atelier Cacao",
    "Una tableta en relieve emerge del verde bosque entre motas de oro.\nViaja de Piura a Cusco y Amazonas para comparar los matices del tostado.",
    "chocolate origen tableta cacao relieve partículas oro bosque producto artesanal",
    "Talla cada porción con planos biselados y una semilla en el centro. Ilumina los bordes desde arriba y deja que el polvo dorado ascienda por detrás de la tableta.",
    "Ecommerce",
  ],
  [
    "casa-mirador",
    "Casa Mirador",
    "La villa se asoma al borde del acantilado sobre una bahía de agua quieta.\nPasa del ocaso a la noche y al alba. La luz de los ventanales se deshace en las ondas.",
    "arquitectura bahía villa neblina costa paisaje reflejos montaña crepúsculo agua",
    "Superpón cordilleras de contraste decreciente hacia el horizonte. Proyecta dos losas sobre la roca y fragmenta el reflejo ámbar de la fachada en trazos horizontales.",
    "Hero Section",
  ],
  [
    "vinilo-noche",
    "Vinilo Noche",
    "Los surcos de un disco atrapan la última luz del estudio.\nCambia de cara para descubrir otra etiqueta y otro ritmo en los medidores de nivel.",
    "vinilo tocadiscos ámbar disco surcos aguja estudio analógico rotación ritmo",
    "Dibuja un plato negro con surcos finísimos y un reflejo en abanico. Articula el brazo de acero desde la derecha. Anima los niveles de forma visual y silenciosa.",
    "Portfolio",
  ],
  [
    "tostador-sur",
    "Tostador Sur",
    "Una media luna de hojaldre aún humea sobre el papel de la panadería.\nElige mantequilla, cardamomo o cacao y observa cómo cambia el dorado de cada pliegue.",
    "panadería croissant mantequilla crema desayuno hojaldre vapor cacao horno masa",
    "Modela la curva del croissant con pliegues superpuestos que se estrechan hacia las puntas. Proyecta una sombra difusa y dibuja hebras translúcidas de vapor sobre la corteza.",
    "Landing Page",
  ],
  [
    "vuelo-pacifico",
    "Vuelo Pacífico",
    "El primer sol del Pacífico dibuja una línea de cobre en el ala.\nAvanza del alba al mediodía y al crepúsculo mientras las nubes se separan en planos.",
    "aviación viaje cielo nubes amanecer ala reflejo altura horizonte océano",
    "Traza el ala en perspectiva con paneles metálicos y una punta elevada. Desplaza los bancos de nubes a distintas velocidades y reserva una franja de luz para el borde de ataque.",
    "Hero Section",
  ],
] as const;
function showcase(
  [slug, title, summary, tags, direction, section]: (typeof worlds)[number],
  index: number,
): CatalogItem {
  return {
    slug,
    title,
    summary,
    category: "library",
    subcategory: section ?? "Website 3D",
    featured: true,
    previewType: "showcase",
    previewId: slug,
    popularRank: index + 1,
    addedOrder: section ? 62 - index : 50 - index,
    licenseNote: "Open Source · MIT",
    shadcnDeps: [],
    stack: ["React", "TypeScript", section ? "HTML" : "Three.js", "Canvas 2D"],
    tags: [...tags.split(" "), "React", section ? "Canvas 2D" : "Three.js"],
    code: showcaseSource
      .replace('import { useCanvasLight } from "./useCanvasLight";', () =>
        lightSource.replace('"use client";', ""),
      )
      .replace(
        "export default ShowcaseStage;",
        `export default function Escena() {
  return <ShowcaseStage sceneId="${slug}" fullPage ariaLabel="${title}" />;
}`,
      ),
    prompt: `Objetivo
Construye «${title}» como una experiencia original de pantalla completa en español. ${summary}

Dirección visual
${direction}${section ? " Usa exclusivamente Canvas 2D para la escena y HTML para los títulos y controles. Presenta el primer fotograma incluso en pausa." : ""}

Implementación
Crea un componente de React con TypeScript estricto y separa el dibujo de la interfaz. Genera las formas y texturas en el navegador, sin descargar modelos, fuentes ni fotografías. Adapta la composición al contenedor con ResizeObserver y limita la densidad de píxeles a ${section ? "2" : "1,5"}. Mantén el texto legible en pantallas pequeñas.

Interacción y entrega
Permite navegar con ratón, tacto y teclado. Respeta la preferencia de movimiento reducido y detén el bucle fuera del área visible. Al desmontar, cancela los fotogramas, desconecta observadores y libera materiales, geometrías y texturas. Comprueba la pausa, el regreso a la vista y el cambio de orientación.`,
  };
}
export const CATALOG: CatalogItem[] = [
  ...worlds.map(showcase),
  ...library.map(([slug, title, sub, summary, kind, id, cta]) =>
    item("library", slug, title, sub, summary, kind, visual(kind, id, [title, summary, cta]), id),
  ),
  ...modules("components", components),
  ...modules("shadcn", registry),
  ...shaders.map(([id, title, summary]) => ({
    ...item("shaders", id, title, "Luz procedural", summary, "shader", visual("shader", id)),
    glsl: SHADER_SOURCES[id],
  })),
  ...videos.map(([id, title, summary]) =>
    item("videos", id, title, "Bucle de seis segundos", summary, "video", visual("video", id)),
  ),
  ...modules("sections", sections),
  ...modules("ui", ui),
];
