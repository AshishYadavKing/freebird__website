import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { TransformationSlider } from "@/components/TransformationSlider";
import { getTransformations } from "@/lib/crm";

export const metadata: Metadata = { title: "Transformations", description: "Real results from real Free Bird members." };
export const revalidate = 300;

// The wall uses the gym's supplied transformation photos in /public/images/transformations.
// Member stories below come from the CRM (Marketing → Stories), once staff approve a story
// and record the member's permission to show it on the website.

const STATS: [string, string][] = [
  ["3,000+", "Member transformations"],
  ["16 yrs", "Coaching experience"],
  ["2", "Clubs across Peel"],
  ["12–90", "Ages we've trained"],
];

export default async function TransformationsPage() {
  const stories = await getTransformations();

  return (
    <>
      <section className="pt-16 md:pt-20">
        <TransformationSlider />
      </section>

      {/* Credibility stats */}
      <section className="container-site pt-16">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[18px] border border-line bg-line shadow-[var(--shadow-lift)] lg:grid-cols-4">
          {STATS.map(([v, l]) => (
            <div key={l} className="bg-white px-6 py-7 text-center">
              <dt className="sr-only">{l}</dt>
              <dd className="font-display text-4xl font-extrabold leading-none text-fire sm:text-5xl">{v}</dd>
              <dd className="mt-2 text-sm text-muted">{l}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Real member stories from the CRM */}
      {stories.length > 0 && (
        <section className="container-site pt-16" aria-label="Member stories">
          <div className="mb-8 flex flex-col items-center gap-2 text-center">
            <p className="eyebrow text-ember">In their words</p>
            <h2 className="h-section">Real members. Real plans. Real results.</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {stories.map((s) => (
              <article key={s.id} className="card flex flex-col gap-4 !p-4">
                <div className="grid grid-cols-2 gap-2">
                  {([["Before", s.before_url], ["After", s.after_url]] as const).map(([label, src]) => (
                    <div key={label} className="relative aspect-[3/4] overflow-hidden rounded-[14px] bg-mist">
                      {src && (
                        <Image src={src} alt={`${s.name}, ${label.toLowerCase()}`} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
                      )}
                      <span className="absolute left-2 top-2 rounded-md bg-ink/70 px-2 py-0.5 text-xs font-bold text-white">{label}</span>
                    </div>
                  ))}
                </div>
                <div className="flex flex-col gap-1.5 px-1 pb-1">
                  <h3 className="text-xl font-bold">{s.title}</h3>
                  <p className="text-sm text-muted">
                    {s.name}
                    {s.weeks ? ` · ${s.weeks} weeks` : ""}
                  </p>
                  <p className="whitespace-pre-line text-[15px] text-ink-soft">{s.story}</p>
                  <p className="text-sm text-subtle">Individual results vary.</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="mt-16 border-t border-line bg-mist">
        <div className="container-site flex flex-col items-center gap-5 py-16 text-center">
          <h2 className="h-section">Your transformation starts with one conversation.</h2>
          <p className="lead max-w-xl text-muted">A free consult, a plan built around your body and your food, and a coach who checks in every week.</p>
          <Link href="/personal-training#consult" className="btn-primary">Book your free consultation →</Link>
          <p className="text-sm text-subtle">Individual results vary and depend on consistency with training and nutrition.</p>
        </div>
      </section>
    </>
  );
}
