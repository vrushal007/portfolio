import type { CSSProperties } from "react";

export function ExternalLink({ href, name, children }: { href?: string; name: string; children: string }) {
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${children}: ${name}`}>
      {children} <span aria-hidden>↗</span>
    </a>
  );
}

export function Tags({ items }: { items: string[] }) {
  return (
    <ul className="tags" aria-label="Tech">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

export function Diagram({ steps, title }: { steps: string[][]; title: string }) {
  return (
    <figure className="diagram">
      <figcaption>How it fits together</figcaption>
      <ol aria-label={`${title} architecture`} style={{ "--n": steps.length } as CSSProperties}>
        {steps.map((boxes, i) => (
          <li key={boxes.join()} style={{ "--i": i } as CSSProperties}>
            {i > 0 && <i className="wire" aria-hidden />}
            {boxes.map((box) => (
              <span key={box}>{box}</span>
            ))}
          </li>
        ))}
      </ol>
    </figure>
  );
}
