import gsap from "gsap";
import { BoxGeometry, Mesh, MeshBasicMaterial, SphereGeometry } from "three";
import { bump, createStage, dim, loadParts, tint } from "./stage";

const LIT = "#ffb596";
const WIRE = { from: 0.05, to: 0.95 };

/** SaaS platform: three connectors run on their own, so switching one off does not stop the others. */
export async function create(element: HTMLElement, onPick: (index: number) => void) {
  const [platform, ...plates] = await loadParts("saas", ["platform", "freshsales", "quickbooks", "inventory"]);
  const stage = createStage(element, { halfWidth: 2.45, halfHeight: 1.42 });
  platform.position.z = -0.75;
  stage.stack.add(platform);

  const connectors = plates.map((plate, i) => {
    const x = (i - 1) * 1.33;
    plate.position.set(x, 0, 1.4);
    const wire = new Mesh(new BoxGeometry(0.05, 0.05, WIRE.to - WIRE.from), new MeshBasicMaterial({ color: "#8d8277" }));
    wire.position.set(x, 0, (WIRE.from + WIRE.to) / 2);
    const lamp = new Mesh(new SphereGeometry(0.075, 20, 14), new MeshBasicMaterial({ color: LIT }));
    lamp.position.set(-0.4, 0.17, -0.28);
    plate.add(lamp);
    const dot = new Mesh(new SphereGeometry(0.075, 20, 14), new MeshBasicMaterial({ color: LIT }));
    stage.stack.add(plate, wire, dot);
    const flow = gsap
      .timeline({ repeat: -1, repeatDelay: 0.5, delay: i * 0.45 })
      .set(dot.position, { x, y: 0.04, z: WIRE.from })
      .to(dot.position, { z: WIRE.to, duration: 0.9, ease: "power1.in" })
      .call(() => void bump(lamp, 1.6));
    dot.position.set(x, 0.04, WIRE.from);
    return { plate, wire, lamp, dot, flow, down: false };
  });

  stage.hits = plates;
  stage.onHover = (index) => connectors.forEach((c, i) => dim(c.plate, c.down ? (i === index ? 0.5 : 0.32) : i === index ? 1.15 : 1));
  stage.onClick = onPick;

  return {
    update(down: boolean[]) {
      if (down.some(Boolean)) stage.stopSway();
      connectors.forEach((c, i) => {
        if (c.down === down[i]) return;
        c.down = down[i];
        if (c.down) c.flow.pause(0);
        else c.flow.restart();
        c.dot.visible = !c.down;
        dim(c.plate, c.down ? 0.32 : 1);
        tint(c.lamp, c.down ? "#2a2522" : LIT);
        tint(c.wire, c.down ? "#2f2a26" : "#8d8277");
        gsap.to(c.plate.position, { y: c.down ? -0.3 : 0, z: c.down ? 1.6 : 1.4, duration: 0.5, ease: c.down ? "bounce.out" : "back.out(1.6)", overwrite: true });
        gsap.to(c.plate.rotation, { x: c.down ? 0.16 : 0, duration: 0.5, overwrite: true });
      });
    },
    dispose() {
      connectors.forEach((c) => c.flow.kill());
      stage.dispose();
    },
  };
}
