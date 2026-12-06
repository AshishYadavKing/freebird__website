import type { Metadata } from "next";
import Link from "next/link";
import { AgreementSign } from "@/components/join/AgreementSign";

export const metadata: Metadata = { title: "Sign your membership agreement", robots: { index: false, follow: false } };

/** Private link for members who joined in the app: read and sign the membership agreement. */
export default async function AgreementPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const valid = /^[A-Za-z0-9]{32,64}$/.test(token);

  return (
    <section className="container-site py-16 sm:py-20">
      {valid ? (
        <AgreementSign token={token} />
      ) : (
        <div className="flex flex-col items-start gap-5">
          <h1 className="h-display text-5xl">We couldn’t open this agreement</h1>
          <p className="text-lg text-ink-soft">Please use the link from your email, or contact the club for a new one.</p>
          <Link href="/contact" className="btn-primary">Contact the club</Link>
        </div>
      )}
    </section>
  );
}
