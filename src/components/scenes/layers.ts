import gsap from "gsap";
import { BoxGeometry, Mesh, MeshBasicMaterial, SphereGeometry } from "three";
import { bump, createStage, dim, loadParts } from "./stage";
import { profile } from "@/data/profile";

const GAP = 1.5;
const RAIL = { x: 1.3, z: 1.26 }; // just in front of the slabs

/** Hero: hover opens a layer, click sends a request through all three. */
export async function create(element: HTMLElement, onPick: (index: number) => void) {
  const slabs = await loadParts("layers", profile.layers.map((l) => l.key));
  const stage = createStage(element, { halfWidth: 2.55, halfHeight: 2.9, turn: -0.62 });
  const { stack } = stage;
  const home = slabs.map((_, i) => (1 - i) * GAP);
  slabs.forEach((slab, i) => {
    slab.position.y = home[i];
    stack.add(slab);
  });

  for (const x of [-RAIL.x, RAIL.x]) {
    const line = new Mesh(new BoxGeometry(0.02, GAP * 2, 0.02), new MeshBasicMaterial({ color: "#6b625a" }));
    line.position.set(x, 0, RAIL.z);
    stack.add(line);
  }
  const dot = new Mesh(new SphereGeometry(0.11, 24, 16), new MeshBasicMaterial({ color: "#ffb596" }));
  dot.position.set(-RAIL.x, GAP, RAIL.z);
  stack.add(dot);

  // The mouse is tested against boxes that never move. Testing the slabs would flicker, because they slide away.
  stage.hits = home.map((y) => {
    const box = new Mesh(new BoxGeometry(3.4, 0.7, 2.4), new MeshBasicMaterial({ visible: false }));
    box.position.y = y;
    stack.add(box);
    return box;
  });

  let current: number | null = null;
  const light = (index: number | null, rest: number) => slabs.forEach((slab, i) => dim(slab, i === index ? 1.12 : rest));
  const arrive = (index: number) => {
    light(index, current === null ? 0.7 : 0.45);
    bump(slabs[index], 1.5);
  };
  // A request goes down one rail and the response comes back up the other.
  const request = (options: gsap.TimelineVars) =>
    gsap
      .timeline(options)
      .set(dot.position, { x: -RAIL.x, y: GAP, z: RAIL.z })
      .call(arrive, [0])
      .to(dot.position, { y: 0, duration: 0.6, ease: "power2.in" }, "+=0.25")
      .call(arrive, [1])
      .to(dot.position, { y: -GAP, duration: 0.6, ease: "power2.in" }, "+=0.15")
      .call(arrive, [2])
      .to(dot.position, { x: RAIL.x, duration: 0.5, ease: "power2.inOut" }, "+=0.15")
      .to(dot.position, { y: GAP, duration: 0.8, ease: "power2.inOut" })
      .call(arrive, [0])
      .call(() => light(current, current === null ? 1 : 0.42), undefined, "+=0.4");
  // Repeats until the visitor picks a layer.
  let trip = request({ delay: 0.8, repeat: -1, repeatDelay: 1.8 });

  stage.cursor = "grab";
  stage.onHover = (index) => {
    if (index >= 0) onPick(index);
  };
  stage.onClick = () => {
    if (current !== null && trip.isActive()) return;
    trip.kill();
    trip = request({});
  };

  return {
    update(index: number | null) {
      if (index === null || current === index) return;
      if (current === null) {
        trip.kill();
        stage.stopSway();
      }
      current = index;
      light(index, 0.42);
      slabs.forEach((slab, i) =>
        gsap.to(slab.position, {
          y: home[i] + (i < index ? 0.3 : i > index ? -0.3 : 0),
          z: i === index ? 0.7 : 0,
          duration: 0.55,
          ease: "back.out(1.6)",
          overwrite: true,
        })
      );
    },
    dispose() {
      trip.kill();
      stage.dispose();
    },
  };
}
