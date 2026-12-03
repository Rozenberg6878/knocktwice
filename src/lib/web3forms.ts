import { integrations } from '@/config/integrations';

/** Sends a message to the business inbox via Web3Forms. Resolves true only when the service confirms. */
export async function sendViaWeb3Forms(subject: string, fields: Record<string, string>): Promise<boolean> {
  if (!integrations.web3formsKey) return false;
  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: integrations.web3formsKey, subject, from_name: 'knocktwice.ca', ...fields }),
    });
    const data = (await res.json().catch(() => ({}))) as { success?: boolean };
    return res.ok && data.success === true;
  } catch {
    return false;
  }
}
