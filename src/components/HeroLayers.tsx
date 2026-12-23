"use client";

import { useState } from "react";
import Image from "next/image";
import Bold from "@/components/Bold";
import { useScene } from "@/components/scenes/useScene";
import { profile } from "@/data/profile";
import still from "./layers.webp";

const load = () => import("@/components/scenes/layers");

/** What I build at each layer, with one example from my work. The slabs and the buttons do the same thing. */
export default function HeroLayers() {
  const [active, setActive] = useState<number | null>(null);
  const { ref, ready } = useScene<number | null>(load, setActive, active);
  const layer = active === null ? null : profile.layers[active];

  return (
    <div className="hero-layers" role="group" aria-label="What I build at each layer">
      <div className={ready ? "layers-stage ready" : "layers-stage"} ref={ref} aria-hidden>
        <Image src={still} alt="" loading="lazy" sizes="36vw" />
      </div>
      <div className="layers-buttons">
        {profile.layers.map((l, i) => (
          <button key={l.key} type="button" aria-pressed={active === i} onClick={() => setActive(i)}>
            {l.label}
          </button>
        ))}
      </div>
      <p className="layers-text" aria-live="polite">
        {layer ? (
          <>
            <strong>{layer.tools}.</strong> <Bold text={layer.text} />
          </>
        ) : (
          "I build all three layers. Hover or pick one to see an example. Drag to turn it, scroll up to zoom, click to send a request."
        )}
      </p>
    </div>
  );
}
