"use client";

import { useEffect } from "react";
import { ThemeProvider } from "@mui/material/styles";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { theme } from "@/styles/theme";
import Cursor from "./Cursor";

gsap.registerPlugin(ScrollTrigger);

export default function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Everything here is reverted if the visitor turns on reduced motion.
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({ autoRaf: true });

      // Movement only, no fading, so the text can be read at any moment.
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 32,
          duration: 0.7,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        });
      });
      // The diagram animation itself is in globals.css. It plays each time the diagram comes into view.
      gsap.utils.toArray<HTMLElement>(".diagram").forEach((el) => {
        ScrollTrigger.create({ trigger: el, start: "top 80%", end: "bottom 10%", toggleClass: "live" });
      });
      // The hero and the job list are only on the home page.
      if (document.querySelector("#hero")) {
        gsap.from("[data-intro]", { y: 24, duration: 0.7, stagger: 0.06, ease: "power3.out" });
        gsap.to(".hero-glow", {
          yPercent: 40,
          ease: "none",
          scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true },
        });
        gsap.from(".jobs-line", {
          scaleY: 0,
          ease: "none",
          scrollTrigger: { trigger: ".jobs", start: "top 70%", end: "bottom 60%", scrub: 0.4 },
        });
      }

      return () => lenis.destroy();
    });
    return () => mm.revert();
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <Cursor />
      {children}
    </ThemeProvider>
  );
}
