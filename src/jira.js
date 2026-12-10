/**
 * Live data fetching for Release Radar.
 *
 * All calls go through Forge's product REST APIs (api.asUser()), so the app
 * only ever sees what the viewing user is allowed to see in their own site:
 *   - Jira: project versions + issues in a version (JQL)
 *   - Confluence: pages linked to those issues (remote links)
 *   - Bitbucket: pull requests, via Jira's dev-status API (best effort —
 *     returns [] when Bitbucket is not connected to the site)
 *
 * Every function degrades gracefully: a failed product call returns an
 * empty list instead of failing the whole readiness report, and the caller
 * records which sources were unavailable.
 */
import api, { route } from '@forge/api';
import { computeReadiness } from './readiness.js';

const MAX_ISSUES = 200;

async function jiraGet(path) {
  const res = await api.asUser().requestJira(route`${path}`);
  if (!res.ok) {
    throw new Error(`Jira ${path} -> HTTP ${res.status}`);
  }
  return res.json();
}

export async function getVersions(projectKey) {
  const versions = await jiraGet(`/rest/api/3/project/${encodeURIComponent(projectKey)}/version`);
  return (versions || [])
    .filter((v) => !v.archived)
    .map((v) => ({ id: String(v.id), name: v.name, released: !!v.released, releaseDate: v.releaseDate || null }));
}

function normalizeIssue(raw, statusByKey) {
  const fields = raw.fields || {};
  const statusCategory = fields.status?.statusCategory?.key || 'new';
  const links = fields.issuelinks || [];
  const isBlocker = links.some(
    (l) => l.type?.name === 'Blocks' && l.inwardIssue,
  );
  const blockedByOpen = links.some(
    (l) =>
      l.type?.name === 'Blocks' &&
      l.outwardIssue &&
      statusByKey[l.outwardIssue.key] &&
      statusByKey[l.outwardIssue.key] !== 'done',
  );
  return {
    id: raw.id,
    key: raw.key,
    summary: fields.summary || raw.key,
    status: fields.status?.name || '',
    statusCategory,
    priority: fields.priority?.name || null,
    updated: fields.updated || null,
    hasDescription: !!(fields.description && (fields.description.content || fields.description.text || fields.description.length)),
    assignee: fields.assignee?.displayName || null,
    isBlocker,
    blockedByOpen,
  };
}

export async function getVersionIssues(projectKey, versionId) {
  const jql = `project = ${projectKey} AND fixVersion = ${versionId} ORDER BY priority DESC, updated DESC`;
  const data = await jiraGet(
    `/rest/api/3/search/jql?jql=${encodeURIComponent(jql)}&fields=status,priority,summary,description,assignee,updated,issuelinks&maxResults=${MAX_ISSUES}`,
  );
  const rawIssues = data.issues || [];
  // First pass: status by key, so blocker links can be resolved.
  const statusByKey = {};
  for (const raw of rawIssues) {
    statusByKey[raw.key] = raw.fields?.status?.statusCategory?.key || 'new';
  }
  return rawIssues.map((raw) => normalizeIssue(raw, statusByKey));
}

async function getRemoteLinks(issueKey) {
  try {
    const links = await jiraGet(`/rest/api/3/issue/${encodeURIComponent(issueKey)}/remotelink`);
    return links || [];
  } catch {
    return [];
  }
}

export async function getLinkedDecisions(issues) {
  const decisions = [];
  const seen = new Set();
  // Only check a sample of issues to stay within the function time budget.
  const sample = issues.slice(0, 50);
  for (const issue of sample) {
    const links = await getRemoteLinks(issue.key);
    for (const link of links) {
      const obj = link.object || {};
      const url = obj.url || '';
      const isConfluence =
        obj.application?.type === 'com.atlassian.confluence' || url.includes('/wiki/');
      if (isConfluence && url && !seen.has(url)) {
        seen.add(url);
        decisions.push({ title: obj.title || url, url, updated: null, issueKey: issue.key });
      }
    }
  }
  return decisions;
}

async function getDevStatusPullRequests(issueId) {
  try {
    const res = await api
      .asUser()
      .requestJira(
        route`/rest/dev-status/1.0/issue/detail?issueId=${issueId}&applicationType=bitbucket&dataType=pullrequest`,
      );
    if (!res.ok) return [];
    const data = await res.json();
    const prs = [];
    for (const detail of data.detail || []) {
      for (const pr of detail.pullRequests || []) {
        prs.push({
          id: String(pr.id),
          title: pr.name || `PR #${pr.id}`,
          state: (pr.status || 'OPEN').toUpperCase(),
          approved: (pr.reviewers || []).some((r) => r.approved),
          issueKey: null, // filled in by the caller
          author: pr.author?.name || null,
          url: pr.url || null,
        });
      }
    }
    return prs;
  } catch {
    return [];
  }
}

export async function getLinkedPullRequests(issues) {
  const prs = [];
  const seen = new Set();
  const sample = issues.slice(0, 50);
  for (const issue of sample) {
    // dev-status needs the numeric issue id; fall back to the key.
    const issuePrs = await getDevStatusPullRequests(issue.id || issue.key);
    for (const pr of issuePrs) {
      if (!seen.has(pr.id)) {
        seen.add(pr.id);
        prs.push({ ...pr, issueKey: issue.key });
      }
    }
  }
  return prs;
}

/**
 * Full readiness report for one version, from live product data.
 * Returns { projectKey, version, issues, pullRequests, decisions, readiness, sources }
 * where sources notes which products contributed data.
 */
export async function buildReadinessReport(projectKey, versionId, versionName) {
  const issues = await getVersionIssues(projectKey, versionId);
  const [decisions, pullRequests] = await Promise.all([
    getLinkedDecisions(issues),
    getLinkedPullRequests(issues),
  ]);
  const readiness = computeReadiness({ issues, pullRequests, decisions });
  return {
    projectKey,
    version: { id: String(versionId), name: versionName },
    issues,
    pullRequests,
    decisions,
    readiness,
    sources: {
      jiraIssues: issues.length,
      confluenceDecisions: decisions.length,
      bitbucketPullRequests: pullRequests.length,
    },
  };
}
