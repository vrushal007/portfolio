import gsap from "gsap";
import { BoxGeometry, Mesh, MeshBasicMaterial, SphereGeometry } from "three";
import { bump, createStage, dim, loadParts } from "./stage";

const HUB_X = -0.35;
const PLUGGED_X = 0.88;
const LOOSE_X = 1.6;
const SOCKET_Z = [-0.62, 0.62];

/** UnifyPay: the app stays connected to one hub, and either gateway plugs into it. */
export async function create(element: HTMLElement, onPick: (index: number) => void) {
  const [app, hub, ...gateways] = await loadParts("unify", ["app", "hub", "stripe", "razorpay"]);
  const stage = createStage(element, { halfWidth: 2.85, halfHeight: 1.28 });
  app.position.x = -1.95;
  hub.position.x = HUB_X;
  gateways.forEach((g, i) => g.position.set(LOOSE_X, 0, SOCKET_Z[i]));
  const wire = new Mesh(new BoxGeometry(0.5, 0.06, 0.06), new MeshBasicMaterial({ color: "#8d8277" }));
  wire.position.set(-1.14, 0, 0);
  const dot = new Mesh(new SphereGeometry(0.1, 24, 16), new MeshBasicMaterial({ color: "#ffb596" }));
  stage.stack.add(app, hub, ...gateways, wire, dot);

  let current = -1;
  let trip: gsap.core.Timeline | null = null;
  // A payment goes from the app through the hub to the gateway that is plugged in.
  const pay = (index: number) =>
    gsap
      .timeline({ delay: 0.5, repeat: -1, repeatDelay: 0.9 })
      .set(dot.position, { x: -1.95, y: 0.32, z: 0 })
      .call(() => void bump(app, 1.2))
      .to(dot.position, { x: HUB_X, y: 0.45, duration: 0.7, ease: "power1.inOut" })
      .call(() => void bump(hub, 1.15))
      .to(dot.position, { z: SOCKET_Z[index], duration: 0.35, ease: "power1.inOut" })
      .to(dot.position, { x: PLUGGED_X, duration: 0.6, ease: "power1.inOut" })
      .call(() => void bump(gateways[index], 1.25));
  dot.position.set(-1.95, 0.32, 0);

  stage.hits = gateways;
  stage.onHover = (index) => gateways.forEach((g, i) => dim(g, i === current ? 1.1 : i === index ? 0.85 : 0.5));
  stage.onClick = onPick;

  return {
    update(index: number) {
      if (index === current) return;
      if (current >= 0) stage.stopSway();
      current = index;
      trip?.kill();
      trip = pay(index);
      gateways.forEach((g, i) => {
        const on = i === index;
        dim(g, on ? 1.1 : 0.5);
        gsap.to(g.position, { x: on ? PLUGGED_X : LOOSE_X, duration: 0.55, ease: on ? "back.out(1.4)" : "power2.out", overwrite: true });
      });
    },
    dispose() {
      trip?.kill();
      stage.dispose();
    },
  };
}
