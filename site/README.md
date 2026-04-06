# Codex Booklet Viewer

This app is now a local-only viewer for Markdown booklets generated in Codex.

## What it does

- reads saved booklet files from `../docs/booklets`
- shows a booklet picker in the UI
- loads the selected booklet through a local Vite API
- renders Markdown content as a readable document
- renders Mermaid code blocks inline as diagrams

## Current model

Codex is the authoring layer.

The site is the viewing layer.

That means the app no longer tries to:

- scan a repository and infer requirements on its own
- generate diagrams from Apex or Flow inside the browser flow
- act as the intelligence engine

Instead, you generate the booklet in Codex, save it under `docs/booklets`, and the viewer displays it cleanly.

For requirements-style booklets, the viewer also supports:

- `##` sections as left-rail tabs
- `###` PBI subsections under `13. PBI Implementation Plan` as horizontal PBI tabs
- one separate task card per numbered task, with title, estimate, goal, description, and implementation guide

## Future booklet baseline

For future requirements and task gathering, the current baseline is:

- inspect the repo before drafting solution tasks
- choose one implementation pattern early and stay consistent
- write tasks for a new developer, not for an analyst reviewing possibilities
- use labels in goals/descriptions and keep API names mainly in implementation guidance
- start `Goal` text like a normal sentence with an uppercase first word
- when first naming a repo asset, add a quick type note like `LWC`, `screen flow`, `quick action`, `Apex controller`, or `object`
- make every new field, picklist value, page-layout change, and field-history update explicit in the task that introduces it
- for every new field, list label, API name, and field type
- if a field exists to drive visibility or routing, also say what updates it, where it is used, and whether the launched flow/action re-checks it for stale-page safety
- for stage-based reviewer workflows, spell out approve and reject behavior explicitly
  - next `Assigned_User__c`
  - next `Approval_Stage__c`
  - required rejection comment behavior
  - any status or related-record update
- if the feature uses cloning or versioning, state clearly which record stays active and which becomes historical
- if visibility depends on child records, consider a maintained parent flag field instead of vague page-rule wording
- if notifications depend on the acting submitter, say how the system knows who that submitter is
- if the feature has downstream dependencies, call them out so adjacent processes are not forgotten
- make each task copy/paste friendly so it still makes sense by itself in Azure DevOps
- name the actual user action surface when a task is about submit, approve, reject, create, or launch behavior
- treat estimates as realistic build effort in the current org, not generic placeholders

The full house rules live in:

- [C:\Users\davis\OneDrive\Desktop\CodexProject1_To_Be_Named\docs\BOOKLET_AUTHORING_GUIDE.md](C:\Users\davis\OneDrive\Desktop\CodexProject1_To_Be_Named\docs\BOOKLET_AUTHORING_GUIDE.md)

## Run locally

```powershell
npm run dev
```

Then open the local Vite URL and select a booklet from the dropdown.

## Notes

- The booklet folder is currently hardcoded to `../docs/booklets` relative to the `site` folder.
- The local API lives in `dev/localWorkbenchPlugin.js`.
- The viewer currently expects Markdown files with optional Mermaid code fences.
- The booklet authoring reference lives at `../docs/BOOKLET_AUTHORING_GUIDE.md`.
- Reusable booklet-template guidance belongs in the authoring guide, not inside each generated booklet.
- Requirements booklets should be grounded in actual repo assets when possible, not written as greenfield designs if the org already has relevant flows, quick actions, LWCs, or Apex.
