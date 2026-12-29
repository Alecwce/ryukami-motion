import { Gallery, type Inspect } from "./Gallery";
export function ComponentsView(props: Inspect) {
  return <Gallery {...props} title="Components" category="components" />;
}
