import { Gallery, type Inspect } from "./Gallery";
export function UiView(props: Inspect) {
  return <Gallery {...props} title="UI" category="ui" />;
}
