# SkillBack AI Prompt Preflight extension (Manifest V3)

Optional local reflection helper. The same trained supervised intent classifier as the web app runs in this popup. No host permissions, content scripts, browsing access, prompts sent to a service, storage permissions, accounts, keys or charges. Nothing is automatically injected into ChatGPT or other tools. English prototype; classifications are advisory.

## Install for free on desktop Chrome or Edge
1. Download the repository ZIP from [GitHub](https://github.com/upendra512/KalSchoolHai-ConstructEd/archive/refs/heads/main.zip) or clone the repo.
2. Unzip and open chrome://extensions (Edge: edge://extensions).
3. Enable Developer mode. Select **Load unpacked** and choose the extracted `skillback/extension` directory, not the repo root.
4. Pin SkillBack if desired. Click its icon, type a prospective request, optionally add an attempt, select your purpose and confirm AI is allowed.
5. Click **Analyse request**. Review the intent suggestion, and edit/copy the coaching prompt only if you choose. No automatic AI submission.
6. Disable or remove the extension any time from the extension manager.

## Verification
[Passing real Chromium extension test](https://github.com/upendra512/KalSchoolHai-ConstructEd/actions/runs/52359146869). The unpacked extension was installed into a fresh Playwright Chromium profile and tested on its real chrome-extension origin; permission audit, classification, abstention, rules override, generated prompt, popup reset, no observed external HTTP requests, and no page errors. Not Chrome Web Store published or installed in the entrant's personal browser. Edge not directly tested.

`python skillback/tests/extension.py` (requires Playwright Chromium).
