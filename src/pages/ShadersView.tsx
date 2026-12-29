import { Gallery, type Inspect } from "./Gallery";
export function ShadersView(props: Inspect) {
  return <Gallery {...props} title="Shaders" category="shaders" />;
}
