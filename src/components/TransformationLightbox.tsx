"use client";

import { useEffect } from "react";
import { TRANSFORMATION_PHOTOS } from "@/lib/transformations";

/** Full-size transformation photo with Previous / Next (buttons, arrow keys) and Esc to close. */
export function TransformationLightbox({ index, onChange, onClose }: { index: number; onChange: (i: number) => void; onClose: () => void }) {
  const count = TRANSFORMATION_PHOTOS.length;
  const prev = () => onChange((index - 1 + count) % count);
  const next = () => onChange((index + 1) % count);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onChange((index + 1) % count);
      if (e.key === "ArrowLeft") onChange((index - 1 + count) % count);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, count, onChange, onClose]);

  const arrow = "absolute top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/92 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Transformation photo" onClick={onClose}>
      <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>
      </button>
      <button type="button" onClick={(e) => { e.stopPropagation(); prev(); }} aria-label="Previous photo" className={`${arrow} left-3 sm:left-6`}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={TRANSFORMATION_PHOTOS[index]} alt={`Free Bird member transformation ${index + 1}`} onClick={(e) => e.stopPropagation()}
        className="max-h-[82vh] max-w-[80vw] rounded-[14px] object-contain shadow-[var(--shadow-lift)]" />
      <button type="button" onClick={(e) => { e.stopPropagation(); next(); }} aria-label="Next photo" className={`${arrow} right-3 sm:right-6`}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <p className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-3 py-1 text-sm text-white/80">{index + 1} / {count}</p>
    </div>
  );
}
