# Release Radar — user checklist (Reuben's steps)

Everything in the repo is built. These are the steps only you can do,
because they need your accounts. Do them in order.

## 1. Accounts (free)
- [ ] **GitHub account** — you don't have one yet. Create it at github.com
      (use konshiruruby@gmail.com, the Gmail connected to Muse). Username
      suggestion: `reubenkonshiru` (or `konshiru-reuben` to match make.fun).
- [ ] **Devpost account** — devpost.com, sign up free. Then open
      https://codegeist2026.devpost.com/ and click **Join Hackathon**.
- [ ] **Atlassian account + free Cloud developer licence** —
      https://developer.atlassian.com/cloud/ → sign up free. This gives you
      a free Jira/Confluence developer site to install the app on.

## 2. Get the code onto GitHub
- [ ] Push this folder to a new **public** repo named `release-radar`
      (Devpost asks for a source-code link; public repos are the norm).
- [ ] If you get stuck, send me the GitHub username you created and I will
      walk you through the upload click by click.

## 3. Deploy the app (on your computer, after the Atlassian account exists)
```bash
cd release-radar
npm install
forge login            # opens Atlassian in your browser — sign in
forge register         # assigns the real app id (replaces the placeholder in manifest.yml)
forge deploy           # uploads the app
forge install          # pick your free Jira developer site
```
- [ ] Open your Jira site → pick a project → **Release Radar** in the left
      nav. Create a version with a few issues first if the project is empty
      (or use the in-app **Demo data** toggle to show Atlas 2.4.0).
- [ ] Create an **installation link** for the judges:
      `forge install --help` → "Start sharing your app" in the Forge docs
      (developer.atlassian.com/platform/forge/distribute-your-apps).
      Paste that link into the Devpost form.
- [ ] In Rovo chat, open the **Release Radar** agent and ask
      "Is version 2.4.0 ready to ship?" — confirm it answers with the score.
      (Needed for the Best Agents bonus prize.)

## 4. Demo video (under 5 minutes)
- [ ] Follow `demo-video-script.md` (4–4.5 min target). Record the screen
      while you use the app; speak the lines as written.
- [ ] Upload to your YouTube channel **REUBEN KONSHIRU**
      (https://www.youtube.com/@REUBENKONSHIRU) as **Public**.
- [ ] Copy the YouTube link.

## 5. Submit on Devpost (before Tue 22 Dec 2026, 8:00 PM WAT)
- [ ] Open https://codegeist2026.devpost.com/ → **Enter a Submission**.
- [ ] Paste the write-up from `devpost-writeup.md`.
- [ ] Category: **Apps for Software Teams**. Bonus prizes: **Best Agents**
      and **Best app with Atlassian MCP**.
- [ ] Links: installation link (step 3), YouTube demo video (step 4),
      GitHub repo (step 2).
- [ ] Submit. Screenshot the confirmation and send it to me.

## What is already done (no action needed)
- Forge app built: Jira project page, readiness scoring, Rovo agent, MCP server
- Scoring unit tests: 5/5 passing; manifest cross-references validated
- Devpost write-up draft + demo video script written
- Category chosen: Apps for Software Teams (best fit for a solo builder
  whose strength is real working apps with clear demos)
