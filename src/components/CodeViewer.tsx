import { useEffect, useState } from "react";

const languages = {
  tsx: () => import("shiki/langs/tsx.mjs"),
  glsl: () => import("shiki/langs/glsl.mjs"),
  json: () => import("shiki/langs/json.mjs"),
  bash: () => import("shiki/langs/bash.mjs"),
};
type Lang = keyof typeof languages | "text";
async function init() {
  const [{ createHighlighterCore }, { createJavaScriptRegexEngine }, theme] = await Promise.all([
    import("shiki/core"),
    import("shiki/engine/javascript"),
    import("shiki/themes/vitesse-dark.mjs"),
  ]);
  return createHighlighterCore({
    themes: [theme.default],
    langs: [],
    engine: createJavaScriptRegexEngine(),
  });
}
let highlighter: ReturnType<typeof init> | undefined;
async function highlight(code: string, lang: Lang) {
  highlighter ??= init();
  const shiki = await highlighter;
  if (lang !== "text") await shiki.loadLanguage((await languages[lang]()).default);
  return shiki.codeToHtml(code, { lang, theme: "vitesse-dark" });
}

export function downloadFile(code: string, filename: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([code], { type: "text/plain;charset=utf-8" }));
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

type Props = { code: string; lang: Lang; filename?: string; maxHeight?: string };
export function CodeViewer(props: Props) {
  return <Viewer key={`${props.lang}:${props.code}`} {...props} />;
}
function Viewer({ code, lang, filename, maxHeight = "48vh" }: Props) {
  const [html, setHtml] = useState("");
  const [feedback, setFeedback] = useState("");
  useEffect(() => {
    let active = true;
    highlight(code, lang)
      .then((result) => {
        if (active) setHtml(result);
      })
      .catch(() => {
        /* Keep plain text available. */
      });
    return () => {
      active = false;
    };
  }, [code, lang]);
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(""), 2000);
    return () => clearTimeout(timer);
  }, [feedback]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setFeedback("Copiado");
    } catch {
      setFeedback("Copia manualmente");
    }
  }
  return (
    <div className="viewer">
      <div className="row between">
        <code>{filename ?? lang}</code>
        <div className="row">
          <button type="button" aria-live="polite" onClick={copy}>
            {feedback || "Copiar"}
          </button>
          {filename && (
            <button type="button" onClick={() => downloadFile(code, filename)}>
              Descargar archivo
            </button>
          )}
        </div>
      </div>
      <div data-lenis-prevent="" style={{ maxHeight, overflow: "auto" }}>
        {html ? (
          <div dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <pre>
            <code>{code}</code>
          </pre>
        )}
      </div>
    </div>
  );
}
