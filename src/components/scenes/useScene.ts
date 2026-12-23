import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

type Handle<T> = { update: (state: T) => void; dispose: () => void };

/**
 * Starts a 3D scene on wide screens when motion is allowed, and passes it every new state.
 * Everyone else keeps the page as it is, and three.js is not downloaded.
 * `load` and `onPick` must be stable.
 */
export function useScene<T>(
  load: () => Promise<{ create: (element: HTMLElement, onPick: (index: number) => void) => Promise<Handle<T>> }>,
  onPick: (index: number) => void,
  state: T
) {
  const ref = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState<Handle<T> | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1100px) and (prefers-reduced-motion: no-preference)", () => {
      let gone = false;
      let handle: Handle<T> | null = null;
      load()
        .then(({ create }) => create(ref.current!, onPick))
        .then((created) => {
          if (gone) return created.dispose();
          handle = created;
          setScene(created);
        })
        .catch(() => gone || setFailed(true)); // No WebGL.
      return () => {
        gone = true;
        handle?.dispose();
        setScene(null);
      };
    });
    return () => mm.revert();
  }, [load, onPick]);

  useEffect(() => scene?.update(state), [scene, state]);

  return { ref, ready: scene !== null, failed };
}
