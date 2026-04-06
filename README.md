# Local Site Launcher

This workspace includes a reusable launcher that lets Codex or VS Code scaffold and run a local React + Vite site.

## Commands

Use the PowerShell launcher directly:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\site.ps1 new -Name site
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\site.ps1 launch -Name site
```

What the launcher does:

- `new` creates a React + Vite app in `<workspace>\<name>` if it does not already exist, then runs `npm install`.
- `launch` creates the app if needed, installs dependencies, opens the folder in VS Code, starts the Vite dev server, and prints the local URL.
- repeat `launch` calls reuse the running dev server when possible instead of starting another one.

## VS Code Tasks

This repo also includes two VS Code tasks:

- `Codex: New Site`
- `Codex: Launch Site`

Both tasks prompt for a site name and call the same `scripts/site.ps1` launcher.

## Current App

The default app in `site` is now a local-only Salesforce analysis workbench.

Version 1 supports:

- linking a local Salesforce repository by path instead of uploading it
- selecting a class, flow, or LWC from that repository
- generating a saved analysis bundle with:
  - a process diagram in Mermaid format
  - a data model sketch in Mermaid ER format
  - plain-English summary text for the selected component
  - upgrade priorities and a Salesforce preview concept

The API is local-only and is served by the Vite dev server at `/api/workbench/*` while `npm run dev` is running.

If `OPENAI_API_KEY` is set in the environment before launch, the workbench will also use the OpenAI Responses API to rewrite the summary, process stages, and data-model labels into more human-readable language. Without that key, it falls back to the local heuristic layer.

## Notes

- The launcher uses `npm.cmd` instead of `npm` so it works even when PowerShell script execution blocks `npm.ps1`.
- Dev server state is stored under `.site-state/`.
- The default site folder name is `site`.
