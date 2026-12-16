const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** "Phone or email" field: returns which one it is, or null if it's neither. */
export function contactKind(v: string): 'email' | 'phone' | null {
  const s = v.trim();
  if (EMAIL_RE.test(s)) return 'email';
  if (/^[+()\-.\s\d]{7,30}$/.test(s) && s.replace(/\D/g, '').length >= 10) return 'phone';
  return null;
}
