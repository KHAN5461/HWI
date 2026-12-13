import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTER_DATA } from '../data/chapterData';
import { filterResources } from './chapterLogic';
import {
  buildVerificationShareUrl,
  extractCredentialIdFromUrl,
} from './credentialUrl';
import { encodeNetlifyForm, submitNetlifyForm } from './netlifyForms';

test('resources preserve static KIT-01 through KIT-05 codes even when filtered', () => {
  const allCodes = CHAPTER_DATA.resources.map((r) => r.code);
  assert.deepEqual(allCodes, ['KIT-01', 'KIT-02', 'KIT-03', 'KIT-04', 'KIT-05']);

  const aiOnly = filterResources(CHAPTER_DATA.resources, 'AI & Agents', 'All');
  assert.equal(aiOnly.length, 1);
  assert.equal(aiOnly[0].code, 'KIT-03');

  const pitchOnly = filterResources(CHAPTER_DATA.resources, 'Pitch & Demo Kits', 'All');
  assert.equal(pitchOnly.length, 1);
  assert.equal(pitchOnly[0].code, 'KIT-05');
});

test('every chapter event carries an uppercase trackTag', () => {
  for (const ev of CHAPTER_DATA.events) {
    assert.ok(ev.trackTag.length > 0);
    assert.equal(ev.trackTag, ev.trackTag.toUpperCase());
  }
});

test('extractCredentialIdFromUrl reads query param from search or hash and normalizes', () => {
  assert.equal(
    extractCredentialIdFromUrl('?id=hwi-aiktc-2026-001', '#verify'),
    'HWI-AIKTC-2026-001'
  );
  assert.equal(
    extractCredentialIdFromUrl('', '#verify?id=HWI-AIKTC-2026-005'),
    'HWI-AIKTC-2026-005'
  );
  assert.equal(extractCredentialIdFromUrl('', '#verify'), null);
});

test('buildVerificationShareUrl formats a valid shareable auto-verify link', () => {
  const url = buildVerificationShareUrl(
    'https://hwi-aiktc.netlify.app',
    '/',
    ' hwi-aiktc-2026-001 '
  );
  assert.equal(url, 'https://hwi-aiktc.netlify.app/?id=HWI-AIKTC-2026-001#verify');
});

test('encodeNetlifyForm and submitNetlifyForm encode URL-encoded payloads and handle success/failure', async () => {
  const encoded = encodeNetlifyForm('cohort-application', {
    name: 'Zaid Shaikh',
    email: 'zaid@aiktc.ac.in',
    guild: 'Tech Pirates',
  });
  assert.ok(encoded.includes('form-name=cohort-application'));
  assert.ok(encoded.includes('email=zaid%40aiktc.ac.in'));

  let capturedMethod = '';
  let capturedHeader = '';
  let capturedBody = '';
  const okResult = await submitNetlifyForm(
    'chapter-dispatch',
    { email: 'builder@aiktc.ac.in' },
    (async (_url: RequestInfo | URL, init?: RequestInit) => {
      capturedMethod = init?.method ?? '';
      capturedHeader =
        (init?.headers as Record<string, string>)['Content-Type'] ?? '';
      capturedBody = String(init?.body ?? '');
      return { ok: true, status: 200 } as Response;
    }) as typeof fetch
  );

  assert.equal(okResult.ok, true);
  assert.equal(capturedMethod, 'POST');
  assert.equal(capturedHeader, 'application/x-www-form-urlencoded');
  assert.equal(capturedBody, 'form-name=chapter-dispatch&email=builder%40aiktc.ac.in');

  const httpErr = await submitNetlifyForm(
    'partner-inquiry',
    { name: 'Acme' },
    (async () => ({ ok: false, status: 500 }) as Response) as typeof fetch
  );
  assert.equal(httpErr.ok, false);
  assert.ok(httpErr.error?.includes('500'));

  const netErr = await submitNetlifyForm(
    'partner-inquiry',
    { name: 'Acme' },
    (async () => {
      throw new Error('offline');
    }) as typeof fetch
  );
  assert.equal(netErr.ok, false);
  assert.ok(netErr.error?.toLowerCase().includes('network'));
});
