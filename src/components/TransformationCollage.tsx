"use client";

import { useState } from "react";
import { TRANSFORMATION_PHOTOS } from "@/lib/transformations";
import { TransformationLightbox } from "./TransformationLightbox";

/**
 * A group of member transformations (instead of one member's photo) for content sections.
 * Photos keep their full shape — no cropping of captions or face masking. Tap to enlarge,
 * then browse every transformation with Previous / Next.
 */
export function TransformationCollage({ photos, className = "" }: { photos: number[]; className?: string }) {
  const [active, setActive] = useState<number | null>(null);

  return (
    <div className={className}>
      <div className="columns-2 gap-3 [&>*]:mb-3">
        {photos.map((i) => (
          <button key={i} type="button" onClick={() => setActive(i)} aria-label={`View transformation ${i + 1} full size`}
            className="block w-full overflow-hidden rounded-[14px] bg-mist outline-none ring-fire transition hover:opacity-95 focus-visible:ring-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={TRANSFORMATION_PHOTOS[i]} alt={`Free Bird member transformation ${i + 1}`} loading="lazy" decoding="async" className="h-auto w-full" />
          </button>
        ))}
      </div>
      {active !== null && <TransformationLightbox index={active} onChange={setActive} onClose={() => setActive(null)} />}
    </div>
  );
}
