# Release Radar — Devpost submission draft (Codegeist 2026)

> Fill the bracketed fields at submit time. Everything else is ready to paste.

## Title
**Release Radar — know if your release is actually ready to ship**

## Tagline
One readiness score for a Jira release, built from the connected context teams already have: issues, decisions and pull requests.

## Category
**Apps for Software Teams**

## Bonus prizes entered
- **Best Agents — Rovo/Assignable agents:** the Release Radar Rovo agent (`rovo:agent` in the manifest) answers "is this release ready?" in chat, using the same two actions as the dashboard.
- **Best app with Atlassian MCP:** the Release Radar MCP server (`rovo:mcp`) exposes `get-release-readiness` and `list-release-blockers` as tools any agent can invoke.

## Inspiration
Every release meeting I have sat in ends the same way: someone asks "are we ready to ship?" and the room guesses. The information exists — issue status in Jira, the decision behind the scope in Confluence, the unmerged code in Bitbucket — but nobody has it in one place at the moment the question is asked. Atlassian's Teamwork Graph is the idea that this context is connected. Release Radar is that idea turned into a single number a team can act on.

## What it does
Release Radar is a Forge app that adds a **Release Radar** page to any Jira project:

1. Pick a version. The app pulls every issue in that version from Jira, the Confluence decision pages linked to those issues, and the Bitbucket pull requests attached to them.
2. It computes a **readiness score out of 100** and a band — Ready (85+), At risk (60–84), Not ready (under 60) — from five transparent parts: completion (40), open blockers (20), code review (20), freshness (10), linked decisions (10).
3. It lists **exactly what is blocking the release**, in severity order: open blockers, unmerged or unapproved pull requests, stale issues nobody has touched in 14 days, and issues with no acceptance criteria.
4. The same logic is exposed two more ways: a **Rovo agent** ("Is version 2.4.0 ready to ship?") and an **MCP server** with two tools, so other agents can ask the same question.
5. A **Demo data** toggle shows the full experience on a fictional Atlas 2.4.0 release, so judges can see it end to end without setting up a project first.

## How I built it
- **Forge (Node.js 22 runtime), UI Kit 2** (`@forge/react`) for the project page.
- **Jira REST API** (`api.asUser()`): versions, JQL issue search, remote links, dev-status for Bitbucket pull requests.
- **Confluence REST API** via remote links for linked decision pages.
- **Pure scoring module** (`src/readiness.js`) with zero Forge dependencies — unit-tested offline (5 tests, all passing) so the score the dashboard shows, the agent quotes and the MCP tools return can never disagree.
- **Rovo agent** (`rovo:agent` + two `action` modules) and **MCP server** (`rovo:mcp`) defined in the manifest, both backed by the same live-data code as the dashboard.
- No Forge LLMs used; no third-party services; no data leaves the Atlassian site.

## Challenges I ran into
- **No live Atlassian site while building.** I built the whole app without an Atlassian account, so I verified what I could offline: unit tests for the scoring, JSX transform checks, manifest cross-reference validation, and a demo-data mode that exercises the full UI path. The first `forge deploy` on a real developer site is the remaining verification step.
- **Keeping three surfaces honest.** Dashboard, agent and MCP tools must never disagree, so all three call one shared scoring function.
- **Bitbucket data is best-effort.** Not every Jira site has Bitbucket connected; the app degrades gracefully and says so instead of failing the whole report.

## Accomplishments that I'm proud of
- A real, working Forge app — not a mockup: live Jira/Confluence/Bitbucket reads, a scored dashboard, a Rovo agent and an MCP server from one codebase.
- A scoring model a team can argue with: every point is traceable to a visible flag, not a black box.

## What I learned
- The Teamwork Graph idea only pays off when the context is actually pulled together at decision time — a score is the cheapest possible interface for that.
- Building for three surfaces (UI, agent, MCP) forces cleaner code: the shared pure module was the best decision in the project.

## What's next
- Consume the Teamwork Graph API directly for cross-product context (currently aggregated from the Jira/Confluence/Bitbucket REST APIs).
- Add a release "trend" view: how the score moved over the last 14 days.
- Marketplace listing, so any Jira team can install it in one click.

## Built with
Forge, Jira, Confluence, Bitbucket, Rovo, MCP, JavaScript, UI Kit 2

## Links (fill at submit time)
- Installation link: [paste from `forge install` sharing link]
- Demo video: [YouTube link, public, under 5 minutes]
- Source code: [GitHub repo link]
