import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Payment card", robots: { index: false } };

// Where Stripe sends members after the front desk's "add a payment card" page.
export default async function CardSavedPage({ searchParams }: { searchParams: Promise<{ cancelled?: string }> }) {
  const { cancelled } = await searchParams;

  return (
    <section className="container-site flex flex-col items-start gap-5 py-20">
      {cancelled ? (
        <>
          <h1 className="h-display text-5xl">No card was added</h1>
          <p className="lead max-w-xl">You left the secure page before saving a card, so nothing changed. If you meant to add one, ask the front desk for a new link.</p>
        </>
      ) : (
        <>
          <h1 className="h-display text-5xl">Your card is saved</h1>
          <p className="lead max-w-xl">Thanks! Your card is now on file with Free Bird. Nothing was charged. You can close this page.</p>
        </>
      )}
      <Link href="/" className="btn-secondary">Go to the Free Bird website</Link>
    </section>
  );
}
