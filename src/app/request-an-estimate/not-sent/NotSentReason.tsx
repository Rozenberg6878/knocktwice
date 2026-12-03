'use client';

import { useSearchParams } from 'next/navigation';

const messages: Record<string, string> = {
  invalid: 'Some answers were missing or not in the expected format, so nothing was sent. Please go back and check the form.',
  rate_limited: 'We received several requests from your connection in a short time. Please wait a few minutes and try again.',
  delivery_unavailable: 'Online requests aren’t available right now, so nothing was sent.',
  delivery_failed: 'Something went wrong while sending, so we can’t confirm we received your request.',
};

export function NotSentReason() {
  const reason = useSearchParams().get('reason');
  return <p className="mt-5 text-[1.15rem]">{(reason && messages[reason]) || 'Your request could not be sent.'}</p>;
}
