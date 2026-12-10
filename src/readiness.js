/**
 * Release Radar — readiness scoring.
 *
 * Pure functions only: no Forge imports, so this file is unit-testable
 * offline and reusable by the UI resolver, the Rovo actions and the MCP tools.
 *
 * Inputs
 *   issues:   [{ key, summary, statusCategory: 'new' | 'indeterminate' | 'done',
 *                priority, updated (ISO date), hasDescription, assignee,
 *                isBlocker, blockedByOpen }]
 *   pullRequests: [{ id, title, state: 'OPEN' | 'MERGED' | 'DECLINED',
 *                approved (bool), issueKey }]
 *   decisions: [{ title, url, updated (ISO date) }]
 *
 * Scoring (100 points total)
 *   completion  40 pts — share of issues in a Done status category
 *   blockers    20 pts — share of blocking issues that are resolved
 *   code review 20 pts — share of pull requests merged (20 if none exist)
 *   freshness   10 pts — share of non-done issues updated in the last 14 days
 *   decisions   10 pts — at least one linked Confluence decision page
 *
 * Bands: >= 85 Ready · 60–84 At risk · < 60 Not ready
 */

export const STALE_AFTER_DAYS = 14;

export function isStale(isoDate, now = new Date()) {
  if (!isoDate) return true;
  const updated = new Date(isoDate);
  if (Number.isNaN(updated.getTime())) return true;
  return now - updated > STALE_AFTER_DAYS * 24 * 60 * 60 * 1000;
}

export function computeReadiness({ issues = [], pullRequests = [], decisions = [] }, now = new Date()) {
  const total = issues.length;
  const done = issues.filter((i) => i.statusCategory === 'done').length;
  const openBlockers = issues.filter((i) => i.isBlocker && i.statusCategory !== 'done');
  const totalBlockers = issues.filter((i) => i.isBlocker);
  const resolvedBlockers = totalBlockers.filter((i) => i.statusCategory === 'done').length;
  const openPrs = pullRequests.filter((p) => p.state === 'OPEN');
  const mergedPrs = pullRequests.filter((p) => p.state === 'MERGED');
  const unapprovedOpenPrs = openPrs.filter((p) => !p.approved);
  const staleIssues = issues.filter(
    (i) => i.statusCategory !== 'done' && isStale(i.updated, now),
  );
  const noDescription = issues.filter((i) => !i.hasDescription);

  // --- points -------------------------------------------------------------
  const completionPoints = total === 0 ? 0 : Math.round((40 * done) / total);
  const blockerPoints =
    totalBlockers.length === 0 ? 20 : Math.round((20 * resolvedBlockers) / totalBlockers.length);
  const reviewPoints =
    pullRequests.length === 0 ? 20 : Math.round((20 * mergedPrs.length) / pullRequests.length);
  const freshnessPoints =
    total === 0 ? 0 : Math.round((10 * (total - staleIssues.length)) / total);
  const decisionPoints = decisions.length > 0 ? 10 : 0;

  const score =
    total === 0
      ? 0
      : completionPoints + blockerPoints + reviewPoints + freshnessPoints + decisionPoints;
  const band = score >= 85 ? 'Ready' : score >= 60 ? 'At risk' : 'Not ready';

  // --- flags ---------------------------------------------------------------
  const flags = [];
  if (total === 0) {
    flags.push({
      severity: 'high',
      title: 'No issues in this version',
      detail: 'Nothing is assigned to this release yet, so there is nothing to score.',
      keys: [],
    });
  }
  if (total > 0 && done < total) {
    flags.push({
      severity: total - done > total / 2 ? 'high' : 'medium',
      title: `${total - done} of ${total} issues not done`,
      detail: `${done} done, ${total - done} still open. Completion is worth 40 of the 100 points.`,
      keys: issues.filter((i) => i.statusCategory !== 'done').map((i) => i.key),
    });
  }
  for (const b of openBlockers) {
    flags.push({
      severity: 'high',
      title: `Blocker still open: ${b.key}`,
      detail: `${b.summary || b.key} is marked as a blocker and is not done.`,
      keys: [b.key],
    });
  }
  for (const pr of unapprovedOpenPrs) {
    flags.push({
      severity: 'medium',
      title: `Pull request open without approval: ${pr.title}`,
      detail: `Linked to ${pr.issueKey || 'an issue in this release'} — no reviewer has approved it yet.`,
      keys: pr.issueKey ? [pr.issueKey] : [],
    });
  }
  if (staleIssues.length > 0) {
    flags.push({
      severity: 'medium',
      title: `${staleIssues.length} stale issue${staleIssues.length === 1 ? '' : 's'}`,
      detail: `Not updated in over ${STALE_AFTER_DAYS} days and still not done — likely forgotten or stuck.`,
      keys: staleIssues.map((i) => i.key),
    });
  }
  if (noDescription.length > 0) {
    flags.push({
      severity: 'low',
      title: `${noDescription.length} issue${noDescription.length === 1 ? '' : 's'} missing acceptance criteria`,
      detail: 'No description written — reviewers cannot tell what "done" means for these.',
      keys: noDescription.map((i) => i.key),
    });
  }
  if (decisions.length === 0 && total > 0) {
    flags.push({
      severity: 'low',
      title: 'No Confluence decision linked',
      detail: 'No decision page is linked to this release, so the "why" behind the scope is not attached to the work.',
      keys: [],
    });
  }

  const severityRank = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => severityRank[a.severity] - severityRank[b.severity]);

  return {
    score,
    band,
    breakdown: {
      completion: completionPoints,
      blockers: blockerPoints,
      codeReview: reviewPoints,
      freshness: freshnessPoints,
      decisions: decisionPoints,
    },
    counts: {
      total,
      done,
      open: total - done,
      openBlockers: openBlockers.length,
      totalBlockers: totalBlockers.length,
      openPullRequests: openPrs.length,
      mergedPullRequests: mergedPrs.length,
      staleIssues: staleIssues.length,
      decisions: decisions.length,
    },
    flags,
  };
}

/** One-paragraph plain-language summary, used by the Rovo agent + MCP tools. */
export function summarizeReadiness(versionName, readiness) {
  const { score, band, counts, flags } = readiness;
  const top = flags
    .filter((f) => f.severity === 'high')
    .map((f) => f.title)
    .slice(0, 3);
  let text = `Release ${versionName} scores ${score}/100 — ${band}. `
    + `${counts.done} of ${counts.total} issues done, ${counts.openBlockers} blocker(s) still open, `
    + `${counts.openPullRequests} pull request(s) unmerged.`;
  if (top.length > 0) {
    text += ` Main blockers: ${top.join('; ')}.`;
  } else if (band === 'Ready') {
    text += ' No high-severity blockers.';
  }
  return text;
}
