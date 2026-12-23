import gsap from "gsap";
import {
  Color,
  Group,
  type Material,
  Mesh,
  MeshBasicMaterial,
  type MeshStandardMaterial,
  type Object3D,
  OrthographicCamera,
  Raycaster,
  Scene,
  type Texture,
  Vector2,
  WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const MAX_ZOOM = 2.5;

export type Part = Mesh<Mesh["geometry"], MeshBasicMaterial>;

/** Loads a model made by blender/models.py. Its light is baked into the textures, so no lights are needed. */
export async function loadParts(file: string, names: string[]): Promise<Part[]> {
  const { scene } = await new GLTFLoader().loadAsync(`/assets/models/${file}.glb`);
  return names.map((name) => {
    const mesh = scene.getObjectByName(name) as Mesh;
    const map = (mesh.material as MeshStandardMaterial).map;
    return new Mesh(mesh.geometry, new MeshBasicMaterial({ map }));
  });
}

/** Fades a part. 1 is normal, lower is darker. */
export const dim = (part: Part, value: number, duration = 0.3) =>
  gsap.to(part.material.color, { r: value, g: value, b: value, duration, overwrite: true });

export const bump = (part: Object3D, height = 1.3) =>
  gsap.fromTo(
    part.scale,
    { x: 1, y: 1, z: 1 },
    { x: 1.05, y: height, z: 1.05, duration: 0.15, yoyo: true, repeat: 1, overwrite: true }
  );

export const tint = (part: Part, color: string, duration = 0.3) => {
  const { r, g, b } = new Color(color);
  gsap.to(part.material.color, { r, g, b, duration, overwrite: true });
};

/** The canvas, the camera and the mouse: it sways when idle, follows the mouse, turns when dragged and zooms on scroll. */
export function createStage(element: HTMLElement, { halfWidth, halfHeight, turn = -0.36 }: { halfWidth: number; halfHeight: number; turn?: number }) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const canvas = renderer.domElement;
  element.appendChild(canvas);

  const scene = new Scene();
  const camera = new OrthographicCamera();
  camera.position.set(0, 6.2, 10);
  camera.lookAt(0, 0, 0);
  const stack = new Group();
  stack.rotation.y = turn;
  scene.add(stack);

  let visible = true;
  let dragging = false;
  let moved = 0;
  const mouse = { x: 0, y: 0 };
  const spin = { x: 0, y: 0 }; // from dragging
  const sway = { amount: 1 }; // slow idle movement
  const zoom = { to: 1, x: 0, y: 0 }; // x and y: where the view is centred
  const view = { zoom: 1, x: 0, y: 0 }; // follows zoom smoothly
  const top = () => element.getBoundingClientRect().top + scrollY;
  let start = top();

  const stage = {
    stack,
    cursor: "pointer",
    /** What the mouse can touch. The index is passed to onHover and onClick. */
    hits: [] as Object3D[],
    onHover: (() => {}) as (index: number) => void,
    onClick: (() => {}) as (index: number) => void,
    stopSway: () => void gsap.to(sway, { amount: 0, duration: 1 }),
    dispose() {
      gsap.ticker.remove(draw);
      removeEventListener("pointermove", onMove);
      removeEventListener("scroll", onScroll);
      resizes.disconnect();
      views.disconnect();
      gsap.killTweensOf([spin, sway]);
      scene.traverse((object) => {
        gsap.killTweensOf([object.position, object.scale, object.rotation]);
        if (!(object instanceof Mesh)) return;
        const material = object.material as Material & { color?: Color; map?: Texture | null; matcap?: Texture | null };
        if (material.color) gsap.killTweensOf(material.color);
        material.map?.dispose();
        material.matcap?.dispose();
        material.dispose();
        object.geometry.dispose();
      });
      renderer.dispose();
      canvas.remove();
    },
  };

  let half = { w: 1, h: 1 }; // half of what the camera sees at normal size, in scene units
  const frame = () => {
    camera.left = view.x - half.w / view.zoom;
    camera.right = view.x + half.w / view.zoom;
    camera.top = view.y + half.h / view.zoom;
    camera.bottom = view.y - half.h / view.zoom;
    camera.updateProjectionMatrix();
  };
  const draw = (time: number) => {
    if (!visible) return;
    const follow = dragging ? 0.35 : 0.09;
    const scrolled = Math.max(0, scrollY - Math.max(0, start - innerHeight * 0.5)) / innerHeight;
    const turnY = turn + spin.y + mouse.x * 0.4 + Math.sin(time * 0.7) * 0.14 * sway.amount + scrolled * 0.6;
    const turnX = spin.x + mouse.y * 0.14;
    stack.rotation.y += (turnY - stack.rotation.y) * follow;
    stack.rotation.x += (turnX - stack.rotation.x) * follow;
    stack.position.y = Math.sin(time * 1.1) * 0.05 * sway.amount;
    view.zoom += (zoom.to - view.zoom) * 0.15;
    view.x += (zoom.x - view.x) * 0.15;
    view.y += (zoom.y - view.y) * 0.15;
    frame();
    renderer.render(scene, camera);
  };

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    start = top();
    const scale = Math.max(halfHeight / h, halfWidth / w);
    half = { w: w * scale, h: h * scale };
    frame();
    renderer.setSize(w, h, false);
    renderer.render(scene, camera);
  };
  const resizes = new ResizeObserver(resize);
  resizes.observe(canvas);
  const views = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  views.observe(element);

  const pointer = (e: MouseEvent) => {
    const box = canvas.getBoundingClientRect();
    return new Vector2(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2);
  };
  const ray = new Raycaster();
  const hit = (e: PointerEvent) => {
    ray.setFromCamera(pointer(e), camera);
    const first = ray.intersectObjects(stage.hits, false)[0];
    return first ? stage.hits.indexOf(first.object) : -1;
  };

  const onMove = (e: PointerEvent) => {
    mouse.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.y = (e.clientY / innerHeight) * 2 - 1;
  };
  addEventListener("pointermove", onMove);
  canvas.addEventListener("pointermove", (e) => {
    if (dragging) {
      moved += Math.abs(e.movementX) + Math.abs(e.movementY);
      spin.y += e.movementX * 0.012;
      spin.x = gsap.utils.clamp(-0.45, 0.6, spin.x + e.movementY * 0.006);
      return;
    }
    const index = hit(e);
    canvas.style.cursor = index < 0 ? "grab" : stage.cursor;
    stage.onHover(index);
  });
  canvas.addEventListener("pointerleave", () => dragging || stage.onHover(-1));
  canvas.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    dragging = true;
    moved = 0;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = "grabbing";
    gsap.killTweensOf(spin);
  });
  const release = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    canvas.style.cursor = "grab";
    // Turn back to the front, the short way round.
    const full = Math.PI * 2;
    gsap.to(spin, { x: 0, y: Math.round(spin.y / full) * full, delay: 0.9, duration: 1.4, ease: "power3.inOut" });
    const index = e.type === "pointerup" && moved < 5 ? hit(e) : -1;
    if (index >= 0) stage.onClick(index);
  };
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);

  // Scroll up zooms in on the mouse, scroll down zooms back out. At normal size, scrolling down moves the page,
  // and a page that is already scrolling is not stopped when the object passes under the mouse.
  let scrolledAt = 0;
  let zoomedAt = 0;
  const onScroll = () => void (scrolledAt = performance.now());
  addEventListener("scroll", onScroll, { passive: true });
  canvas.addEventListener(
    "wheel",
    (e) => {
      const now = performance.now();
      if (e.ctrlKey || now - scrolledAt < 250) return;
      const pixels = e.deltaY * (e.deltaMode ? 33 : 1);
      const to = gsap.utils.clamp(1, MAX_ZOOM, zoom.to * Math.exp(gsap.utils.clamp(-150, 150, pixels) * -0.0022));
      if (to === zoom.to && now - zoomedAt > 250) return;
      e.preventDefault();
      e.stopPropagation(); // Lenis would scroll the page
      if (to === zoom.to) return;
      zoomedAt = now;
      const { x, y } = pointer(e);
      const change = 1 / zoom.to - 1 / to;
      const limit = 1 - 1 / to;
      zoom.x = gsap.utils.clamp(-half.w * limit, half.w * limit, zoom.x + x * half.w * change);
      zoom.y = gsap.utils.clamp(-half.h * limit, half.h * limit, zoom.y + y * half.h * change);
      zoom.to = to;
    },
    { passive: false }
  );

  gsap.ticker.add(draw);
  resize();
  return stage;
}
