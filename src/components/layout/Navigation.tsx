"use client";

import { useRef } from "react";
import { profile } from "@/data/profile";

export default function Navigation() {
  const menuRef = useRef<HTMLDialogElement>(null);
  const closeMenu = () => menuRef.current?.close();

  return (
    <header className="site-header">
      <a href="/#hero" className="logo" aria-label="Vrushal Patel, back to top">
        VP{"//"}
      </a>

      <nav className="desktop-nav" aria-label="Main">
        {profile.nav.map(({ label, id }) => (
          <a key={id} href={`/#${id}`}>
            {label}
          </a>
        ))}
      </nav>

      <div className="header-actions">
        <a className="btn btn-small" href={profile.resumes.general} download>
          Resume
        </a>
        <button
          type="button"
          className="menu-button"
          aria-haspopup="dialog"
          onClick={() => menuRef.current?.showModal()}
        >
          Menu
        </button>
      </div>

      {/* A native modal dialog traps focus, closes on Escape and sits above everything. */}
      <dialog ref={menuRef} className="mobile-menu" aria-label="Menu" data-lenis-prevent>
        <button type="button" className="menu-button" onClick={closeMenu}>
          Close
        </button>
        <nav aria-label="Mobile">
          {profile.nav.map(({ label, id }) => (
            <a key={id} href={`/#${id}`} onClick={closeMenu}>
              {label}
            </a>
          ))}
        </nav>
      </dialog>
    </header>
  );
}
