import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ClubCard } from "@/components/ClubCard";
import { PageHero } from "@/components/PageHero";
import { CLUBS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Location — Mississauga",
  description: "Free Bird Gym: 24/7 gym at U100, 1331 Crestlawn Dr, Mississauga, near Dixie & Eglinton.",
};

export default function LocationsPage() {
  return (
    <>
      <PageHero eyebrow="Location" title={CLUBS.length > 1 ? "Find your club" : "Find us"}>
        {CLUBS.length > 1 ? "One membership app across both clubs. Pick your home club when you join." : "Our 24/7 club in Mississauga, near Dixie & Eglinton Ave E."}
      </PageHero>
      <section className="container-site grid gap-5 py-16 md:grid-cols-2">
        {CLUBS.map((c) => <ClubCard key={c.slug} club={c} />)}
        {CLUBS.length === 1 && (
          <Image src="/images/gym-floor.webp" alt="The Free Bird Mississauga gym floor" width={640} height={480} className="h-full min-h-64 w-full rounded-[20px] object-cover" />
        )}
      </section>
      <section className="container-site pb-20">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-ink p-8 text-ink-text">
          <h2 className="h-display text-4xl">{CLUBS.length > 1 ? "Not sure which club?" : "Come see it for yourself"}</h2>
          <Link href="/free-pass" className="btn-primary">Try Mississauga free for 3 days</Link>
        </div>
      </section>
    </>
  );
}
