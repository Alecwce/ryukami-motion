import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const client = new Client({ name: "prueba-ryukami", version: "1.0.0" });
const transport = new StdioClientTransport({
  command: process.execPath,
  args: [fileURLToPath(new URL("./server.mjs", import.meta.url))],
});
const names = [
  "list_catalog",
  "search_catalog",
  "get_item_code",
  "get_item_prompt",
  "get_shadcn_registry_item",
];
async function call(name, args = {}, error = false) {
  const response = await client.callTool({ name, arguments: args });
  assert.equal(Boolean(response.isError), error, response.content[0]?.text);
  const data = JSON.parse(response.content[0].text);
  assert.ok(Object.keys(data).length);
  return data;
}
try {
  await client.connect(transport);
  assert.deepEqual(
    (await client.listTools()).tools.map((t) => t.name).sort(),
    names.slice().sort(),
  );
  assert.equal((await call(names[0])).length, 56);
  for (const [category, count] of Object.entries({
    library: 22,
    components: 7,
    shadcn: 6,
    shaders: 6,
    videos: 5,
    sections: 5,
    ui: 5,
  })) {
    const rows = await call(names[0], { category });
    assert.equal(rows.length, count);
    assert.ok(rows.every((i) => i.category === category));
  }
  for (const slug of ["vitrina-cristal", "autodromo-86", "cronografo-andes", "casa-mirador"]) {
    assert.equal((await call(names[1], { query: slug }))[0].slug, slug);
    assert.match((await call(names[2], { slug })).code, /export default function Escena/);
    assert.ok((await call(names[3], { slug })).prompt.length >= 750);
  }
  const [item] = await call(names[1], { query: "aurora", limit: 1 });
  assert.equal(item.slug, "aurora-ribbon");
  const args = { slug: item.slug };
  const code = await call(names[2], args);
  assert.match(code.glsl, /void main/);
  assert.ok(code.code.includes("ShaderCanvas"));
  assert.match((await call(names[3], args)).prompt, /Objetivo/);
  const registry = await call(names[4], { slug: "kinetic-card" });
  assert.ok(registry.files[0].content.includes("KineticCard"));
  for (const name of names.slice(2))
    assert.ok((await call(name, { slug: "inexistente" }, true)).error);
  console.log(
    "MCP por stdio verificado con cinco herramientas, siete categorías y errores controlados.",
  );
} finally {
  await client.close();
}
