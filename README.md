# Ryukami Motion

Archivo interactivo de Ryukami Labs · Alex II Lazo. Incluye 44 piezas en siete categorías y un simulador MCP.

## Desarrollo

Usa Node.js 24 y pnpm. Desde la raíz del proyecto ejecuta

```sh
pnpm install --frozen-lockfile
pnpm run dev
```

Abre http://127.0.0.1:4175. Busca con ⌘K, Ctrl+K o /, recorre los resultados con las flechas y pulsa Enter para inspeccionar. Escape cierra el diálogo.

Las escenas usan WebGL. Con movimiento reducido, Lenis queda desactivado y los lienzos empiezan en pausa. En Videos, reanuda el bucle antes de exportar y mantén el lienzo visible durante los seis segundos de captura. La reproducción apunta a 60 fps según el dispositivo. El exportador usa MediaRecorder y captura WebM a 30 fps en navegadores compatibles.

## Registro shadcn

La vista shadcn destaca seis componentes. Las 44 piezas tienen una definición en /r/registry.json y archivos individuales. Con el servidor activo, ejecuta en el proyecto receptor inicializado para shadcn

```sh
pnpm dlx shadcn@latest add http://127.0.0.1:4175/r/kinetic-card.json
```

También puedes usar npx o bunx en lugar de pnpm dlx. El inspector genera comandos con el origen actual. Para compartir el registro, publica dist en la raíz de un dominio HTTPS y configura el alojamiento para servir index.html en las rutas SPA conservando los archivos de /r/.

## MCP por stdio

Desde la raíz, ejecuta `pnpm run build:registry` para actualizar los JSON si cambió el catálogo. El cliente debe iniciar `node mcp/server.mjs` como subproceso. En clientes con mcpServers usa esta configuración y ajusta la ruta absoluta.

```json
{
  "mcpServers": {
    "ryukami-motion": {
      "command": "node",
      "args": ["/ruta/ryukami-motion/mcp/server.mjs"]
    }
  }
}
```

La vista MCP incluye configuraciones para Claude Code, Codex, OpenCode, Cursor y Antigravity. El simulador filtra el catálogo local y consulta los JSON del registro. Para comprobar las cinco herramientas del servidor real ejecuta `pnpm run test:mcp`.

## Verificación y producción

```sh
./node_modules/.bin/tsc --noEmit
./node_modules/.bin/biome check src
pnpm run build
pnpm run preview
```
