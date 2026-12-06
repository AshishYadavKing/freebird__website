"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { FormAlert, TextField } from "@/components/forms/Fields";
import { getJson, postJson } from "@/lib/client-api";
import { money } from "@/lib/format";
import { AgreementText, type Agreement } from "./AgreementText";
import { SignaturePad } from "./SignaturePad";

type Pending = {
  status: "pending";
  first_name: string;
  plan: { name: string; tier_name: string };
  paid: { total: number; on: string | null; line_items: { label: string; amount: number }[] };
  recurring: boolean;
  /** "date of birth", "address" — asked before the agreement when the app account lacks them. */
  missing_details: string[];
  requires_guardian: boolean;
  adult_age: number;
  agreement: Agreement | null;
};
type Page = Pending | { status: "signed" | "cancelled"; signed_at?: string | null };

/**
 * Members who joined and paid in the app sign their membership agreement here, from the
 * link emailed and pushed to them. Same agreement and signature pad as /join.
 */
export function AgreementSign({ token }: { token: string }) {
  const [page, setPage] = useState<Page | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    getJson<Page>(`agreements/${token}`).then((res) => {
      if (res.ok && res.data) setPage(res.data);
      else setError(res.message);
    });
  }, [token]);

  if (error && !page) {
    return (
      <div className="flex flex-col items-start gap-5">
        <h1 className="h-display text-5xl">We couldn’t open this agreement</h1>
        <p className="text-lg text-ink-soft">{error}</p>
        <Link href="/contact" className="btn-primary">Contact the club</Link>
      </div>
    );
  }
  if (!page) return <p className="text-ink-soft" role="status">Loading your agreement…</p>;

  if (done || page.status === "signed") {
    return (
      <div className="flex flex-col items-start gap-5">
        <h1 className="h-display text-5xl">{done ? "Thank you — you’re all set" : "This agreement is signed"}</h1>
        <p className="max-w-2xl text-lg text-ink-soft">
          {done
            ? "Your signed membership agreement is on its way to your email as a PDF. Keep it for your records."
            : "Your signed copy was emailed to you. If you can’t find it, contact the club and we’ll send it again."}
        </p>
        <Link href="/" className="btn-primary">Go to the website</Link>
      </div>
    );
  }
  if (page.status !== "pending") {
    return (
      <div className="flex flex-col items-start gap-5">
        <h1 className="h-display text-5xl">This link is no longer active</h1>
        <p className="text-lg text-ink-soft">Please contact the club if you have questions about your membership.</p>
        <Link href="/contact" className="btn-primary">Contact the club</Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <p className="text-sm font-bold uppercase tracking-wider text-fire">One last step</p>
        <h1 className="h-display text-5xl">Hi {page.first_name}, please sign your agreement</h1>
        <p className="max-w-2xl text-lg text-ink-soft">
          Thanks for joining in the app. Your <strong>{page.plan.name}</strong> ({page.plan.tier_name}) is paid
          {page.paid.on ? ` (${new Date(page.paid.on + "T12:00:00").toLocaleDateString("en-CA", { month: "long", day: "numeric", year: "numeric" })})` : ""}.
          Read your membership agreement below and sign it — it takes a couple of minutes.
        </p>
        <PaidSummary paid={page.paid} />
      </header>

      {page.missing_details.length > 0 || !page.agreement ? (
        <DetailsForm token={token} missing={page.missing_details} adultAge={page.adult_age} onSaved={setPage} />
      ) : (
        <SignForm token={token} page={page} agreement={page.agreement} onSigned={() => { setDone(true); window.scrollTo({ top: 0 }); }} />
      )}
    </div>
  );
}

function PaidSummary({ paid }: { paid: Pending["paid"] }) {
  return (
    <dl className="grid max-w-md gap-1 rounded-2xl border border-line p-4 text-sm">
      {paid.line_items.map((l) => (
        <div key={l.label} className="flex justify-between gap-4"><dt className="text-muted">{l.label}</dt><dd>{money(l.amount, { cents: true })}</dd></div>
      ))}
      <div className="mt-1 flex justify-between gap-4 border-t border-line pt-2 font-bold"><dt>Paid in the app</dt><dd>{money(paid.total, { cents: true })}</dd></div>
    </dl>
  );
}

/** The agreement needs a date of birth (and address); the app account may not have them yet. */
function DetailsForm({ token, missing, adultAge, onSaved }: {
  token: string; missing: string[]; adultAge: number; onSaved: (p: Page) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const needsDob = missing.includes("date of birth");
  const needsAddress = missing.includes("address");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    const res = await postJson<Page>(`agreements/${token}/details`, Object.fromEntries(form.entries()));
    setBusy(false);
    setErrors(res.errors);
    if (res.ok && res.data) onSaved(res.data);
    else setError(res.message);
  }

  return (
    <form onSubmit={submit} className="flex max-w-xl flex-col gap-4 rounded-2xl border border-line p-6">
      <h2 className="text-xl font-bold">First, a few details for your agreement</h2>
      <p className="text-sm text-ink-soft">These go into your membership agreement. Members under {adultAge} also need a parent or guardian to sign.</p>
      {needsDob && <TextField label="Date of birth" name="dob" type="date" required max={new Date().toISOString().slice(0, 10)} error={errors.dob} />}
      {needsAddress && (
        <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
          <TextField label="Street address" name="address" required autoComplete="street-address" error={errors.address} />
          <TextField label="Postal code" name="zip_code" autoComplete="postal-code" error={errors.zip_code} />
        </div>
      )}
      {error && <FormAlert kind="error">{error}</FormAlert>}
      <button type="submit" className="btn-primary self-start" disabled={busy}>{busy ? "Saving…" : "Continue to the agreement"}</button>
    </form>
  );
}

function SignForm({ token, page, agreement, onSigned }: {
  token: string; page: Pending; agreement: Agreement; onSigned: () => void;
}) {
  const [accepted, setAccepted] = useState(false);
  const [signature, setSignature] = useState<string | null>(null);
  const [guardianSig, setGuardianSig] = useState<string | null>(null);
  const [guardian, setGuardian] = useState({ guardian_name: "", guardian_relationship: "", guardian_phone: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const ready = accepted && !!signature && (!page.requires_guardian || (!!guardianSig && guardian.guardian_name && guardian.guardian_relationship));

  async function sign() {
    setBusy(true);
    setError(null);
    const res = await postJson(`agreements/${token}/sign`, {
      accepted, signature: signature ?? "",
      ...(page.requires_guardian ? { ...guardian, guardian_signature: guardianSig ?? "" } : {}),
    });
    setBusy(false);
    setErrors(res.errors);
    if (res.ok) onSigned();
    else setError(res.message);
  }

  return (
    <div className="flex flex-col gap-6">
      <h2 className="h-display text-4xl">{agreement.title}</h2>
      <AgreementText agreement={agreement} />

      <SignaturePad label="Your signature" onChange={setSignature} />
      {errors.signature && <p className="field-error">{errors.signature}</p>}

      {page.requires_guardian && (
        <fieldset className="flex flex-col gap-4 rounded-2xl border border-line p-5">
          <legend className="px-1 text-sm font-bold">Parent or guardian (member is under {page.adult_age})</legend>
          <div className="grid gap-4 sm:grid-cols-3">
            <TextField label="Guardian name" name="guardian_name" required value={guardian.guardian_name} onChange={(e) => setGuardian({ ...guardian, guardian_name: e.target.value })} />
            <TextField label="Relationship" name="guardian_relationship" required value={guardian.guardian_relationship} onChange={(e) => setGuardian({ ...guardian, guardian_relationship: e.target.value })} />
            <TextField label="Phone" name="guardian_phone" type="tel" value={guardian.guardian_phone} onChange={(e) => setGuardian({ ...guardian, guardian_phone: e.target.value })} />
          </div>
          <SignaturePad label="Guardian signature" onChange={setGuardianSig} />
        </fieldset>
      )}

      <label className="flex items-start gap-3 text-[15px]">
        <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-fire" />
        <span>
          I have read and accept this agreement, including the <strong>{money(page.paid.total, { cents: true })}</strong> I paid in the app
          {page.recurring ? " and the recurring payments described above" : ""}.
        </span>
      </label>
      {errors.accepted && <p className="field-error">{errors.accepted}</p>}
      {error && <FormAlert kind="error">{error}</FormAlert>}

      <button type="button" className="btn-primary self-start !px-8 !py-4 text-lg" disabled={!ready || busy} onClick={sign}>
        {busy ? "Saving your signature…" : "Sign my agreement"}
      </button>
      <p className="text-sm text-subtle">You’ll get a PDF copy by email straight away.</p>
    </div>
  );
}
