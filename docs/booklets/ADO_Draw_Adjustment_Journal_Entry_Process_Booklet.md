# Draw Adjustment / Journal Entry Process

This booklet translates the approved Draw Adjustment / Journal Entry requirements into a repo-grounded Salesforce implementation plan. The design starts from the current draw-request screens and balance model, but separates Journal Entry processing from the existing payment-draw process where the status flow, approval routing, and accounting behavior no longer match.

## 1. Overview

The feature allows a Subgrantee or Department of Development staff user to reallocate already-drawn funds between Project Activities, and when needed between Site Address Grant Activities, without changing the total amount drawn on the Community Grant.

The Journal Entry starts from the existing draw-request experience for a Funding Request. The user selects a source, amount, destination, and comment, saves the record as needed, and then submits it for approval.

This feature does not create a new draw or refund. It changes where previously drawn money is applied.

The latest process PDF also makes these points clearer:

- the action begins from the draw-request screen after at least one draw request is `Completed/Paid`
- the Journal Entry remains editable after rejection
- the balance logic should account for source and target adjustments separately
- site-address-level movement is a real part of the design, not a later enhancement

## 2. Executive Summary

The current org already has a strong draw-request foundation:

- `manageDrawRequests`, the entry-point LWC button on the Funding Request
- `drawRequestManagement`, the page LWC that shows Community Grant draw summaries
- `drawRequestDataTable`, the LWC that renders draw rows per Community Grant
- `drawRequestModal`, the modal LWC used to create and edit payment draw requests
- `Draw_Request__c` and `Draw_Line__c`, the current draw header and line objects
- `Draw Request: After Save`, the record-triggered flow that submits draw requests into approval
- `Draw_Requests_Approval_Process`, the current queue-based draw approval process

The current payment draw process does not map cleanly to the new Journal Entry process:

- payment draws use `Draw Request for Payment`
- payment draws use statuses like `Reviewed` and `Pending Payment`
- payment draw approval is queue based, not Funding Program role based
- the new Journal Entry requirements call for `In-Progress`, `Submitted`, `Approved`, and `Rejected` behavior
- the attached process flow and chat notes point to `Program Staff` then `Financial Analyst`, not the current Grant Ops approval path
- the attached process flow treats Journal Entry as an approved internal adjustment, not as another payment that should continue into OAKS disbursement

Because of that, the recommended design is:

- reuse the existing draw-request UI entry points and summary screens
- add a dedicated `Journal_Entry__c` header object
- add a dedicated `Journal_Entry_Line__c` line object
- update Grant Activity and Site Address Grant Activity balance math to include approved Journal Entry adjustments
- use a Journal Entry approval path that resolves Program Staff and Financial Analyst from `Funding_Program_Role__c`

Working role mapping for this booklet:

- business label `Program Staff` maps to the current `Funding_Program_Role__c.Position = Program Analyst`
- business label `Financial Analyst` maps directly to the current `Funding_Program_Role__c.Position = Financial Analyst`

## 3. Scope Breakdown

Included in scope:

- show a `Journal Entry` action from the draw-request summary experience
- only show the action when at least one related draw request is already `Completed/Paid`
- only allow entry when existing draw requests for the Community Grant are already in terminal states
- let the user move funds from one source Project Activity / Site Address Grant Activity to another destination
- require comment, source, destination, and amount
- support save, delete, and submit behavior
- route the Journal Entry through approval
- recalculate activity and site-address balances using approved Journal Entry adjustments
- display Journal Entry lines back in the draw summary
- block new draws and Status Report submission when open Journal Entries exist

Out of scope:

- changing the total draw amount on the Funding Request
- creating refunds or new payments
- changing payment issuance behavior

## 4. End-to-End Process Flow

```mermaid
flowchart TD
    A["User opens draw summary for a Funding Request"] --> B["Journal Entry button is visible only when the Community Grant is eligible"]
    B --> C["User clicks Journal Entry"]
    C --> D["Journal Entry modal opens"]
    D --> E["User selects source, amount, destination, and comment"]
    E --> F{"Save or Submit?"}
    F -->|Save| G["Journal Entry stays In-Progress and remains editable"]
    F -->|Submit| H["Run submit validations and stale-page eligibility check"]
    H --> I{"Validation passes?"}
    I -->|No| J["Show blocking message and keep Journal Entry editable"]
    I -->|Yes| K["Submit Journal Entry into approval"]
    K --> L["Program Staff reviews"]
    L --> M{"Approved?"}
    M -->|No| N["Set Journal Entry to Rejected and return to submitter"]
    M -->|Yes| O["Financial Analyst reviews"]
    O --> P{"Approved?"}
    P -->|No| N
    P -->|Yes| Q["Set Journal Entry to Approved"]
    Q --> R["Approved Journal Entry lines update Grant Activity and Site Address balances"]
    R --> S["Draw summary shows Journal Entry line items and adjusted totals"]
    N --> T["Submitter can edit or delete the rejected Journal Entry"]
```

## 5. Review Stage Matrix

| Stage | Reviewer | Entry Condition | Approve Outcome | Reject Outcome |
| --- | --- | --- | --- | --- |
| Submit | Subgrantee or DoD Staff | Journal Entry is valid and editable | Moves to Program Staff review | N/A |
| Stage 1 | Program Staff (`Program Analyst`) | Journal Entry status = `Submitted` | Routes to Financial Analyst | Sets status = `Rejected`, keeps record editable for submitter |
| Stage 2 | Financial Analyst | Program Staff approved | Sets status = `Approved`, applies adjustments to balances and display totals | Sets status = `Rejected`, keeps record editable for submitter |

## 6. Eligibility, Validation, and Guardrails

Journal Entry eligibility should follow the latest clarified rules:

- no adjustments are allowed when open or submitted draw requests exist for the Community Grant
- all existing draw requests for the Community Grant must already be in terminal states before a Journal Entry can be started
- on the current `Draw_Request__c.Status__c` field, the existing terminal values are `Completed/Paid` and `Void`
- if the org later adds `Rejected` to payment draws, treat it as terminal too
- show the action only when at least one related draw request is already `Completed/Paid`

Source selection rules:

- source must come from a Project Activity or Site Address Grant Activity with completed/paid drawn funds
- when site addresses are used, the Journal Entry must operate at the Site Address Grant Activity level, not only the Grant Activity header level
- amount moved cannot exceed the amount already drawn from the selected source
- do not allow a source that is already the source of another open Journal Entry for the same Community Grant

Validation rules:

- source and destination must be different
- amount to move must be greater than zero
- comment is required
- submit must fail if balances changed after the modal opened
- submit must fail if the source no longer has enough available drawn amount

Business guardrails:

- the overall Community Grant Journal Entry net must be zero
- the Funding Request total drawn amount must not change
- negative balances may exist before reconciliation, but the Journal Entry cannot make the selected source exceed available drawn amount
- source and destination availability should be evaluated using this working rule:
  - `Drawn + (Source Adjustments - Target Adjustments) > 0`

## 7. UI Entry Points and Actions

The existing UI entry stack is:

- `manageDrawRequests`, the button LWC on the Funding Request
- `drawRequestManagement`, the summary page LWC
- `drawRequestDataTable`, the Community Grant draw table LWC

Recommended entry behavior:

- keep `manageDrawRequests` as the Funding Request entry into draw management
- add a `Journal Entry` button in `drawRequestDataTable` next to `Create Draw Request`
- only show the button when the Community Grant is eligible for Journal Entry creation
- open a new `journalEntryModal`, the Journal Entry modal LWC, from that button

Recommended modal behavior:

- use a dedicated Journal Entry modal instead of reusing `drawRequestModal`
- `drawRequestModal` is built around editable draw lines and payment draw totals
- the Journal Entry UX is a source / amount / destination / comment form, not a draw-line grid

## 8. Data and Balance Calculation Model

Recommended data model:

- `Journal_Entry__c`, the Journal Entry header object
- `Journal_Entry_Line__c`, the Journal Entry line object

Recommended Journal Entry header responsibilities:

- track status, submitter, reviewer decisions, and comments
- anchor the Funding Request and Community Grant
- support approval routing and audit

Recommended Journal Entry line responsibilities:

- store the source or destination adjustment row
- point to `Grant_Activity__c`
- optionally point to `Site_Address_Grant_Activity__c`
- store the signed adjustment amount:
  - negative for source
  - positive for destination

This lets the org keep the accounting logic simple:

- the header tracks workflow state
- the line rows drive rollups and balance impact
- a single Journal Entry creates two line rows:
  - one source row
  - one destination row

Recommended balance model:

- keep existing draw lines as the source of actual drawn funds
- add Journal Entry adjustment totals separately
- update balance formulas to include approved Journal Entry adjustments

Target formulas after implementation:

- `Grant Activity Balance = Award Amount - Total Drawn + (Source Adjustments - Target Adjustments) - Cancelled - Returned`
- `Site Address Grant Activity Balance = Total Amount of Grant Funds - Total Drawn + (Source Adjustments - Target Adjustments)`

## 9. Site Address Handling

The clarified requirement is to operate at the Site Address / Activity level when site addresses are in use.

That means:

- if a Grant Activity has Site Address Grant Activities, the source selector should show the site-level rows
- the destination selector should also support site-level rows
- if a Grant Activity does not use site addresses, the selectors can stay at the Grant Activity / Project Activity level

The current draw-request UI already carries the needed site-address shape:

- `drawRequestModal`, the modal LWC, already loads `Site_Address_Grant_Activity__c`
- `drawRequestDataTable`, the summary LWC, already displays site-level draw lines
- `Record Trigger: Draw Line After Save`, the record-triggered flow, already updates site-address totals after draw-line completion

The Journal Entry design should follow that same site-aware pattern.

## 10. Downstream Blocking and Business Effects

This feature creates downstream dependencies outside the Journal Entry modal itself.

New draw requests:

- when an open Journal Entry exists for a Community Grant, do not allow a new draw request to be created for that Community Grant
- the `Create Draw Request` button in `drawRequestDataTable` should check the open Journal Entry condition
- the create flow or modal should also re-check the same condition for stale-page safety

Status Reports:

- block Status Report and Final Status Report submission when an open Journal Entry exists for the related Funding Request
- start in `ScreenFlow_Submit_Status_Report_For_Approval`, the submit screen flow, and add the Journal Entry guard there

Community Grant displays:

- show approved Journal Entry lines in the draw summary
- show source rows as `($)` and destination rows as positive amounts
- keep the overall Funding Request total unchanged
- do not treat approved Journal Entries as new payable draws

## 11. Audit, IDIS, and Internal-Only Fields

The attached Journal Entry process flow calls out internal-only HUD / IDIS fields during approval.

These fields should live on `Journal_Entry__c`, the header object, so they stay with the approval record:

- `Source Amount`
- `Destination Amount`
- `Source IDIS Number`
- `Destination IDIS Number`
- `IDIS Updated`

These should be visible only to the internal review experience, not to the Subgrantee modal.

Audit expectations:

- capture submitter, timestamps, status changes, source, destination, amount, and comment
- capture who approved or rejected at each approval step
- turn field history on for the core decision and accounting fields

## 12. Inferred Data and Object Relationships

```mermaid
erDiagram
    "outfunds__Funding_Request__c" ||--o{ "Community_Grant__c" : "Funding Request"
    "Community_Grant__c" ||--o{ "Draw_Request__c" : "Current payment draws"
    "Draw_Request__c" ||--o{ "Draw_Line__c" : "Current draw lines"
    "Community_Grant__c" ||--o{ "Grant_Activity__c" : "Grant"
    "Grant_Activity__c" ||--o{ "Site_Address_Grant_Activity__c" : "Optional site detail"
    "Community_Grant__c" ||--o{ "Journal_Entry__c" : "Proposed"
    "Journal_Entry__c" ||--o{ "Journal_Entry_Line__c" : "Proposed"
    "Journal_Entry_Line__c" }o--|| "Grant_Activity__c" : "Grant Activity"
    "Journal_Entry_Line__c" }o--o| "Site_Address_Grant_Activity__c" : "Optional Site Address Grant Activity"
    "Funding_Program_Role__c" }o--|| "outfunds__Funding_Request__c" : "Resolved by Funding Program plus county"
```

## 13. PBI Implementation Plan

### 25656 | PBI 1

**Card title:** Draw Adjustment (Journal Entry) for Completed Draw Requests

**Description**

Add a Journal Entry process that lets Subgrantees and DoD staff reallocate already-drawn funds between Project Activities and Site Address Grant Activities, routes the Journal Entry through Program Staff and Financial Analyst approval, and updates draw summary balances without changing the total amount drawn on the Funding Request.

**Acceptance criteria**

- Journal Entry starts from the current draw-request summary experience for a Funding Request.
- Show the action only when at least one related draw request is `Completed/Paid`.
- The action is only available when no open draw requests exist for the Community Grant.
- The source must come from completed/paid drawn funds.
- The destination can be any Project Activity or Site Address Grant Activity for the Community Grant.
- The Journal Entry requires source, destination, amount, and comment.
- Save, Delete, and Submit are available while the Journal Entry is editable, including after rejection.
- Approved Journal Entries update displayed draw totals and balances without changing the Funding Request grand total.
- Approval routes to Program Staff, then Financial Analyst.

**Suggested tasks**

1. **Add Journal Entry Objects and Fields**  
   Goal: Create the Journal Entry data model that can track workflow state on a header record and balance impact on child line records.  
   Estimated effort: `12 hours`  
   Description: Add a dedicated Journal Entry header object and Journal Entry line object instead of forcing the new workflow into the current payment draw header and line objects.  
   Implementation Guide:  
   - Add `Journal_Entry__c`, the Journal Entry header object.  
   - Add `Journal_Entry_Line__c`, the Journal Entry line object.  
   - On `Journal_Entry__c`, add these fields:
     - `Funding Request` | API: `Funding_Request__c` | Type: `Lookup(outfunds__Funding_Request__c)`
     - `Community Grant` | API: `Community_Grant__c` | Type: `Lookup(Community_Grant__c)`
     - `Status` | API: `Status__c` | Type: `Picklist`
       - values: `In-Progress`, `Submitted`, `Approved`, `Rejected`
     - `Comment` | API: `Comment__c` | Type: `Long Text Area`
     - `Submitted By` | API: `Submitted_By__c` | Type: `Lookup(User)`
     - `Submitted Date` | API: `Submitted_Date__c` | Type: `Date/Time`
     - `Reviewed By` | API: `Reviewed_By__c` | Type: `Lookup(User)`
     - `Reviewed Date` | API: `Reviewed_Date__c` | Type: `Date/Time`
     - `Program Staff Reviewer` | API: `Program_Staff_Reviewer__c` | Type: `Lookup(User)`
     - `Financial Analyst Reviewer` | API: `Financial_Analyst_Reviewer__c` | Type: `Lookup(User)`
     - `Source Amount` | API: `Source_Amount__c` | Type: `Currency(7,2)`
     - `Destination Amount` | API: `Destination_Amount__c` | Type: `Currency(7,2)`
     - `Source IDIS Number` | API: `Source_IDIS_Number__c` | Type: `Text(255)`
     - `Destination IDIS Number` | API: `Destination_IDIS_Number__c` | Type: `Text(255)`
     - `IDIS Updated` | API: `IDIS_Updated__c` | Type: `Checkbox`
   - On `Journal_Entry_Line__c`, add these fields:
     - `Journal Entry` | API: `Journal_Entry__c` | Type: `Master-Detail(Journal_Entry__c)`
     - `Grant Activity` | API: `Grant_Activity__c` | Type: `Lookup(Grant_Activity__c)`
     - `Site Address Grant Activity` | API: `Site_Address_Grant_Activity__c` | Type: `Lookup(Site_Address_Grant_Activity__c)`
     - `Direction` | API: `Direction__c` | Type: `Picklist`
       - values: `Source`, `Destination`
     - `Adjustment Amount` | API: `Adjustment_Amount__c` | Type: `Currency(7,2)`
   - Store the source line as a negative `Adjustment Amount` and the destination line as a positive `Adjustment Amount`.
   - Turn field history on for `Journal_Entry__c.Status__c`, `Journal_Entry__c.Comment__c`, `Journal_Entry__c.Submitted_By__c`, `Journal_Entry__c.Program_Staff_Reviewer__c`, and `Journal_Entry__c.Financial_Analyst_Reviewer__c`.

2. **Add Journal Entry Eligibility Flag**  
   Goal: Create one Community Grant field that drives whether the `Journal Entry` button should be shown.  
   Estimated effort: `8 hours`  
   Description: Add a derived field on the Community Grant that becomes `true` only when there are no open draw requests and at least one source with completed/paid drawn funds exists.  
   Implementation Guide:  
   - Add `Journal Entry Eligible` | API: `Journal_Entry_Eligible__c` | Type: `Checkbox` on `Community_Grant__c`, the Community Grant object.  
   - Add record-triggered flow updates on `Draw_Request__c` and `Draw_Line__c` so related child changes recalculate `Community_Grant__c.Journal_Entry_Eligible__c`.  
   - Set the field to `true` only when:
     - no related payment draw is in `In-Progress`, `Submitted`, `Reviewed`, or `Pending Payment`
     - at least one related draw request is already `Completed/Paid`
     - at least one related completed/paid draw line exists that can act as a source
   - Reuse the existing display-flag pattern already seen on Funding Request in `Display_Community_Grant_Approval_Button__c`.

3. **Show Journal Entry Button**  
   Goal: Add the `Journal Entry` button to the current draw-request summary screen for each eligible Community Grant.  
   Estimated effort: `4 hours`  
   Description: Extend the current draw-request summary LWC so the user can start a Journal Entry from the same screen where draw requests are reviewed.  
   Implementation Guide:  
   - Start in `drawRequestDataTable`, the Community Grant draw summary LWC.  
   - Add a `Journal Entry` button next to `Create Draw Request`.  
   - Use `Community_Grant__c.Journal_Entry_Eligible__c` to decide whether the button is shown.  
   - Keep the button available in the same `drawRequestManagement` page experience used by both Subgrantee and staff users.

4. **Build Journal Entry Modal**  
   Goal: Create the Journal Entry form that captures source, amount, destination, and comment.  
   Estimated effort: `12 hours`  
   Description: Add a dedicated modal for Journal Entry entry and editing instead of trying to force the source / destination workflow into the existing payment draw grid modal.  
   Implementation Guide:  
   - Add `journalEntryModal`, the Journal Entry modal LWC.  
   - Launch it from `drawRequestDataTable`, the Community Grant draw summary LWC.  
   - Use `drawRequestModal`, the payment draw modal LWC, as the UI pattern reference, but do not reuse the editable draw-line grid.  
   - Required inputs:
     - `From Project/Activity`
     - `Amount to Move`
     - `To Project/Activity`
     - `Comment`
   - When site addresses are in use, show source and destination choices at the `Site Address Grant Activity` level.  
   - When site addresses are not in use, show choices at the `Grant Activity / Project Activity` level.

5. **Add Save, Delete, and Submit Logic**  
   Goal: Save editable Journal Entries, delete unfinished Journal Entries, and submit valid Journal Entries for approval.  
   Estimated effort: `10 hours`  
   Description: Implement the header and line save path, delete behavior, and submit behavior from the Journal Entry modal.  
   Implementation Guide:  
   - Start in `journalEntryModal`, the Journal Entry modal LWC.  
   - On Save:
     - create or update the `Journal_Entry__c` header in `In-Progress`
     - create or update two `Journal_Entry_Line__c` rows:
       - source row with negative `Adjustment Amount`
       - destination row with positive `Adjustment Amount`
   - On Delete:
     - allow delete while `Journal_Entry__c.Status__c` is `In-Progress` or `Rejected`
     - remove the header and child lines together
   - On Submit:
     - stamp `Journal_Entry__c.Submitted_By__c`
     - stamp `Journal_Entry__c.Submitted_Date__c`
     - set `Journal_Entry__c.Status__c = Submitted`
   - Before Save or Submit, block the action and show these messages exactly:
     - `From and To Project/Activity must be different.`
     - `Amount to Move must be greater than zero.`
     - `Amount exceeds available drawn funds on the source Project/Activity.`
     - `Comment is required.`
   - Also block Save or Submit when the selected source is already the source of another open Journal Entry for the same Community Grant, and display:
     - `This source Project/Activity is already used in an open Journal Entry. Complete or delete the other Journal Entry before continuing.`
   - Re-check `Community_Grant__c.Journal_Entry_Eligible__c` when the modal loads and again before Submit. If the field is `false`, stop the action and show:
     - `This Community Grant is no longer eligible for a Journal Entry. Refresh the page and review related draw requests before trying again.`

6. **Configure Approval Routing**  
   Goal: Route submitted Journal Entries to Program Staff first and then to Financial Analyst.  
   Estimated effort: `8 hours`  
   Description: Add the Journal Entry approval path using Funding Program role resolution instead of the current queue-based draw approval process.  
   Implementation Guide:  
   - Add a new approval-routing flow for `Journal_Entry__c` instead of reusing `Draw_Requests_Approval_Process`, the current payment draw approval process.  
   - Start from `Subflow_Confirm_all_Funding_Program_Roles_are_set`, the existing role-validation subflow, and `Subflow_Route_Funding_Request_to_Program_Analyst`, the existing Program Analyst routing subflow.  
   - Resolve `Program Staff` from the current `Funding_Program_Role__c.Position = Program Analyst`.  
   - Resolve `Financial Analyst` from the current `Funding_Program_Role__c.Position = Financial Analyst`.  
   - On approve:
     - Program Staff approval assigns the Financial Analyst reviewer and keeps `Journal_Entry__c.Status__c = Submitted`
     - Financial Analyst approval sets `Journal_Entry__c.Status__c = Approved`
   - On reject:
     - require a rejection comment
     - save the rejection comment on `Journal_Entry__c.Comment__c`
     - set `Journal_Entry__c.Status__c = Rejected`
     - route the record back to `Journal_Entry__c.Submitted_By__c`

7. **Validate Financial Analyst Setup**  
   Goal: Block Journal Entry submission when the Funding Program does not have a Financial Analyst configured.  
   Estimated effort: `4 hours`  
   Description: Validate the Funding Program reviewer setup before the Journal Entry enters approval.  
   Implementation Guide:  
   - Start in the Journal Entry submit path from task `Configure Approval Routing`.  
   - Reuse `Subflow_Confirm_all_Funding_Program_Roles_are_set`, the existing role-validation subflow, to confirm a `Financial Analyst` exists for the Funding Program.  
   - If the role is missing, block submit and display:
     - `This Funding Program does not have a Financial Analyst assigned. Please contact your system administrator to ensure the appropriate roles are configured.`

8. **Apply Approved Adjustments**  
   Goal: Make approved Journal Entries change activity balances without changing the Funding Request grand total.  
   Estimated effort: `12 hours`  
   Description: Add the adjustment totals and balance formula changes needed so approved Journal Entries affect the source and destination activity balances.  
   Implementation Guide:  
   - Add `Journal Entry Adjustment Total` | API: `Journal_Entry_Adjustment_Total__c` | Type: `Roll-Up Summary` on `Grant_Activity__c`.
   - Add filterable summary support or equivalent formula inputs so source and target adjustments can be evaluated separately for approved Journal Entry lines related to that Grant Activity.  
   - Add `Source Adjustment Total` | API: `Source_Adjustment_Total__c` | Type: `Currency` on `Site_Address_Grant_Activity__c`.  
   - Add `Target Adjustment Total` | API: `Target_Adjustment_Total__c` | Type: `Currency` on `Site_Address_Grant_Activity__c`.  
   - Add a new record-triggered flow on `Journal_Entry_Line__c` to update site-level totals in the same pattern as `Record Trigger: Draw Line After Save` and `Subflow_Update_SiteAddressGrantActivity_Totals`.  
   - Update `Grant_Activity__c.Balance__c` to:
     - `Award Amount - Total Drawn + (Source Adjustments - Target Adjustments) - Cancelled - Returned`
   - Update `Site_Address_Grant_Activity__c.Balance__c` to:
     - `Total Amount of Grant Funds - Total Drawn + (Source Adjustments - Target Adjustments)`
   - Keep the Funding Request and Community Grant total drawn amounts net neutral across the full Journal Entry.

9. **Show Journal Entries in Draw Summary**  
   Goal: Display approved Journal Entry movements in the draw summary with the correct sign convention.  
   Estimated effort: `8 hours`  
   Description: Extend the current draw summary table so approved Journal Entries appear as lines alongside the current draw rows.  
   Implementation Guide:  
   - Start in `drawRequestDataTable`, the Community Grant draw summary LWC.  
   - Load approved `Journal_Entry_Line__c` records alongside the current `Draw_Line__c` query.  
   - Display source adjustments as negative amounts with `($)`.  
   - Display destination adjustments as positive amounts.  
   - Group and subtotal them by Project Activity and Site Address in the same pattern already used for draw lines.  
   - Keep the Community Grant grand total unchanged after source and destination adjustments are both included.

10. **Block New Draw Requests**  
   Goal: Prevent new payment draw requests while an open Journal Entry exists for the Community Grant.  
   Estimated effort: `6 hours`  
   Description: Stop the user from creating new draw requests while Journal Entry work is still in progress for the same Community Grant.  
   Implementation Guide:  
   - Add `Has Open Journal Entry` | API: `Has_Open_Journal_Entry__c` | Type: `Checkbox` on `Community_Grant__c`.  
   - Update the field from `Journal_Entry__c` changes so it is `true` when any related Journal Entry is `In-Progress` or `Submitted`.  
   - Start in `drawRequestDataTable`, the Community Grant draw summary LWC.  
   - Hide `Create Draw Request` when `Community_Grant__c.Has_Open_Journal_Entry__c = true`.  
   - In `drawRequestModal`, the payment draw modal LWC, re-check `Community_Grant__c.Has_Open_Journal_Entry__c` before Save or Submit to protect stale pages.  
   - If blocked, display:
     - `A Journal Entry is currently in progress for this Community Grant. New draw requests are unavailable until it is completed.`

11. **Block Status Report Submission**  
   Goal: Prevent Status Report submission while an open Journal Entry exists for the related Funding Request.  
   Estimated effort: `6 hours`  
   Description: Stop Status Report and Final Status Report submission when Journal Entry work is still open for the same Funding Request.  
   Implementation Guide:  
   - Add `Has Open Journal Entry` | API: `Has_Open_Journal_Entry__c` | Type: `Checkbox` on `outfunds__Funding_Request__c`, the Funding Request object.  
   - Update the field from related `Journal_Entry__c` status changes.  
   - Start in `ScreenFlow_Submit_Status_Report_For_Approval`, the Status Report submit screen flow.  
   - If `outfunds__Funding_Request__c.Has_Open_Journal_Entry__c = true`, block submit and display:
     - `A Journal Entry is currently in progress for this Funding Request. Complete the Journal Entry before submitting this Status Report.`

12. **Add Internal HUD Fields**  
   Goal: Add the internal-only HUD and IDIS tracking fields used during Journal Entry approval.  
   Estimated effort: `6 hours`  
   Description: Add the internal review fields shown in the attached Journal Entry process flow and keep them off the Subgrantee entry modal.  
   Implementation Guide:  
   - Start on `Journal_Entry__c`, the Journal Entry header object.  
   - Add these fields if they were not already created in task `Add Journal Entry Objects and Fields`:
     - `Source Amount` | API: `Source_Amount__c` | Type: `Currency(7,2)`
     - `Destination Amount` | API: `Destination_Amount__c` | Type: `Currency(7,2)`
     - `Source IDIS Number` | API: `Source_IDIS_Number__c` | Type: `Text(255)`
     - `Destination IDIS Number` | API: `Destination_IDIS_Number__c` | Type: `Text(255)`
     - `IDIS Updated` | API: `IDIS_Updated__c` | Type: `Checkbox`
   - Add the fields to the internal Journal Entry record page and approval page layout only.  
   - Do not expose these fields in `journalEntryModal`, the Subgrantee entry LWC.  
   - Populate the IDIS fields only when the source or destination is funded by HUD funds.
   - Keep the Journal Entry approval outcome in Salesforce only unless business confirms an additional OAKS or payment integration step is required.

## 14. Open Questions and Design Assumptions

Working assumptions used in this booklet:

- `Program Staff` should map to the current `Funding_Program_Role__c.Position = Program Analyst`
- Journal Entry should use a dedicated header and line object model instead of reusing `Draw_Request__c` and `Draw_Line__c` directly
- `Journal Entry` should remain editable after rejection by leaving the record in `Rejected` and routing it back to the submitter
- approved Journal Entries should update balances and display totals in Salesforce without continuing into the normal payment-disbursement path

Open questions still worth confirming:

- The team accepted the proposed balance logic, but should any extra guardrail be added to prevent leverage funds from replacing grant funds in edge cases?
- After Financial Analyst approval, should the Journal Entry stop at `Approved` inside Salesforce, or is there any downstream OAKS, IDIS, or payment-processing step that should still run?

## 15. Conclusion

The current draw-request experience is a strong front-end starting point for Journal Entry entry and display, but the actual Journal Entry workflow is different enough from payment draws that it should have its own data model and approval path. The cleanest path is to reuse the existing draw-request screens where the user starts the process, then add a Journal Entry header and line model that updates Grant Activity and Site Address balances without changing the overall amount drawn on the Funding Request.
