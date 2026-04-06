# Booklet Authoring Guide

This document explains how to generate booklet files for the local Codex Booklet Viewer in this project.

## Purpose

The project has two separate roles:

- Codex or another AI is the authoring layer.
- The local site is the viewing layer.

That means booklet generation should happen before anything reaches the browser. The browser should only display already-authored Markdown and Mermaid content.

## Output Location

Save all generated booklets in:

`docs/booklets/`

Use one Markdown file per booklet.

Recommended filename patterns:

- `<ComponentName>_Booklet.md`
- `ADO_<FeatureName>_Booklet.md`

Examples:

- `ES_PippHeal_Batch_Booklet.md`
- `ADO_Final_Status_Report_Process_Booklet.md`

## Viewer Expectations

The viewer currently expects:

- Markdown files
- optional Mermaid code fences
- one top-level `# Title`
- major sections marked with `##`

The viewer uses `##` headings as section tabs in the left rail.

For section `13. PBI Implementation Plan`, the viewer also supports:

- one horizontal tab per `###` PBI subsection
- one separate task card per numbered task under `**Suggested tasks**`

## Recommended Booklet Structure

Use the code-explainer structure unless there is a strong reason to change it:

```md
# Component Name

Short description paragraph.

## 1. Purpose
## 2. Executive Summary
## 3. Batch Lifecycle
## 4. Main Decision Flow
## 5. Data Relationships
## 6. Source Selection Rules
## 7. Utility Event Ranking Rules
## 8. Fallback Behavior
## 9. Field Impact Summary
## 10. Test Coverage Map
## 11. Sequence View
## 12. Operational Notes
## 13. Conclusion
```

For requirements or future-state booklets, use this structure by default:

```md
# Feature or Process Name

Short description paragraph.

## 1. Overview
## 2. Executive Summary
## 3. Scope Breakdown
## 4. End-to-End Process Flow
## 5. Review Stage Matrix
## 6. Submission Rules and Validations
## 7. Record State and Business Effects
## 8. Assignment and Routing Logic
## 9. Reviewer Actions and Rejection Behavior
## 10. Program Monitoring and Final Closure
## 11. Fiscal Closeout Actions
## 12. Inferred Data and Object Relationships
## 13. PBI Implementation Plan
## 14. Open Questions and Design Assumptions
## 15. Conclusion
```

Not every booklet needs every section, but these are the current house styles.

## Writing Guidelines

Write for a human reader who is trying to understand the logic quickly.

Prefer:

- short paragraphs
- clear business-language explanations
- direct names for data sources, decisions, and outcomes
- concrete descriptions of what the class, flow, feature, or process changes
- implementation guidance that points to the real existing starting point
- wording that still makes sense after the task is copied into Azure DevOps on its own

Avoid:

- dumping raw code logic without interpretation
- overly long labels inside Mermaid nodes
- diagrams that require zooming just to understand the main path
- repeating the exact same information in multiple sections
- wording that sounds like code archaeology instead of implementation guidance

Good implementation wording:

- `The Manage Draw Requests button only renders when Funding Request status is Draw Ready.`
- `The Review quick action on Status Report already launches ScreenFlow_Review_Status_Report.`
- `Extend ScreenFlow_Submit_Status_Report_For_Approval to branch on Report_Type__c = 'Final'.`

Bad implementation wording:

- `The repository already uses...`
- `The repo already has...`
- vague statements that do not tell the builder what actual asset to open first

The goal is for a developer to read a task and immediately know which existing button, flow, field, LWC, quick action, or controller should be extended.

If a task depends on earlier work, keep the dependency reference if it helps, but still restate the actual flow, page, object, or quick action the developer should open. The copied task should stand on its own.

When you first mention an implementation asset in a booklet or task, add a short type hint before or after the name so the reader knows what it is. This does not need to be a full sentence.

Good examples:

- `Start in createCommunityGrantRevision, the portal LWC that shows the Revision entry point.`
- `Start from the quick action outfunds__Funding_Request__c.Create_Revision.`
- `Reuse ScreenFlow_Submit_Status_Report_For_Approval, the submit screen flow.`
- `Update CommunityGrantRequestBudgetController, the Apex controller behind the budget LWCs.`

Do not assume the reader already knows whether a named asset is a flow, LWC, quick action, page, field, Apex class, modal, or object.

For state-heavy features, be explicit about which record stays active, which record becomes historical, and how data is restored on rejection or revert. Do not hide that design in shorthand.

## Diagram Guidelines

### General

Use Mermaid for diagrams placed directly in the booklet.

Keep diagrams readable at normal browser zoom whenever possible.

If a diagram becomes too dense:

- shorten node labels
- raise the abstraction level
- move low-level detail into tables or bullets below the diagram

Do not rely on the viewer alone to rescue a hard-to-read diagram. The booklet source should already be reasonably clear.

### Process Diagrams

For lifecycle or decision diagrams:

- prefer a clear main path
- keep line crossings to a minimum
- use one diagram for the main decision flow when possible
- if one diagram becomes unreadable, simplify it before splitting it

Good process-diagram content:

- entry point
- key decisions
- major outcome branches
- final write/update action

For requirements booklets, every material review stage should show its own approve and reject branch. Do not draw a straight-line process if rejections route to different parties or change record state.

### Data Model Diagrams

For data relationships:

- include only the fields actually read or written by the logic
- avoid trying to show every field on every object
- prefer horizontally efficient layouts
- use relationship labels only when they help understanding

When possible:

- put cardinality / ordinality at the ends of the relationship line
- use the label in the middle of the line for the connecting field name
- use object and field labels in prose when they help readability
- keep API names where precision matters

Do not invent helper objects or relationships unless the booklet clearly marks them as proposed net-new design elements.

The current viewer supports `Vertical` and `Horizontal` modes for structure diagrams, and `Compact` where it makes sense, but the source diagram should still be authored with clarity in mind.

## Apex Booklet Checklist

For an Apex class booklet, capture:

- what triggers or runs the class
- what records are queried
- what related objects are loaded
- the main decision points
- the ranking or precedence rules
- the fields updated on the target record
- fallback behavior
- what the tests prove

## Flow Booklet Checklist

For a Salesforce Flow booklet, capture:

- what starts the flow
- which records or screens it touches
- the main decision branches
- subflows, creates, updates, and notifications
- the business outcome of each major path

If the flow is part of a reviewer or approval lifecycle, also capture:

- where the reviewer acts from
- what button, quick action, or record page launches the flow
- how approve and reject paths differ
- whether locking, routing, comments, and audit are handled in flow, Apex, approval history, or a hybrid design

## Requirements Booklet Guidance

When authoring a requirements booklet from Azure DevOps, Lucid, notes, or future-state discussions:

- treat the booklet as a solution proposal grounded in the current implementation
- inspect the repo before proposing tasks
- reuse existing flows, quick actions, LWCs, Apex controllers, fields, and layouts wherever the repo already has a meaningful starting point
- call out clearly when something is net-new
- be explicit about active record versus preserved historical record when the feature uses cloning or versioning
- call out downstream dependencies if the feature must expose flags, statuses, or data needed by adjacent processes

If the repo shows an existing partial implementation, the booklet should not describe the feature as greenfield.

Examples of good repo-grounded guidance:

- `Reuse Status_Report__c.Review and extend ScreenFlow_Review_Status_Report.`
- `Use the Final branch of ScreenFlow_Submit_Status_Report_For_Approval.`
- `Reuse Assigned_User__c, Approval_Stage__c, and ApprovingUser__c if they still fit the chosen UX.`

For Salesforce workflow features, be explicit about which pattern is being recommended:

- standard Approval Process
- flow-based approvals / orchestration
- custom Screen Flow / quick action review pattern
- hybrid model

Do not leave the pattern implicit.

For Salesforce requirements booklets, also be explicit about:

- which record is active versus preserved historical state
- which user action starts the process
- which surface the reviewer acts from
- whether rejection reopens the same record, restores prior data, or creates another version
- whether downstream processes need warnings, hard stops, or supporting data from this feature
- when a button must be hidden based on child-record conditions, whether a derived parent field is needed to drive visibility
- what stale-page or secondary-entry safeguard still blocks the action after page load

## PBI Implementation Plan Format

Section `13. PBI Implementation Plan` should be authored so the viewer can render:

- one horizontal tab per PBI
- one separate task card per numbered task

Use this content pattern inside each PBI section:

```md
### 26212 | PBI 1

**Card title:** Enable Final Status Report Submission and Initial Locking

**Description**

Short PBI summary.

**Acceptance criteria**

- ...

**Suggested tasks**

1. **Task title**
   Goal: short goal sentence.
   Estimated effort: `6 hours`
   Description:
   Short implementation-oriented description paragraph.
   Implementation Guide:
   - concrete build notes
   - actual existing assets to extend

2. **Task title**
   Goal: ...
   Estimated effort: `8 hours`
   Description:
   ...
   Implementation Guide:
   - ...
```

Rules:

- every task should have its own title
- every task should have an `Estimated effort`
- `Description` should explain what the task accomplishes in plain language
- `Implementation Guide` should describe how to build it in the current org/repo
- future tasks should build on earlier foundation PBIs instead of restating the entire architecture each time
- do not make testing its own task by default unless the PBI is explicitly about testing or validation tooling
- tasks should be copy/paste friendly for Azure DevOps and still make sense without the full booklet around them

## Task Writing Standard

When writing implementation tasks, optimize for a new developer picking up the card and immediately understanding what to build.

### Goal, Description, and Implementation Guide

Use this split consistently:

- `Goal`
  - one sentence
  - specific to the task
  - should state the actual outcome of the task, not general architecture intent
  - start like a normal sentence with an uppercase first word
- `Description`
  - explain only the change being made
  - do not waste description space on what stays the same unless that contrast is essential
  - do not use repo-archeology language
  - if the task is about submit, approve, reject, create, or launch behavior, name the actual user action surface so the reader knows where the action happens
- `Implementation Guide`
  - name the real flow, quick action, page layout, LWC, object, or field the developer should open
  - on first mention, add a quick note saying what the asset is
  - include the exact user-facing message when the requirement depends on one
  - call out new fields, picklist values, page layout changes, and field history in the task that introduces them
  - do not add filler lines like `Keep this on the record page` or `Keep this as the portal entry point` unless the placement itself is part of the requirement
  - if the task depends on an earlier task, still name the actual asset being updated instead of only saying `the flow created in PBI X`
  - if the task is about visibility or eligibility, explain how the condition is actually enforced in Salesforce, not just the business rule

### Wording rules

Prefer:

- labels in `Goal` and `Description`
- API names mainly in `Implementation Guide`
- short task titles
- direct action language
- clear user-action wording like `When the user clicks Submit For Community Grant Approval...`

Examples:

- `Add Final Submit Validation Branch`
- `Show Draw Request Unavailable Message`
- `Add Deputy Chief Final-Approval Branch`

Avoid:

- “the repository already uses…”
- “verify the workflow is fully configured…”
- “admin-facing configuration message”
- “if the business wants…” unless the requirement is truly undecided
- forward-looking notes like “later PBIs should…” inside the current task
- filler reminders like `keep this on the page` when the task already makes the location obvious
- shorthand like `terminal states` when the actual statuses can be written directly
- implementation wording that assumes the developer will infer where child-record checks belong

### Dependency rules

Only reference earlier work when it materially helps the builder.

Good:

- `Use the Final Approval Stage values created in PBI 6.`
- `Reuse Reviewer_Rejection_Comments__c created in PBI 6.`
- `Start in the budget revision approval-routing flow cloned from Screen_Flow_Assign_Program_Manager_and_Deputy_Chief.`

Avoid:

- `Later PBIs should…`
- `Future tasks can reuse…`

Past dependencies are helpful. Future-task reminders usually create noise.

### New field and metadata rules

If a task introduces any of the following, call it out explicitly in that task:

- new field
- new picklist value
- field history tracking
- page layout change
- quick action
- flow branch
- banner / UI component

Do not leave metadata changes implicit in prose.

For a new field, always list:

- label
- API name
- type

If a field is created to support UI visibility or routing, also state:

- what sets it
- where it is used
- whether the launched flow or action should still re-check it for stale-page safety

### Stage workflow rules

For reviewer-stage tasks, the implementation guide should usually say all of the following:

- on approve:
  - who `Assigned_User__c` is set to
  - what `Approval_Stage__c` becomes
  - any status or related-record side effect
- on reject:
  - rejection comment is required
  - where the actionable note is saved
  - where the cumulative history is appended, if applicable
  - who `Assigned_User__c` is set to next
  - what `Approval_Stage__c` becomes

If the same role appears twice in the workflow, use separate stage values so the process location stays unambiguous.

### Estimate heuristics

Use effort estimates as rough developer-build estimates, not implementation fantasy.

General heuristics:

- simple admin or page-layout task:
  - usually `2-4 hours`
- small extension to an existing flow:
  - usually `3-6 hours`
- medium flow branch or routing update:
  - usually `5-8 hours`
- LWC changes with UI logic:
  - usually `5-8 hours`
- LWC changes plus record-level enforcement or stale-state protection:
  - usually `6-10 hours`
- broad foundation work spanning quick action + flow + stage model:
  - usually `10-14 hours`

Use judgment, but bias toward realistic implementation effort in the current org rather than generic estimates.

Additional guidance:

- admin-only metadata work is usually on the lower end
- small extensions of an existing flow branch are usually lower than building a new flow pattern
- LWC changes with state handling or stale-page protection usually deserve higher estimates
- cross-object versioning, restore logic, and rejection recovery usually deserve higher estimates

## Requirements Booklet Lessons Learned

The `ADO_Final_Status_Report_Process_Booklet.md` booklet established a stronger baseline for future requirements-driven booklets. Use these lessons up front on the first draft:

- inspect the repo before writing tasks
- commit to one implementation pattern early
  - for example: standard approval, flow approval, or custom Screen Flow review
- do not mix competing architecture options in the same booklet once a direction is chosen
- use labels in the reader-facing parts of tasks
- make tasks read like actual work cards, not analysis notes
- if a statement applies to multiple sibling tasks, update all of them for consistency
- when the repo shows rollup fields, do not write tasks that imply direct edits to those rollups
- where a requirement depends on a specific user message, write the exact message in the task
- if the UI placement is meant to be flexible, state the intent without over-prescribing the layout
- if the feature uses cloning or versioning, call out the version model plainly:
  - which record is editable
  - which record is preserved
  - how version number changes
  - how revert works
- if visibility depends on child records, consider whether a maintained parent flag field is the cleanest way to drive button visibility
- when multiple users can work on the same record, do not assume `Applying Contact` or owner means `submitter`; add an explicit submitter field if the workflow needs that distinction
- if a task says a user is notified, be explicit about how the system knows who that user is
- if the feature has downstream dependencies outside the current PBIs, add a short section so adjacent processes are not forgotten
- when clarifications materially change the state model, approval chain, or editable scope, update the whole booklet for consistency instead of patching one isolated section
- task wording should be strong enough that a copied card can stand on its own in Azure DevOps

## Reusable Template Guidance

Reusable booklet guidance should live in project documentation, not inside each generated booklet.

That means:

- do not add a `Reusable Template for Future Apex Booklets` section to normal booklet outputs
- do not add a `Lucidchart Conversion Notes` section unless there is a specific project need for it
- keep generated booklets focused on the artifact being explained

If another AI needs a template, it should use this guide plus an example booklet instead of relying on extra template sections inside the booklet itself.

## Source Quality Standard

Another AI generating a booklet should aim for:

- accurate interpretation of the source artifact
- diagrams that explain, not just mirror, the raw implementation
- section names that remain stable across booklets
- consistent file naming and placement
- repo-grounded implementation guidance when the booklet is future-state or requirements-driven

The best current examples are:

- `docs/booklets/ES_PippHeal_Batch_Booklet.md`
- `docs/booklets/ADO_Final_Status_Report_Process_Booklet.md`

Use those files as the baseline examples for:

- tone
- sectioning
- diagram style
- PBI task-card formatting
- implementation effort estimates

## Project Context

Relevant project docs:

- `README.md` explains the local site launcher and project history
- `site/README.md` explains the booklet viewer model

Those files explain how the app runs, but this guide is the main reference for booklet generation.
