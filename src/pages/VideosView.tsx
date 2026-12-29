import { Gallery, type Inspect } from "./Gallery";
export function VideosView(props: Inspect) {
  return <Gallery {...props} title="Videos" category="videos" />;
}
