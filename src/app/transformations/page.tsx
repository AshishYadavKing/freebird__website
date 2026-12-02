import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { getTransformations } from "@/lib/crm";

export const metadata: Metadata = { title: "Transformations", description: "Real results from Free Bird members." };
export const revalidate = 300;

// Gym photos already on the site. Member stories below come from the CRM (Marketing → Stories),
// once staff approve a story and record the member's permission to show it on the website.
const PHOTOS: { img: string; alt: string }[] = [
  { img: "/images/transformation-1.webp", alt: "Member before-and-after transformation, front, side and back views" },
  { img: "/images/transformation-2.webp", alt: "Member before-and-after transformation" },
];

export default async function TransformationsPage() {
  const stories = await getTransformations();

  return (
    <>
      <PageHero eyebrow="Real transformations" title="We deliver what we promise">
        Dedication from our members. A plan and a coach from us.
      </PageHero>

      {stories.length > 0 && (
        <section className="container-site grid gap-6 pt-16 md:grid-cols-2" aria-label="Member stories">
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
                <h2 className="text-xl font-bold">{s.title}</h2>
                <p className="text-sm text-muted">
                  {s.name}
                  {s.weeks ? ` · ${s.weeks} weeks` : ""}
                </p>
                <p className="whitespace-pre-line text-[15px] text-ink-soft">{s.story}</p>
                <p className="text-sm text-subtle">Individual results vary.</p>
              </div>
            </article>
          ))}
        </section>
      )}

      <section className="container-site grid gap-6 py-16 md:grid-cols-2">
        {PHOTOS.map((s) => (
          <figure key={s.img} className="card !p-4">
            <Image src={s.img} alt={s.alt} width={640} height={640} className="w-full rounded-[14px] object-cover" />
            <figcaption className="mt-3 text-sm text-muted">Individual results vary.</figcaption>
          </figure>
        ))}
      </section>
      <section className="container-site pb-20">
        <Link href="/personal-training#consult" className="btn-primary">Start your transformation</Link>
      </section>
    </>
  );
}
