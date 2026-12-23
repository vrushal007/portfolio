import gsap from "gsap";
import { BoxGeometry, Group, Mesh, MeshBasicMaterial, MeshMatcapMaterial, SRGBColorSpace, TextureLoader } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { createStage, loadParts, tint } from "./stage";
import { inStock, LEDGER_LINES, PIECES, type Entry } from "./silverStock";

const PADS = [
  [-1.4, -0.42],
  [-0.3, -0.42],
  [-1.4, 0.64],
  [-0.3, 0.64],
];
const PAGE_X = 1.28;
const lineZ = (line: number) => -0.6 + line * 0.215;

/** Silver ERP: billing a piece takes it out of stock and adds a ledger line. Cancelling adds a second line. */
export async function create(element: HTMLElement, onPick: (piece: number) => void) {
  const [[counter, tag], { scene: rings }, matcap] = await Promise.all([
    loadParts("silver", ["counter", "tag"]),
    new GLTFLoader().loadAsync("/assets/models/silver.glb"),
    new TextureLoader().loadAsync("/assets/models/silver-matcap.webp"),
  ]);
  matcap.colorSpace = SRGBColorSpace;
  const stage = createStage(element, { halfWidth: 2.6, halfHeight: 1.28 });
  stage.stack.add(counter);

  const silver = new MeshMatcapMaterial({ matcap });
  const pieces = PIECES.map((_, i) => {
    const [x, z] = PADS[i];
    const group = new Group();
    const ring = new Mesh((rings.getObjectByName(i % 3 ? "bangle" : "anklet") as Mesh).geometry, silver);
    ring.position.set(-0.08, 0.08, -0.08);
    const label = tag.clone();
    label.position.set(0.24, 0.02, 0.22);
    label.rotation.y = 0.25;
    group.add(ring, label);
    group.position.set(x, 0.17, z);
    stage.stack.add(group);
    // A flat box is easier to click than a thin ring.
    const box = new Mesh(new BoxGeometry(1, 0.2, 1), new MeshBasicMaterial({ visible: false }));
    box.position.set(x, 0.2, z);
    stage.stack.add(box);
    return { group, box, x, z, out: false, move: null as gsap.core.Timeline | null };
  });
  stage.hits = pieces.map((p) => p.box);

  const lines = Array.from({ length: LEDGER_LINES }, (_, i) => {
    const line = new Mesh(new BoxGeometry(1.15, 0.035, 0.08).translate(0.575, 0, 0), new MeshBasicMaterial());
    line.position.set(PAGE_X - 0.575, 0.185, lineZ(i));
    line.scale.x = 0.0001;
    line.visible = false;
    stage.stack.add(line);
    return line;
  });

  let hovered = -1;
  stage.onHover = (index) => {
    if (index === hovered) return;
    [hovered, index].forEach((i, n) => {
      const piece = pieces[i];
      if (piece && !piece.out && !piece.move?.isActive())
        gsap.to(piece.group.position, { y: n ? 0.42 : 0.17, duration: 0.3, ease: "power2.out", overwrite: true });
    });
    hovered = index;
  };
  stage.onClick = (index) => {
    if (!pieces[index].out) onPick(index);
  };

  let touched = false;
  return {
    update(entries: Entry[]) {
      if (entries.length && !touched) {
        touched = true;
        stage.stopSway();
      }
      const stock = inStock(entries);
      const row = lineZ(Math.max(0, entries.length - 1));
      pieces.forEach((piece, i) => {
        const out = !stock.includes(i);
        if (piece.out === out) return;
        piece.out = out;
        piece.move?.kill();
        gsap.killTweensOf(piece.group.position);
        const { position, scale } = piece.group;
        const small = { x: 0.05, y: 0.05, z: 0.05 };
        piece.move = out
          ? gsap
              .timeline()
              .to(position, { y: 1.3, duration: 0.35, ease: "power2.out" })
              .to(position, { x: PAGE_X, z: row, duration: 0.6, ease: "power2.inOut" }, 0.1)
              .to(position, { y: 0.25, duration: 0.3, ease: "power2.in" }, 0.5)
              .to(scale, { ...small, duration: 0.3 }, 0.5)
              .set(piece.group, { visible: false })
          : gsap
              .timeline()
              .set(piece.group, { visible: true })
              .fromTo(position, { x: PAGE_X, y: 0.25, z: row }, { y: 1.3, duration: 0.35, ease: "power2.out" })
              .to(scale, { x: 1, y: 1, z: 1, duration: 0.3 }, 0)
              .to(position, { x: piece.x, z: piece.z, duration: 0.6, ease: "power2.inOut" }, 0.1)
              .to(position, { y: 0.17, duration: 0.35, ease: "bounce.out" }, 0.65);
      });
      lines.forEach((line, i) => {
        const entry = entries[i];
        if (entry) {
          tint(line, entry.cancel ? "#c4623c" : "#38322d", 0);
          line.visible = true;
        }
        gsap.to(line.scale, {
          x: entry ? 1 : 0.0001,
          duration: 0.4,
          delay: entry && !line.userData.on ? 0.7 : 0,
          ease: "power2.out",
          overwrite: true,
          onComplete: () => void (line.visible = Boolean(entry)),
        });
        line.userData.on = Boolean(entry);
      });
    },
    dispose() {
      pieces.forEach((p) => p.move?.kill());
      stage.dispose();
    },
  };
}
