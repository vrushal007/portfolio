import gsap from "gsap";
import { BoxGeometry, Mesh, MeshBasicMaterial } from "three";
import { bump, createStage, loadParts } from "./stage";

const LLM_X = -1.98;
const SERVER_X = -0.72;
const PHONE_X = 1.82;
const TOP = 0.12; // where things stand on the board
const LANES = { earlier: -0.74, now: 0.74 };
const ROWS = [0.6, 0.48, 0.6, 0.36, 0.54, 0.3]; // the reply, as lines of text on the phone
const EVERY = 0.5; // seconds between chunks from the LLM

/** AI document search: the same reply, held back until it is complete, or passed on chunk by chunk. */
export async function create(element: HTMLElement, onPick: (index: number) => void) {
  const [board, llm, server, phone] = await loadParts("stream", ["lanes", "llm", "server", "phone"]);
  const stage = createStage(element, { halfWidth: 2.95, halfHeight: 1.5, turn: -0.28 });
  llm.position.set(LLM_X, TOP, 0);
  stage.stack.add(board, llm);

  const lanes = [LANES.earlier, LANES.now].map((z, lane) => {
    const servers = server.clone();
    const phones = phone.clone();
    servers.position.set(SERVER_X, TOP, z);
    phones.position.set(PHONE_X, TOP, z);
    stage.stack.add(servers, phones);
    const chunks = ROWS.map((width) => {
      const chunk = new Mesh(
        new BoxGeometry(width, 0.03, 0.075),
        new MeshBasicMaterial({ color: lane ? "#e8926f" : "#f3ede1" })
      );
      chunk.visible = false;
      stage.stack.add(chunk);
      return chunk;
    });
    return { z, server: servers, phone: phones, chunks };
  });

  const row = (i: number, z: number) => ({ x: PHONE_X - 0.31 + ROWS[i] / 2, z: z - 0.32 + i * 0.16 });
  const build = () => {
    const [earlier, now] = lanes;
    const reply = gsap.timeline({ repeat: -1, repeatDelay: 2.5, delay: 0.3 });
    reply.call(() => lanes.forEach((l) => l.chunks.forEach((c) => (c.visible = false))), undefined, 0);
    const hop = (chunk: Mesh, to: { x: number; y: number; z: number }, at: number, duration: number) => {
      reply.to(chunk.position, { x: to.x, z: to.z, duration, ease: "power1.inOut" }, at);
      reply.to(chunk.position, { y: 0.85, duration: duration / 2, ease: "power2.out" }, at);
      reply.to(chunk.position, { y: to.y, duration: duration / 2, ease: "power2.in" }, at + duration / 2);
    };
    ROWS.forEach((_, i) => {
      const at = 0.1 + i * EVERY;
      reply.call(() => void bump(llm, 1.12), undefined, at);
      for (const lane of lanes) {
        const chunk = lane.chunks[i];
        reply.set(chunk.position, { x: LLM_X, y: 0.45, z: lane.z }, at);
        reply.set(chunk, { visible: true }, at);
      }
      // Earlier: the chunks pile up on the server.
      hop(earlier.chunks[i], { x: SERVER_X, y: TOP + 0.26 + i * 0.07, z: earlier.z - 0.14 }, at, 0.5);
      // Now: each one goes straight on to the phone.
      hop(now.chunks[i], { x: SERVER_X, y: TOP + 0.26, z: now.z - 0.14 }, at, 0.4);
      hop(now.chunks[i], { ...row(i, now.z), y: TOP + 0.17 }, at + 0.4, 0.55);
      reply.call(() => void bump(now.phone, 1.2), undefined, at + 0.95);
    });
    // Earlier: the whole reply leaves at once, after the last chunk.
    const done = 0.1 + ROWS.length * EVERY + 0.35;
    reply.call(() => void bump(earlier.server, 1.2), undefined, done);
    ROWS.forEach((_, i) => hop(earlier.chunks[i], { ...row(i, earlier.z), y: TOP + 0.17 }, done, 0.75));
    reply.call(() => void bump(earlier.phone, 1.4), undefined, done + 0.75);
    return reply;
  };
  let reply = build();

  stage.hits = [llm, ...lanes.flatMap((l) => [l.server, l.phone])];
  stage.onClick = onPick;

  let asked = 0;
  return {
    update(times: number) {
      if (times === asked) return;
      asked = times;
      stage.stopSway();
      reply.kill();
      reply = build();
    },
    dispose() {
      reply.kill();
      stage.dispose();
    },
  };
}
