import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTER_DATA } from '../data/chapterData';
import {
  filterEventsByCategory,
  filterResources,
  filterTeamByGuild,
  verifyChapterCredential,
} from './chapterLogic';

test('verifyChapterCredential validates format, normalizes case/spaces, and finds official records', () => {
  const ok = verifyChapterCredential(' hwi-aiktc-2026-001 ');
  assert.equal(ok.state, 'verified');
  if (ok.state === 'verified') {
    assert.equal(ok.record.holderName, 'Danish Khan');
    assert.equal(ok.record.cohort, '2026–27');
  }

  const bad = verifyChapterCredential('INVALID-123');
  assert.equal(bad.state, 'invalid_format');

  const missing = verifyChapterCredential('HWI-AIKTC-2026-999');
  assert.equal(missing.state, 'not_found');
});

test('filterEventsByCategory returns all events or exact category slice', () => {
  assert.equal(filterEventsByCategory(CHAPTER_DATA.events, 'All').length, 5);
  const recaps = filterEventsByCategory(CHAPTER_DATA.events, 'Recaps');
  assert.equal(recaps.length, 1);
  assert.equal(recaps[0].id, 'web-dev-orientation-2026');
  assert.equal(recaps[0].deliverables?.length, 4);
});

test('filterResources filters by category and level cleanly', () => {
  assert.equal(filterResources(CHAPTER_DATA.resources, 'All', 'All').length, 5);
  const starterBeginner = filterResources(
    CHAPTER_DATA.resources,
    'Starter Repos',
    'Beginner'
  );
  assert.equal(starterBeginner.length, 1);
  assert.equal(starterBeginner[0].id, 'web-dev-starter');
});

test('filterTeamByGuild returns all 6 leads or guild subset', () => {
  assert.equal(filterTeamByGuild(CHAPTER_DATA.team, 'All').length, 6);
  const designMedia = filterTeamByGuild(CHAPTER_DATA.team, 'Design & Media');
  assert.equal(designMedia.length, 2);
});
