/**
 * Backend resolver for the Release Radar Jira project page.
 *
 * The UI calls these via `invoke` from @forge/bridge:
 *   - getVersions({ projectKey })            -> [{ id, name, released, releaseDate }]
 *   - getReadiness({ projectKey, versionId, versionName, useDemoData })
 *                                             -> full readiness report
 */
import Resolver from '@forge/resolver';
import { buildReadinessReport, getVersions } from './jira.js';
import { computeReadiness } from './readiness.js';
import { DEMO_READINESS_INPUT, DEMO_VERSIONS } from './demo-data.js';

const resolver = new Resolver();

resolver.define('getVersions', async ({ payload }) => {
  const { projectKey, useDemoData } = payload || {};
  if (useDemoData) return DEMO_VERSIONS;
  if (!projectKey) throw new Error('projectKey is required');
  return getVersions(projectKey);
});

resolver.define('getReadiness', async ({ payload }) => {
  const { projectKey, versionId, versionName, useDemoData } = payload || {};
  if (useDemoData) {
    const readiness = computeReadiness(DEMO_READINESS_INPUT);
    return {
      projectKey: projectKey || 'ATLAS',
      version: { id: '10001', name: versionName || '2.4.0' },
      issues: DEMO_READINESS_INPUT.issues,
      pullRequests: DEMO_READINESS_INPUT.pullRequests,
      decisions: DEMO_READINESS_INPUT.decisions,
      readiness,
      sources: {
        jiraIssues: DEMO_READINESS_INPUT.issues.length,
        confluenceDecisions: DEMO_READINESS_INPUT.decisions.length,
        bitbucketPullRequests: DEMO_READINESS_INPUT.pullRequests.length,
      },
      demo: true,
    };
  }
  if (!projectKey || !versionId) throw new Error('projectKey and versionId are required');
  return buildReadinessReport(projectKey, versionId, versionName);
});

export const handler = resolver.getDefinitions();
