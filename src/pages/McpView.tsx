import { useEffect, useState } from "react";
import { search } from "../components/CommandSearch";
import { Choices, Code } from "../components/shared";
import { CATALOG, CATEGORY_META, type CatalogItem } from "../data/catalog";

const tools = [
  "list_catalog",
  "search_catalog",
  "get_item_code",
  "get_item_prompt",
  "get_shadcn_registry_item",
];
function brief({ slug, title, category, subcategory, summary, tags }: CatalogItem) {
  return { slug, title, category, subcategory, summary, tags };
}
function config(app: string) {
  const key = "ryukami-motion",
    command = "node",
    args = ["mcp/server.mjs"];
  if (app === "Codex")
    return '[mcp_servers.ryukami-motion]\ncommand = "node"\nargs = ["mcp/server.mjs"]';
  return JSON.stringify(
    app === "OpenCode"
      ? { mcp: { [key]: { type: "local", command: [command, ...args] } } }
      : { mcpServers: { [key]: { command, args } } },
    null,
    2,
  );
}
export function McpView() {
  const [tool, setTool] = useState(tools[0]),
    [category, setCategory] = useState(""),
    [query, setQuery] = useState("luz"),
    [limit, setLimit] = useState(10),
    [input, setSlug] = useState(CATALOG[0].slug),
    [app, setApp] = useState("Claude Code"),
    [json, setJson] = useState<unknown>();
  const slug = input.trim(),
    item = CATALOG.find((i) => i.slug === slug);
  useEffect(() => {
    setJson(undefined);
    if (tool !== tools[4] || !item) return;
    const controller = new AbortController();
    fetch(`/r/${item.slug}.json`, { signal: controller.signal })
      .then((r) => r.json())
      .then(setJson)
      .catch(() => {
        if (!controller.signal.aborted) setJson({ error: "Registro no disponible" });
      });
    return () => controller.abort();
  }, [item, tool]);
  const data =
    tool === tools[0]
      ? CATALOG.filter((i) => !category || i.category === category).map(brief)
      : tool === tools[1]
        ? search(query).slice(0, limit).map(brief)
        : !item
          ? { error: "Elemento inexistente", slug }
          : tool === tools[2]
            ? { slug, code: item.code, glsl: item.glsl }
            : tool === tools[3]
              ? { slug, prompt: item.prompt }
              : json;
  const response = JSON.stringify(
    {
      content: [{ type: "text", text: JSON.stringify(data) }],
      isError: !!data && typeof data === "object" && "error" in data,
    },
    null,
    2,
  );
  return (
    <div className="wrap page">
      <small>Simulador local / stdio</small>
      <h1>
        MCP<em>.</em>
      </h1>
      <Choices options={tools} value={tool} set={setTool} />
      {tool === tools[0] ? (
        <label>
          Categoría{" "}
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Todas</option>
            {Object.keys(CATEGORY_META).map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      ) : tool === tools[1] ? (
        <div className="row">
          <label>
            Consulta <input value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <label>
            Límite {limit}
            <input
              type="range"
              min="1"
              max="50"
              value={limit}
              onChange={(e) => setLimit(+e.target.value)}
            />
          </label>
        </div>
      ) : (
        <label>
          Slug <input list="items" value={input} onChange={(e) => setSlug(e.target.value)} />
          <datalist id="items">
            {CATALOG.map((i) => (
              <option key={i.slug} value={i.slug}>
                {i.title}
              </option>
            ))}
          </datalist>
        </label>
      )}
      {!(tool === tools[1] ? query.trim() : tool === tools[0] || slug) ? (
        <p>Escribe al menos un carácter.</p>
      ) : data ? (
        <Code key={response} text={response} />
      ) : (
        <p>Cargando…</p>
      )}
      <h2>Conecta tu agente</h2>
      <p>
        Inicia el cliente desde la raíz del proyecto o sustituye mcp/server.mjs por su ruta
        absoluta.
      </p>
      <Choices
        options={["Claude Code", "Codex", "OpenCode", "Cursor", "Antigravity"]}
        value={app}
        set={setApp}
      />
      <Code key={app} text={config(app)} />
    </div>
  );
}
