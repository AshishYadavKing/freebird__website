import Link from "next/link";
import type { Plan, PlanPrice } from "@/lib/crm";
import { money } from "@/lib/format";
import { fullPlanLabel } from "@/lib/plans";

export type PlanTier = { plan: Plan; price: PlanPrice };

/** A $0 one-time pass (the free 3-day pass). It is claimed with the free pass form, never through /join. */
export function isFreePass(p: PlanPrice): boolean {
  return p.billing_cycle === "one-time" && p.price <= 0 && p.initiation_fee <= 0;
}

/**
 * Every sellable (plan, price) pair, popular first, then cheapest. Other $0 prices are
 * products still waiting for a price, so they stay hidden. With `freePasses`, $0 passes
 * are listed last (only where the card can send people to the free pass form).
 */
export function tiersOf(plans: Plan[] = [], { freePasses = false } = {}): PlanTier[] {
  const all = plans.flatMap((plan) => plan.prices.map((price) => ({ plan, price })));
  const paid = all
    .filter(({ price }) => price.price > 0 || price.initiation_fee > 0)
    .sort((a, b) => Number(b.plan.is_popular) - Number(a.plan.is_popular) || a.price.price - b.price.price);
  return freePasses ? [...paid, ...all.filter(({ price }) => isFreePass(price))] : paid;
}

/** Fixes text typed with Caps Lock on in the CRM ("mISSISSAUGA GYM" → "Mississauga gym"). */
export function tidyText(t: string): string {
  const s = t.trim();
  if (!/^[a-z][^a-z]*[A-Z]/.test(s) || /[a-z].*[a-z]/.test(s.slice(1))) return s;
  return s.replace(/[a-zA-Z]/g, (c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()));
}

function terms(p: PlanPrice): string[] {
  const out: string[] = [];
  if (p.initiation_fee > 0) out.push(`${money(p.initiation_fee)} initiation fee`);
  else out.push("No initiation fee");
  if (p.has_commitment) out.push(`${p.commitment_months ?? 12}-month commitment`);
  else if (p.billing_cycle !== "one-time") out.push("No long-term contract");
  if (p.total_sessions) out.push(`${p.total_sessions} personal-training sessions`);
  return out;
}

export function PlanCard({ tier, branchId, featured = false }: { tier: PlanTier; branchId: number; featured?: boolean }) {
  const { plan, price } = tier;
  const label = fullPlanLabel(plan.name, price);
  const features = plan.features.slice(0, 4);
  const free = isFreePass(price);
  const href = free ? "/free-pass" : `/join?club=${branchId}&plan=${plan.id}&price=${price.id}`;

  return (
    <article className={`relative flex flex-col gap-5 lift ${featured ? "card-dark" : "card"}`}>
      {featured && (
        <span className="absolute -top-3.5 left-6 rounded-full bg-fire px-3 py-1 text-xs font-extrabold uppercase tracking-[0.08em] text-ink">
          Most popular
        </span>
      )}
      <h3 className={`text-sm font-semibold uppercase tracking-[0.08em] ${featured ? "text-ink-muted" : "text-muted"}`}>{label}</h3>
      <p className="flex items-baseline gap-1.5">
        <span className="font-display text-6xl font-extrabold leading-none">{money(price.price)}</span>
        <span className={featured ? "text-ink-muted" : "text-muted"}>{free ? "free, no payment needed" : `${price.billing_label} + tax`}</span>
      </p>
      <ul className={`flex flex-col gap-2 ${featured ? "text-[#C9D0DC]" : "text-ink-soft"}`}>
        {features.map((f) => <li key={f.name} className="flex gap-2"><Check />{tidyText(f.name)}</li>)}
        {terms(price).map((t) => <li key={t} className="flex gap-2"><Check />{t}</li>)}
      </ul>
      <Link href={href} className={`mt-auto w-full ${featured ? "btn-primary" : "btn-secondary"}`}>
        {free ? "Claim free pass" : `Choose ${plan.name}`}
      </Link>
    </article>
  );
}

function Check() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="mt-0.5 shrink-0 text-fire">
      <path d="M5 12l5 5 9-10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
