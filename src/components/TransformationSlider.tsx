"use client";

import { useCallback, useEffect, useState } from "react";

// 58 transformation photos supplied by the gym. Files live in
// /public/images/transformations/transformation-01.jpg … transformation-58.jpg
const PHOTOS = Array.from({ length: 58 }, (_, i) => {
  const n = String(i + 1).padStart(2, "0");
  return `/images/transformations/transformation-${n}.jpg`;
});

// Split across three rows that scroll in alternating directions.
const ROWS: { photos: string[]; dir: "left" | "right"; speed: number }[] = [
  { photos: PHOTOS.slice(0, 20), dir: "left", speed: 62 },
  { photos: PHOTOS.slice(20, 39), dir: "right", speed: 78 },
  { photos: PHOTOS.slice(39, 58), dir: "left", speed: 70 },
];

export function TransformationSlider() {
  const [active, setActive] = useState<number | null>(null);

  const close = useCallback(() => setActive(null), []);

  // Close the lightbox on Escape, and lock background scroll while open.
  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") setActive((i) => (i === null ? i : (i + 1) % PHOTOS.length));
      if (e.key === "ArrowLeft") setActive((i) => (i === null ? i : (i - 1 + PHOTOS.length) % PHOTOS.length));
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [active, close]);

  return (
    <div>
      {/* Heading */}
      <div className="container-site flex flex-col items-center gap-4 text-center">
        <p className="eyebrow text-ember">3,000+ transformations and counting</p>
        <h2 className="font-display text-4xl font-extrabold uppercase leading-[0.95] tracking-tight sm:text-5xl md:text-6xl">
          Don&apos;t take our word for it.
          <br />
          <span className="text-fire">See the results.</span>
        </h2>
        <p className="lead max-w-2xl text-muted">
          Every photo is a real Free Bird member — busy parents, new moms, students, shift workers and
          grandparents. Tap any photo to see it full size.
        </p>
      </div>

      {/* Marquee rows */}
      <div className="mt-10 flex flex-col gap-3 overflow-hidden">
        {ROWS.map((row, r) => (
          <div key={r} className="marquee-row group relative overflow-hidden">
            <div
              className={`marquee-track marquee-${row.dir} flex w-max gap-3`}
              style={{ ["--speed" as string]: `${row.speed}s` }}
            >
              {[...row.photos, ...row.photos].map((src, i) => {
                const idx = PHOTOS.indexOf(src);
                return (
                  <button
                    key={`${src}-${i}`}
                    type="button"
                    onClick={() => setActive(idx)}
                    aria-label={`View transformation ${idx + 1} full size`}
                    className="relative h-56 shrink-0 overflow-hidden rounded-[14px] bg-mist outline-none ring-fire transition focus-visible:ring-4 md:h-72"
                  >
                    {/* Plain img keeps each photo's natural width and avoids cropping before/after collages. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`Free Bird member transformation ${idx + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-auto object-cover transition duration-300 group-hover:brightness-[0.97] hover:!brightness-100"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <p className="mt-5 text-center text-sm text-subtle">Individual results vary.</p>

      {/* Lightbox */}
      {active !== null && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/92 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Transformation photo"
          onClick={close}
        >
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={PHOTOS[active]}
            alt={`Free Bird member transformation ${active + 1}`}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[92vw] rounded-[14px] object-contain shadow-[var(--shadow-lift)]"
          />
        </div>
      )}

      <style>{`
        .marquee-track { animation-duration: var(--speed, 60s); animation-timing-function: linear; animation-iteration-count: infinite; }
        .marquee-left { animation-name: fb-marquee-left; }
        .marquee-right { animation-name: fb-marquee-right; }
        .marquee-row:hover .marquee-track { animation-play-state: paused; }
        @keyframes fb-marquee-left { from { transform: translateX(0); } to { transform: translateX(calc(-50% - 6px)); } }
        @keyframes fb-marquee-right { from { transform: translateX(calc(-50% - 6px)); } to { transform: translateX(0); } }
        @media (prefers-reduced-motion: reduce) {
          .marquee-track { animation: none; }
          .marquee-row { overflow-x: auto; }
        }
      `}</style>
    </div>
  );
}
