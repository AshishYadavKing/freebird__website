"use client";

import { useEffect, useRef, useState } from "react";
import { PtIntakeForm } from "@/components/forms/ExtraForms";
import type { ClubOption } from "@/components/forms/Forms";

const OPEN_EVENT = "fb:open-pt-intake";

/** Opens the personal-training intake pop-up from anywhere on the site. */
export function openPtIntake() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

/** A button that opens the personal-training intake pop-up (usable from server components). */
export function PtIntakeButton({ className, children = "Personal training" }: { className?: string; children?: React.ReactNode }) {
  return (
    <button type="button" onClick={openPtIntake} className={className}>
      {children}
    </button>
  );
}

/**
 * The personal-training intake form in a pop-up, so visitors don't have to find the
 * form on the Training page. Opened by the header, footer and mobile bar buttons and
 * by the first-screen pop-up. Submissions go to the CRM's website inbox and the gym
 * gets an email, same as the form on the Training page.
 */
export function PtIntakeModal({ clubs }: { clubs: ClubOption[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // Built on first open only, so pages never carry a hidden second copy of the form.
  const [mounted, setMounted] = useState(false);
  const [sent, setSent] = useState(false);
  // A new key gives the next visitor on this device a fresh form after a submission.
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    const open = () => {
      setMounted(true);
      if (dialog.current && !dialog.current.open) dialog.current.showModal();
    };
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, []);

  function close() {
    dialog.current?.close();
    if (sent) {
      setSent(false);
      setFormKey((k) => k + 1);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="pt-intake-title"
      onCancel={(e) => { e.preventDefault(); close(); }}
      onClick={(e) => { if (e.target === dialog.current) close(); }}
      className="fx m-auto w-[min(720px,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[24px] p-0 text-ink shadow-2xl"
    >
      {mounted && (
        <div className="relative">
          <div className="bg-ink px-6 pb-6 pt-8 text-ink-text sm:px-8">
            <button type="button" onClick={close} aria-label="Close" className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full text-ink-muted hover:bg-white/10 hover:text-white">
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
            <p className="font-display text-sm font-bold uppercase tracking-[0.14em] text-fire-light">Free consultation</p>
            <h2 id="pt-intake-title" className="h-display mt-1 text-4xl sm:text-5xl">Personal training</h2>
            <p className="mt-3 text-[15px] text-[#C9D0DC]">Tell us about you and your goals. A coach will contact you to book your free consultation.</p>
          </div>
          <div className="px-6 py-6 sm:px-8">
            <PtIntakeForm key={formKey} clubs={clubs} onSuccess={() => setSent(true)} />
            {sent && <button type="button" onClick={close} className="btn-secondary mt-4 w-full">Done</button>}
          </div>
        </div>
      )}
    </dialog>
  );
}
