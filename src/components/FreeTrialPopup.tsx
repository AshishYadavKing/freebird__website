"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FreePassForm, TRIAL_CLAIMED_KEY, type ClubOption } from "@/components/forms/Forms";
import { openPtIntake } from "@/components/PtIntakeModal";

const DISMISSED_KEY = "fb-free-trial-dismissed";
const DELAY_MS = 800;              // on the first screen, right after the page has drawn…
const SNOOZE_DAYS = 14;            // …and not again for 2 weeks after closing it
const HIDDEN_ON = [/^\/join/, /^\/agreement/, /^\/free-pass/, /^\/bookings/, /^\/privacy/, /^\/terms/, /^\/refund-policy/];

function storageGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** True when the visitor already claimed a trial or closed the pop-up recently. */
function suppressed(): boolean {
  if (storageGet(TRIAL_CLAIMED_KEY)) return true;
  const dismissed = Date.parse(storageGet(DISMISSED_KEY) ?? "");
  return Number.isFinite(dismissed) && Date.now() - dismissed < SNOOZE_DAYS * 86_400_000;
}

function snooze() {
  try {
    localStorage.setItem(DISMISSED_KEY, new Date().toISOString());
  } catch { /* ignore */ }
}

/**
 * First-screen pop-up: "15+ years of building muscle" with three choices — claim the free
 * 3-day pass (the form opens right here), book a free personal-training consultation
 * (opens the PT intake pop-up) or see memberships. Shown once per visit as the site opens,
 * or when a desktop visitor moves to leave — never on the join / agreement / free-pass /
 * legal pages, never again after a claim, and not for two weeks after it is closed.
 */
export function FreeTrialPopup({ clubs }: { clubs: ClubOption[] }) {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [view, setView] = useState<"choose" | "pass">("choose");
  const [claimed, setClaimed] = useState(false);
  // The form is only built once the pop-up opens, so pages with their own forms never
  // contain a second, hidden copy of the same fields.
  const [mounted, setMounted] = useState(false);
  const shownThisVisit = useRef(false);
  const hiddenHere = HIDDEN_ON.some((r) => r.test(path));

  useEffect(() => {
    if (hiddenHere || shownThisVisit.current || clubs.length === 0) return;

    const open = () => {
      if (shownThisVisit.current || suppressed() || !dialog.current || dialog.current.open) return;
      shownThisVisit.current = true;
      setMounted(true);
      dialog.current.showModal();
    };
    const timer = setTimeout(open, DELAY_MS);
    // Exit intent (desktop): pointer leaves through the top of the window.
    const onLeave = (e: MouseEvent) => { if (e.clientY <= 0 && !e.relatedTarget) open(); };
    document.addEventListener("mouseout", onLeave);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("mouseout", onLeave);
    };
  }, [hiddenHere, clubs.length]);

  function close() {
    if (!claimed) snooze();
    dialog.current?.close();
  }

  function startPersonalTraining() {
    close();
    openPtIntake();
  }

  if (hiddenHere && !mounted) return null;

  return (
    <dialog
      ref={dialog}
      aria-labelledby="trial-title"
      onCancel={(e) => { e.preventDefault(); close(); }}
      onClick={(e) => { if (e.target === dialog.current) close(); }}
      className="fx m-auto w-[min(640px,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[24px] p-0 text-ink shadow-2xl"
    >
      {mounted && (
      <div className="relative">
        <button type="button" onClick={close} aria-label="Close" className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full text-ink-muted hover:bg-white/10 hover:text-white">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>

        {view === "choose" ? (
          <div className="relative overflow-hidden bg-ink text-ink-text">
            <Image src="/images/gym-floor.webp" alt="" fill sizes="640px" className="object-cover opacity-40" />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink via-ink/85 to-ink/40" />
            <div className="relative px-6 pb-8 pt-14 sm:px-10 sm:pb-10 sm:pt-16">
              <h2 id="trial-title" className="h-display text-[2.75rem] sm:text-6xl">15+ years of building muscle</h2>
              <p className="h-display mt-2 text-3xl text-fire sm:text-4xl">Fly with high spirits.</p>

              <div className="mt-8 grid gap-3">
                <button type="button" onClick={() => setView("pass")} className="btn-primary w-full !min-h-14 text-lg">
                  Claim your free 3-day pass
                </button>
                <button type="button" onClick={startPersonalTraining} className="btn-light w-full !min-h-14 flex-col !gap-0.5 !py-2.5 text-center leading-tight">
                  <span>Looking for Personal Training?</span>
                  <span className="text-sm font-semibold text-ember">Start with a FREE Consultation</span>
                </button>
                <Link href="/memberships" onClick={close}
                  className="inline-flex min-h-12 items-center justify-center rounded-[var(--radius-button)] border-2 border-white/35 px-5 py-3 font-bold text-white transition hover:border-white hover:bg-white/10">
                  See memberships
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="bg-ink px-6 pb-6 pt-8 text-ink-text sm:px-8">
              <p className="font-display text-sm font-bold uppercase tracking-[0.14em] text-fire-light">Limited to one per person</p>
              <h2 id="trial-title" className="h-display mt-1 text-4xl sm:text-5xl">Try Free Bird free for 3 days</h2>
              <ul className="mt-4 grid gap-1.5 text-[15px] text-[#C9D0DC] sm:grid-cols-3">
                <li>✓ No payment needed</li>
                <li>✓ Mississauga or Brampton</li>
                <li>✓ $0 initiation if you join</li>
              </ul>
            </div>
            <div className="px-6 py-6 sm:px-8">
              <FreePassForm clubs={clubs} onSuccess={() => setClaimed(true)} />
              {claimed ? (
                <button type="button" onClick={close} className="btn-secondary mt-4 w-full">Done</button>
              ) : (
                <button type="button" onClick={() => setView("choose")} className="mt-4 w-full text-center text-sm font-semibold text-muted underline-offset-2 hover:underline">← Back</button>
              )}
            </div>
          </>
        )}
      </div>
      )}
    </dialog>
  );
}
