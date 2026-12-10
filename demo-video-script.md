# Demo video script — Release Radar (target 4:00–4:30, hard limit 5:00)

Record on a real Jira developer site if possible; otherwise use the app's
built-in Demo data mode (Atlas 2.4.0) — it shows the identical UI. Speak
plainly, show the screen, no music needed. Upload to YouTube as Public.

## 0:00–0:25 — The problem (face to camera, then screen)
> "Every release meeting ends the same way. Someone asks: are we ready to
> ship? And the room guesses. The information exists — in Jira, in Confluence,
> in Bitbucket — but nobody has it in one place when the question is asked.
> Release Radar puts it in one place."

## 0:25–1:30 — The dashboard (screen recording, Jira project page)
1. Open the Jira project, click **Release Radar** in the left nav.
2. Version 2.4.0 is selected. Point at the score: **61/100 — At risk**.
3. Walk the breakdown bar: completion 23/40, blockers 10/20, code review
   10/20, freshness 8/10, decisions 10/10.
4. Scroll the blockers list, read the top two aloud:
   - "Blocker still open: ATLAS-107 — database connection pool exhaustion."
   - "Pull request open without approval for the same issue."
5. Show the issues table and the linked Confluence decisions at the bottom.

## 1:30–2:15 — Fix something, watch the score move
1. In Jira, move ATLAS-107 to Done (or mark its PR merged in the demo).
2. Refresh Release Radar. Score rises; the blocker flag disappears.
3. Say: "The score is not a guess — it is computed from the same data
   every time. Fix the work, the score follows."

## 2:15–3:15 — The Rovo agent (bonus prize)
1. Open Rovo chat, pick the **Release Radar** agent.
2. Type: "Is version 2.4.0 ready to ship?"
3. Show the answer: score, band, top blockers — same numbers as the dashboard.
4. Ask a follow-up: "What is blocking our next release?" Show the list.

## 3:15–3:50 — The MCP server (bonus prize)
1. Show the manifest snippet: `rovo:mcp` exposing `get-release-readiness`
   and `list-release-blockers`.
2. In an MCP client (or Rovo Studio), call `get-release-readiness` for
   project ATLAS, version 2.4.0. Show the JSON coming back with the same
   score, 61/100.
3. Say: "Same logic, third surface. Any agent can ask the question now."

## 3:50–4:20 — Close (face to camera)
> "Release Radar is a Forge app for software teams: one score, every blocker
> named, built from the context your team already has. Category: Apps for
> Software Teams. Thank you."

## Recording checklist
- [ ] Jira site has a project with a version and a few issues (or use Demo data)
- [ ] Screen text readable at 1080p (zoom the browser to 125% if needed)
- [ ] No copyrighted music, no third-party trademarks on screen
- [ ] Keep it under 5:00 — trim silence, not content
- [ ] Upload to YouTube as **Public**, title: "Release Radar — Codegeist 2026"
