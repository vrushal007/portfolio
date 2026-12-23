"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const QUESTION = "What is the address on my Aadhaar card?";
const REPLY = "The address on your Aadhaar card is Flat 12, Sample Society, Ahmedabad, Gujarat.".split(" ");
const WAIT_MS = 3500; // "3 to 4 seconds" earlier
const FIRST_MS = 20; // "about 20 ms" now
const WORD_MS = 160;

/** Replays the wait before and after streaming, in real time. The full text is there without JavaScript. */
export default function StreamDemo() {
  const ref = useRef<HTMLElement>(null);
  const timer = useRef<number>(0);
  const [elapsed, setElapsed] = useState(Infinity);

  const play = useCallback(() => {
    clearInterval(timer.current);
    const start = performance.now();
    setElapsed(0);
    timer.current = window.setInterval(() => {
      const ms = performance.now() - start;
      setElapsed(ms > WAIT_MS ? Infinity : ms);
      if (ms > WAIT_MS) clearInterval(timer.current);
    }, 40);
  }, []);

  useEffect(() => {
    const stop = () => clearInterval(timer.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return stop;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        play();
      },
      { threshold: 0.6 }
    );
    seen.observe(ref.current!);
    return () => {
      seen.disconnect();
      stop();
    };
  }, [play]);

  const waiting = elapsed < WAIT_MS;
  return (
    <figure className="stream-demo" ref={ref}>
      <div className="stream-phones" aria-hidden>
        <div className="stream-lane">
          <strong>Earlier</strong>
          <span className="stream-time">{waiting ? `${(elapsed / 1000).toFixed(1)} s` : "3 to 4 s"}</span>
          <span className="stream-note">to the first words</span>
          <div className="stream-phone">
            <p className="stream-question">{QUESTION}</p>
            <p className="stream-reply">
              {waiting && (
                <span className="stream-dots">
                  <i />
                  <i />
                  <i />
                </span>
              )}
              <span className={waiting ? "hidden" : undefined}>{REPLY.join(" ")}</span>
            </p>
          </div>
        </div>
        <div className="stream-lane stream-now">
          <strong>Now</strong>
          <span className="stream-time">~20 ms</span>
          <span className="stream-note">to the first words</span>
          <div className="stream-phone">
            <p className="stream-question">{QUESTION}</p>
            <p className="stream-reply">
              {REPLY.map((word, i) => (
                <span key={i} className={elapsed < FIRST_MS + i * WORD_MS ? "hidden" : undefined}>
                  {word}{" "}
                </span>
              ))}
            </p>
          </div>
        </div>
      </div>
      <figcaption>
        Earlier, the server waited for the whole reply, so it took 3 to 4 seconds to show anything. Now it sends each piece as
        soon as the LLM writes it, and the first one takes about 20 ms. This is a simulation with sample text.
      </figcaption>
      <button type="button" className="btn btn-small" onClick={play}>
        Ask again
      </button>
    </figure>
  );
}
