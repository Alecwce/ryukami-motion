import { createReadStream, createWriteStream, fstatSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const read = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));
const catalog = await read("./catalog-data.json");
const server = new McpServer({ name: "ryukami-motion", version: "1.0.0" });
const category = z.enum([...new Set(catalog.map((i) => i.category))]);
const brief = ({ slug, title, category, subcategory, summary, tags }) => ({
  slug,
  title,
  category,
  subcategory,
  summary,
  tags,
});
const result = (data, isError = false) => ({
  content: [{ type: "text", text: JSON.stringify(data) }],
  isError,
});
const normalize = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
server.registerTool(
  "list_catalog",
  {
    description: "Enumera las piezas disponibles por categoría.",
    inputSchema: { category: category.optional() },
  },
  async ({ category }) =>
    result(catalog.filter((i) => !category || i.category === category).map(brief)),
);
server.registerTool(
  "search_catalog",
  {
    description: "Busca palabras en títulos, etiquetas y descripciones.",
    inputSchema: {
      query: z.string().trim().min(1),
      limit: z.number().int().positive().max(catalog.length).optional(),
    },
  },
  async ({ query, limit = 10 }) => {
    const words = normalize(query).split(/\s+/);
    return result(
      catalog
        .filter((i) => {
          const text = normalize(
            [i.title, i.slug, i.category, i.summary, i.subcategory, ...i.tags, ...i.stack].join(
              " ",
            ),
          );
          return words.every((w) => text.includes(w));
        })
        .slice(0, limit)
        .map(brief),
    );
  },
);
function lookup(name, description, get) {
  server.registerTool(
    name,
    { description, inputSchema: { slug: z.string().trim().min(1) } },
    async ({ slug }) => {
      const item = catalog.find((i) => i.slug === slug);
      if (!item) return result({ error: "Elemento inexistente", slug }, true);
      return result(await get(item));
    },
  );
}
lookup(
  "get_item_code",
  "Obtiene el código y el fragmento GLSL cuando corresponde.",
  ({ slug, code, glsl }) => ({ slug, code, glsl }),
);
lookup(
  "get_item_prompt",
  "Devuelve las instrucciones de integración para agentes.",
  ({ slug, prompt }) => ({ slug, prompt }),
);
lookup("get_shadcn_registry_item", "Obtiene la definición instalable con sus archivos.", (i) =>
  read("../public/r/" + i.slug + ".json"),
);
// Algunos entornos restringidos exponen los sockets stdio como flujos vacíos.
const input =
  fstatSync(0).isSocket() && process.stdin.constructor.name === "Readable"
    ? createReadStream(null, { fd: 0 })
    : process.stdin;
const output =
  fstatSync(1).isSocket() && process.stdout.constructor.name === "Writable"
    ? createWriteStream(null, { fd: 1 })
    : process.stdout;
await server.connect(new StdioServerTransport(input, output));
