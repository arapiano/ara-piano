"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";

type Item = { label: string; href: string };

export default function MobileMenu({ items, ja, aboutLinks, library = false }: {
  aboutLinks?: React.ReactNode; items: Item[]; ja: boolean; library?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const id = library ? "library-mobile-nav" : "mobile-navigation";
  const button = library ? "library-menu" : "menu-button";

  useLayoutEffect(() => {
    if (!open) return;
    const panel = dialog.current!;
    const desktop = matchMedia("(min-width: 721px)");
    const close = () => setOpen(false);
    const y = window.scrollY;
    const body = document.body.style;
    const { position, top, width } = body;
    const root = document.documentElement.style;
    const overflow = root.overflow;
    root.overflow = "hidden";
    Object.assign(body, { position: "fixed", top: `-${y}px`, width: "100%" });
    panel.showModal();
    panel.querySelector("nav")!.scrollTop = 0;
    desktop.addEventListener("change", close);
    return () => {
      desktop.removeEventListener("change", close);
      panel.close();
      Object.assign(body, { position, top, width });
      root.overflow = overflow;
      window.scrollTo({ top: y, behavior: "instant" });
    };
  }, [open]);

  return <>
    <button type="button" className={button} aria-expanded={open} aria-controls={id}
      aria-label={ja ? "メニューを開く" : "Open menu"} onClick={() => setOpen(true)}>
      <span /><span />
    </button>
    <dialog ref={dialog} id={id} className="mobile-panel" aria-label={ja ? "メニュー" : "Menu"}
      onCancel={() => setOpen(false)}>
      <div className="mobile-bar">
        <span className="brand">ARA PIANO</span>
        <button type="button" className={button + " open"} aria-label={ja ? "メニューを閉じる" : "Close menu"}
          onClick={() => setOpen(false)}><span /><span /></button>
      </div>
      <nav>
        {aboutLinks && open && <details className="about-dropdown" onClick={event => {
          if ((event.target as Element).closest("a")) setOpen(false);
        }}>
          <summary>About</summary>{aboutLinks}
        </details>}
        {items.map(({ href, label }) => href.startsWith("#")
          ? <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
          : <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>)}
      </nav>
    </dialog>
  </>;
}
