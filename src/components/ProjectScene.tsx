"use client";

import { useCallback, useState, type ReactNode, type RefObject } from "react";
import { grams, inStock, LEDGER_LINES, PIECES, type Entry } from "@/components/scenes/silverStock";
import { useScene } from "@/components/scenes/useScene";

type FrameProps = {
  label: string;
  scene: { ref: RefObject<HTMLDivElement | null>; ready: boolean; failed: boolean };
  buttons: ReactNode;
  children: ReactNode;
};

function Frame({ label, scene, buttons, children }: FrameProps) {
  if (scene.failed) return null;
  return (
    <div className="project-scene" role="group" aria-label={label}>
      <div className={scene.ready ? "layers-stage ready" : "layers-stage"} ref={scene.ref} aria-hidden />
      <p className="scene-tip">Drag to turn. Scroll up to zoom in, down to zoom out.</p>
      <div className="layers-buttons">{buttons}</div>
      <p className="layers-text" aria-live="polite">
        {children}
      </p>
    </div>
  );
}

const loadSilver = () => import("@/components/scenes/silver");

function SilverScene() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const bill = useCallback(
    (piece: number) =>
      setEntries((list) =>
        list.length < LEDGER_LINES && inStock(list).includes(piece) ? [...list, { piece, cancel: false }] : list
      ),
    []
  );
  const scene = useScene(loadSilver, bill, entries);

  const stock = inStock(entries);
  const full = entries.length === LEDGER_LINES;
  const last = entries.at(-1);
  const open = entries.filter((e) => !e.cancel && !stock.includes(e.piece)).at(-1);

  return (
    <Frame
      label="Demo: billing a piece of silver"
      scene={scene}
      buttons={
        <>
          <button type="button" disabled={!stock.length || full} onClick={() => bill(stock[0])}>
            Bill a piece
          </button>
          <button
            type="button"
            disabled={!open || full}
            onClick={() => open && setEntries([...entries, { piece: open.piece, cancel: true }])}
          >
            Cancel last bill
          </button>
          <button type="button" disabled={!entries.length} onClick={() => setEntries([])}>
            Start again
          </button>
        </>
      }
    >
      {!last
        ? "Click a piece to bill it, and watch the stock and the ledger change together. "
        : last.cancel
          ? "Bill cancelled. The piece is back in stock, and the ledger got a reversing line. Nothing was deleted. "
          : `Billed a ${grams(PIECES[last.piece])} piece. It left the stock and the ledger got a new line. `}
      <strong>
        In stock: {stock.length} {stock.length === 1 ? "piece" : "pieces"}, {grams(stock.reduce((sum, i) => sum + PIECES[i], 0))}.
        Ledger lines: {entries.length}.
      </strong>{" "}
      Sample data.
    </Frame>
  );
}

const loadSaas = () => import("@/components/scenes/saas");
const CONNECTORS = ["Freshsales", "QuickBooks", "Inventory"];
const list = (names: string[]) => new Intl.ListFormat("en-GB").format(names);

function SaasScene() {
  const [down, setDown] = useState([false, false, false]);
  const toggle = useCallback((index: number) => setDown((all) => all.map((d, i) => (i === index ? !d : d))), []);
  const scene = useScene(loadSaas, toggle, down);
  const off = CONNECTORS.filter((_, i) => down[i]);
  const on = CONNECTORS.filter((_, i) => !down[i]);

  return (
    <Frame
      label="Demo: one connector fails"
      scene={scene}
      buttons={CONNECTORS.map((name, i) => (
        <button key={name} type="button" aria-pressed={down[i]} onClick={() => toggle(i)}>
          {down[i] ? `Restore ${name}` : `Break ${name}`}
        </button>
      ))}
    >
      {!off.length ? (
        "Three connectors sync with the platform. Break one and see what happens to the others."
      ) : (
        <>
          <strong>
            {list(off)} {off.length > 1 ? "are" : "is"} down.
          </strong>{" "}
          {on.length
            ? `${list(on)} ${on.length > 1 ? "keep" : "keeps"} syncing, and the platform keeps running.`
            : "The platform itself keeps running."}
        </>
      )}
    </Frame>
  );
}

const loadUnify = () => import("@/components/scenes/unify");
const GATEWAYS = ["Stripe", "Razorpay"];

function UnifyScene() {
  const [active, setActive] = useState(0);
  const scene = useScene(loadUnify, setActive, active);
  return (
    <Frame
      label="Demo: switching the payment gateway"
      scene={scene}
      buttons={GATEWAYS.map((name, i) => (
        <button key={name} type="button" aria-pressed={active === i} onClick={() => setActive(i)}>
          {name}
        </button>
      ))}
    >
      Payments now go to <strong>{GATEWAYS[active]}</strong>. The app still talks to UnifyPay only. Pick the other gateway to
      switch.
    </Frame>
  );
}

const loadStream = () => import("@/components/scenes/stream");

function StreamScene() {
  const [asked, setAsked] = useState(0);
  const ask = useCallback(() => setAsked((n) => n + 1), []);
  const scene = useScene(loadStream, ask, asked);
  return (
    <Frame
      label="Demo: sending the reply all at once, or in chunks"
      scene={scene}
      buttons={
        <button type="button" onClick={ask}>
          Ask again
        </button>
      }
    >
      The LLM writes the same reply for both. <strong>Earlier</strong>, the server kept every chunk until the reply was
      complete. <strong>Now</strong> each chunk goes to the phone as soon as it is ready. Slowed down so you can follow it.
    </Frame>
  );
}

/** A small 3D demo that shows the main idea of a project. */
export default function ProjectScene({ slug }: { slug: string }) {
  if (slug === "silver-erp") return <SilverScene />;
  if (slug === "multi-tenant-saas") return <SaasScene />;
  if (slug === "unifypay") return <UnifyScene />;
  if (slug === "ai-document-search") return <StreamScene />;
  return null;
}
