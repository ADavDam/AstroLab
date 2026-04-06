# Final Status Report Process

This booklet translates Azure DevOps Feature `20149` and its child PBIs into one future-state requirements document for the Final Status Report review process.

Primary source: `C:\Users\davis\Downloads\Final Status Report Process (1).csv`

Source artifact: Lucidchart link captured in the Feature description  
[https://lucid.app/lucidchart/031f7dd8-2fef-4ec2-86e6-67c345b627d3/edit?invitationId=inv_9f041b2c-87d0-4946-bb7b-3864830a41ae&page=IePWnsw7k7L0#](https://lucid.app/lucidchart/031f7dd8-2fef-4ec2-86e6-67c345b627d3/edit?invitationId=inv_9f041b2c-87d0-4946-bb7b-3864830a41ae&page=IePWnsw7k7L0#)

## 1. Overview

The feature defines the end-to-end lifecycle for a `Final` Status Report after a Subgrantee submits it. The process is not just a single review step. It coordinates:

- submission validation
- automatic locking and assignment
- draw request restrictions
- multi-stage review and rejection routing
- monitor-ready stamping
- program monitoring follow-up
- final closeout actions
- fiscal cleanup actions

The CSV contains:

- `1` Feature
- `16` child Product Backlog Items

This booklet treats the Feature as the parent requirement and the PBIs as staged implementation slices of the same business process.

---

## 2. Executive Summary

Status Report submission now has two paths. If the report is not `Final`, it should continue through the current implemented submit/review behavior with no change. If the report is `Final`, it should branch into the governed custom Final review workflow layered onto the existing Status Report portal experience. Final submission is blocked unless required financial details and reviewer assignments exist. Once submitted, the same submit path already used by Status Reports should branch on report type, run the Final-only checks, initialize the Final review flow, lock the record, and update related records to reflect that final closeout review is in progress.

The workflow then moves through six review stages plus a Deputy Chief final approval. Reviewers work from the `Status_Report__c` record page through the existing `Review` quick action and `ScreenFlow_Review_Status_Report`, where the screen flow can require rejection comments before the reject action is allowed. Rejections do not terminate the process; they route the report backward to the correct prior role, preserve or transition status according to the stage, and send rejection notes to the affected party. After fiscal review, the process transitions into `Program Monitoring` before final Deputy Chief approval completes the Community Grant and triggers a closeout letter.

In addition to review routing, the feature also introduces:

- `Monitor Ready` auto-stamping
- Program Manager monitoring fields
- fiscal actions to cancel or return funds on Grant Activities
- revision-oriented behavior captured in implementation notes

---

## 3. Scope Breakdown

The parent Feature is decomposed into the following PBIs.

| ID | Work Item | Functional Area |
| --- | --- | --- |
| 20276 | PBI 0 - Submission Validations | Validation and revision entry rules |
| 26212 | PBI 1 - Enable Final Status Report Submission & Initial Locking | Submission, locking, initial assignment |
| 26213 | PBI 2 - Disable Draw Requests After Final Status Report Submission | Funding Request gating |
| 26214 | PBI 3 - Expand Reviewer Role Resolution and Support Reassignment | Assignment routing |
| 26216 | PBI 5 - "Monitor Ready" Date Auto-Set | Lifecycle stamping |
| 26217 | PBI 6 - Reviewer Actions: Approve or Reject (with Reopen on Reject) | Reviewer controls |
| 26218 | PBI 7 - Approval Workflow: Program Analyst (Stage 1) | Review stage 1 |
| 26219 | PBI 8 - Approval Workflow: Program Manager (Stage 2) | Review stage 2 |
| 26220 | PBI 9 - Approval Workflow: Grants Fiscal Staff (Stage 3) | Review stage 3 |
| 26221 | PBI 10 - Approval Workflow: Grants Fiscal Ops Manager (Stage 4) | Review stage 4 |
| 26222 | PBI 11 - Approval Workflow: Program Analyst (Stage 5) | Review stage 5 |
| 26223 | PBI 12 - Approval Workflow: Program Manager (Stage 6) | Review stage 6 |
| 26224 | PBI 13 - Final Approval: Deputy Chief + Closeout Letter + Complete Community Grant | Final review and closure |
| 26227 | PBI 16 - Program Manager Monitoring Fields | Monitoring data capture |
| 26228 | PBI 17 - Fiscal: Cancel Funds on Grant Activity (Balance to Zero) | Fiscal closeout action |
| 26229 | PBI 18 - Fiscal: Return Funds on Grant Activity (To Be Returned to Zero) | Fiscal closeout action |

---

## 4. End-to-End Process Flow

```mermaid
flowchart TD
    A[Subgrantee prepares Final Status Report] --> B{Submission valid and required roles present?}
    B -->|No| C[Show validation or assignment error and block submission]
    B -->|Yes| D[Use existing Status Report submit path]
    D --> E[Set Status Report status to Under Review]
    E --> F[Lock report for Subgrantee]
    F --> G[Resolve active Program Analyst using county plus active Funding Program]
    G --> H[Launch Final review flow]
    H --> I[Set Funding Request to In Review]
    I --> J[Disable new Draw Requests]
    J --> K[Set Monitor Ready to current date]
    K --> L[Stage 1 Program Analyst review in Review screen flow]
    L --> M{Stage 1 approve or reject?}
    N -->|Approve| O[Assign Program Manager and move to Stage 2]
    N -->|Reject| P[Return to Subgrantee, set In Progress, and reopen editing]

    O --> Q[Stage 2 Program Manager review in Review screen flow]
    Q --> R{Stage 2 approve or reject?}
    R -->|Approve| S[Assign Grants Fiscal Staff and set Community Grant to Under Review]
    R -->|Reject| T[Return to Program Analyst with adjustment notes]

    S --> U[Stage 3 Grants Fiscal Staff review in Review screen flow]
    U --> V{Stage 3 approve or reject?}
    V -->|Approve| W[Assign Grants Fiscal Ops Manager]
    V -->|Reject| X[Return to Program Manager with fiscal notes]

    W --> Y[Stage 4 Grants Fiscal Ops Manager review in Review screen flow]
    Y --> Z{Stage 4 approve or reject?}
    Z -->|Approve| AA[Move to Program Monitoring and assign Program Analyst]
    Z -->|Reject| AB[Return to Grants Fiscal Staff]

    AA --> AC[Stage 5 Program Analyst monitoring review in Review screen flow]
    AC --> AD{Stage 5 approve or reject?}
    AD -->|Approve| AE[Assign Program Manager for monitoring review]
    AD -->|Reject| AF[Return to Grants Fiscal Ops Manager]

    AE --> AG[Stage 6 Program Manager monitoring review in Review screen flow]
    AG --> AH{Stage 6 approve or reject?}
    AH -->|Approve| AI[Assign Deputy Chief for final review]
    AH -->|Reject| AJ[Return to Program Analyst]

    AI --> AK[Deputy Chief final review in Review screen flow]
    AK --> AL{Deputy Chief approve or reject?}
    AL -->|Approve| AM[Set Status Report to Program Approved]
    AM --> AN[Email Grant Closeout Letter]
    AN --> AO[Set Community Grant to Complete]
    AL -->|Reject| AP[Return to Program Manager in Program Monitoring]
```

### Flow Notes

- The workflow has one forward path, but every review stage is a real decision point with its own controlled reject target.
- Non-final Status Reports stay on the current implemented path. Only `Final` Status Reports enter the expanded review path described in this booklet.
- `Under Review` covers the initial review chain through fiscal review.
- `Program Monitoring` begins only after Grants Fiscal Ops Manager approval.
- Final closure requires Deputy Chief approval, closeout communication, and Community Grant completion.

---

## 5. Review Stage Matrix

| Stage | Reviewer | On Approve | On Reject | Resulting Status |
| --- | --- | --- | --- | --- |
| 1 | Program Analyst | assign Program Manager | return to Subgrantee and reopen for edit | `Under Review` on approve, `In Progress` on rejection to Subgrantee |
| 2 | Program Manager | assign Grants Fiscal Staff | return to Program Analyst | remains `Under Review` |
| 3 | Grants Fiscal Staff | assign Grants Fiscal Ops Manager | return to Program Manager | remains `Under Review` |
| 4 | Grants Fiscal Ops Manager | move to Program Monitoring and assign Program Analyst | return to Grants Fiscal Staff | `Program Monitoring` on approve |
| 5 | Program Analyst | assign Program Manager | return to Grants Fiscal Ops Manager | remains `Program Monitoring` |
| 6 | Program Manager | assign Deputy Chief | return to Program Analyst | remains `Program Monitoring` |
| Final | Deputy Chief | set `Program Approved`, send closeout letter, complete Community Grant | return to Program Manager | `Program Approved` on approve |

### Role Coverage

The CSV repeatedly assumes active users exist for:

- Program Analyst
- Program Manager
- Grants Fiscal Staff
- Grants Fiscal Ops Manager
- Deputy Chief

If one or more required active roles are missing, submission must be blocked up front.

---

## 6. Submission Rules and Validations

The feature introduces explicit submission-time controls before the review workflow is allowed to start.

### 6.1 Final Report Completeness

Submission must be prevented if expended funds are not captured for all status grant lines for the Final Status Report.

### 6.2 Missing Reviewer Assignment Path

Submission must also be prevented if the system cannot find at least one required active user in the assignment and review workflow. The CSV calls for an error message that tells the user that a Program Analyst or another required role is not assigned and that an administrator must correct the setup.

### 6.3 User-Facing Financial Warning Comments

The Feature acceptance criteria also state that the Subgrantee must enter a comment when:

- `Amount Drawn > Expended Amount`
- `Amount Drawn < Budget`

This means the final design likely needs both validation and guided user explanation, not just silent status updates.

### 6.4 Revision-Oriented Implementation Note

Implementation notes on `PBI 0` introduce a likely related revision pattern:

- if a Status Report is already approved, show `Create Revision`
- `Create Revision` deep-clones the Status Report and related child records
- the clone auto-stamps `Revision Number` and `Revision Date`
- the first step of the cloned report should capture a `Revision Note`

This looks adjacent to the final-report workflow and should be treated as either:

- part of this featureâ€™s extended lifecycle
- or a follow-on requirement that touches the same records

---

## 7. Record State and Business Effects

The feature updates more than the Status Report itself.

| Record / Area | Effect |
| --- | --- |
| Status Report | moves through `Under Review`, `In-Progress`, `Program Monitoring`, and `Program Approved` |
| Funding Request | set to `In Review` when Final Status Report submission is processed |
| Draw Requests | new submissions are blocked while final review is active |
| Community Grant | updated at Program Manager approval for Final review, then finalized when Deputy Chief closes the workflow |
| Assignment | initial reviewer is selected from county plus active Funding Program |
| Current review state | `Assigned_User__c`, `Approval_Stage__c`, reviewer fields, and the `Status_Report__c.Review` quick action drive the active reviewer experience |
| Review history | Final-report rejections append into a new long-text rejection-history field, while stage/status changes, reviewer fields, emails, and any enabled field history tracking provide the rest of the audit signal |
| Monitor Ready | auto-set to current date when the report enters the review process |
| Notifications | rejection emails and final closeout letter are sent at specific stages |

### Important State Clarification

The Feature acceptance text contains a few slightly inconsistent labels for intermediate status wording, especially between `Submitted` and `Under Review`. For booklet purposes, the dominant pattern across the child PBIs is:

- initial final submission enters an `Under Review` path
- fiscal completion transitions the item into `Program Monitoring`
- final Deputy Chief approval sets `Program Approved`

That status naming should be validated during implementation design.

---

## 8. Assignment and Routing Logic

Reviewer routing depends on organizational setup, not only on the report itself.

```mermaid
flowchart LR
    A[Final Status Report submitted] --> B[Resolve active Funding Program]
    B --> C[Resolve Subgrantee county]
    C --> D[Look up required assignment roles in Funding Program Role]
    D --> E[Find Program Analyst assigned to county within active program]
    E --> F{Active required roles exist?}
    F -->|No| G[Block submission and show assignment error]
    F -->|Yes| H[Set Program Analyst as first reviewer]
    H --> I[Optionally mirror reviewer and stage on Status Report]
    I --> J[Reviewer completes work from Status Report Review action]
```

### Assignment Assumptions

- county assignment is a primary routing key
- the active Funding Program determines the valid assignment context
- required reviewer roles are resolved from `Funding_Program_Role__c`
- inactive users must not be selected
- all downstream required reviewer roles must exist before submission can proceed

### Implementation Signal

`PBI 3` includes only one short implementation note: `Reroute`. That suggests the routing layer may need to support reassignment or correction after the initial submission.

---

## 9. Reviewer Actions and Rejection Behavior

Reviewer interactions are governed by `PBI 6` and then specialized by the stage PBIs.

### Core Reviewer Rules

- assigned reviewers can `Approve` or `Reject` from the `Status_Report__c` record page through the existing `Review` quick action and `ScreenFlow_Review_Status_Report`
- rejection requires `Adjustments Required`
- rejections reopen the record for the appropriate prior party
- notifications must carry rejection context
- for `Final` reports, each rejection also appends into a cumulative reviewer-rejection-comments field so users can see the full history of rejection notes in one place
- each action is captured through the existing Status Report review fields, comments, notifications, and field-history-enabled updates for audit and support tracing

### Rejection Principles

The rejection path is not uniform across all stages.

- Stage 1 rejection returns to the Subgrantee and reopens editing
- Stages 2 through 6 return to the previous internal reviewer role
- Deputy Chief rejection returns to Program Manager during Program Monitoring

That means the workflow needs explicit previous-step targeting, not just a generic "go backward" action.

---

## 10. Program Monitoring and Final Closure

The feature does not end with fiscal approval.

### Monitoring Phase

After Grants Fiscal Ops Manager approval:

- the Status Report enters `Program Monitoring`
- the report is assigned back to Program Analyst
- Program Manager later participates again during Stage 6

### Monitoring Fields

`PBI 16` adds Program Manager maintenance of:

- `Date Monitored`
- `Date Monitoring Closed`
- `Revision Completed`

Those fields must support:

- editing during Program Monitoring
- audit history
- date validation rules

### Final Closure

The final approval step requires all of the following:

- Deputy Chief approval
- Status Report status becomes `Program Approved`
- Submitter receives Grant Closeout Letter
- related Community Grant status becomes `Complete`

---

## 11. Fiscal Closeout Actions

Two PBIs extend the feature into financial clean-up on Grant Activity.

| PBI | Action | Expected Outcome |
| --- | --- | --- |
| 26228 | Cancel Funds | reduce unused funds until `Balance = 0` |
| 26229 | Return Funds | process returns until `To Be Returned = 0` |

Both fiscal actions also require:

- user stamp
- timestamp
- reason capture

These actions look like operational closeout utilities that support the broader Final Status Report closure process, even if they may live on a separate Grant Activity UI.

---

## 12. Inferred Data and Object Relationships

The CSV does not give a formal data model, but it strongly implies the following future-state relationships.

```mermaid
erDiagram
    direction LR

    Status_Report__c {
        picklist Report_Type__c
        picklist Status__c
        masterdetail Funding_Request__c
        lookup Assigned_User__c
        lookup Program_Analyst__c
        lookup Program_Manager__c
        picklist Approval_Stage__c
        checkbox ApprovingUser__c
        longtext Adjustments_Required__c
        longtext Reviewer_Rejection_Comments__c
        date Revision_Date__c
        number Revision_Number__c
    }

    outfunds__Funding_Request__c {
        lookup outfunds__FundingProgram__c
        formula Service_County__c
        picklist outfunds__Status__c
    }

    outfunds__Funding_Program__c {
        text Program_Type__c
    }

    User {
        id Id
    }

    Community_Grant__c {
        lookup Funding_Request__c
        picklist Grant_Status__c
        date Final_Completion_Date__c
    }

    Grant_Activity__c {
        lookup Community_Grant__c
        currency Balance__c
        currency Returned_Funds__c
        currency Canceled_Funds__c
    }

    Funding_Program_Role__c {
        masterdetail Funding_Program__c
        lookup User__c
        picklist Role__c
        multiselect Counties__c
    }

    outfunds__Funding_Program__c ||--o{ outfunds__Funding_Request__c : outfunds__FundingProgram__c
    outfunds__Funding_Program__c ||--o{ Funding_Program_Role__c : Funding_Program__c
    Funding_Program_Role__c }o--|| User : User__c
    outfunds__Funding_Request__c ||--o{ Status_Report__c : Funding_Request__c
    outfunds__Funding_Request__c ||--o{ Community_Grant__c : Funding_Request__c
    Community_Grant__c ||--o{ Grant_Activity__c : Community_Grant__c
```

### Repository Signal

This feature is not greenfield. The current repository already contains a meaningful Status Report portal surface and related Apex that should be treated as the starting point for implementation:

- `manageFinalReport` and `manageStatusReport` already create or navigate users into `Final` and `Status` reports from the portal.
- `statusReportLanding` already orchestrates the report landing experience, revision entry, and report-type availability.
- Existing Status Report Apex controllers already support portal read/write use cases, including the financial experience and revision cloning via `DeepCloneStatusReport`.
- `Status_Report__c` already carries fields that align to this design, especially `Assigned_User__c`, `Approval_Stage__c`, `Program_Analyst__c`, and `Program_Manager__c`.
- `Status_Report__c` already has `Date_Monitored__c` and `Date_Monitored_Closed__c`, so the monitoring-phase dates do not need a new home in the data model.
- Existing controllers load `Community_Grant__c` and `Grant_Activity__c` from `Status_Report__c -> Funding_Request__c`, which confirms Funding Request is the anchor record for the data model.
- `Funding_Program_Role__c` is the existing assignment object, with `Funding_Program__c`, `User__c`, `Role__c`, and `Counties__c`.
- `LockingRecordsHelper` provides an existing pattern for record locking that can be reused when Final review starts.
- The current org already has a Status Report review pattern built around `Status_Report__c.Review`, `ScreenFlow_Review_Status_Report`, `Assigned_User__c`, `Approval_Stage__c`, and `ApprovingUser__c`.

One caution from the repository: the current `Funding_Program_Role__c.Role__c` picklist contains `Program Analyst`, `Program Manager`, `Deputy Chief`, `Financial Analyst`, and `Operations Manager`, not the exact CSV labels `Grants Fiscal Staff` and `Grants Fiscal Ops Manager`. Implementation should confirm whether those fiscal stages map to the existing role values or require a picklist extension.
Another caution from the repository: I did not find an existing `Monitor Ready` field or a `Revision Completed` field. If those requirements remain in scope, they should be treated as net-new fields rather than assumed reuse.
I also did not find an existing cumulative reviewer-rejection-history field on `Status_Report__c`. If the business wants to retain every Final-review rejection note, that should be treated as a net-new long text area field.

That means this booklet should be implemented as an extension of the current portal / Status Report architecture, using the existing custom Status Report review flow pattern for reviewer work, not as a net-new standalone workflow application.

---

## 13. PBI Implementation Plan

This section turns each approved PBI into an implementation card. Use the tabs to review one backlog item at a time. The guidance below is intentionally opinionated: it favors the thin-trigger / handler / controller split already seen in the repository, reuses the existing Status Report and Funding Request patterns where possible, and avoids embedding durable business rules directly in UI code.

These PBIs should be read as a linear build story, not as independent work items:

- `PBI 0` establishes the Final-only validation rules.
- `PBI 1` confirms the Final submit entry path and initial lock/reviewer setup.
- `PBI 2` adds the Funding Request side effects and draw-request block.
- `PBI 3` expands reviewer resolution and reassignment.
- `PBI 5` adds the `Monitor Ready` stamp.
- `PBI 6` extends the shared review flow, stage model, and cumulative rejection history.
- `PBIs 7-13` add one review stage at a time on top of the scaffolding created in `PBI 6`.
- `PBI 16` adds monitoring-phase field maintenance.
- `PBIs 17-18` add the fiscal closeout actions on `Grant_Activity__c`.

Estimated hours below are best-effort build estimates for one developer implementing the task manually in the current org shape. They assume normal unit-test coverage and configuration work, but not full UAT, deployment coordination, or post-release fixes.

Default implementation posture for this feature:

- Extend the existing portal Status Report experience first, especially `manageFinalReport`, `manageStatusReport`, `statusReportLanding`, and the `statusReport*` LWC/controller family.
- Use the same submit button and submit flow path already used for Status Reports. If `Report_Type__c` is not `Final`, keep the current implemented path. If `Report_Type__c = 'Final'`, branch into the expanded Final-review logic.
- Reuse the existing Status Report review pattern first, especially `Status_Report__c.Review`, `ScreenFlow_Submit_Status_Report_For_Approval`, and `ScreenFlow_Review_Status_Report`.
- Reuse existing `Status_Report__c` fields where possible: `Assigned_User__c`, `Approval_Stage__c`, `ApprovingUser__c`, `Program_Analyst__c`, and `Program_Manager__c`.
- Require rejection comments in `ScreenFlow_Review_Status_Report` for each reject path.
- Add a dedicated Final-only long text field for cumulative reviewer rejection comments if the business wants every rejection note preserved on the record without introducing a child history object.

### 20276 | PBI 0

**Card title:** Submission Validations

**Description**

PBI 0 is the first build layer for the Final path. The triggering action is the flow `ScreenFlow: Submit Status Report For Approval`. This PBI should block submission when required financial inputs are missing, when the required assignment roles cannot be resolved, and when variance-comment rules are not satisfied on the related Status Grant Lines.

**Acceptance criteria**

- `AC0.1` For a `Final` Status Report, if one or more related `Status Grant Line` records have `Amount Expended = NULL` where `0` is still valid, submit is blocked and the user sees: `Please return to the 'Grant Financial' step of the Status Report and ensure each entry has a value entered for 'Expended' before submitting.`
- `AC0.2` If one or more required active Program Roles with active users cannot be resolved for the Funding Program and application county, submit is blocked and the user sees: `This record does not have a Program Analyst or other Program Roles assigned. Please contact your system administrator to ensure the appropriate roles are configured.`
- `AC0.3` If `Amount Drawn > Amount Expended`, the related Status Grant Line requires a comment before submit can complete.
- `AC0.4` When that overdraw condition exists, the UI shows a message explaining that a variance comment is required and prevents submit until it is supplied.
- `AC0.5` If `Amount Drawn < Budget`, the related Status Grant Line requires a comment before submit can complete.
- `AC0.6` When that underspend condition exists, the UI shows a message explaining that a variance comment is required due to underspend.

**Suggested tasks**

1. **Add Final Submit Validation Branch**
   Estimated effort: `4 hours`
   Goal: make `ScreenFlow_Submit_Status_Report_For_Approval` block Final submission when one or more related Status Grant Line records are missing Amount Expended.
   Description:
   When the Report Type on the Status Report is Final, `ScreenFlow_Submit_Status_Report_For_Approval` should check related Status Grant Line records and stop submission if any line is missing Amount Expended. A value of `0` is valid and should not be treated as missing.
   Implementation Guide:
   - Start in `ScreenFlow_Submit_Status_Report_For_Approval`, which is launched from the current Status Report submit experience.
   - If the Report Type on the Status Report is Final, query the related Status Grant Line records and block submit when Amount Expended is blank. Treat `0` as valid entered data.
   - Display this message when submission is blocked: `Please return to the 'Grant Financial' step of the Status Report and ensure each entry has a value entered for 'Expended' before submitting.`
   - Keep this logic in the screen flow itself or in a subflow.
   - Keep the current non-final behavior unchanged.

2. **Validate Required Program Roles**
   Estimated effort: `8 hours`
   Goal: block Final submit unless every reviewer role required by the downstream Final workflow can be resolved for the active Funding Program and county.
   Description:
   In `ScreenFlow_Submit_Status_Report_For_Approval`, on submission of a Status Report with Report Type = Final, check whether a `Funding Program Role` record exists for each reviewer needed in the Final approval process. If one or more required reviewer roles is missing, block submission.
   Implementation Guide:
   - Add this validation to the Final branch of `ScreenFlow_Submit_Status_Report_For_Approval`.
   - Resolve the county from the same Funding Request / applying organization path already used by the current submit flow.
   - Check `Funding_Program_Role__c` for active assignments for `Program Analyst`, `Program Manager`, `Financial Analyst`, `Operations Manager`, and `Deputy Chief`.
   - Treat this as a full-workflow readiness check, not only a Stage 1 reviewer lookup.
   - If one or more required roles cannot be resolved, block submission and display this message: `This record does not have a Program Analyst or other Program Roles assigned. Please contact your system administrator to ensure the appropriate roles are configured.`
   - Keep this logic in the submit flow itself or in a subflow.

3. **Add Final Variance Comment Rules**
   Estimated effort: `8 hours`
   Goal: require and save a variance comment on the Status Report when either `Amount Drawn > Amount Expended` or `Amount Drawn < Budget`.
   Description:
   In `ScreenFlow_Submit_Status_Report_For_Approval`, after the missing Amount Expended and required Program Role checks pass, evaluate the related Status Grant Lines for the two variance conditions and block submission until a required variance comment has been entered on the Status Report. This task should also add the Status Report field that stores that comment.
   Implementation Guide:
   - Run both variance rules from the Final branch of `ScreenFlow_Submit_Status_Report_For_Approval`.
   - If one or more related Status Grant Lines meet either variance condition, block submission until the user enters the required variance comment on `Status_Report__c`.
   - Add a new long text area field on `Status_Report__c` named `Submission_Variance_Comment__c` with label `Submission Variance Comment`.
   - Use `Submission_Variance_Comment__c` for both overdraw and underspend variance comments.
   - Show the correct user-facing message while the user is on the form and keep submit blocked until the required comment has been saved.
   - Keep the rule order explicit: this check runs only after the required-expended and required-role validations succeed.

### 26212 | PBI 1

**Card title:** Enable Final Status Report Submission and Initial Locking

**Description**

Subgrantees need the existing submit action to move a Final Status Report into the review workflow using the submit logic that already exists today. This PBI is the review-entry layer that sits directly after the validation work in `PBI 0`. It is mainly about extending the current submit flow for the Final-specific path, not rebuilding reviewer setup from scratch.

**Acceptance criteria**

- On valid submit, the Final Status Report enters the review workflow.
- Status changes to `Under Review`.
- The record is locked for the Subgrantee.
- The first reviewer is the active Program Analyst for the correct county and active funding program.
- The Subgrantee can see current status and assigned reviewer after submit.

**Suggested tasks**

1. **Route Final Reports Through Submit Flow**
   Estimated effort: `4 hours`
   Goal: make the current submit button and `ScreenFlow_Submit_Status_Report_For_Approval` the only entry point for starting Final review.
   Description:
   When a Final Status Report is submitted, use `ScreenFlow_Submit_Status_Report_For_Approval` to start the review process, set the record to Under Review, lock it, and assign the first reviewer.
   Implementation Guide:
   - After `PBI 0` validations succeed, branch on `Status_Report__c.Report_Type__c`.
   - If the report is not `Final`, keep the current implemented path unchanged.
   - If the report is `Final`, continue through the current review-entry path so the record is locked, `Assigned User` and `Approval Stage` are populated, and the initial `Program Analyst` is notified.
   - Add a guard that stops the flow from restarting review if the record is already in `Under Review` or already has an active Final review stage.

### 26213 | PBI 2

**Card title:** Disable Draw Requests After Final Status Report Submission

**Description**

Once final closeout begins, the related Funding Request must move to `In Review`, and Subgrantees must be prevented from submitting new Draw Requests until the final workflow is complete.

**Acceptance criteria**

- Final submission sets the related Funding Request status to `In Review`.
- New Draw Requests are blocked while the Funding Request remains in the final-review state.
- Users see a clear message explaining why Draw Requests are unavailable.

**Suggested tasks**

1. **Set Funding Request to In Review**
   Estimated effort: `3 hours`
   Goal: set the parent Funding Request to In Review when a Final Status Report enters review.
   Description:
   When Final submission succeeds, update the parent Funding Request status to In Review so the existing draw-request gating starts blocking new draws.
   Implementation Guide:
   - Extend the Final branch created in `PBI 1`.
   - When Final submit succeeds, update the parent Funding Request status to `In Review` in the same transaction.
   - Review `Record_Trigger_Community_Grant_After_Save`, which can move the Funding Request back to `Draw Ready`, and add a guard so Final-review records are not reopened for draws prematurely.

2. **Show Draw Request Unavailable Message**
   Estimated effort: `3 hours`
   Goal: make it obvious on the Funding Request page why the draw-request entry point is gone during Final review.
   Description:
   When the Final Status Report moves the Funding Request to `In Review`, users should see a clear message that draw requests are currently unavailable.
   Implementation Guide:
   - Check if the Funding Request Status is `In Review`.
   - In `manageDrawRequests`, keep using `outfunds__Funding_Request__c.outfunds__Status__c` as the gate for the `Manage Draw Requests` button. Once the Funding Request moves to `In Review`, that button should no longer render.
   - Add a banner on the top of the Funding Request page that says draw requests are unavailable while the Final Status Report is under review.
   - Reuse the existing `bannerAlert` LWC if its warning/error presentation fits this page layout; otherwise keep the banner implementation lightweight and consistent with the current Funding Request UI.

3. **Block Draw Request Management Screen**
   Estimated effort: `6 hours`
   Goal: stop the draw-request management page from showing normal draw UI when the Funding Request is in Final review.
   Description:
   If a user still reaches the draw-request management page directly, the page should not show the normal tables or actions. It should display a message that draw requests are unavailable.
   Implementation Guide:
   - In `drawRequestManagement` (the page LWC opened from `Manage Draw Requests`), check Funding Request status when the screen loads.
   - If the Funding Request is `In Review`, do not render the normal draw-request tables.
   - Display a message that draw requests are unavailable while the Final Status Report is under review.
   - Reuse `bannerAlert` here too if it fits naturally inside the current page shell.

4. **Block Draw Request Modal Save and Submit**
   Estimated effort: `6 hours`
   Goal: prevent stale browser state or bookmarked URLs from creating draws after the Funding Request enters Final review.
   Description:
   If a user reaches the create or edit modal after the Funding Request is already `In Review`, the modal should not allow `Save` or `Submit`. This specifically protects stale browser state, bookmarked URLs, or an already-open page that was loaded before the Funding Request left `Draw Ready`.
   Implementation Guide:
   - In `drawRequestModal` (the create/edit modal launched from the management page), add one last guard before `Save` or `Submit`.
   - Today this component uses `lightning/uiRecordApi`, so this guard should not be client-only.
   - Back it with record-level validation or equivalent server-side enforcement so a stale browser tab or bookmarked URL still cannot create a new draw while the Funding Request is `In Review`.

### 26214 | PBI 3

**Card title:** Expand Reviewer Role Resolution and Support Reassignment

**Description**

The initial Program Analyst and Program Manager lookup already exists in the current submit flow. This PBI should expand that same role-resolution pattern so the rest of the Final review chain can use it, and define how reviewer reassignment works when a user must be switched mid-stage. This is the routing foundation that later stage PBIs depend on.

**Acceptance criteria**

- The active funding program is identified correctly.
- The Program Analyst is resolved from county plus active-program assignment.
- Missing required active roles cause submission to fail.
- The implementation can support reroute and reassignment behavior if reviewer assignments change.

**Suggested tasks**

1. **Extend Final Reviewer Role Resolution**
   Estimated effort: `6 hours`
   Goal: resolve every Final reviewer from Funding Program Role using the Funding Program and county combination.
   Description:
   Extend the current reviewer lookup so the Final process can resolve Program Analyst, Program Manager, Financial Analyst, Operations Manager, and Deputy Chief from Funding Program Role.
   Implementation Guide:
   - Start from `Get_Program_Analyst_and_Program_Manager` in `ScreenFlow_Submit_Status_Report_For_Approval`.
   - Keep `Funding_Program_Role__c` as the only reviewer source and use the Funding Request county path already present in the flow.
   - Use the current org role values `Financial Analyst` and `Operations Manager` for the fiscal stages.
   - Reuse `Assigned_User__c` as the active reviewer pointer.

2. **Add Final Review Reassignment Path**
   Estimated effort: `6 hours`
   Goal: let an admin or support user change the current reviewer for an in-flight Final review stage.
   Description:
   Add a supported reassignment path so the current reviewer can be changed when staffing changes or ad hoc routing is required.
   Implementation Guide:
   - Use the `Status_Report__c` record page as the working surface because that is where the existing `Review` quick action already lives.
   - Add `Assigned_User__c` to the page layout and make it read only so only system admins can edit it.
   - When reassignment is needed, update `Assigned_User__c` to the correct reviewer for the current stage.
   - Make sure field history tracking is enabled so reassignment changes are visible for audit purposes.

### 26216 | PBI 5

**Card title:** Monitor Ready Date Auto-Set

**Description**

When a Final Status Report first enters the review workflow, the system should stamp `Monitor Ready` with the system date. This is a small lifecycle-stamping PBI that builds on the Final submit path established in `PBI 1`.

**Acceptance criteria**

- `Monitor Ready` is set automatically when the workflow is created.
- The date comes from the system, not the user.

**Suggested tasks**

1. **Stamp Monitor Ready on Final Submit**
   Estimated effort: `3 hours`
   Goal: set Monitor Ready when a Final Status Report successfully enters review.
   Description:
   Stamp Monitor Ready at the end of the successful Final submit path. If the field does not already exist, create it in this task.
   Implementation Guide:
   - Extend the Final branch established in `PBI 1`.
   - If no existing `Monitor Ready` field exists, add it in this PBI on the approved object and expose it on the relevant Status Report page layout or record page.
   - Stamp the field only after Final submit has passed validation and the report is actually entering review.

### 26217 | PBI 6

**Card title:** Reviewer Actions: Approve or Reject

**Description**

Reviewers need a common action model: they can approve or reject, rejections require `Adjustments Required`, the report routes back correctly, and notifications carry the rejection context. This PBI is the main reviewer-flow foundation that every stage PBI after it extends.

**Acceptance criteria**

- Assigned reviewers can approve or reject the report.
- Reject requires `Adjustments Required`.
- Reject reopens or reroutes the record to the correct prior party.
- Reject sends the right notification with reviewer notes.
- For `Final` reports, each rejection appends to a cumulative reviewer rejection comments field on `Status_Report__c`.

**Suggested tasks**

1. **Extend Review Flow for Final Stages**
   Estimated effort: `12 hours`
   Goal: turn the existing `Review` quick action and `ScreenFlow_Review_Status_Report` into the shared Final-review framework that every later stage branch plugs into.
   Description:
   Add the Final review framework to `ScreenFlow_Review_Status_Report` so every Final stage uses the same Review action, the same Approval Stage field, and the same approve/reject pattern.
   Implementation Guide:
   - Keep `Status_Report__c.Review` as the reviewer entry point on the record page.
   - Add the new Final-only `Status_Report__c.Approval_Stage__c` picklist values in this task so later PBIs can reuse them instead of adding stage values one at a time. At minimum, add distinct values for `Awaiting Final Program Analyst Approval`, `Awaiting Final Program Manager Approval`, `Awaiting Final Fiscal Review`, `Awaiting Final Fiscal Ops Review`, `Awaiting Monitoring Program Analyst Approval`, `Awaiting Monitoring Program Manager Approval`, `Awaiting Deputy Chief Approval`, `Returned for Final Revisions`, and `Final Approved`.
   - Update `ScreenFlow_Review_Status_Report` so it branches by `Approval Stage` and so every Final branch follows the same pattern: on approve, update `Assigned_User__c` to the next reviewer and set `Approval_Stage__c` to the next stage; on reject, require a rejection comment, save it, and route the record back to the prior reviewer or Subgrantee with the correct `Approval_Stage__c`.
   - Update `ApprovingUser__c` and any related formula or visibility logic so the `Review` quick action appears for fiscal reviewers and `Deputy Chief`, not only the current Program Analyst / Program Manager path.
   - Keep non-final review behavior unchanged.

2. **Add Final Rejection Comment History**
   Estimated effort: `6 hours`
   Goal: preserve every Final rejection note on the Status Report in a single running history field.
   Description:
   Keep Adjustments Required as the current actionable reject note, and add a separate running history field so users can see all prior Final rejection feedback in one place.
   Implementation Guide:
   - Add a new long text area field on `Status_Report__c` named `Reviewer_Rejection_Comments__c`.
   - Use this field only for `Final` reports. Non-final reports should continue using the current implementation.
   - On every Final reject path in `ScreenFlow_Review_Status_Report`, append a new block in this format:
     - `User - Date`
     - `{Rejection Comment}`
   - Keep `Adjustments_Required__c` as the current rejection message shown back to the submitter.

### 26218 | PBI 7

**Card title:** Approval Workflow: Program Analyst (Stage 1)

**Description**

This stage is the first reviewer touchpoint. Approve sends the report to Program Manager; reject returns it to the Subgrantee as editable `In Progress`.

**Acceptance criteria**

- Approve keeps the report in the review workflow and assigns Program Manager.
- Reject returns the report to the Subgrantee.
- Reject sets status to `In Progress`.
- Reject sends rejection notes to the submitter.

**Suggested tasks**

1. **Extend Stage 1 Program Analyst Review**
   Estimated effort: `6 hours`
   Goal: make the Stage 1 Program Analyst review route the Final report to Program Manager on approve and back to the Subgrantee on reject.
   Description:
   This is the first reviewer action after Final submit. Approve should hand the record to Program Manager. Reject should return the record to the Subgrantee as editable and preserve the reject-note history.
   Implementation Guide:
   - Reuse the `Review` quick action and the stage scaffolding created in `PBI 6`.
   - On approve, resolve the current `Program Manager` from `Funding_Program_Role__c` for the Funding Program and county combination, set `Assigned_User__c` to that user, keep the record locked, and set `Approval_Stage__c = 'Awaiting Final Program Manager Approval'`.
   - On reject, require a rejection comment in `ScreenFlow_Review_Status_Report`, save the current actionable note to `Adjustments_Required__c`, append the running history to `Reviewer_Rejection_Comments__c`, unlock the record through the existing lock/unlock subflow, clear `Assigned_User__c`, set `Status_Report__c.Status__c = 'In-Progress'`, and set `Approval_Stage__c = 'Returned for Final Revisions'`.
   - Keep `Funding Request` in the Final-review state defined in `PBI 2`; Stage 1 reject should not reopen draws automatically unless business later changes that rule.

### 26219 | PBI 8

**Card title:** Approval Workflow: Program Manager (Stage 2)

**Description**

Program Manager is the second reviewer. Approve forwards to Grants Fiscal Staff and updates the related Community Grant to `Under Review`; reject returns the report to Program Analyst.

**Acceptance criteria**

- Approve assigns Grants Fiscal Staff.
- Approve keeps the report in the review state.
- Approve updates Community Grant status to `Under Review`.
- Reject returns the report to Program Analyst with adjustment notes.

**Suggested tasks**

1. **Extend Stage 2 Program Manager Review**
   Estimated effort: `6 hours`
   Goal: make the Stage 2 Program Manager review route the Final report to Fiscal Review on approve and back to Program Analyst on reject.
   Description:
   This stage already exists in the current review flow. The Final implementation should extend that branch so approve moves to fiscal review and reject moves back to Program Analyst.
   Implementation Guide:
   - Reuse the role-resolution rules from `PBI 3` and the Final stage values / review scaffolding from `PBI 6`.
   - On approve, resolve the current fiscal reviewer from `Funding_Program_Role__c` for the Funding Program and county combination, set `Assigned_User__c` to that user, set `Approval_Stage__c = 'Awaiting Final Fiscal Review'`, keep `Status_Report__c.Status__c = 'Under Review'`, and update the related `Community_Grant__c` record(s).
   - If `Community_Grant__c.Grant_Status__c` does not already contain the required `Under Review` value, add the picklist value in this PBI or confirm the approved mapping to an existing value before build.
   - On reject, require a rejection comment in `ScreenFlow_Review_Status_Report`, save it to `Adjustments_Required__c`, append it to `Reviewer_Rejection_Comments__c`, resolve the current `Program Analyst` from `Funding_Program_Role__c`, set `Assigned_User__c` to that user, and set `Approval_Stage__c = 'Awaiting Final Program Analyst Approval'`.
   - Keep `Community Grant` updates in the same transaction as the stage transition so the grant and report stay aligned.

### 26220 | PBI 9

**Card title:** Approval Workflow: Grants Fiscal Staff (Stage 3)

**Description**

Grants Fiscal Staff review after Program Manager. Approve routes to Grants Fiscal Ops Manager; reject routes back to Program Manager.

**Acceptance criteria**

- Approve assigns Grants Fiscal Ops Manager.
- Status remains `Under Review`.
- Reject returns the report to Program Manager.
- Reject emails Program Manager with notes.

**Suggested tasks**

1. **Add Stage 3 Fiscal Review Branch**
   Estimated effort: `6 hours`
   Goal: route the Final report from Fiscal Review to Fiscal Ops Review on approve, and back to Program Manager on reject.
   Description:
   This is the first new Final stage that does not already exist in the current review flow. It should reuse the Stage/Assigned User pattern established in `PBI 6`.
   Implementation Guide:
   - Use the Stage 3 `Approval Stage` value from `PBI 6`: `Awaiting Final Fiscal Review`.
   - On approve, resolve the current fiscal ops reviewer from `Funding_Program_Role__c` using the Funding Program and county combination, set `Assigned_User__c` to that user, and set `Approval_Stage__c = 'Awaiting Final Fiscal Ops Review'`.
   - On reject, require a rejection comment in `ScreenFlow_Review_Status_Report`, save it to `Adjustments_Required__c`, append it to `Reviewer_Rejection_Comments__c`, resolve the current `Program Manager`, set `Assigned_User__c` to that user, and set `Approval_Stage__c = 'Awaiting Final Program Manager Approval'`.
   - Do not change unrelated `Funding Request` or `Community Grant` state in this PBI unless later requirements explicitly call for it.

### 26221 | PBI 10

**Card title:** Approval Workflow: Grants Fiscal Ops Manager (Stage 4)

**Description**

This stage transitions the report from fiscal review into Program Monitoring. Approve assigns Program Analyst and moves the status to `Program Monitoring`; reject returns the report to Grants Fiscal Staff.

**Acceptance criteria**

- Approve sets status to `Program Monitoring`.
- Approve assigns Program Analyst for the monitoring-phase review.
- Reject returns to Grants Fiscal Staff.
- Reject keeps the report in the appropriate review state and sends notes.

**Suggested tasks**

1. **Add Stage 4 Fiscal Ops Branch**
   Estimated effort: `6 hours`
   Goal: make Stage 4 move the Final report from Fiscal Ops Review into Program Monitoring.
   Description:
   Approve should send the record to the monitoring-phase Program Analyst. Reject should send it back to the Stage 3 fiscal reviewer.
   Implementation Guide:
   - Use the Final-only `Approval Stage` values created in `PBI 6` and the role-resolution rules from `PBI 3`.
   - On approve, resolve the current Program Analyst from `Funding_Program_Role__c` using the Funding Program and county combination, set `Assigned_User__c` to that user, set `Approval_Stage__c = 'Awaiting Monitoring Program Analyst Approval'`, and update `Status_Report__c.Status__c` to the Program Monitoring value required by the PBI. The current metadata does not show a `Program Monitoring` value, so add the value in this PBI or confirm the approved mapping to an existing status before build.
   - On reject, require a rejection comment in `ScreenFlow_Review_Status_Report`, save it to `Adjustments_Required__c`, append it to `Reviewer_Rejection_Comments__c`, resolve the current fiscal reviewer, set `Assigned_User__c` to that user, and set `Approval_Stage__c = 'Awaiting Final Fiscal Review'`.

### 26222 | PBI 11

**Card title:** Approval Workflow: Program Analyst (Stage 5)

**Description**

After the report reaches `Program Monitoring`, Program Analyst reviews it a second time. Approve forwards to Program Manager; reject returns to Grants Fiscal Ops Manager.

**Acceptance criteria**

- Approve keeps status as `Program Monitoring`.
- Approve assigns Program Manager.
- Reject returns to Grants Fiscal Ops Manager.
- Reject emails Ops Manager with notes.

**Suggested tasks**

1. **Add Stage 5 Monitoring Analyst Branch**
   Estimated effort: `5 hours`
   Goal: make the monitoring Program Analyst review a separate Final stage that routes to the monitoring Program Manager on approve and back to Fiscal Ops on reject.
   Description:
   Stage 5 should not behave like Stage 1. Approve goes to Program Manager in the monitoring phase. Reject goes back to the Stage 4 fiscal ops reviewer.
   Implementation Guide:
   - Use the Program Monitoring status introduced or confirmed in `PBI 10`.
   - Use the Stage 5 `Approval Stage` value added in `PBI 6`: `Awaiting Monitoring Program Analyst Approval`; do not key this branch only on the reviewer role name.
   - On approve, resolve the current `Program Manager` from `Funding_Program_Role__c` for the Funding Program and county combination, set `Assigned_User__c` to that user, and set `Approval_Stage__c = 'Awaiting Monitoring Program Manager Approval'`.
   - On reject, require a rejection comment in `ScreenFlow_Review_Status_Report`, save it to `Adjustments_Required__c`, append it to `Reviewer_Rejection_Comments__c`, resolve the current fiscal ops reviewer, set `Assigned_User__c` to that user, and set `Approval_Stage__c = 'Awaiting Final Fiscal Ops Review'`.
   - Update the review-screen labels and notification text so users can tell this is the monitoring-phase Program Analyst review, not the initial review.

### 26223 | PBI 12

**Card title:** Approval Workflow: Program Manager (Stage 6)

**Description**

Program Manager performs the second-touch managerial review during `Program Monitoring`. Approve assigns Deputy Chief; reject sends the report back to Program Analyst.

**Acceptance criteria**

- Approve keeps status as `Program Monitoring`.
- Approve assigns Deputy Chief.
- Reject returns to Program Analyst.
- Reject emails Program Analyst with notes.

**Suggested tasks**

1. **Add Stage 6 Monitoring Manager Branch**
   Estimated effort: `5 hours`
   Goal: route the monitoring Program Manager review to Deputy Chief on approve and back to the monitoring Program Analyst on reject.
   Description:
   This stage reuses the Program Manager role but must not reuse the Stage 2 side effects. It is the last managerial review before final approval.
   Implementation Guide:
   - Use the Stage 6 `Approval Stage` value added in `PBI 6`: `Awaiting Monitoring Program Manager Approval`, not the original Stage 2 value.
   - Keep `Status_Report__c.Status__c` in the Program Monitoring value introduced or confirmed in `PBI 10`.
   - On approve, resolve the current `Deputy Chief` from `Funding_Program_Role__c` for the Funding Program and county combination, set `Assigned_User__c` to that user, and set `Approval_Stage__c = 'Awaiting Deputy Chief Approval'`.
   - On reject, require a rejection comment in `ScreenFlow_Review_Status_Report`, save it to `Adjustments_Required__c`, append it to `Reviewer_Rejection_Comments__c`, resolve the current Program Analyst for the monitoring phase, set `Assigned_User__c` to that user, and set `Approval_Stage__c = 'Awaiting Monitoring Program Analyst Approval'`. Do not re-run any Stage 2 `Community Grant` logic on this path.
   - Reuse the existing review quick action and notification pattern rather than creating a separate Deputy Chief pre-approval screen.

### 26224 | PBI 13

**Card title:** Final Approval: Deputy Chief, Closeout Letter, and Complete Community Grant

**Description**

Deputy Chief closes the process. Approve finalizes the report as `Program Approved`, sends the closeout letter, and marks the Community Grant `Complete`. Reject returns the report to Program Manager.

**Acceptance criteria**

- Approve sets Status Report status to `Program Approved`.
- Approve emails the submitter a Grant Closeout Letter.
- Approve sets Community Grant status to `Complete`.
- Reject returns the report to Program Manager while keeping the report in monitoring.

**Suggested tasks**

1. **Add Deputy Chief Final-Approval Branch**
   Estimated effort: `6 hours`
   Goal: make Deputy Chief approval the only path that closes the Final review workflow.
   Description:
   Approve should finalize the Status Report and Community Grant. Reject should route the record back to the Stage 6 Program Manager while keeping it in the monitoring phase.
   Implementation Guide:
   - Use the Deputy Chief `Approval Stage` value added in `PBI 6`: `Awaiting Deputy Chief Approval`.
   - On approve, set `Status_Report__c.Status__c = 'Program Approved'`, clear `Assigned_User__c`, set `Approval_Stage__c = 'Final Approved'`, and remove the record from reviewer list views.
   - Update `Community_Grant__c.Grant_Status__c` to the approved final value. The PBI says `Complete`, but current metadata shows `Closed`; confirm whether `Complete` is a new picklist value or whether `Closed` is the intended implementation value before build.
   - On reject, require a rejection comment in `ScreenFlow_Review_Status_Report`, save it to `Adjustments_Required__c`, append it to `Reviewer_Rejection_Comments__c`, resolve the current Program Manager for the monitoring phase, set `Assigned_User__c` to that user, set `Approval_Stage__c = 'Awaiting Monitoring Program Manager Approval'`, and keep the record in the monitoring-phase status from `PBI 10`.
   - Prevent stale screens from double-approving by re-checking current stage and assigned reviewer before save.

2. **Send Grant Closeout Letter**
   Estimated effort: `6 hours`
   Goal: send the final closeout communication when the Deputy Chief completes the workflow.
   Description:
   The closeout letter should be triggered from the same final-approval action that sets the record to `Program Approved`.
   Implementation Guide:
   - Trigger the letter from the Deputy Chief approve path.
   - Reuse an existing document-generation helper if one fits this pattern; otherwise add a focused helper for the letter instead of embedding document logic directly in the flow.
   - Reach out to the BA for the letter requirements before build.

### 26227 | PBI 16

**Card title:** Program Manager Monitoring Fields

**Description**

Program Managers need to maintain monitoring-phase dates while the report is in `Program Monitoring`. The repository already has `Date_Monitored__c` and `Date_Monitored_Closed__c` on `Status_Report__c`, so implementation should reuse those existing fields first unless business review confirms the source of truth must be `Community_Grant__c`. `Revision Completed` does not appear to exist today and should be treated as a likely net-new field if the requirement stands.

**Acceptance criteria**

- Program Manager can edit `Date Monitored`, `Date Monitoring Closed`, and `Revision Completed`.
- Changes are audited with user and timestamp.
- Date rules are validated before save.

**Suggested tasks**

1. **Expose Monitoring Fields**
   Estimated effort: `6 hours`
   Goal: let the monitoring Program Manager update Date Monitored, Date Monitored Closed, and Revision Completed from the existing Status Report review experience.
   Description:
   Reuse the two existing Status Report date fields for monitoring and add Revision Completed if it does not already exist.
   Implementation Guide:
   - Expose `Date Monitored`, `Date Monitored Closed`, and `Revision Completed` on `Status_Report_Record_Page` so the monitoring Program Manager updates them directly from the page layout during review.
   - If no `Revision Completed` field exists, add it in this PBI on `Status_Report__c` and expose it on the same review surface.
   - Allow only Program Manager and System Admins to edit these fields.
   - Validate date ordering and any no-future-date rule before save.
   - Apply field history tracking to these fields.

### 26228 | PBI 17

**Card title:** Fiscal: Cancel Funds on Grant Activity

**Description**

Fiscal users need a controlled action that records cancelled funds for a Grant Activity and lets the existing rollups update the Grant Activity totals.

**Acceptance criteria**

- Fiscal user can invoke `Cancel Funds` when a Grant Activity has a positive balance.
- The action reduces balance to zero.
- The adjustment records user, timestamp, and reason.

**Suggested tasks**

1. **Add Cancel Funds Action**
   Estimated effort: `8 hours`
   Goal: give fiscal users a controlled action on the Grant Activity page that records cancelled funds and updates the existing Grant Activity totals.
   Description:
   The repo already treats `Grant_Activity__c.Canceled_Funds__c` and `Grant_Activity__c.Activity_Cancelled_Amount__c` as rollups from `Status_Grant_Line__c.Cancelled_Funds__c`. Build this action around that existing model instead of trying to edit the Grant Activity rollup fields directly.
   Implementation Guide:
   - Add a fiscal action surface on the Grant Activity page, such as a quick action or flow action, so users can launch `Cancel Funds` from `Grant_Activity__c`.
   - Find the latest submitted `Status_Grant_Line__c` for the selected `Grant_Activity__c` using `Is_Latest_Submitted_Status_Report__c = true`.
   - Update `Status_Grant_Line__c.Cancelled_Funds__c` from that action and let the existing rollups update `Grant_Activity__c.Canceled_Funds__c` and `Grant_Activity__c.Activity_Cancelled_Amount__c`.
   - Add a new field on `Status_Grant_Line__c` named `Cancelled_Funds_Reason__c` with label `Cancelled Funds Reason` and require it as part of the action.
   - Prevent the action when there is no latest submitted Status Grant Line for the Grant Activity, and display a user message instead of failing silently.
   - Prevent no-op or repeat execution when there is no remaining amount to cancel.
   - Apply field history tracking to the cancelled-funds amount and reason fields used by this action.

### 26229 | PBI 18

**Card title:** Fiscal: Return Funds on Grant Activity

**Description**

Fiscal users also need a separate action that records returned funds for a Grant Activity and lets the existing rollups update the Grant Activity totals.

**Acceptance criteria**

- Fiscal user can invoke `Return Funds` when `To Be Returned` is non-zero.
- The action reduces `To Be Returned` to zero.
- The adjustment records user, timestamp, and reason.

**Suggested tasks**

1. **Add Return Funds Action**
   Estimated effort: `8 hours`
   Goal: give fiscal users a separate action on the Grant Activity page that records returned funds without conflating that path with cancelled funds.
   Description:
   The repo already treats `Grant_Activity__c.Returned_Funds__c` and `Grant_Activity__c.Total_Returned__c` as rollups from `Status_Grant_Line__c.Returned_Funds__c`. Build this action around that existing model instead of trying to edit the Grant Activity rollup fields directly.
   Implementation Guide:
   - Add a fiscal action surface on the Grant Activity page, such as a quick action or flow action, so users can launch `Return Funds` from `Grant_Activity__c`.
   - Find the latest submitted `Status_Grant_Line__c` for the selected `Grant_Activity__c` using `Is_Latest_Submitted_Status_Report__c = true`.
   - Update `Status_Grant_Line__c.Returned_Funds__c` from that action and let the existing rollups update `Grant_Activity__c.Returned_Funds__c` and `Grant_Activity__c.Total_Returned__c`.
   - Add a new field on `Status_Grant_Line__c` named `Returned_Funds_Reason__c` with label `Returned Funds Reason` and require it as part of the action.
   - Prevent the action when there is no latest submitted Status Grant Line for the Grant Activity, and display a user message instead of failing silently.
   - Keep this action separate from `Cancel Funds` even if the two actions share helper methods.
   - Apply field history tracking to the returned-funds amount and reason fields used by this action.

---

## 14. Open Questions and Design Assumptions

The source material is strong enough to draft the target process, but several implementation details still need confirmation. Open questions for this booklet are managed in the question panel at the top of this section.

### Design Assumptions Used In This Booklet

- The Feature row is authoritative for end-to-end intent.
- The PBIs are authoritative for stage-by-stage behavior.
- No existing implementation in the current workspace overrides the CSV.
- The workflow is sequential and role-driven, not parallel.

---

## 15. Conclusion

`Final Status Report Process` is best understood as a controlled closeout workflow, not just a status change on one record. It coordinates validation, routing, locking, fiscal review, monitoring, and final closure across several related business objects and reviewer roles. The cleanest repo-aligned shape for this design is to extend the existing custom Status Report review pattern: submit through the current Status Report submit flow, route reviewers through `Status_Report__c.Review` and `ScreenFlow_Review_Status_Report`, and use the current review fields plus comments/history-enabled field updates for audit.

The Azure DevOps export is detailed enough to support a strong requirements booklet today. The next logical step would be either:

- convert this booklet into a finer UI or object-level design
- or create companion booklets for the specific screens, data updates, and notification templates that implement each review stage

