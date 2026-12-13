import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SUBPAGE_ROUTES,
  filterQuickJumpItems,
  getSubpageNeighbors,
  isDarkSubpageSheet,
  type QuickJumpItem,
} from './subpageNavigation';

test('getSubpageNeighbors wraps cleanly across 01–06 routes', () => {
  const eventsNav = getSubpageNeighbors('events');
  assert.equal(eventsNav.index, 0);
  assert.equal(eventsNav.total, 6);
  assert.equal(eventsNav.current.num, '01');
  assert.equal(eventsNav.prev.id, 'partners');
  assert.equal(eventsNav.next.id, 'guilds');

  const partnersNav = getSubpageNeighbors('partners');
  assert.equal(partnersNav.index, 5);
  assert.equal(partnersNav.prev.id, 'verify');
  assert.equal(partnersNav.next.id, 'events');

  const resourcesNav = getSubpageNeighbors('resources');
  assert.equal(resourcesNav.prev.id, 'guilds');
  assert.equal(resourcesNav.next.id, 'team');
});

test('isDarkSubpageSheet matches dark obsidian sub-pages accurately', () => {
  assert.equal(isDarkSubpageSheet('events'), true);
  assert.equal(isDarkSubpageSheet('team'), true);
  assert.equal(isDarkSubpageSheet('guilds'), false);
  assert.equal(isDarkSubpageSheet('resources'), false);
  assert.equal(isDarkSubpageSheet('verify'), false);
  assert.equal(isDarkSubpageSheet('partners'), false);
  assert.equal(isDarkSubpageSheet('home'), false);
});

test('filterQuickJumpItems filters multi-word queries across titles, subtitles, and keywords', () => {
  const sampleItems: QuickJumpItem[] = [
    {
      id: 'page-verify',
      group: 'Pages',
      title: 'Verify Credential',
      subtitle: 'Official chapter registry lookup',
      badge: '05',
      keywords: ['certificate', 'pass', 'id', 'aiktc'],
      actionType: 'navigate',
      targetPage: 'verify',
    },
    {
      id: 'guild-neural',
      group: 'Guilds',
      title: 'Neural Forge',
      subtitle: 'AI, PyTorch & LangGraph agents',
      badge: '02',
      keywords: ['ai', 'ml', 'python', 'llm'],
      actionType: 'join',
      preselectGuild: 'Neural Forge',
    },
  ];

  assert.equal(filterQuickJumpItems('', sampleItems).length, 2);
  assert.equal(SUBPAGE_ROUTES.length, 6);

  const certMatches = filterQuickJumpItems('certificate pass', sampleItems);
  assert.equal(certMatches.length, 1);
  assert.equal(certMatches[0].id, 'page-verify');

  const aiMatches = filterQuickJumpItems('pytorch', sampleItems);
  assert.equal(aiMatches.length, 1);
  assert.equal(aiMatches[0].id, 'guild-neural');

  assert.equal(filterQuickJumpItems('nonexistent-xyz', sampleItems).length, 0);
});
