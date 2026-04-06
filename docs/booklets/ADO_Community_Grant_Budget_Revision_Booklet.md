# Community Grant Budget Revision

This booklet translates Azure DevOps Feature `25379` and its child PBIs into one future-state requirements document for the Community Grant Budget Revision process.

Primary source: `C:\Users\davis\Downloads\data.csv`

Source artifact: Lucidchart link captured in the Feature description  
[https://lucid.app/lucidchart/bd934708-1f1e-4d61-97b0-fafc52e007fc/edit?invitationId=inv_edad8a1e-0b05-4f0a-8da2-6c30eaff875e&page=BQImV8c_PMUU#](https://lucid.app/lucidchart/bd934708-1f1e-4d61-97b0-fafc52e007fc/edit?invitationId=inv_edad8a1e-0b05-4f0a-8da2-6c30eaff875e&page=BQImV8c_PMUU#)

## 1. Overview

This feature adds a controlled Community Grant budget revision process to the current Funding Request experience. It is not a separate application path. It extends the current Salesforce solution by tightening the revision entry points, reusing the existing revision flow and clone logic, extending the current budget editor, and layering a revision-specific approval path on top of the current Funding Request approval pattern.

At a high level, the process needs to:

- show `Revision` only when the Funding Request is eligible
- create a read-only cloned Funding Request as the historical baseline at revision start
- keep the current Funding Request as the active editable record during revision
- set the current Funding Request to `In-Progress` with `Version Number + 1`
- move related Community Grants to `Pending` during the revision window
- block new Draw Requests while the revision is active
- allow full revision editing across the Funding Request using the existing budget surfaces
- record all revision changes through the current revision audit pattern
- block revision submission if any Project or Activity balance is still negative
- route standard revisions through Program Staff and then `SFA`
- route amendments through Program Staff, Program Manager, Deputy Chief, and then `SFA`
- support two different reject outcomes:
  - `Reopen for Edits`
  - `Revert to Previous Version`

The CSV contains:

- `1` Feature
- `6` child Product Backlog Items

This booklet treats the Feature as the parent requirement and the PBIs as one linear implementation story.

---

## 2. Executive Summary

This feature is not greenfield. The current Salesforce solution already has real revision building blocks:

- `createCommunityGrantRevision`, the portal LWC that shows the `Revision` entry point
- `outfunds__Funding_Request__c.Create_Revision`, the Funding Request quick action
- `Screen_Flow_Create_Revision_by_Program_Analyst`, the current screen flow used to start revision
- `DeepCloneCommunityFundingRequests`, the Apex clone engine behind that flow
- `communityGrantRequestBudget`, the main budget page LWC
- `communityGrantRequestBudgetModal`, the budget modal LWC
- `CommunityGrantRequestBudgetController`, the Apex controller behind the budget editor
- `Revision__c` and `Revision_Line_Item__c` for revision audit and change logging
- `outfunds__Funding_Request__c.Submit_For_Community_Grant_Approval`, the current approval-entry quick action

Because of that, the right implementation approach is to extend the current revision and approval surfaces instead of inventing a new architecture.

The intended future-state path is:

- an eligible Funding Request shows `Revision`
- starting revision creates a read-only cloned Funding Request as the preserved baseline
- the current Funding Request becomes the active editable revision and moves to `In-Progress`
- the current Funding Request version number increments by `1`
- related Community Grants move to `Pending`
- the active editable Funding Request uses the current budget-management LWCs
- all revision changes are recorded against the active `Revision__c`
- submit blocks if any Project or Activity is still negative
- standard revision approval is `Program Staff -> SFA`
- amendment approval is `Program Staff -> Program Manager -> Deputy Chief -> SFA`
- approval restores Funding Request and Community Grant statuses
- rejection either reopens the current editable Funding Request or restores the prior version data

---

## 3. Scope Breakdown

| ID | Work Item | Functional Area |
| --- | --- | --- |
| 25664 | PBI 1 - Create Revision Button & Eligibility Logic | Revision entry points |
| 26205 | PBI 2 - Revision Process & Editable Funding Request | Revision mode, versioning, edit rules |
| 26206 | PBI 3 - Negative Balance Validation & Change Recording | Submit validation and audit |
| 26207 | PBI 5 - Approval Workflow & Revision Decision Field - Approval | Approval path |
| 26230 | PBI 6 - Approval Workflow & Revision Decision Field - Rejection | Reject path |
| 26208 | PBI 4 - Grant Amendment Process | Amendment branching |

The practical build order should be:

1. `PBI 1` revision entry and eligibility
2. `PBI 2` revision creation, active/editable mode, and draw blocking
3. `PBI 3` submit validation and change tracking
4. `PBI 5` approval decision model and standard revision routing
5. `PBI 6` rejection behavior and version recovery
6. `PBI 4` amendment branching on top of the base revision flow

---

## 4. End-to-End Revision Flow

```mermaid
flowchart TD
    A[User opens Funding Request] --> B{Revision Eligible?}
    B -->|No| C[Hide Revision entry point]
    B -->|Yes| D[Launch existing Revision entry surface]
    D --> E[Run Screen_Flow_Create_Revision_by_Program_Analyst]
    E --> F[Deep clone current Funding Request as read-only baseline]
    F --> G[Cloned Funding Request moves to Revised]
    G --> H[Current Funding Request version increments and moves to In-Progress]
    H --> I[Related Community Grants move to Pending]
    I --> J[User edits current Funding Request in existing budget LWCs]
    J --> K[Revision changes logged to Revision and Revision Line Item]
    K --> L{Submit For Community Grant Approval}
    L --> M{Any negative balance?}
    M -->|Yes| N[Block submit and show hard-stop message]
    M -->|No| O[Program Staff review]
    O --> P{Revision Decision}
    P -->|Rejected| Q{Reject option}
    P -->|Approved| R{Is Amendment?}
    R -->|No| S[SFA review]
    R -->|Yes| T[Program Manager review]
    T --> U[Deputy Chief review]
    U --> S
    S --> V{Revision Decision}
    V -->|Approved| W[Apply approved revision outcome]
    V -->|Rejected| Q
    W --> X[Restore Funding Request and Community Grant statuses]
    X --> Y[Mark revision approved]
    Q -->|Reopen for Edits| Z[Keep current Funding Request active and return to In-Progress]
    Q -->|Revert to Previous Version| AA[Restore cloned baseline values to current Funding Request]
```

### Flow Notes

- The `Revision` entry point should reuse the current portal and staff entry surfaces.
- The current Funding Request stays active during revision.
- The cloned Funding Request is the preserved read-only baseline.
- Negative balances are allowed during editing but not at submission.
- Standard revision approval is `Program Staff` and then `SFA`.
- Amendment approval adds `Program Manager` and `Deputy Chief` before `SFA`.
- Rejection is not one outcome. It splits into `Reopen for Edits` and `Revert to Previous Version`.

---

## 5. Eligibility and Revision Rules

### 5.1 Revision Eligibility

The `Revision` entry point should appear only when:

- the Funding Request has no active Status Report
- there are no active Draw Requests
- all existing Draw Requests are already `approved` or `rejected`

### 5.2 Editable Revision Scope

Once revision starts:

- the current Funding Request is the editable record
- the cloned Funding Request is the read-only baseline
- all fields that were editable on the initial application should be editable in revision
- users can create new Projects and Activities
- users can modify existing Projects and Activities
- users can zero out Activities by bringing balance to `$0`
- users can change leveraged-source activity values and other nonbudget fields that were editable on the initial application
- users cannot delete Projects or Activities that came from the original application
- newly created revision-only rows may be removed if the current editor already supports that behavior cleanly

### 5.3 Negative Balance Rules

The process should allow negative balances to exist at the start of a revision if they came from prior draw activity. However:

- the revision cannot be submitted if any Project or Activity balance is still negative
- the submit hard stop must show:
  - `The budget revision cannot be approved with a negative balance on a project/activity. Balance the project/activity to $0.`

Related downstream behavior also needs to stay aligned:

- the draw-request process should show a soft validation when a Grant Activity is negative
- the message should read:
  - `You have a Grant Activity has a negative balance. You will need to complete a revision in order to ensure compliant disbursement.`
- unresolved negative balances should hard stop Final Status Report submission in the related Final Status Report flow

---

## 6. Record State and Business Effects

| Record / Area | Effect |
| --- | --- |
| Current Funding Request | remains the active record, increments `Version Number`, moves to `In-Progress`, and becomes the editable revision |
| Cloned Funding Request | becomes the read-only baseline and moves to `Revised` |
| Funding Request versioning | `Previous_Version__c` should link the active Funding Request back to the preserved cloned baseline |
| Funding Request revision details | current `Revision Comment` and `Revision Date` pattern can still be reused where it fits |
| Community Grant | moves to `Pending` during the revision window and returns to its prior status on approval |
| Draw Requests | no new Draw Requests should be created while the Funding Request is actively in revision |
| Revision | the active `Revision__c` record should represent the current revision session in `In-Revision` |
| Revision Line Item | stores field-by-field change entries for the active revision |
| Review decision | `Revision Decision` should control approval or rejection outcome processing |
| Amendment mode | `Is Amendment` changes the reviewer path after Program Staff approval |

### Important state clarification

The current Salesforce solution already uses Funding Request statuses like:

- `Submitted`
- `In-Progress`
- `In-Review`
- `In-Revision`
- `Reviewed`
- `Approved`
- `Rejected`
- `Draw Ready`
- `Revised`

This feature should reuse those patterns where they still fit instead of introducing a second parallel status vocabulary.

---

## 7. Approval and Rejection Workflow

The feature introduces a review decision model around `Revision Decision`.

### Approval Path

The approval path should:

- add a `Revision Decision` field
- default it to `Pending`
- allow only the active reviewer to change it
- use `Program Staff -> SFA` for standard revisions
- use `Program Staff -> Program Manager -> Deputy Chief -> SFA` for amendments
- treat approval as final once processed

### Rejection Path

The rejection path should:

- require a rejection reason
- offer exactly two actions:
  - `Reopen for Edits`
  - `Revert to Previous Version`

### Outcome Expectations

| Outcome | Expected result |
| --- | --- |
| Approved | keep the current Funding Request as the accepted version, restore statuses, and mark revision approved |
| Reopen for Edits | keep the current Funding Request active, return it to `In-Progress`, and allow the submitter to continue editing |
| Revert to Previous Version | copy the cloned baseline data back to the current Funding Request and mark the rejected revision accordingly |

---

## 8. Change Tracking and Audit Model

The requirement says all Funding Request modifications during revision need to be recorded and easy for Program Staff to review. The current Salesforce solution already has a strong pattern for that:

- `Revision__c` as the active revision record
- `Revision_Line_Item__c` as the field-level change log
- `RevisionHelperInvocable` to compare the current Funding Request state and save revision line items

That means the recommended audit model is:

- reuse `Revision__c`
- reuse `Revision_Line_Item__c`
- turn on field history tracking for the revision-editable fields that matter on Funding Request, Project, Project Activity, and related records
- do not introduce a new revision-audit object

### Expected Audit Coverage

- revision created
- who started it
- who submitted it
- when it was created and submitted
- field-level changes while the revision is active
- reviewer approval or rejection outcome
- rejection reason
- which reject option was chosen
- if reverted, which version data was restored

---

## 9. Grant Amendment Workflow

The feature introduces an amendment branch on top of the base revision process.

Required behavior:

- add `Is Amendment` under the Application Evaluation section
- default it to unchecked / false
- let `Program Staff` determine whether the revision should be treated as an amendment
- if `Is Amendment = false`, route next to `SFA`
- if `Is Amendment = true`, route next to `Program Manager`, then `Deputy Chief`, and then `SFA`
- record workflow type, user, and timestamp

This should be treated as an extension of the current Funding Request evaluation and approval path, not as a separate disconnected feature.

---

## 10. Current Solution Signal and Extension Points

This feature already has strong implementation precedent in the current Salesforce solution.

### Existing Revision Entry and Cloning

- `createCommunityGrantRevision`, the portal LWC, already launches revision creation for Grantee users
- `outfunds__Funding_Request__c.Create_Revision`, the Funding Request quick action, already exists for staff
- `Screen_Flow_Create_Revision_by_Program_Analyst`, the current screen flow:
  - launches from the existing revision entry points
  - captures revision date and notes
  - calls `DeepCloneCommunityFundingRequests`
  - updates `Revision Comment`
  - updates `Revision Date`
  - sends the current revision creation alert

### Existing Clone and Version Logic

- `DeepCloneCommunityFundingRequests`, the Apex clone engine, already:
  - clones the Funding Request and related records
  - updates version metadata
  - uses `Previous Version`
  - uses `LockingRecordsHelper`

This feature needs to adjust that current behavior so the clone becomes the read-only baseline while the current Funding Request stays active and editable.

### Existing Budget Editing Surface

- `communityGrantRequestBudget`, the main budget page LWC
- `communityGrantRequestBudgetModal`, the budget modal LWC
- `CommunityGrantRequestBudgetController`, the Apex controller behind the editor

These already load and manage the Funding Request -> Project -> Project Activity -> Grant Activity structure. The main work is to extend their current status gating so the current Funding Request can stay editable during revision and support the broader revision edit scope.

### Existing Change Recording Pattern

- `RevisionHelperInvocable`, the Apex helper for diffing and line-item persistence
- `Revision__c`
- `Revision_Line_Item__c`

These already provide the strongest current pattern for revision delta tracking.

### Existing Approval Entry Pattern

- `outfunds__Funding_Request__c.Submit_For_Community_Grant_Approval`, the Funding Request submit quick action
- `Screen_Flow_Assign_Program_Manager_and_Deputy_Chief`, the current approval-routing flow

That is a strong signal that the revision approval path should extend the current Funding Request approval pattern instead of building a second approval engine.

---

## 11. Inferred Data and Object Relationships

```mermaid
erDiagram
    outfunds__Funding_Program__c {
        picklist Program_Type__c
    }

    outfunds__Funding_Request__c {
        picklist outfunds__Status__c
        number Version_Number__c
        lookup Previous_Version__c
        checkbox Revision_Eligible__c
        longtext Revision_Comment__c
        date Revision_Date__c
        picklist Revision_Decision__c
        checkbox Is_Amendment__c
    }

    Revision__c {
        masterdetail Funding_Request__c
        picklist Status__c
        lookup Submitted_By__c
        lookup User__c
        date Due_Date__c
    }

    Revision_Line_Item__c {
        masterdetail Revision__c
        text Action__c
        text What_Changed__c
        longtext Old_Value__c
        longtext New_Value__c
    }

    Status_Report__c {
        lookup Funding_Request__c
        picklist Status__c
    }

    Community_Grant__c {
        lookup Funding_Request__c
        picklist Grant_Status__c
    }

    Grant_Activity__c {
        lookup Community_Grant__c
        currency Balance__c
        currency Award_Amount__c
    }

    Funding_Program_Role__c {
        masterdetail Funding_Program__c
        lookup User__c
        picklist Role__c
        multiselect Counties__c
    }

    User {
        id Id
    }

    outfunds__Funding_Program__c ||--o{ outfunds__Funding_Request__c : outfunds__FundingProgram__c
    outfunds__Funding_Program__c ||--o{ Funding_Program_Role__c : Funding_Program__c
    Funding_Program_Role__c }o--|| User : User__c
    outfunds__Funding_Request__c ||--o{ Revision__c : Funding_Request__c
    Revision__c ||--o{ Revision_Line_Item__c : Revision__c
    outfunds__Funding_Request__c ||--o{ Status_Report__c : Funding_Request__c
    outfunds__Funding_Request__c ||--o{ Community_Grant__c : Funding_Request__c
    Community_Grant__c ||--o{ Grant_Activity__c : Community_Grant__c
```

### Data Model Notes

- `Revision Eligible`, `Revision Decision`, `Is Amendment`, and `Submitted By` should be treated as net-new unless a confirmed equivalent already exists.
- Draw Request data is intentionally not modeled above because this feature mainly uses Draw Requests as gating and blocking logic.
- The data model should stay as close as possible to the current Funding Request, Revision, and Community Grant structure.

---

## 12. Downstream Dependency Notes

This feature now has clear downstream dependencies that should stay aligned even if they are delivered in other work:

- draw-request pages should show the soft negative-balance warning when a Grant Activity is below zero
- Final Status Report submission should hard stop if unresolved negative balances still exist from prior reimbursement activity
- Program Staff need an easy way to compare the active editable Funding Request against the read-only cloned baseline

If those downstream items are delivered outside this feature, the revision solution should still expose the data and flags they need.

---

## 13. PBI Implementation Plan

These PBIs should be read as a linear build story:

- `PBI 1` gets the revision entry points and eligibility right.
- `PBI 2` starts revision, creates the baseline clone, keeps the current Funding Request editable, and blocks draws.
- `PBI 3` blocks invalid submit and records change history.
- `PBI 5` adds the approval decision model and standard revision routing.
- `PBI 6` adds the rejection model and version recovery behavior.
- `PBI 4` adds amendment routing on top of the base revision pattern.

Estimated hours below are best-effort manual build estimates for one Salesforce developer working in the current org shape.

Default implementation posture for this feature:

- extend the existing revision entry points first:
  - `createCommunityGrantRevision`, the portal LWC
  - `outfunds__Funding_Request__c.Create_Revision`, the Funding Request quick action
- reuse `Screen_Flow_Create_Revision_by_Program_Analyst`, the existing screen flow, and `DeepCloneCommunityFundingRequests`, the Apex clone engine behind it
- reuse `communityGrantRequestBudget`, the main budget page LWC, `communityGrantRequestBudgetModal`, the budget modal LWC, and `CommunityGrantRequestBudgetController`, the Apex controller behind them, as the main editable surface
- reuse `Revision__c`, `Revision_Line_Item__c`, and `RevisionHelperInvocable`, the Apex helper for revision diffing and persistence, for change tracking
- reuse the Funding Request approval-entry pattern already seen in `Submit For Community Grant Approval` and `Screen_Flow_Assign_Program_Manager_and_Deputy_Chief`

### 25664 | PBI 1

**Card title:** Create Revision Button and Eligibility Logic

**Description**

PBI 1 establishes when a Funding Request is allowed to start a budget revision and where the `Revision` entry point appears. The main job here is to tighten the current revision-entry assets so they only show when the Funding Request has no active Status Report and no active Draw Requests.

**Acceptance criteria**

- Show `Revision` when the Funding Request has no active Status Report and all existing Draw Requests are already `approved` or `rejected`.
- Hide `Revision` when an active Status Report exists.
- Hide `Revision` when an active Draw Request exists.
- Make the entry point available to both Grantee and DoD staff.

**Suggested tasks**

1. **Add Revision Eligible Field and Update Logic**
   Estimated effort: `8 hours`
   Goal: Create one Funding Request field that drives whether the `Revision` entry points should be shown.
   Description:
   Add a derived field on the Funding Request that becomes `true` only when there is no active Status Report and all existing Draw Requests are already `approved` or `rejected`. Use child-record-triggered flow updates to keep the field current.
   Implementation Guide:
   - Start from `outfunds__Funding_Request__c`, the parent object that will hold the display flag, and the related record-triggered flows on the Status Report and Draw Request objects that can recalculate it.
   - Add a new checkbox field on `outfunds__Funding_Request__c`:
     - label: `Revision Eligible`
     - API: `Revision_Eligible__c`
     - type: `Checkbox`
   - Reuse the existing display-flag pattern already seen on Funding Request in `Display_Community_Grant_Approval_Button__c`.
   - Add record-triggered flow updates so related child record changes recalculate `Revision_Eligible__c` on the parent Funding Request.
   - Recalculate the field when related Status Reports change.
   - Recalculate the field when related Draw Requests change.
   - Set the field to `true` only when:
     - there is no active Status Report
     - all related Draw Requests are already `approved` or `rejected`

2. **Update Portal Revision Button Visibility**
   Estimated effort: `6 hours`
   Goal: Make the portal `Revision` button only appear when the Funding Request is eligible for revision.
   Description:
   Update the existing portal revision launcher to use `Revision Eligible` instead of only checking Funding Request status.
   Implementation Guide:
   - Start in `createCommunityGrantRevision`, the portal LWC that shows the `Revision` entry point for Grantee users.
   - Use `outfunds__Funding_Request__c.Revision_Eligible__c` as the visibility gate for the `Revision` button.

3. **Update Funding Request Revision Entry for Staff**
   Estimated effort: `6 hours`
   Goal: Make the DoD staff revision entry point follow the same eligibility rules as the portal button.
   Description:
   The Funding Request page action for staff should use the same `Revision Eligible` field as the portal experience so Grantee and DoD users cannot start revision from different criteria.
   Implementation Guide:
   - Start from the quick action `outfunds__Funding_Request__c.Create_Revision`.
   - Update the dynamic action visibility on the Funding Request record page so staff only see or can run `Create Revision` when `outfunds__Funding_Request__c.Revision_Eligible__c = true`.
   - To prevent a stale page from creating a revision, `Screen_Flow_Create_Revision_by_Program_Analyst` should also check `outfunds__Funding_Request__c.Revision_Eligible__c` when the flow starts.
   - If `Revision_Eligible__c = false`, stop the flow and display this message: `This Funding Request is no longer eligible for revision. Refresh the page and review related Status Reports or Draw Requests before trying again.`

### 26205 | PBI 2

**Card title:** Revision Process and Editable Funding Request

**Description**

PBI 2 turns revision entry into a real editable revision mode. The process should create a read-only cloned baseline, keep the current Funding Request active and editable, move the right records into revision state, and let users edit the current Funding Request through the existing budget-management components.

**Acceptance criteria**

- Create a read-only cloned Funding Request baseline.
- Set the current Funding Request to `In-Progress`.
- Increment the current Funding Request version number.
- Mark the cloned Funding Request `Revised`.
- Allow full Funding Request editing behavior needed for revision mode.
- Do not allow delete of Projects or Activities from the original application.
- Move Community Grants to `Pending`.
- Block new Draw Requests during revision.
- Turn on field tracking for revision-editable data.

**Suggested tasks**

1. **Extend Revision Creation Flow**
   Estimated effort: `8 hours`
   Goal: Update revision start so the current Funding Request stays active and editable while a read-only clone is created as the baseline.
   Description:
   Starting revision should continue to use the existing create-revision flow and clone logic, but the resulting records should match the new budget-revision design.
   Implementation Guide:
   - Start in `Screen_Flow_Create_Revision_by_Program_Analyst`, the existing screen flow launched by the revision entry points.
   - Reuse `DeepCloneCommunityFundingRequests`, the Apex clone engine behind that flow.
   - Create a cloned Funding Request as the preserved baseline and set that cloned record to `Revised`.
   - Keep the current Funding Request as the active working record.
   - Increment the current Funding Request `Version Number` and set the current Funding Request status to `In-Progress`.
   - Update `Previous_Version__c` so the active Funding Request points back to the cloned baseline.
   - Reuse the current `Revision Comment` and `Revision Date` capture in this flow.

2. **Create Revision Record at Revision Start**
   Estimated effort: `5 hours`
   Goal: Create one active `Revision__c` record when a budget revision starts.
   Description:
   When revision starts, the system should also create or confirm one active `Revision__c` record linked to the active editable Funding Request. This record will hold revision line items and later review outcomes.
   Implementation Guide:
   - Start in `Screen_Flow_Create_Revision_by_Program_Analyst`, the screen flow that launches revision creation.
   - After the current Funding Request is put into revision mode, create or confirm one active `Revision__c` record linked to that Funding Request.
   - Set `Revision__c.Status__c = In-Revision`.
   - Use `Revision__c.Funding_Request__c` to link the revision record to the active editable Funding Request.
   - If the current revision-start process already creates this record, reuse that path and make sure it results in only one open `Revision__c` for the active revision.

3. **Extend Budget Editor for Full Revision Scope**
   Estimated effort: `16 hours`
   Goal: Let the current Funding Request use the existing budget editor for the full revision edit scope.
   Description:
   The active Funding Request in revision should use the current budget-management LWCs for all fields that were editable on the initial application, while still protecting original application records from delete actions.
   Implementation Guide:
   - Start in `communityGrantRequestBudget`, the main budget page LWC, `communityGrantRequestBudgetModal`, the budget modal LWC, and `CommunityGrantRequestBudgetController`, the Apex controller behind them.
   - Extend the current status gating so the active Funding Request in `In-Progress` can use the existing budget editor during revision.
   - Allow edits to all Funding Request fields that were editable on the initial application.
   - Allow creation of new Projects and Activities in revision mode.
   - Allow updates to leveraged-source activity values and other nonbudget fields that are editable on the initial application.
   - Block deletion of Projects and Activities that came from the original application.
   - Keep zero-out behavior by allowing the balance on an Activity to be brought to `$0`.

4. **Set Community Grants to Pending**
   Estimated effort: `4 hours`
   Goal: Move related Community Grants into the revision state when the budget revision starts.
   Description:
   When a Funding Request enters revision, its related Community Grants should move to `Pending` so the surrounding grant state matches the active revision window.
   Implementation Guide:
   - Extend the revision-start path in `Screen_Flow_Create_Revision_by_Program_Analyst`.
   - Update related `Community_Grant__c` records to `Pending`.
   - Keep this update tied to the revision-start transaction so grant state changes with the Funding Request version change.

5. **Block Draw Requests During Revision**
   Estimated effort: `8 hours`
   Goal: Stop new Draw Requests from being created while the Funding Request is in revision.
   Description:
   Once the Funding Request enters revision, the existing draw-request entry points should no longer allow new draws until the revision workflow is complete.
   Implementation Guide:
   - Reuse Funding Request status as the main gate for draw availability.
   - Extend `manageDrawRequests`, the button LWC, `drawRequestManagement`, the draw-request page LWC, and `drawRequestModal`, the draw modal LWC, so the current revision status blocks draw creation.
   - Display a clear user-facing message that Draw Requests are unavailable while the budget revision is in progress.
   - Keep the deeper modal guard so stale browser state cannot still create a draw.

6. **Enable Revision Field Tracking**
   Estimated effort: `6 hours`
   Goal: Turn on field history tracking for the revision-editable data the team needs to review.
   Description:
   Program Staff need an easy way to identify what changed during a revision. Field history should be enabled on the revision-editable fields that matter, alongside the existing `Revision__c` and `Revision_Line_Item__c` audit pattern.
   Implementation Guide:
   - Start in Object Manager for `outfunds__Funding_Request__c` and the related Project and Project Activity objects that are editable during revision.
   - Turn on field history tracking for the Funding Request fields that were editable on the initial application and remain editable in revision.
   - Turn on field history tracking for Project and Project Activity fields that are changed during revision and need reviewer visibility.
   - Keep the history scope aligned with the same editable fields defined in the budget editor task in this PBI.

### 26206 | PBI 3

**Card title:** Negative Balance Validation and Change Recording

**Description**

PBI 3 governs what happens when the active Funding Request revision is submitted. The revision can begin with negative values caused by prior draws, but it cannot move into review until every Project and Activity is balanced. This PBI also formalizes the change-recording path using the current revision objects.

**Acceptance criteria**

- Block submit when any Project or Activity is negative.
- Show the hard-stop message exactly as written.
- Allow submit when all balances are `>= 0`.
- Record changes for the active revision version.

**Suggested tasks**

1. **Add Revision Submit Balance Validation**
   Estimated effort: `8 hours`
   Goal: Block the Funding Request from entering review when any Project or Activity balance is below zero.
   Description:
   When the user clicks `Submit For Community Grant Approval` on the active Funding Request revision, the system should evaluate the full revised Funding Request and stop the submit action if any Project or Activity still has a negative balance.
   Implementation Guide:
   - Add this check to `outfunds__Funding_Request__c.Submit_For_Community_Grant_Approval`, the Funding Request Flow quick action used to submit the revision into review.
   - Run the validation before the submit flow routes the revision into Program Staff review.
   - Reuse the current Funding Request / Project / Project Activity / Grant Activity data shape already loaded by `CommunityGrantRequestBudgetController`, the Apex controller behind the budget editor.
   - Evaluate the active Funding Request revision only.
   - Block the submit action if any balance is less than `0`.
   - Display this message exactly: `The budget revision cannot be approved with a negative balance on a project/activity. Balance the project/activity to $0.`

2. **Save Revision Change Line Items**
   Estimated effort: `6 hours`
   Goal: Save Funding Request revision changes to the active `Revision__c` record.
   Description:
   Every change made to the active Funding Request revision should be saved as `Revision_Line_Item__c` records linked to the active `Revision__c` record for that Funding Request.
   Implementation Guide:
   - Start from `RevisionHelperInvocable`, the Apex helper that already compares Funding Request versions and saves `Revision_Line_Item__c` records.
   - Reuse `getFundingRequestCurrentState`, `getFundingRequestRevisions`, and `saveFundingRequestRevisions`.
   - When the active Funding Request revision changes, save those differences to the active `Revision__c` record in status `In-Revision`.
   - Link each saved `Revision_Line_Item__c` record to that active `Revision__c`.
   - Only compare and save changes for the active Funding Request revision, not older preserved versions.

### 26207 | PBI 5

**Card title:** Approval Workflow and Revision Decision

**Description**

PBI 5 adds the approval-side decision model for standard budget revisions. It should introduce the `Revision Decision` field, route review through the current Funding Request approval pattern, and apply the approved revision changes when the final decision is positive.

**Acceptance criteria**

- Add `Revision Decision` with `Pending`, `Approved`, and `Rejected`.
- Only the active reviewer can change it.
- Treat final decision as one-time and final.
- Route standard revisions to `Program Staff` and then `SFA`.
- On approval, restore Funding Request and Community Grant statuses.

**Suggested tasks**

1. **Add Revision Decision Field**
   Estimated effort: `4 hours`
   Goal: Create the review decision field used to approve or reject a budget revision.
   Description:
   The Funding Request review page needs a `Revision Decision` field that starts in `Pending` and can later be set to `Approved` or `Rejected`.
   Implementation Guide:
   - Start in Object Manager for `outfunds__Funding_Request__c` and the Funding Request page layout or Lightning record page where the Evaluation section is displayed.
   - Add a new picklist field on `outfunds__Funding_Request__c`:
     - label: `Revision Decision`
     - API: `Revision_Decision__c`
     - type: `Picklist`
   - Add picklist values:
     - `Pending`
     - `Approved`
     - `Rejected`
   - Add it to the Evaluation section of the Funding Request page.
   - Default the field to `Pending` for a newly created revision awaiting review.

2. **Add Revision Submitter Field**
   Estimated effort: `3 hours`
   Goal: Record which user submitted the budget revision into review.
   Description:
   Multiple users may work on the same Funding Request revision before it is submitted. Add a dedicated submitter field so reopen and rejection notifications can target the user who actually submitted the revision.
   Implementation Guide:
   - Start from `outfunds__Funding_Request__c.Submit_For_Community_Grant_Approval`, the Funding Request quick action and flow path that submits the revision, and the active `Revision__c` record tied to that Funding Request.
   - Add a new lookup field on `Revision__c`:
      - label: `Submitted By`
      - API: `Submitted_By__c`
      - type: `Lookup(User)`
   - When the user clicks `Submit For Community Grant Approval` for a budget revision, stamp the active `Revision__c.Submitted_By__c` field with the current user before the review routing starts.
   - Reuse this field in later rejection and reopen tasks when the booklet refers to the submitter.

3. **Route Standard Revisions Into Approval**
   Estimated effort: `8 hours`
   Goal: Submit standard budget revisions through the current Funding Request approval-entry pattern instead of creating a separate review engine.
   Description:
   When a standard revision passes validation, it should enter review through the existing Funding Request approval submit pattern, but with revision-specific routing.
   Implementation Guide:
   - Start from `outfunds__Funding_Request__c.Submit_For_Community_Grant_Approval`, the Funding Request quick action used to enter the current approval process.
   - Reuse `Screen_Flow_Assign_Program_Manager_and_Deputy_Chief`, the current reviewer-routing flow, as the starting pattern for revision routing.
   - Extend or clone that flow only as much as needed so revision routing does not break the current normal Funding Request approval path.
   - Keep this task scoped to the standard non-amendment path.

4. **Configure Program Staff and SFA Approval Path**
   Estimated effort: `8 hours`
   Goal: Make the standard revision review path stop at Program Staff and then SFA.
   Description:
   Standard budget revisions do not need the longer amendment chain. They only need Program Staff review and SFA review before approval is applied.
   Implementation Guide:
   - Start in the revision approval-routing flow that is cloned or extended from `Screen_Flow_Assign_Program_Manager_and_Deputy_Chief` for budget revisions.
   - In the standard revision approval branch, resolve the Program Staff reviewer and then the SFA reviewer.
   - Make `Revision Decision` editable only for the active reviewer role and read-only or hidden for everyone else.
   - Prevent duplicate final processing if the same revision is reopened after a decision has already been finalized.

5. **Apply Approved Revision Outcome**
   Estimated effort: `8 hours`
   Goal: Make approval restore the Funding Request and Community Grant statuses correctly and complete the active revision.
   Description:
   When the final reviewer on the standard revision path sets `Revision Decision = Approved`, the active Funding Request revision should remain the accepted version and the surrounding records should move back to their normal post-revision states.
   Implementation Guide:
   - Start in the final-approval branch of the budget revision approval-routing flow that is cloned or extended from `Screen_Flow_Assign_Program_Manager_and_Deputy_Chief`.
   - For standard revisions, the final approving reviewer is `SFA`.
   - Keep the current Funding Request as the accepted active version.
   - Mark the active `Revision__c` record as accepted or completed using the approved status model for this feature.
   - Restore the Funding Request and related Community Grant statuses to the correct post-approval state.

### 26230 | PBI 6

**Card title:** Rejection Workflow and Revision Recovery

**Description**

PBI 6 adds the reject-side behavior for budget revisions. Reject is not a simple closed state. The reviewer must choose whether the revision should reopen for more edits or restore the prior version data.

**Acceptance criteria**

- Reject offers two options:
  - `Reopen for Edits`
  - `Revert to Previous Version`
- Reject reason is required.
- Reopen keeps current revision values and unlocks the record for more edits.
- Revert restores the prior version data and records what was restored.
- Notifications and audit details are preserved.

**Suggested tasks**

1. **Add Reject Options and Required Reason**
   Estimated effort: `6 hours`
   Goal: Make rejection collect both a reject option and a required reason before the decision can be saved.
   Description:
   The reviewer must choose between reopening the revision and reverting it, and must enter a rejection reason before the reject action is allowed.
   Implementation Guide:
   - Start in the budget revision approval-routing flow and the Funding Request review page where the active reviewer sets `Revision Decision`.
   - Add the two reject options:
     - `Reopen for Edits`
     - `Revert to Previous Version`
   - Require a rejection reason before the reject action can complete.
   - Save the chosen reject option and rejection reason as part of the revision review outcome.

2. **Implement Reopen for Edits Path**
   Estimated effort: `8 hours`
   Goal: Set the current Funding Request revision back to `In-Progress` for edits.
   Description:
   If the reviewer chooses `Reopen for Edits`, keep the current Funding Request revision as the active version, set it back to `In-Progress`, and allow the user stored in `Revision__c.Submitted_By__c` to continue editing the same proposed changes.
   Implementation Guide:
   - Start in the `Reopen for Edits` reject branch of the budget revision approval-routing flow.
   - Keep the current Funding Request revision values in place.
   - Set the current Funding Request revision back to `In-Progress`.
   - If `Revision__c` status is part of the reopen behavior, move the active `Revision__c` record back to the working revision status used by this process.
   - Reopen the existing budget editing surface for the user stored in `Revision__c.Submitted_By__c`.
   - Notify the user stored in `Revision__c.Submitted_By__c` with the rejection reason and next-step guidance.

3. **Implement Revert to Previous Version Path**
   Estimated effort: `10 hours`
   Goal: Restore the cloned baseline data back onto the current Funding Request when rejection chooses revert.
   Description:
   If the reviewer chooses `Revert to Previous Version`, the system should copy the preserved cloned Funding Request values back onto the current active Funding Request instead of keeping the current revision values.
   Implementation Guide:
   - Start in the `Revert to Previous Version` reject branch of the budget revision approval-routing flow, then use the current Funding Request version chain with `Previous_Version__c` and the preserved cloned baseline.
   - Restore the prior version data from the cloned read-only Funding Request back onto the current active Funding Request.
   - Mark the rejected revision so support can tell it was rejected and reverted.
   - Record which version data was restored and when the revert happened.
   - If the program office chooses a manual revert action instead of an automatic revert, expose that action to Program Staff on the read-only cloned Funding Request and reuse the same underlying restore logic.

4. **Send Rejection Notifications and Audit Updates**
   Estimated effort: `6 hours`
   Goal: Make rejection outcomes visible to the submitter and support team.
   Description:
   Both rejection paths should notify the user stored in `Revision__c.Submitted_By__c` and leave a clear audit trail of what happened.
   Implementation Guide:
   - Start in the `Reopen for Edits` and `Revert to Previous Version` branches of the budget revision approval-routing flow, and update the active `Revision__c` record from that outcome path.
   - Send the notification to the user stored in `Revision__c.Submitted_By__c`.
   - Include:
     - the rejection reason
     - whether the revision was reopened or reverted
     - next steps
   - Update the active `Revision__c` record with the decision outcome.
   - Reuse `Revision_Line_Item__c` and existing object history where it fits instead of adding a new rejection-history object.

### 26208 | PBI 4

**Card title:** Grant Amendment Process

**Description**

PBI 4 adds amendment-specific behavior on top of the base revision process. The main addition is an `Is Amendment` flag that Program Staff uses to determine whether the longer amendment approval chain should run.

**Acceptance criteria**

- Add `Is Amendment` checkbox under Application Evaluation.
- Default it to false.
- If `Is Amendment = false`, route next to `SFA`.
- If `Is Amendment = true`, route next to `Program Manager`, then `Deputy Chief`, and then `SFA`.
- Record workflow type, user, and timestamp.

**Suggested tasks**

1. **Add Is Amendment Field**
   Estimated effort: `3 hours`
   Goal: Create the field that flags a Funding Request as amendment-driven instead of standard.
   Description:
   The Funding Request review experience needs a checkbox that Program Staff can set when the revision should follow the amendment approval path.
   Implementation Guide:
   - Start in Object Manager for `outfunds__Funding_Request__c` and the Funding Request page layout or Lightning record page where the Application Evaluation section is displayed.
   - Add a new checkbox field on `outfunds__Funding_Request__c`:
      - label: `Is Amendment`
      - API: `Is_Amendment__c`
      - type: `Checkbox`
   - Add it to the Application Evaluation section on the Funding Request page.
   - Default it to unchecked / false.

2. **Route Amendment Approvals**
   Estimated effort: `8 hours`
   Goal: Route amendments through Program Manager and Deputy Chief before SFA.
   Description:
   When Program Staff approves a revision and `Is Amendment` is checked, the Funding Request should continue to Program Manager, then Deputy Chief, and then SFA instead of routing directly to SFA.
   Implementation Guide:
   - Start in the budget revision approval-routing flow that is cloned or extended from `Screen_Flow_Assign_Program_Manager_and_Deputy_Chief`.
   - Add a branch that checks `Is_Amendment__c` after Program Staff review.
   - For `Is_Amendment__c = false`, route next to `SFA`.
   - For `Is_Amendment__c = true`, route next to `Program Manager`, then `Deputy Chief`, and then `SFA`.
   - Keep the standard revision route unchanged when `Is Amendment` is false.

3. **Record Amendment Workflow Audit Details**
   Estimated effort: `4 hours`
   Goal: Record which workflow type was started and who started it.
   Description:
   The system should capture whether the record entered the amendment workflow or the standard workflow, along with who triggered it and when.
   Implementation Guide:
   - Start in the amendment-routing branch of the budget revision approval-routing flow after the `Is Amendment` check has been added.
   - Record the workflow type selected at start time.
   - Record the user and timestamp that started that workflow path.
   - Reuse existing Funding Request or revision audit surfaces where possible before introducing a new audit object.

## 14. Open Questions and Design Assumptions

### Open Questions

- Which exact Draw Request object and status fields should be used to determine whether a draw is active versus already `approved` or `rejected`?
- Should revert to previous version run automatically from the rejection branch, or should Program Staff trigger it from an action on the read-only cloned Funding Request?
- Should internal staff be allowed to delete revision-created Activities if the portal path does not support the same behavior?
- Which exact initial-application editable fields should be included in the revision field-history-tracking scope if Salesforce field-history limits force prioritization?

### Design Assumptions

- The current revision entry points should be extended, not replaced.
- The active record during revision is the current Funding Request, not the cloned baseline.
- The cloned Funding Request is the read-only baseline for comparison and reversion.
- `Revision__c` and `Revision_Line_Item__c` remain the primary revision audit pattern.
- The current budget-management LWCs remain the main edit surface for budget revisions.
- Funding Request approval should extend the current approval-entry pattern rather than introducing a second custom review engine.

---

## 15. Conclusion

The current Salesforce solution already contains most of the building blocks for this feature: revision entry points, clone/version logic, budget editing surfaces, draw gating, and revision audit objects. The right implementation approach is to tighten and extend those existing assets so they satisfy the Community Grant budget-revision requirements directly.

That means the work is less about inventing new architecture and more about:

- making revision eligibility precise
- starting revision with the correct active-versus-cloned record model
- extending revision mode safely
- reusing the current revision change log
- adding the missing submit, approval, reject, and amendment behavior

If built that way, the feature should fit naturally into the current Funding Request and Community Grant model instead of becoming a parallel workflow system.
