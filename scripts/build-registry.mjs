import { mkdir, readFile, writeFile } from "node:fs/promises";
import ts from "typescript";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const write = (path, value) =>
  writeFile(new URL(path, root), JSON.stringify(value, null, 2) + "\n");
const { outputText } = ts.transpileModule(await read("src/data/catalog.ts"), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { CATALOG, SHADER_SOURCES } = await import(
  "data:text/javascript;base64," + Buffer.from(outputText).toString("base64")
);
if (CATALOG.length !== 44 || new Set(CATALOG.map((i) => i.slug)).size !== 44)
  throw Error("El catálogo debe contener 44 identificadores únicos");
await mkdir(new URL("public/r/", root), { recursive: true });
const schema = "https://ui.shadcn.com/schema/";
const items = [];
const support = `export const SHADER_SOURCES = ${JSON.stringify(SHADER_SOURCES, null, 2)}
export type ShaderPreset = keyof typeof SHADER_SOURCES
export type ThreeSceneId = "torus-knot-kinetic" | "obsidian-crystal" | "starfield-warp" | "terrain-wave"
export type MotionLoopId = "pulse-rings" | "particle-stream" | "warp-lines" | "matrix-grid" | "orbital-nodes" | "waveform-ribbon"
`;
for (const i of CATALOG) {
  const file = (name, content) => ({
    path: "registry/ryukami/" + name,
    type: "registry:ui",
    content,
  });
  const files = [file(i.slug + ".tsx", i.code)];
  const three = i.previewType === "three";
  if (three || ["shader", "video"].includes(i.previewType) || i.slug === "shader-backdrop") {
    files.push(file("ryukami-sources.ts", support));
    const names = ["ShaderCanvas"];
    if (three) names.push("ThreeStage");
    if (i.previewType === "video") names.push("MotionLoopCanvas");
    for (const name of names) {
      const code = await read("src/components/webgl/" + name + ".tsx");
      files.push(file(name + ".tsx", code.replaceAll("../../data/catalog", "./ryukami-sources")));
    }
  }
  const entry = {
    name: i.slug,
    type: "registry:ui",
    title: i.title,
    description: i.summary,
    author: "Alex II Lazo · Ryukami Labs",
    dependencies: three ? ["three@0.188.0"] : [],
    devDependencies: three ? ["@types/three@0.188.0"] : [],
    registryDependencies: i.shadcnDeps,
    files,
  };
  await write("public/r/" + i.slug + ".json", { $schema: schema + "registry-item.json", ...entry });
  items.push({ ...entry, files: files.map(({ path, type }) => ({ path, type })) });
}
await write("public/r/registry.json", {
  $schema: schema + "registry.json",
  name: "ryukami-motion",
  homepage: "http://localhost:4175",
  items,
});
await write("mcp/catalog-data.json", CATALOG);
console.log(`Registro y catálogo MCP generados con ${items.length} elementos.`);
