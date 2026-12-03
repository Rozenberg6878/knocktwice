import Link from 'next/link';
import type { Metadata } from 'next';
import { business } from '@/config/business';
import { Suspense } from 'react';
import { Eyebrow } from '@/components/ui';
import { NotSentReason } from './NotSentReason';

export const metadata: Metadata = { title: 'Request not sent', robots: { index: false, follow: false } };

export default function NotSent() {
  return (
    <section className="wrap max-w-3xl py-24">
      <Eyebrow>Estimate request</Eyebrow>
      <h1 className="mt-5 text-[2.6rem]">Your request was not sent</h1>
      <Suspense fallback={<p className="mt-5 text-[1.15rem]">Your request could not be sent.</p>}>
        <NotSentReason />
      </Suspense>
      <p className="mt-4">
        Please email us at{' '}
        <a className="link font-bold" href={`mailto:${business.email}`}>
          {business.email}
        </a>{' '}
        with what you need and where you live, or{' '}
        <Link href="/request-an-estimate" className="link">
          try the form again
        </Link>
        .
      </p>
    </section>
  );
}
