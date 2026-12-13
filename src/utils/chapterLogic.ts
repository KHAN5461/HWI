import {
  CHAPTER_DATA,
  OFFICIAL_CHAPTER_RECORDS,
  type ChapterEvent,
  type ChapterResource,
  type TeamMember,
  type VerificationRecord,
} from '../data/chapterData';

export const CREDENTIAL_ID_REGEX = /^HWI-AIKTC-\d{4}-\d{3,4}$/;

export type VerificationResult =
  | { state: 'invalid_format'; normalizedId: string; message: string }
  | { state: 'not_found'; normalizedId: string; message: string }
  | { state: 'verified'; normalizedId: string; record: VerificationRecord };

export function normalizeCredentialId(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

export function verifyChapterCredential(
  rawInput: string,
  records: readonly VerificationRecord[] = OFFICIAL_CHAPTER_RECORDS
): VerificationResult {
  const normalizedId = normalizeCredentialId(rawInput);

  if (!normalizedId || !CREDENTIAL_ID_REGEX.test(normalizedId)) {
    return {
      state: 'invalid_format',
      normalizedId,
      message: `Enter a valid credential ID matching ${CHAPTER_DATA.verify.formatExample}.`,
    };
  }

  const found = records.find((r) => r.id.toUpperCase() === normalizedId);
  if (!found) {
    return {
      state: 'not_found',
      normalizedId,
      message: `No official HWI × AIKTC record matched ${normalizedId}. Double-check the ID on your certificate or pass.`,
    };
  }

  return {
    state: 'verified',
    normalizedId,
    record: found,
  };
}

export function filterEventsByCategory(
  events: readonly ChapterEvent[],
  category: string
): ChapterEvent[] {
  if (!category || category === 'All') return [...events];
  return events.filter((ev) => ev.category === category);
}

export function filterResources(
  resources: readonly ChapterResource[],
  category: string,
  level: string
): ChapterResource[] {
  return resources.filter((res) => {
    const matchCat = !category || category === 'All' || res.category === category;
    const matchLevel = !level || level === 'All' || res.level === level;
    return matchCat && matchLevel;
  });
}

export function filterTeamByGuild(
  members: readonly TeamMember[],
  guild: string
): TeamMember[] {
  if (!guild || guild === 'All') return [...members];
  return members.filter((m) => m.guild === guild);
}
