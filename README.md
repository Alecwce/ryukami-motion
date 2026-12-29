# Ryukami Motion

Archivo interactivo de Ryukami Labs · Alex II Lazo. Incluye 56 piezas en siete categorías y un simulador MCP.

La portada de v4.0 reúne 12 mundos emblemáticos de Library. En «Una pieza a la vez» puedes probar 12 microcomponentes sobre seis fondos de estudio y filtrar el catálogo por siete tipos de interacción. Comparte cualquier pieza con `/?item=<slug>`, por ejemplo `/?item=vitrina-cristal`.

Sitio público · [Ryukami Motion](https://ryukami-motion.pages.dev)

## Demos y edición en vivo

En [Library](https://ryukami-motion.pages.dev/library) cada pieza abre una de las 22 demos inmersivas en `/demo/<slug>`, por ejemplo [Nudo de cobre](https://ryukami-motion.pages.dev/demo/torus-knot-kinetic). Cuatro escenas 3D permiten cambiar de material. Usa ⌘K o Ctrl+K dentro de la demo para buscar otra pieza.

En [Shaders](https://ryukami-motion.pages.dev/shaders), pulsa **Editar GLSL** para recompilar el fragmento en vivo. Si falla, el lienzo conserva el último programa válido y el editor muestra el diagnóstico de la GPU. Puedes restaurar el original o descargar tu versión como `.frag.glsl`.

## Desarrollo

Usa Node.js 24 y pnpm. Desde la raíz del proyecto ejecuta

```sh
pnpm install --frozen-lockfile
pnpm run dev
```

Abre http://127.0.0.1:4175. Busca con ⌘K, Ctrl+K o /, recorre los resultados con las flechas y pulsa Enter para inspeccionar. Escape cierra el diálogo.

Las escenas usan WebGL. Con movimiento reducido, Lenis queda desactivado y los lienzos empiezan en pausa. En Videos, reanuda el bucle antes de exportar y mantén el lienzo visible durante los seis segundos de captura. La reproducción apunta a 60 fps según el dispositivo. El exportador usa MediaRecorder y captura WebM a 30 fps en navegadores compatibles.

## Registro shadcn

La vista shadcn destaca seis componentes. Las 56 piezas tienen una definición en /r/registry.json y archivos individuales. Ejecuta en el proyecto receptor inicializado para shadcn

```sh
npx shadcn@latest add https://ryukami-motion.pages.dev/r/magnetic-button.json
```

En el inspector elige Local (origen actual) o Producción y el ejecutor pnpm dlx, npx o bunx. Para compartir el registro, publica `dist/` en Cloudflare Pages en la raíz de un dominio HTTPS y configura el alojamiento para servir index.html en las rutas SPA conservando los archivos de /r/.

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
