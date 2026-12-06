/** The membership agreement as the CRM renders it (shared by /join and /agreement/[token]). */
export type Agreement = {
  title: string;
  statutory_notice: string | null;
  facts: [string, string][];
  sections: { key: string; number: number; heading: string; body: string }[];
  contact: { legal_name: string; address: string; email: string; phone: string } | null;
};

export function AgreementText({ agreement }: { agreement: Agreement }) {
  return (
    <>
      {agreement.statutory_notice && <p className="rounded-xl border-2 border-ink bg-mist p-4 text-sm font-bold">{agreement.statutory_notice}</p>}

      <div className="max-h-[60vh] overflow-y-auto rounded-2xl border border-line p-6" tabIndex={0} aria-label="Agreement text">
        <dl className="mb-6 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-[200px_1fr]">
          {agreement.facts.map(([k, v]) => (
            <div key={k} className="contents"><dt className="font-semibold text-muted">{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        {agreement.sections.map((s) => (
          <section key={s.key} className="mb-5">
            <h2 className="mb-2 font-bold">{s.number}. {s.heading}</h2>
            <p className="whitespace-pre-line text-[15px] text-ink-soft">{s.body}</p>
          </section>
        ))}
        {agreement.contact && (
          <p className="text-sm text-muted">Cancellation contact: {agreement.contact.legal_name}, {agreement.contact.address} · {agreement.contact.email} · {agreement.contact.phone}</p>
        )}
      </div>
    </>
  );
}
