"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { openPtIntake } from "@/components/PtIntakeModal";

// Pages with their own step-by-step flow keep the bottom of the screen for it.
const HIDDEN_ON = [/^\/join/, /^\/agreement/, /^\/bookings/, /^\/store\/cart/, /^\/store\/order/];

/** Phone-only bar fixed to the bottom of the screen: Personal training + Join now. */
export function MobileCtaBar() {
  const path = usePathname();
  if (HIDDEN_ON.some((r) => r.test(path))) return null;

  return (
    <>
      {/* Keeps the end of the page (footer) from sitting under the bar. */}
      <div aria-hidden="true" className="h-[calc(76px+env(safe-area-inset-bottom))] bg-ink lg:hidden" />
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_rgb(10_13_20/0.12)] backdrop-blur lg:hidden">
        <div className="mx-auto grid max-w-[560px] grid-cols-2 gap-3">
          <button type="button" onClick={openPtIntake} className="btn-dark !min-h-12 !px-3 !text-[15px]">Personal training</button>
          <Link href="/join" className="btn-primary !min-h-12 !px-3 !text-[15px]">Join now</Link>
        </div>
      </div>
    </>
  );
}
