/**
 * Demo data for Release Radar.
 *
 * A realistic fictional project ("Atlas", version 2.4.0) used by:
 *  - the UI's "Demo data" toggle, so the app can be shown end-to-end
 *    without a live Jira site (e.g. while recording the demo video), and
 *  - the unit tests in tests/readiness.test.js.
 *
 * Nothing here is real customer data. Dates are relative to "today"
 * (2026-11-22) so the stale-issue flag behaves the same whenever it runs.
 */

const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString();

export const DEMO_PROJECT = { key: 'ATLAS', name: 'Atlas' };

export const DEMO_VERSIONS = [
  { id: '10001', name: '2.4.0', released: false, releaseDate: '2026-11-30' },
  { id: '10000', name: '2.3.0', released: true, releaseDate: '2026-11-08' },
];

export const DEMO_ISSUES = [
  { key: 'ATLAS-101', summary: 'SSO login loop on Safari', statusCategory: 'done', status: 'Done', priority: 'Highest', updated: daysAgo(2), hasDescription: true, assignee: 'Ada Lovelace', isBlocker: true, blockedByOpen: false },
  { key: 'ATLAS-102', summary: 'Checkout total rounds down 1 cent', statusCategory: 'done', status: 'Done', priority: 'High', updated: daysAgo(3), hasDescription: true, assignee: 'Grace Hopper', isBlocker: false, blockedByOpen: false },
  { key: 'ATLAS-103', summary: 'Add Apple Pay to checkout', statusCategory: 'done', status: 'Done', priority: 'Medium', updated: daysAgo(1), hasDescription: true, assignee: 'Alan Turing', isBlocker: false, blockedByOpen: false },
  { key: 'ATLAS-104', summary: 'Migrate sessions to Redis', statusCategory: 'done', status: 'Done', priority: 'High', updated: daysAgo(4), hasDescription: true, assignee: 'Ada Lovelace', isBlocker: false, blockedByOpen: false },
  { key: 'ATLAS-105', summary: 'Rate-limit the password reset endpoint', statusCategory: 'done', status: 'Done', priority: 'Medium', updated: daysAgo(2), hasDescription: true, assignee: 'Grace Hopper', isBlocker: false, blockedByOpen: false },
  { key: 'ATLAS-106', summary: 'Fix invoice PDF layout on mobile', statusCategory: 'done', status: 'Done', priority: 'Low', updated: daysAgo(5), hasDescription: true, assignee: 'Alan Turing', isBlocker: false, blockedByOpen: false },
  { key: 'ATLAS-107', summary: 'Database connection pool exhaustion under load', statusCategory: 'indeterminate', status: 'In Progress', priority: 'Highest', updated: daysAgo(1), hasDescription: true, assignee: 'Ada Lovelace', isBlocker: true, blockedByOpen: true },
  { key: 'ATLAS-108', summary: 'Add audit log for admin actions', statusCategory: 'indeterminate', status: 'In Review', priority: 'Medium', updated: daysAgo(2), hasDescription: true, assignee: 'Grace Hopper', isBlocker: false, blockedByOpen: false },
  { key: 'ATLAS-109', summary: 'Translate onboarding emails to French', statusCategory: 'new', status: 'To Do', priority: 'Low', updated: daysAgo(19), hasDescription: false, assignee: null, isBlocker: false, blockedByOpen: false },
  { key: 'ATLAS-110', summary: 'Deprecate legacy webhook payload', statusCategory: 'new', status: 'To Do', priority: 'Medium', updated: daysAgo(22), hasDescription: false, assignee: null, isBlocker: false, blockedByOpen: false },
  { key: 'ATLAS-111', summary: 'Fix timezone bug in scheduled reports', statusCategory: 'indeterminate', status: 'In Progress', priority: 'High', updated: daysAgo(1), hasDescription: true, assignee: 'Alan Turing', isBlocker: false, blockedByOpen: false },
  { key: 'ATLAS-112', summary: 'Add dark mode to admin dashboard', statusCategory: 'done', status: 'Done', priority: 'Low', updated: daysAgo(6), hasDescription: true, assignee: 'Grace Hopper', isBlocker: false, blockedByOpen: false },
];

export const DEMO_PULL_REQUESTS = [
  { id: '41', title: 'Fix pool exhaustion (ATLAS-107)', state: 'OPEN', approved: false, issueKey: 'ATLAS-107', author: 'Ada Lovelace', url: 'https://bitbucket.org/example/atlas/pull-requests/41' },
  { id: '38', title: 'Audit log for admin actions (ATLAS-108)', state: 'OPEN', approved: true, issueKey: 'ATLAS-108', author: 'Grace Hopper', url: 'https://bitbucket.org/example/atlas/pull-requests/38' },
  { id: '35', title: 'SSO login loop fix (ATLAS-101)', state: 'MERGED', approved: true, issueKey: 'ATLAS-101', author: 'Ada Lovelace', url: 'https://bitbucket.org/example/atlas/pull-requests/35' },
  { id: '33', title: 'Checkout rounding fix (ATLAS-102)', state: 'MERGED', approved: true, issueKey: 'ATLAS-102', author: 'Grace Hopper', url: 'https://bitbucket.org/example/atlas/pull-requests/33' },
];

export const DEMO_DECISIONS = [
  { title: 'Decision: Redis for sessions (ADR-014)', url: 'https://example.atlassian.net/wiki/spaces/ATLAS/pages/adr-014', updated: daysAgo(9) },
  { title: 'Decision: Apple Pay before Google Pay (ADR-015)', url: 'https://example.atlassian.net/wiki/spaces/ATLAS/pages/adr-015', updated: daysAgo(12) },
];

export const DEMO_READINESS_INPUT = {
  issues: DEMO_ISSUES,
  pullRequests: DEMO_PULL_REQUESTS,
  decisions: DEMO_DECISIONS,
};
