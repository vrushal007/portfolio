"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const dot = dotRef.current!;
      const ring = ringRef.current!;
      const ringX = gsap.quickTo(ring, "x", { duration: 0.5, ease: "power3" });
      const ringY = gsap.quickTo(ring, "y", { duration: 0.5, ease: "power3" });
      const dotX = gsap.quickTo(dot, "x", { duration: 0.1 });
      const dotY = gsap.quickTo(dot, "y", { duration: 0.1 });

      const onMove = (e: MouseEvent) => {
        dot.style.opacity = ring.style.opacity = "1";
        ringX(e.clientX);
        ringY(e.clientY);
        dotX(e.clientX);
        dotY(e.clientY);
      };
      const onOver = (e: MouseEvent) => {
        const link = (e.target as Element).closest?.("a, button");
        gsap.to(ring, { scale: link ? 1.8 : 1, duration: 0.3 });
      };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseover", onOver);
      return () => {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseover", onOver);
        dot.style.opacity = ring.style.opacity = "0";
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <>
      <div ref={dotRef} className="cursor cursor-dot" aria-hidden />
      <div ref={ringRef} className="cursor cursor-ring" aria-hidden />
    </>
  );
}
