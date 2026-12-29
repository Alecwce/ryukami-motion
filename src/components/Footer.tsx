import { Brand } from "./Navbar";
export function Footer() {
  return (
    <footer className="wrap row between">
      <Brand />
      <p>Alex II Lazo · Ryukami Labs</p>
      <button type="button" onClick={() => window.scrollTo(0, 0)}>
        Volver arriba ↑
      </button>
    </footer>
  );
}
