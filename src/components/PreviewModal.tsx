import { useId, useState } from "react";
import type { CatalogItem } from "../data/catalog";
import { CodeViewer } from "./CodeViewer";
import { animated, ItemPreview } from "./ItemPreview";
import { Choices, Cli, Code, Panel, PauseButton, usePause } from "./shared";
export function PreviewModal({ item, close }: { item: CatalogItem; close: () => void }) {
  const id = useId(),
    tabs = ["Preview", "Código", ...(item.glsl ? ["GLSL"] : []), "AI Prompt", "shadcn CLI"];
  const [tab, set] = useState("Preview"),
    [device, change] = useState("Desktop"),
    play = usePause();
  return (
    <Panel kind="inspector" title={item.title} close={close}>
      <p>{item.summary}</p>
      {item.category === "library" && (
        <a className="btn" href={`/demo/${item.slug}`}>
          Abrir demo completa ↗
        </a>
      )}
      <div className="row" role="tablist" aria-label="Inspector">
        {tabs.map((name, i) => (
          <button
            key={name}
            type="button"
            role="tab"
            id={id + i}
            aria-selected={name === tab}
            aria-controls={id}
            tabIndex={name === tab ? 0 : -1}
            onClick={() => set(name)}
            onKeyDown={(e) => {
              const next: Record<string, number> = {
                ArrowRight: (i + 1) % tabs.length,
                ArrowLeft: (i + tabs.length - 1) % tabs.length,
                Home: 0,
                End: tabs.length - 1,
              };
              if (Object.hasOwn(next, e.key)) {
                e.preventDefault();
                set(tabs[next[e.key]]);
                document.getElementById(id + next[e.key])?.focus();
              }
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="tabcontent" role="tabpanel" id={id} aria-labelledby={id + tabs.indexOf(tab)}>
        {tab === "Preview" ? (
          <>
            <div className="row between">
              <Choices options={["Desktop", "Mobile"]} value={device} set={change} />
              {animated(item) && <PauseButton {...play} />}
            </div>
            <ItemPreview item={item} {...play} mobile={device === "Mobile"} />
          </>
        ) : tab === "shadcn CLI" ? (
          <Cli slug={item.slug} />
        ) : tab === "Código" ? (
          <CodeViewer lang="tsx" filename={`${item.slug}.tsx`} code={item.code} />
        ) : tab === "GLSL" && item.glsl ? (
          <CodeViewer lang="glsl" filename={`${item.slug}.frag.glsl`} code={item.glsl} />
        ) : (
          <Code text={item.prompt} />
        )}
      </div>
    </Panel>
  );
}
