"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

// 58 transformation photos supplied by the gym. Files live in
// /public/images/transformations/transformation-01.jpg … transformation-58.jpg
const PHOTOS = Array.from({ length: 58 }, (_, i) => {
  const n = String(i + 1).padStart(2, "0");
  return `/images/transformations/transformation-${n}.jpg`;
});

export function TransformationSlider() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  const scrollByCard = useCallback((dir: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>("[data-card]");
    const step = card ? card.offsetWidth + 16 : track.clientWidth * 0.8;
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
    if (dir === 1 && atEnd) {
      track.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      track.scrollBy({ left: step * dir, behavior: "smooth" });
    }
  }, []);

  // Auto-advance every 3.5s unless the user is hovering/interacting.
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => scrollByCard(1), 3500);
    return () => clearInterval(id);
  }, [paused, scrollByCard]);

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
    >
      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Member transformation photos"
      >
        {PHOTOS.map((src, i) => (
          <figure
            key={src}
            data-card
            className="relative aspect-[3/4] w-[240px] shrink-0 snap-start overflow-hidden rounded-[18px] bg-mist md:w-[300px]"
          >
            <Image
              src={src}
              alt={`Free Bird member transformation ${i + 1}`}
              fill
              sizes="(min-width: 768px) 300px, 240px"
              className="object-cover"
              loading={i < 3 ? "eager" : "lazy"}
            />
          </figure>
        ))}
      </div>

      <button
        type="button"
        onClick={() => scrollByCard(-1)}
        aria-label="Previous transformations"
        className="absolute left-2 top-1/2 hidden -translate-y-1/2 items-center justify-center rounded-full border-2 border-ink bg-white/90 p-3 text-ink shadow-[var(--shadow-lift)] hover:bg-mist md:flex"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <button
        type="button"
        onClick={() => scrollByCard(1)}
        aria-label="Next transformations"
        className="absolute right-2 top-1/2 hidden -translate-y-1/2 items-center justify-center rounded-full border-2 border-ink bg-white/90 p-3 text-ink shadow-[var(--shadow-lift)] hover:bg-mist md:flex"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>

      <p className="mt-3 text-center text-sm text-subtle">Individual results vary.</p>
    </div>
  );
}
