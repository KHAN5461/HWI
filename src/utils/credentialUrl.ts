import { normalizeCredentialId } from './chapterLogic';

/**
 * Extracts a credential `id` query parameter from either `window.location.search`
 * (e.g. `?id=HWI-AIKTC-2026-001`) or a hash query (e.g. `#verify?id=HWI-AIKTC-2026-001`).
 */
export function extractCredentialIdFromUrl(
  search: string,
  hash: string
): string | null {
  if (search) {
    const searchParams = new URLSearchParams(search);
    const fromSearch = searchParams.get('id');
    if (fromSearch && fromSearch.trim()) {
      return normalizeCredentialId(fromSearch);
    }
  }

  if (hash) {
    const qIdx = hash.indexOf('?');
    if (qIdx !== -1) {
      const hashParams = new URLSearchParams(hash.slice(qIdx + 1));
      const fromHash = hashParams.get('id');
      if (fromHash && fromHash.trim()) {
        return normalizeCredentialId(fromHash);
      }
    }
  }

  return null;
}

/**
 * Builds a clean, shareable verification URL that auto-verifies on load.
 */
export function buildVerificationShareUrl(
  origin: string,
  pathname: string,
  credentialId: string
): string {
  const normalized = normalizeCredentialId(credentialId);
  const cleanOrigin = origin.replace(/\/$/, '');
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${cleanOrigin}${cleanPath}?id=${encodeURIComponent(normalized)}#verify`;
}
