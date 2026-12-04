import { useEffect, useRef } from "react";
import { SMASHDOWN_MARKUP } from "./game/markup";
import { bootSmashdown } from "./game/smashdown";

let mounted = false;

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mounted) return;
    mounted = true;
    el.innerHTML = SMASHDOWN_MARKUP;
    bootSmashdown();
  }, []);

  return <div ref={containerRef} style={{ position: "fixed", inset: 0 }} />;
}
