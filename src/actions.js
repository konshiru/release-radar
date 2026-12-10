/**
 * Forge function handlers behind the Rovo actions (and therefore the
 * rovo:mcp tools and the Release Radar Rovo agent).
 *
 * Each handler receives the action inputs as `payload` and returns a plain
 * object Rovo can quote in its answer. They share the same live-data code
 * as the project page (src/jira.js) and the same scoring (src/readiness.js),
 * so the agent, the MCP tools and the dashboard can never disagree.
 */
import { buildReadinessReport, getVersions } from './jira.js';
import { summarizeReadiness } from './readiness.js';

async function resolveVersion(projectKey, versionName) {
  const versions = await getVersions(projectKey);
  const match =
    versions.find((v) => v.name.toLowerCase() === String(versionName).toLowerCase()) ||
    versions.find((v) => !v.released);
  if (!match) {
    throw new Error(`No version named "${versionName}" found in project ${projectKey}`);
  }
  return match;
}

export async function getReleaseReadiness(payload) {
  const { projectKey, versionName } = payload || {};
  if (!projectKey || !versionName) {
    throw new Error('projectKey and versionName are required');
  }
  const version = await resolveVersion(projectKey, versionName);
  const report = await buildReadinessReport(projectKey, version.id, version.name);
  return {
    version: version.name,
    score: report.readiness.score,
    band: report.readiness.band,
    breakdown: report.readiness.breakdown,
    counts: report.readiness.counts,
    summary: summarizeReadiness(version.name, report.readiness),
  };
}

export async function listReleaseBlockers(payload) {
  const { projectKey, versionName } = payload || {};
  if (!projectKey || !versionName) {
    throw new Error('projectKey and versionName are required');
  }
  const version = await resolveVersion(projectKey, versionName);
  const report = await buildReadinessReport(projectKey, version.id, version.name);
  return {
    version: version.name,
    score: report.readiness.score,
    band: report.readiness.band,
    blockers: report.readiness.flags,
    summary: summarizeReadiness(version.name, report.readiness),
  };
}
