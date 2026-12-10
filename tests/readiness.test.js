import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeReadiness, summarizeReadiness } from '../src/readiness.js';
import { DEMO_READINESS_INPUT } from '../src/demo-data.js';

const NOW = new Date('2026-11-22T12:00:00Z');
const daysAgo = (n) => new Date(NOW.getTime() - n * 24 * 60 * 60 * 1000).toISOString();

const doneIssue = (key, extra = {}) => ({
  key,
  summary: `Issue ${key}`,
  statusCategory: 'done',
  status: 'Done',
  priority: 'Medium',
  updated: daysAgo(1),
  hasDescription: true,
  assignee: 'Ada',
  isBlocker: false,
  blockedByOpen: false,
  ...extra,
});

describe('computeReadiness', () => {
  it('scores a perfect release at 100 and Ready', () => {
    const r = computeReadiness(
      {
        issues: [doneIssue('A-1'), doneIssue('A-2')],
        pullRequests: [{ id: '1', title: 'PR 1', state: 'MERGED', approved: true, issueKey: 'A-1' }],
        decisions: [{ title: 'ADR-1', url: 'https://example/x', updated: daysAgo(2) }],
      },
      NOW,
    );
    assert.equal(r.score, 100);
    assert.equal(r.band, 'Ready');
    assert.equal(r.flags.length, 0);
  });

  it('scores an empty version at 0 and Not ready', () => {
    const r = computeReadiness({ issues: [], pullRequests: [], decisions: [] }, NOW);
    assert.equal(r.score, 0);
    assert.equal(r.band, 'Not ready');
    assert.ok(r.flags.some((f) => f.title.includes('No issues')));
  });

  it('penalises open blockers, unapproved PRs, stale issues and missing decisions', () => {
    const r = computeReadiness(
      {
        issues: [
          doneIssue('A-1'),
          doneIssue('A-2'),
          { ...doneIssue('A-3'), statusCategory: 'indeterminate', status: 'In Progress', isBlocker: true, updated: daysAgo(1) },
          { ...doneIssue('A-4'), statusCategory: 'new', status: 'To Do', updated: daysAgo(30), hasDescription: false, assignee: null },
        ],
        pullRequests: [{ id: '9', title: 'Fix thing', state: 'OPEN', approved: false, issueKey: 'A-3' }],
        decisions: [],
      },
      NOW,
    );
    // completion 20/40, blockers 0/20, review 0/20, freshness 8/10, decisions 0/10 = 28
    assert.equal(r.score, 28);
    assert.equal(r.band, 'Not ready');
    assert.ok(r.flags.some((f) => f.severity === 'high' && f.title.includes('Blocker')));
    assert.ok(r.flags.some((f) => f.title.includes('stale')));
    assert.ok(r.flags.some((f) => f.title.includes('No Confluence decision')));
  });

  it('demo data scores in the At risk band with a blocker flag', () => {
    const r = computeReadiness(DEMO_READINESS_INPUT, NOW);
    // 7/12 done -> 23 completion; 1 of 2 blockers resolved -> 10;
    // 2 of 4 PRs merged -> 10; 10 of 12 fresh -> 8; decisions present -> 10 = 61
    assert.equal(r.score, 61);
    assert.equal(r.band, 'At risk');
    assert.ok(r.flags.some((f) => f.title.includes('ATLAS-107')));
  });

  it('summarizeReadiness states score, band and top blockers', () => {
    const r = computeReadiness(DEMO_READINESS_INPUT, NOW);
    const text = summarizeReadiness('2.4.0', r);
    assert.ok(text.includes('2.4.0'));
    assert.ok(text.includes('61/100'));
    assert.ok(text.includes('At risk'));
    assert.ok(text.includes('ATLAS-107'));
  });
});
