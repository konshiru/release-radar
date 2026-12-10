import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Box,
  Button,
  Heading,
  Inline,
  Lozenge,
  ProgressBar,
  SectionMessage,
  Select,
  Spinner,
  Stack,
  Table,
  Text,
} from '@forge/react';
import { invoke, view } from '@forge/bridge';

const BAND_TONE = { Ready: 'success', 'At risk': 'moved', 'Not ready': 'removed' };
const SEVERITY_TONE = { high: 'removed', medium: 'moved', low: 'new' };

const App = () => {
  const [projectKey, setProjectKey] = useState(null);
  const [versions, setVersions] = useState([]);
  const [selectedVersion, setSelectedVersion] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [useDemoData, setUseDemoData] = useState(false);

  useEffect(() => {
    view.getContext().then((ctx) => {
      const key = ctx?.extension?.project?.key || null;
      setProjectKey(key);
      if (!key) {
        // No project context (e.g. preview) — demo data is the honest fallback.
        setUseDemoData(true);
      }
    });
  }, []);

  useEffect(() => {
    if (projectKey === null && !useDemoData) return;
    setLoading(true);
    invoke('getVersions', { projectKey, useDemoData })
      .then((list) => {
        setVersions(list);
        const unreleased = list.find((v) => !v.released) || list[0];
        setSelectedVersion(unreleased || null);
        setError(null);
      })
      .catch((e) => setError(`Could not load versions: ${e.message}`))
      .finally(() => setLoading(false));
  }, [projectKey, useDemoData]);

  useEffect(() => {
    if (!selectedVersion) return;
    setLoading(true);
    invoke('getReadiness', {
      projectKey,
      versionId: selectedVersion.id,
      versionName: selectedVersion.name,
      useDemoData,
    })
      .then((r) => {
        setReport(r);
        setError(null);
      })
      .catch((e) => setError(`Could not load readiness: ${e.message}`))
      .finally(() => setLoading(false));
  }, [selectedVersion]);

  if (loading && !report) {
    return (
      <Stack space="space.200" alignment="center">
        <Spinner size="large" />
        <Text>Loading release context…</Text>
      </Stack>
    );
  }

  const r = report?.readiness;

  return (
    <Stack space="space.300">
      <Inline spread="space-between" alignBlock="center">
        <Heading size="large">Release Radar</Heading>
        <Button
          appearance={useDemoData ? 'primary' : 'default'}
          onClick={() => setUseDemoData(!useDemoData)}
        >
          {useDemoData ? 'Using demo data — switch to live' : 'Switch to demo data'}
        </Button>
      </Inline>

      <Text>
        One score for whether this release is actually ready to ship — built from the
        version&apos;s Jira issues, linked Confluence decisions and Bitbucket pull requests.
      </Text>

      {error && (
        <SectionMessage title="Something went wrong" appearance="error">
          <Text>{error}</Text>
        </SectionMessage>
      )}

      {useDemoData && (
        <SectionMessage title="Demo data" appearance="information">
          <Text>
            Showing the fictional Atlas 2.4.0 release so you can see the app end to end.
            Switch back to live data to score a real version.
          </Text>
        </SectionMessage>
      )}

      {versions.length > 0 && (
        <Select
          label="Version"
          value={selectedVersion?.id}
          onChange={(e) => {
            const next = versions.find((v) => v.id === e.target.value);
            setSelectedVersion(next);
          }}
        >
          {versions.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
              {v.released ? ' (released)' : ''}
            </option>
          ))}
        </Select>
      )}

      {r && (
        <>
          <Box backgroundColor="color.background.neutral" padding="space.300" borderRadius="border.radius">
            <Inline spread="space-between" alignBlock="center">
              <Stack space="space.100">
                <Text size="small" weight="bold">
                  READINESS — {report.version.name}
                </Text>
                <Heading size="xlarge">
                  {r.score} / 100
                </Heading>
                <ProgressBar value={r.score} max={100} />
              </Stack>
              <Lozenge appearance={BAND_TONE[r.band]} isBold>
                {r.band}
              </Lozenge>
            </Inline>
            <Inline space="space.200">
              <Text>Completion {r.breakdown.completion}/40</Text>
              <Text>Blockers {r.breakdown.blockers}/20</Text>
              <Text>Code review {r.breakdown.codeReview}/20</Text>
              <Text>Freshness {r.breakdown.freshness}/10</Text>
              <Text>Decisions {r.breakdown.decisions}/10</Text>
            </Inline>
          </Box>

          <Heading size="medium">What is blocking this release</Heading>
          {r.flags.length === 0 ? (
            <SectionMessage title="Nothing blocking" appearance="success">
              <Text>No flags. This release is clear to ship.</Text>
            </SectionMessage>
          ) : (
            <Stack space="space.100">
              {r.flags.map((flag, i) => (
                <Box key={i} backgroundColor="color.background.neutral.subtle" padding="space.200" borderRadius="border.radius">
                  <Inline space="space.100" alignBlock="center">
                    <Lozenge appearance={SEVERITY_TONE[flag.severity]}>{flag.severity}</Lozenge>
                    <Text weight="bold">{flag.title}</Text>
                  </Inline>
                  <Text>{flag.detail}</Text>
                  {flag.keys.length > 0 && <Text size="small">{flag.keys.join(', ')}</Text>}
                </Box>
              ))}
            </Stack>
          )}

          <Heading size="medium">Issues in this version ({report.counts.total})</Heading>
          <Table>
            <thead>
              <tr>
                <th>Issue</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Assignee</th>
              </tr>
            </thead>
            <tbody>
              {report.issues.map((issue) => (
                <tr key={issue.key}>
                  <td>
                    <Text>
                      {issue.key} — {issue.summary}
                    </Text>
                  </td>
                  <td>
                    <Lozenge appearance={issue.statusCategory === 'done' ? 'success' : 'default'}>
                      {issue.status}
                    </Lozenge>
                  </td>
                  <td>
                    <Text>{issue.priority || '—'}</Text>
                  </td>
                  <td>
                    <Text>{issue.assignee || 'Unassigned'}</Text>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>

          <Heading size="medium">Pull requests ({report.pullRequests.length})</Heading>
          {report.pullRequests.length === 0 ? (
            <Text>No Bitbucket pull requests found for this release.</Text>
          ) : (
            <Stack space="space.100">
              {report.pullRequests.map((pr) => (
                <Inline key={pr.id} space="space.100" alignBlock="center">
                  <Lozenge appearance={pr.state === 'MERGED' ? 'success' : 'moved'}>
                    {pr.state}
                  </Lozenge>
                  <Text>
                    {pr.title}
                    {pr.approved ? ' · approved' : ' · not approved'}
                  </Text>
                </Inline>
              ))}
            </Stack>
          )}

          <Heading size="medium">Linked Confluence decisions ({report.decisions.length})</Heading>
          {report.decisions.length === 0 ? (
            <Text>No decision pages linked to this release.</Text>
          ) : (
            <Stack space="space.100">
              {report.decisions.map((d, i) => (
                <Text key={i}>
                  {d.title} — {d.url}
                </Text>
              ))}
            </Stack>
          )}

          <Text size="small">
            Sources: {report.sources.jiraIssues} Jira issues · {report.sources.confluenceDecisions}{' '}
            Confluence decisions · {report.sources.bitbucketPullRequests} Bitbucket pull requests.
          </Text>
        </>
      )}
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
