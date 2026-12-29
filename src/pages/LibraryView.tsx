import { Gallery, type Inspect } from "./Gallery";
export function LibraryView(props: Inspect) {
  return <Gallery {...props} title="Library" category="library" />;
}
