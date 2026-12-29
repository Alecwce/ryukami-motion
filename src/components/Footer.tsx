import { Brand, path, routes } from "./Navbar";
export function Footer() {
  return (
    <footer className="wrap editorial">
      <div>
        <Brand />
        <p>Alex II Lazo · Ryukami Labs · MIT</p>
      </div>
      <div>
        <h3>Navegación</h3>
        <div className="links">
          {routes.slice(1).map((route) => (
            <a key={route} href={path(route)}>
              {route}
            </a>
          ))}
        </div>
      </div>
      <div>
        <h3>Ecosistema</h3>
        <a href="/mcp">MCP stdio</a>
        <a href="/r/registry.json" target="_blank" rel="noreferrer">
          Registro shadcn ↗
        </a>
        <a href="https://github.com/Alecwce/ryukami-motion">GitHub ↗</a>
      </div>
    </footer>
  );
}
