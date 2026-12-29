import { mkdir, readFile, writeFile } from "node:fs/promises";
import ts from "typescript";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const write = (path, value) =>
  writeFile(new URL(path, root), JSON.stringify(value, null, 2) + "\n");
let catalog = await read("src/data/catalog.ts");
for (const [statement, name, path] of catalog.matchAll(/import (\w+) from "\.\.\/(components\/webgl\/\w+\.tsx)\?raw";/g)) {
  const source = await read("src/" + path);
  catalog = catalog.replace(statement, () => `const ${name} = ${JSON.stringify(source)};`);
}
const { outputText } = ts.transpileModule(catalog, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { CATALOG } = await import(
  "data:text/javascript;base64," + Buffer.from(outputText).toString("base64")
);
if (CATALOG.length !== 56 || new Set(CATALOG.map((i) => i.slug)).size !== 56)
  throw Error("El catálogo debe contener 56 identificadores únicos");
await mkdir(new URL("public/r/", root), { recursive: true });
const schema = "https://ui.shadcn.com/schema/";
const items = [];
for (const i of CATALOG) {
  const file = (name, content) => ({
    path: "registry/ryukami/" + name,
    type: "registry:ui",
    content,
  });
  const files = [file(i.slug + ".tsx", i.code)];
  const three = i.previewType === "three" || i.previewType === "showcase";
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
  homepage: "https://ryukami-motion.pages.dev",
  items,
});
await write("mcp/catalog-data.json", CATALOG);
console.log(`Registro y catálogo MCP generados con ${items.length} elementos.`);
