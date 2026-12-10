# Release Radar

**Is this release actually ready to ship?** A Forge app for Jira that answers
that question with one score, built from the connected context a team already
has: issue status in Jira, decisions in Confluence, and pull requests in
Bitbucket.

Codegeist 2026 entry — **Apps for Software Teams**, also entered for the
**Best Agents (Rovo)** and **Best app with Atlassian MCP** bonus prizes.

## How it works

Pick a Jira version. Release Radar pulls every issue in that version, the
Confluence decision pages linked to those issues, and the Bitbucket pull
requests attached to them, then computes a readiness score out of 100:

| Part | Points | What it measures |
| --- | --- | --- |
| Completion | 40 | Share of issues in a Done status |
| Blockers | 20 | Share of blocking issues resolved |
| Code review | 20 | Share of pull requests merged |
| Freshness | 10 | Share of open issues updated in the last 14 days |
| Decisions | 10 | At least one linked Confluence decision page |

Bands: **Ready** (85+), **At risk** (60–84), **Not ready** (under 60). Every
point is traceable to a visible flag — open blockers, unmerged or unapproved
PRs, stale issues, issues with no acceptance criteria.

The same logic is available three ways, and they can never disagree because
they share one pure scoring module (`src/readiness.js`):
1. **Jira project page** (`jira:projectPage`) — the dashboard.
2. **Rovo agent** (`rovo:agent`) — ask "Is version 2.4.0 ready to ship?" in chat.
3. **MCP server** (`rovo:mcp`) — tools `get-release-readiness` and
   `list-release-blockers` for any agent.

A **Demo data** toggle shows the full experience on a fictional Atlas 2.4.0
release without a live Jira site.

## Project layout

```
manifest.yml                  Forge manifest (page, agent, MCP, actions)
src/
  index.js                    UI resolver (getVersions, getReadiness)
  jira.js                     Live Jira/Confluence/Bitbucket fetching
  readiness.js                Pure scoring logic (unit-tested)
  actions.js                  Rovo action handlers (agent + MCP)
  demo-data.js                Fictional Atlas 2.4.0 data for demo mode
  frontend/index.jsx          UI Kit 2 project page
resource/agent/prompts/       Rovo agent prompt
tests/readiness.test.js        5 unit tests (node:test)
devpost-writeup.md            Devpost submission draft
demo-video-script.md          Under-5-minute demo script
checklist.md                  The owner's remaining steps
```

## Verify locally

```bash
npm install
npm test        # 5/5 readiness tests
```

`forge lint` / `forge deploy` need an Atlassian account — see `checklist.md`.

## Status

- Scoring: unit-tested, 5/5 passing (verified 2026-11-22)
- Manifest: cross-references validated (actions, agent, MCP, resources)
- UI: JSX transforms cleanly; live deploy not yet run (needs owner's
  Atlassian account — see checklist step 3)
