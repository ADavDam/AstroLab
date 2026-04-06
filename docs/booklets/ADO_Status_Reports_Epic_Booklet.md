# Status Reports Epic

This booklet translates Azure DevOps Epic `25702` into one implementation-facing requirements document for the remaining Status Report work.

Primary source: `C:\Users\davis\Downloads\data (5).csv`  
Supporting source: `C:\Users\davis\Downloads\Status Report.pdf`

This booklet intentionally:

- ignores PBIs labeled `Data Mapping`
- ignores cards in `Removed`
- treats completed work as the baseline/template for unfinished work
- focuses section `13. PBI Implementation Plan` on the remaining build work a new Salesforce dev would still need to pick up

---

## 1. Purpose

The Epic is no longer just one feature. It now contains:

- the original Status Report wrapper and submission workflow
- multiple program-specific reporting steps and child objects
- remaining program-specific tabs that still need to be finished
- one shared platform geocoding update that still sits under the Epic

The goal of this booklet is to keep that work readable as one linear story while still showing the real Feature -> PBI -> Task relationships.

---

## 2. Executive Summary

Most of the Status Report foundation already exists in Salesforce. The current solution already has the main portal wrapper in `statusReportWrapper`, the landing and management entry points in `statusReportLanding`, `manageStatusReport`, and `manageStatusReports`, the submit/review flows in `ScreenFlow_Submit_Status_Report_For_Approval` and `ScreenFlow_Review_Status_Report`, and the child-object creation and cloning patterns in `Record_Trigger_Status_Report_After_Save` and `DeepCloneStatusReport`.

The remaining Epic work is mainly extension work, not net-new architecture. The unfinished slices break down into:

- carryover beneficiary-detail child LWCs
- CHIP Housing Financial, Housing Outcomes, and TBRA steps
- Permanent Supportive Housing outcomes
- HDAP Housing Financial and Housing Outcomes
- Economic Development Job Information and LMJ Beneficiary Summary
- the ArcGIS geocoding service update

The implementation posture for this Epic should be:

- extend the existing `statusReportWrapper` tab wrapper instead of creating a second wrapper
- reuse existing child objects first:
  - `Status_Beneficiary_Detail__c`
  - `Status_Housing_Financial__c`
  - `Status_TBRA_Line__c`
  - `Status_Job_Information__c`
  - `Status_OHS_Outcome__c`
- reuse existing create/clone patterns in `Record_Trigger_Status_Report_After_Save` and `DeepCloneStatusReport`
- reuse existing section patterns where they already exist:
  - `statusReportBeneficiaryDetails`
  - `statusReportBeneficiarySummaryWrapper`
  - `statusReportSupportiveHousing`
  - `statusReportHCRP`
  - `statusReportGrantFinancial`
## 3. Scope Filters

For this Epic booklet:

- `Data Mapping` cards are treated as completed analysis and are not expanded into implementation tasks.
- Cards in `Removed` are ignored.
- PBIs already `Done`, `Ready for Production`, or `QA Ready` are treated as completed baseline unless they still have unfinished child tasks.
- If a completed or in-progress task already defines the right implementation pattern, that pattern should be reused in later tasks instead of inventing a new one.

---

## 4. Existing Solution Baseline

The current Salesforce solution already provides the following reusable Status Report assets.

### 4.1 Main User Experience

- `statusReportWrapper`, the portal Status Report wrapper LWC
- `statusReportWrapperHeader`, the shared summary/header LWC
- `statusReportLanding`, the portal landing-page LWC for report lists
- `manageStatusReport`, the Funding Request tile/button LWC for launching Status Reports
- `manageStatusReports`, the related portal management LWC
- `newStatusReportModal`, the modal used to create a new Status Report

### 4.2 Core Workflow and Lifecycle

- `ScreenFlow_Submit_Status_Report_For_Approval`, the screen flow launched by the current submit action
- `ScreenFlow_Review_Status_Report`, the internal review screen flow behind the `Status_Report__c.Review` quick action
- `Record_Trigger_Status_Report_After_Save`, the main Status Report after-save flow
- `Scheduled_Flow_Create_Status_Report`, the scheduled creation flow for initial Status Reports
- `DeepCloneStatusReport`, the Apex clone helper that already clones:
  - `Status_Grant_Line__c`
  - `Status_Leveraged_Line__c`
  - `Status_Outcome_Line__c`
  - `Status_Beneficiary_Line__c`
  - `Status_Beneficiary_Detail__c`
  - `Status_HOPWA_Details__c`
  - `Status_OHS_Outcome__c`
  - `Status_Job_Information__c`
  - `Status_Housing_Financial__c`
  - `Status_TBRA_Line__c`

### 4.3 Existing Program-Specific Step Patterns

- `statusReportGrantFinancial`, the existing Grant Financial LWC
- `statusReportBeneficiaryDetails`, the Beneficiary Details LWC
- `statusReportBeneficiarySummaryWrapper`, the Beneficiary Summary wrapper LWC
- `statusReportHOPWAProgramDetails`, the HOPWA Program Details LWC
- `statusReportHOPWADetails`, the HOPWA Details LWC
- `statusReportHCRP`, the HCRP outcomes LWC
- `statusReportSupportiveHousing`, the Transitional Housing and PSH-style outcomes LWC

### 4.4 Existing Controllers and Helpers

- `StatusReportController`, the Apex controller for report retrieval
- `StatusReportLandingController`, the Apex controller for landing-page data
- `StatusReportGrantFinancialController`, the Apex controller for Grant Financial grids
- `StatusReportBeneficiarySummaryController`, the Apex controller for Beneficiary Summary population

### 4.5 Existing Child Objects Already in the Org

- `Status_Beneficiary_Detail__c`
- `Status_HOPWA_Details__c`
- `Status_Housing_Financial__c`
- `Status_TBRA_Line__c`
- `Status_Job_Information__c`
- `Status_OHS_Outcome__c`

This means most of the unfinished work should be framed as:

- new tabs in `statusReportWrapper`
- new or extended child LWCs
- new wiring/saving logic against existing objects
- extensions to current flows/controllers

---

## 5. Remaining Feature Delivery Order

The remaining work reads best in this order.

| Build Order | Feature ID | Feature | Remaining Focus |
| --- | --- | --- | --- |
| 1 | 19299 | FLEX/NR/Allocation Beneficiary Details Step | Finish carryover LMH/LMC child sections |
| 2 | 12557 | CHIP Status Report - Housing Financial | Add CHIP Housing Financial step |
| 3 | 19323 | CHIP Status Report - Housing Outcome | Add CHIP Housing Outcomes step |
| 4 | 19403 | CHIP Status Report - TBRA | Add CHIP TBRA step |
| 5 | 19595 | HDAP Status Reports Housing Financial Tab | Extend housing financial pattern for HDAP |
| 6 | 19624 | HDAP Status Report - Housing Outcomes | Complete HDAP housing financial grid slice |
| 7 | 19642 | HAGP Status Report - Housing Outcomes | Add HAGP housing outcomes step |
| 8 | 19618 | Economic Development - Job Information - Status Reports | Add LMJ Job Information step |
| 9 | 19654 | Economic Development Beneficiary Summary screen | Extend Beneficiary Summary for LMJ |
| 10 | 19538 | Supportive Housing - Permanent Supportive Housing Status Report | Finish PSH outcomes |
| 11 | 24179 | Geocoding Service Update | Update ArcGIS integration surfaces |

---

## 6. Epic Data and UI Baseline

The current `statusReportWrapper` already supports these vertical-tab patterns:

- Grant Financial
- Leveraged Funds
- Transitional Housing Outcomes
- PSH Proposed Outcomes
- Emergency Shelter
- Housing Stability
- Activity Outcomes
- HOPWA Program Details
- HOPWA Details
- Beneficiary Details
- Beneficiary Summary

That makes it the right extension point for most of the remaining Epic work.

The current object/field baseline also already includes fields that should be reused before creating new ones, including:

- `Status_Report__c.Comment_Housing_Financial__c`
- `Status_Report__c.Comment_Housing_Outcomes__c`
- `Status_Report__c.Number_of_Rehab_Walk_Away_Units__c`
- `Status_Report__c.Number_of_Repair_Walk_Away_Units__c`
- `Status_Report__c.Home_funds_spent_on_TBRA_soft_cost__c`
- `Status_Report__c.Assigned_User__c`
- `Status_Report__c.Approval_Stage__c`
- `Status_Report__c.Program_Analyst__c`
- `Status_Report__c.Program_Manager__c`

---

## 7. Feature Notes

### 7.1 Beneficiary Details Carryover

The Beneficiary Details wrapper and data object already exist. The remaining work is not to invent a new approach. It is to finish the child-section behavior inside `statusReportBeneficiaryDetails`, especially the LMH and LMC-specific inputs that were partially described in the carryover tasks.

### 7.2 CHIP and HDAP Housing Financial

The current solution already has:

- `Status_Housing_Financial__c`, the child object
- `Subflow_Status_Report_Create_Status_Housing_Financial_Records`, the record-creation flow
- `DeepCloneStatusReport`, which already clones `Status_Housing_Financial__c`
- `StatusReportGrantFinancialController`, the existing financial-grid controller pattern

The right implementation direction is to build the new Housing Financial steps by extending the Status Report wrapper and reusing the same controller/data-table style as Grant Financial, not by creating a separate standalone experience.

### 7.3 CHIP TBRA

The current solution already has:

- `Status_TBRA_Line__c`, the TBRA child object
- the needed TBRA fields already on that object for the popup/grid
- cloning support in `DeepCloneStatusReport`

The unfinished work is mainly UI:

- tab visibility
- TBRA soft-cost field persistence
- Head of Household grid
- add/edit/delete modal behavior
- comments and save behavior

### 7.4 PSH Outcomes

`statusReportSupportiveHousing` already handles Transitional Housing and is the strongest pattern for the unfinished PSH work. The remaining PSH tasks should extend that same component/config pattern rather than create a second unrelated implementation.

### 7.5 Economic Development

The repo already contains:

- `cgedJobInformationWrapper`, an older job-information pattern
- `cgedJobsTable`, an older jobs-table pattern
- `Status_Job_Information__c`, the child object
- `statusReportBeneficiarySummaryWrapper` and `StatusReportBeneficiarySummaryController`, the Beneficiary Summary pattern

The remaining LMJ work should use those as references, but the active Status Report wrapper still needs a dedicated Status Report tab/component path.

### 7.6 Final Status Report

The Final Status Report feature already has a dedicated booklet in:

- `C:\Users\davis\OneDrive\Desktop\CodexProject1_To_Be_Named\docs\booklets\ADO_Final_Status_Report_Process_Booklet.md`

For this Epic booklet, its remaining PBIs are folded back into section `13` so the Epic can still be reviewed end to end in one place.

### 7.7 Geocoding

The ArcGIS update is a shared platform slice under the Epic. In Salesforce, the current geocoding implementation is still centered around:

- `AddressBrokerUtility`, the Apex utility that calls the service
- `AddressService`, the generated SOAP client/wrapper
- `AddressValidationCallout`, the address-validation Apex surface

---

## 8. Feature and PBI Crosswalk

The remaining Epic work maps to the following unfinished or partially unfinished PBIs.

| Feature | PBI ID | PBI | State | Notes |
| --- | --- | --- | --- | --- |
| FLEX/NR/Allocation Beneficiary Details Step | 19522 | Create object Status Beneficiary Details | Done | Included because child tasks are still open |
| CHIP Status Report - Housing Financial | 26197 | CHIP Housing Financial Step | Committed | No child tasks yet; booklet defines them |
| CHIP Status Report - Housing Outcome | 25854 | Display Housing Outcomes Tab Based on Housing Financial Tab | Committed | No child tasks yet; booklet defines them |
| CHIP Status Report - Housing Outcome | 25855 | Add Summary Section to Housing Outcomes Tab | Committed | No child tasks yet; booklet defines them |
| CHIP Status Report - TBRA | 26196 | CHIP TBRA Step | Committed | No child tasks yet; booklet defines them |
| HDAP Status Reports Housing Financial Tab | 24241 | Display Housing Financial Step for Eligible HDAP Applications | Committed | Existing task needs full requirements text |
| HDAP Status Reports Housing Financial Tab | 26086 | Display Rental Housing Development Project List and Trigger Grid Load | Committed | Existing task needs full requirements text |
| HDAP Status Report - Housing Outcomes | 26078 | Implement Housing Financial Step for HDAP | Committed | Overlaps with the HDAP housing-financial feature and should reuse that build |
| HAGP Status Report - Housing Outcomes | 26095 | Housing Outcome Step Visibility | Committed | Existing task needs full requirements text |
| HAGP Status Report - Housing Outcomes | 26096 | Standard Summary Section on Housing Outcome Tab | Committed | Existing task needs full requirements text |
| Economic Development - Job Information | 26190 | Jobs Information Step for LMJ | Committed | Some child tasks already exist and should be used as template |
| Economic Development Beneficiary Summary | 26188 | Populate and Submit Beneficiary Summary for LMJ | Committed | Existing task needs full requirements text |
| Supportive Housing - Permanent Supportive Housing | 26195 | Permanent Supportive Housing Outcomes Step | Committed | Existing task set already provides the right split |
| Geocoding Service Update | 24450 | Implement ArcGIS Geocoding Service Update | Committed | Split between Salesforce and MuleSoft |

---

## 9. Open Questions and Design Assumptions

### Open Questions

- The Epic CSV includes `Geocoding Service Update` under the export. Confirm whether it should remain in the same implementation booklet and release train as the Status Report feature work, or whether it only needs tracking here because it was part of the Epic export.
- For CHIP Housing Outcomes, confirm the exact tab order relative to the new Housing Financial step if the Lucid specifies a stronger placement than the acceptance criteria text.
- For HAGP Housing Outcomes, confirm whether the Housing Outcome grid should reuse the CHIP/Housing Outcome presentation exactly or only the data shape and summary pattern.

### Working Assumptions

- The acceptance criteria are the source of truth when the CSV task body is thinner or inconsistent.
- Existing done tasks are used as pattern reference, not as re-opened work.
- New Status Report steps should reuse the existing portal wrapper and summary section instead of creating a second Status Report wrapper experience.

---

## 10. Epic Process Flow

```mermaid
flowchart TD
    A["Funding Request / Status Report baseline already exists"] --> B["Reuse current Status Report wrapper (`statusReportWrapper`)"]
    B --> C["Finish carryover Beneficiary Details child sections"]
    C --> D["Add CHIP Housing Financial, Housing Outcomes, and TBRA steps"]
    D --> E["Reuse the Housing Financial pattern for HDAP and HAGP"]
    E --> F["Add Economic Development Job Information and LMJ Beneficiary Summary"]
    F --> G["Finish PSH outcomes using the current Supportive Housing pattern"]
    G --> H["Apply shared platform update for ArcGIS geocoding"]
```

---

## 11. Existing Assets to Extend

Use these assets as the default starting points in the implementation plan.

| Asset | Type | Why It Matters |
| --- | --- | --- |
| `statusReportWrapper` | LWC | Main tab wrapper for most remaining steps |
| `statusReportGrantFinancial` | LWC | Best existing financial-grid pattern |
| `statusReportBeneficiaryDetails` | LWC | Current Beneficiary Details pattern |
| `statusReportBeneficiarySummaryWrapper` | LWC | Current Beneficiary Summary pattern |
| `statusReportSupportiveHousing` | LWC | Best current pattern for Transitional Housing and PSH outcomes |
| `statusReportHCRP` | LWC | Best current pattern for multi-section program outcomes |
| `ScreenFlow_Submit_Status_Report_For_Approval` | Screen flow | Existing submit path |
| `ScreenFlow_Review_Status_Report` | Screen flow | Existing reviewer action path |
| `Record_Trigger_Status_Report_After_Save` | Record-triggered flow | Main Status Report after-save automation |
| `DeepCloneStatusReport` | Apex helper | Current versioning/cloning engine |
| `StatusReportGrantFinancialController` | Apex controller | Existing controller for financial aggregation and grids |
| `StatusReportBeneficiarySummaryController` | Apex controller | Existing controller for beneficiary-summary auto-population |
| `AddressBrokerUtility` | Apex utility | Current Salesforce geocoding entry point |
| `AddressService` | Apex SOAP wrapper | Current generated geocoding client |

---

## 12. Delivery Guidance

These remaining slices should be read as one build story:

- finish the existing shared Status Report patterns first
- then add the unfinished program-specific tabs
- then finish the shared ArcGIS platform update

When overlapping PBIs exist, do not build duplicate solutions. Extend the same component, object, flow, or controller from the earlier slice.

This especially applies to:

- CHIP Housing Financial and HDAP Housing Financial
- CHIP/HAGP Housing Outcomes
- existing Beneficiary Summary logic vs LMJ Beneficiary Summary

---

## 13. PBI Implementation Plan

This section turns the remaining Epic work into implementation cards. The Epic-level story starts with the shared Status Report wrapper, then layers the unfinished program-specific steps on top of it, and finishes with the shared ArcGIS geocoding update. The Final Status Report work already has its own dedicated booklet and is not duplicated here.

Estimated hours are best-effort build estimates for one developer implementing the task manually in the current org shape. They include normal unit-test and configuration work, but not UAT coordination or post-release fixes.

### PBI 19522

**Card title:** Finish Beneficiary Detail Child Sections

**Description**

The Beneficiary Details step already exists. The remaining work is to finish the LMH and LMC child sections inside that step so the existing Beneficiary Details experience is complete for both qualifying National Objectives.

**Acceptance criteria**

- The existing Beneficiary Details step continues to control project and activity selection.
- When the selected project/activity is `Direct Benefit - Housing (LMH)`, the LMH detail section loads and saves the required beneficiary totals and demographic counts.
- When the selected project is `Limited Clientele (LMC)`, the LMC detail section loads and saves the project-level actual beneficiary count.
- Both paths save against the current `Status_Beneficiary_Detail__c` record set for the Status Report.

**Suggested tasks**

1. **Finish LMH Beneficiary Detail Section**
   Estimated effort: `10 hours`
   Goal: finish the LMH child section on the Beneficiary Details step so users can enter and save LMH beneficiary totals and demographic values.
   Description:
   Extend `statusReportBeneficiaryDetails`, the existing Beneficiary Details LWC, so the LMH path shows the remaining LMH-specific inputs for the selected Project and Activity and saves them to `Status_Beneficiary_Detail__c`.
   Implementation Guide:
   - Start in `statusReportBeneficiaryDetails`, the current Beneficiary Details step LWC, and finish the LMH branch inside the existing step pattern.
   - Keep this work inside the current Beneficiary Details step instead of splitting the LMH path into a separate architecture from the other step requirements.
   - Display the LMH totals section using the existing `Status_Beneficiary_Detail__c` fields:
     - `Total Persons Benefiting` -> `Total_Persons_Benefiting__c`
     - `80% Level` -> `X80_Level__c`
     - `50% Level` -> `X50_Level__c`
     - `30% Level` -> `X30_Level__c`
   - Enforce that `80% Level + 50% Level + 30% Level = Total Persons Benefiting`.
   - Display the ethnicity and race entry pairs defined in the existing task notes and map them to the existing `Status_Beneficiary_Detail__c` fields such as `Euro__c`, `African__c`, `Native_American__c`, `Asian__c`, `Pacific_Islander__c`, `Euro_Hisp__c`, and the related multi-racial fields already on the object.
   - Enforce that the summed ethnicity-side values equal `Total Persons Benefiting`.
   - Reuse the existing save pattern already used by `statusReportBeneficiaryDetails` instead of adding a second save path.

2. **Finish LMC Beneficiary Detail Section**
   Estimated effort: `6 hours`
   Goal: finish the LMC child section on the Beneficiary Details step so users can enter Actual Beneficiaries for Limited Clientele projects.
   Description:
   Extend `statusReportBeneficiaryDetails`, the existing Beneficiary Details LWC, so the LMC path shows the project-level Limited Clientele entry fields and saves them to `Status_Beneficiary_Detail__c`.
   Implementation Guide:
   - Start in `statusReportBeneficiaryDetails`, the existing Beneficiary Details LWC, and finish the Limited Clientele branch.
   - Keep this work inside the existing Beneficiary Details step pattern instead of splitting the LMC path into a separate architecture from the other step requirements.
   - Show the read-only project name from `Project__c.Name`.
   - Show the read-only projected beneficiaries value from `Project__c.Total_Number_of_Beneficiaries__c`.
   - Show an editable `Actual Beneficiaries` input using the existing `Status_Beneficiary_Detail__c.Actual_Beneficiaries__c` field.
   - Keep this branch project-level only; do not show the activity dropdown for LMC.
   - Reuse the existing Beneficiary Details save action and toast/error pattern.

### PBI 26197

**Card title:** CHIP Housing Financial Step

**Description**

CHIP needs a Housing Financial step that follows the current Status Report wrapper, displays the standard header, loads eligible projects and activities, and shows separate Approved and Completed site-address grids with calculated financial values.

**Acceptance criteria**

- The `Housing Financial` tab displays only when the parent Funding Request application is type `CHIP` and the related application includes an Activity with National Objective `Direct Benefiting (LMH)`.
- The tab shows the standard header used by other Status Report steps.
- Users can select eligible projects and activities and load the related site-address financial grids.
- Approved and Completed site addresses display in separate grids.
- Users can save the required comment on the Status Report.

**Suggested tasks**

1. **Add CHIP Housing Financial Tab**
   Estimated effort: `6 hours`
   Goal: add the CHIP Housing Financial tab to the existing Status Report wrapper and create the shared step component that will drive the Housing Financial experience.
   Description:
   Extend `statusReportWrapper`, the portal Status Report wrapper LWC, so CHIP reports display a `Housing Financial` tab only when the parent Funding Request application is type `CHIP` and the related application includes an Activity with National Objective `Direct Benefiting (LMH)`.
   Implementation Guide:
   - Start in `statusReportWrapper`, the current Status Report wrapper LWC.
   - Add a new vertical tab labeled `Housing Financial`.
   - Display the tab only when the parent Funding Request application is type `CHIP` and the related application includes an Activity with National Objective `Direct Benefiting (LMH)`.
   - Create `statusReportHousingFinancial`, a new Status Report step LWC modeled on the current `statusReportGrantFinancial` pattern.
   - Show the standard Status Report header at the top of the new step.
   - Keep the component generic enough to be reused by the HDAP Housing Financial PBIs later in this Epic.

2. **Load CHIP Project and Activity Options**
   Estimated effort: `8 hours`
   Goal: load the eligible CHIP projects and activities and trigger the Housing Financial grids when a user selects a project/activity combination.
   Description:
   In the new Housing Financial step, show all eligible CHIP projects and their activities, then load the related financial data when the user makes a selection.
   Implementation Guide:
   - Start in `statusReportHousingFinancial`, the new Housing Financial step LWC, and add the project/activity selector section.
   - Reuse the Status Report context already loaded by `statusReportWrapper`.
   - Show only projects that match the CHIP Housing Financial requirements:
     - National Objective = `Direct Benefit - Housing (LMH)`
     - qualifying CHIP housing project types from the PBI
   - Show all activities associated to the displayed project.
   - Load the related site-address financial data only after the user selects both a Project and an Activity.
   - Keep the selected project/activity in component state so the user can save comments against the same working context.

3. **Build Approved Housing Financial Table**
   Estimated effort: `7 hours`
   Goal: display the Approved site-address table with the required columns and calculations for the selected CHIP project/activity.
   Description:
   The Housing Financial step needs an Approved site-address table that shows the required financial columns, hyperlinks, and calculated values for Approved records.
   Implementation Guide:
   - Start from `statusReportGrantFinancial`, the existing financial-grid LWC, as the presentation pattern for the CHIP table.
   - In `statusReportHousingFinancial`, display one table for site addresses in `Approved` status.
   - Include the required grid columns:
     - `Funding Source`
     - `Grant Number`
     - `Site Budget`
     - `Amount Drawn`
     - `Amount Expended`
     - `Funds Returned`
     - `Amount Uncommitted`
     - `Unaccounted Drawn Funds`
   - Use the existing `Status_Housing_Financial__c` fields already in the org for the financial values:
     - `Site_Budget__c`
     - `Amount_Drawn__c`
     - `Amount_Expended__c`
     - `Funds_Returned__c`
     - `Amount_Uncommitted__c`
     - `Unaccounted_Drawn_Funds__c`
   - Show the site address as a hyperlink to the related Site Address Grant Activity record when that pattern is already used elsewhere in the Status Report experience.
   - Reuse the current Grant Financial calculation rules where they already match the CHIP formulas.
   - Keep `Amount Expended` and `Funds Returned` read only for the Subgrantee.

4. **Build Completed Housing Financial Table**
   Estimated effort: `7 hours`
   Goal: display the Completed site-address table with the required columns and calculations for the selected CHIP project/activity.
   Description:
   The Housing Financial step needs a Completed site-address table that shows the required financial columns, hyperlinks, and calculated values for Completed records.
   Implementation Guide:
   - Start from `statusReportGrantFinancial`, the existing financial-grid LWC, as the presentation pattern for the CHIP table.
   - In `statusReportHousingFinancial`, display one table for site addresses in `Completed` status.
   - Include the required grid columns:
     - `Funding Source`
     - `Grant Number`
     - `Site Budget`
     - `Amount Drawn`
     - `Amount Expended`
     - `Funds Returned`
     - `Amount Uncommitted`
     - `Unaccounted Drawn Funds`
   - Use the existing `Status_Housing_Financial__c` fields already in the org for the financial values:
     - `Site_Budget__c`
     - `Amount_Drawn__c`
     - `Amount_Expended__c`
     - `Funds_Returned__c`
     - `Amount_Uncommitted__c`
     - `Unaccounted_Drawn_Funds__c`
   - Show the site address as a hyperlink to the related Site Address Grant Activity record when that pattern is already used elsewhere in the Status Report experience.
   - Reuse the current Grant Financial calculation rules where they already match the CHIP formulas.
   - Keep `Amount Expended` and `Funds Returned` read only for the Subgrantee.

5. **Save CHIP Housing Financial Comment**
   Estimated effort: `4 hours`
   Goal: let the user save the Housing Financial comment from the CHIP step.
   Description:
   The CHIP Housing Financial step should include a comment box and save button so users can persist their narrative on the Status Report.
   Implementation Guide:
   - Start in `statusReportHousingFinancial`, the new Housing Financial step LWC.
   - Reuse `Status_Report__c.Comment_Housing_Financial__c`, the existing long text area field on the Status Report.
   - Display the comment box below the grids with the label `Please provide comments below to explain any discrepancies between projected and actual amounts.`
   - Save the comment through the same LWC action that saves other step-level data.
   - Persist the value and reload it when the user returns to the tab.

### PBI 25854

**Card title:** CHIP Housing Outcomes Tab Visibility

**Description**

The CHIP Housing Outcomes tab should appear only when the same Status Report also qualifies for the CHIP Housing Financial tab.

**Acceptance criteria**

- The `Housing Outcomes` tab displays only when the CHIP Status Report displays the `Housing Financial` tab.

**Suggested tasks**

1. **Add CHIP Housing Outcomes Visibility**
   Estimated effort: `3 hours`
   Goal: show the CHIP Housing Outcomes tab only when the CHIP Housing Financial tab is also available and create the base step with the standard header.
   Description:
   Extend the Status Report wrapper so CHIP reports display the `Housing Outcomes` tab only for the CHIP Housing reporting path. This PBI should also create the base `Housing Outcomes` step so the user lands on a new step with the standard Status Report header before the detailed outcome content is added in the next PBI.
   Implementation Guide:
   - Start in `statusReportWrapper`, the portal Status Report wrapper LWC.
   - Add the `Housing Outcomes` vertical tab in the placement required by the Lucid, after the CHIP Housing Financial step.
   - Display the tab when the related Status Report is for CHIP and the related Funding Request uses National Objective `Direct Benefit - Housing (LMH)`.
   - Create `statusReportHousingOutcomes`, a new Status Report step LWC, in this PBI.
   - Wire the new tab to `statusReportHousingOutcomes`.
   - When the user opens the tab, `statusReportHousingOutcomes` should render the standard Status Report header at the top of the page.
   - When the tab opens and there are no qualifying projects for Housing Outcomes, display a user-facing message that there are no qualifying projects instead of hiding the step from the user.

### PBI 25855

**Card title:** CHIP Housing Outcomes Step

**Description**

Once the CHIP Housing Outcomes tab is visible, the step needs the required housing-outcome grid, the walk-away fields, and the comment box.

**Acceptance criteria**

- The tab shows the required housing-outcome grid with correct columns and values.
- Site Address values open through hyperlinks.
- The tab shows the walk-away unit fields.
- The tab includes a comment box and a working save action.

**Suggested tasks**

1. **Create Housing Outcomes Table**
   Estimated effort: `8 hours`
   Goal: create the CHIP Housing Outcomes table and load the required project, address, and funding-source values.
   Description:
   Extend the `statusReportHousingOutcomes` step created in `PBI 25854` so it displays the required housing-outcome grid and supporting links for the CHIP Housing Outcomes step.
   Implementation Guide:
   - Start in `statusReportHousingOutcomes`, the Status Report step LWC created in `PBI 25854`.
   - Load the qualifying CHIP projects and activities using the same general selector pattern used in the CHIP Housing Financial step.
   - Display the required grid columns:
     - `Project/Activity`
     - `Proposed Addresses`
     - `Site Address`
     - `Funding Source(s)`
   - Make Site Address values clickable so the user can navigate to the site-address detail page.

2. **Add Walk-Away Fields**
   Estimated effort: `4 hours`
   Goal: add the two walk-away fields to the CHIP Housing Outcomes step.
   Description:
   The CHIP Housing Outcomes step should display the required walk-away inputs and save them on the Status Report.
   Implementation Guide:
   - Start in `statusReportHousingOutcomes`, the Status Report step LWC created in `PBI 25854`.
   - Reuse the existing Status Report number fields:
     - `Number of Rehab Walk Away Units` -> `Number_of_Rehab_Walk_Away_Units__c`
     - `Number of Repair Walk Away Units` -> `Number_of_Repair_Walk_Away_Units__c`
   - Treat both fields as number inputs on `Status_Report__c`.
   - Save both values from the Housing Outcomes step and reload them when the user reopens the tab.

3. **Save CHIP Housing Outcomes Comment**
   Estimated effort: `4 hours`
   Goal: let the user save the Housing Outcomes comment from the CHIP step.
   Description:
   The CHIP Housing Outcomes step should include the required discrepancy comment box and save the value on the Status Report.
   Implementation Guide:
   - Start in `statusReportHousingOutcomes`, the new Housing Outcomes step LWC.
   - Reuse `Status_Report__c.Comment_Housing_Outcomes__c`, the existing long text area field on the Status Report.
   - Show the comment box with the label `Please provide comments below to explain any discrepancies between projected and actual amounts.`
   - Save the comment together with any walk-away unit edits from the same step.
   - Reload the saved comment when the user reopens the tab.

### PBI 26196

**Card title:** CHIP TBRA Step

**Description**

CHIP reports with a Tenant-Based Rental Assistance project need a TBRA step that shows the standard summary section, stores the TBRA soft-cost value, and lets the user add, edit, and delete Head of Household rows.

**Acceptance criteria**

- The `TBRA` tab displays only when the CHIP application contains a TBRA project.
- The tab shows the standard summary section.
- The tab stores `HOME grant funds for TBRA soft costs`.
- The tab shows an initially empty Head of Household grid with add/edit/delete behavior.
- The tab saves comments and persists all entered values.

**Suggested tasks**

1. **Add TBRA Tab and Header**
   Estimated effort: `5 hours`
   Goal: add the TBRA tab to the Status Report wrapper and display the standard TBRA page header and summary section.
   Description:
   Extend `statusReportWrapper`, the portal Status Report wrapper LWC, so CHIP reports with a TBRA project display a `TBRA` tab and open the TBRA step with the same summary-section pattern used by other Status Report steps.
   Implementation Guide:
   - Start in `statusReportWrapper`, the current Status Report wrapper LWC.
   - Add a vertical tab labeled `TBRA`.
   - Display the tab only when the parent Funding Request application is type `CHIP` and the related application contains one or more Projects with `Project Type = Tenant-Based Rental Assistance`.
   - Create `statusReportTBRA`, a new Status Report step LWC.
   - Show the standard Status Report summary section at the top of the step.
   - Add the TBRA page header content from the wireframe so the user lands on a complete step and not just a blank grid.
   - When the step opens and there are no qualifying TBRA projects to display, show a user-facing message that there are no qualifying projects instead of rendering an empty working section.

2. **Create TBRA Soft Costs Field**
   Estimated effort: `4 hours`
   Goal: save and reload total HOME grant funds spent on TBRA soft costs on the TBRA step.
   Description:
   The TBRA step needs an editable currency input for total HOME grant funds used for TBRA soft costs and that value must persist on reload.
   Implementation Guide:
   - Start in `statusReportTBRA`, the new TBRA step LWC.
   - Reuse `Status_Report__c.Home_funds_spent_on_TBRA_soft_cost__c`, the existing currency field on the Status Report.
   - Display the field with the label `Enter total HOME grant funds for TBRA soft costs`.
   - Render it as a currency input.
   - Save the value through the TBRA step save action and reload it when the step opens again.

3. **Create TBRA Table**
   Estimated effort: `8 hours`
   Goal: display the TBRA Head of Household table on the TBRA step.
   Description:
   The TBRA step needs the main table that lists the Head of Household rows entered for the current Status Report.
   Implementation Guide:
   - Start in `statusReportTBRA`, the new TBRA step LWC, and use `Status_TBRA_Line__c`, the existing child object, as the storage model.
   - Show an initially empty table when no Head of Household records exist.
   - Display the required columns from the wireframe:
     - `Project`
     - `Head of Household`
     - `Edit`
     - `Delete`
   - Add the `Add Head of Household` button above or near the table in the same position used by the wireframe.
   - Refresh the table after create, edit, and delete actions.
   - Allow the table to grow as rows are added without forcing a separate page flow.

4. **Create Add Head of Household Modal**
   Estimated effort: `10 hours`
   Goal: let the user create and edit TBRA Head of Household rows through the TBRA modal.
   Description:
   The TBRA step needs a modal for adding and editing Head of Household rows using the existing TBRA line-item fields.
   Implementation Guide:
   - Start in `statusReportTBRA`, the new TBRA step LWC, and add the `Add Head of Household` modal from the wireframe.
   - Use `Status_TBRA_Line__c` as the record model for the modal.
   - Prepopulate the TBRA project as read only.
   - Display the required modal inputs using the existing `Status_TBRA_Line__c` fields already present in the org:
     - `Head of Household Last Name` -> text input
     - `Security Deposit Provided` -> currency input
     - `Monthly Contribution` -> currency input
     - `Monthly Subsidy Amount` -> currency input
     - `Contract in Months` -> number input
     - `Contract Type` -> picklist
     - `Household Size` -> number input
     - `Household Type` -> picklist
     - `Race of Head of Household` -> picklist
     - `Ethnicity Hispanic` -> checkbox or picklist as defined by the field metadata
     - `Household Area Median Income` -> picklist
     - `Status of Household Assisted` -> picklist
     - `Number of Bedrooms` -> number input
     - `Total Subsidy` -> currency input
     - `Total HOME Grant Funds in Unit` -> currency input
     - `Total Leveraged Funds in Unit` -> currency input
   - Include `Submit` and `Cancel` actions in the modal.
   - Reuse the same modal for edit actions from the table.

5. **Add TBRA Delete Action**
   Estimated effort: `4 hours`
   Goal: let the user delete a TBRA Head of Household row from the TBRA table.
   Description:
   The TBRA table should support deleting an existing Head of Household row from the current Status Report.
   Implementation Guide:
   - Start in `statusReportTBRA`, the new TBRA step LWC.
   - Wire the `Delete` action in the TBRA table to the related `Status_TBRA_Line__c` record.
   - Show a confirmation step before the row is removed.
   - Delete the selected `Status_TBRA_Line__c` record and refresh the table after the delete completes.
   - Keep the delete behavior on the same TBRA step instead of navigating the user away from the page.

6. **Save TBRA Comment**
   Estimated effort: `3 hours`
   Goal: let the user save the TBRA comment from the TBRA step.
   Description:
   The TBRA step should include the required narrative comment area and persist it with the rest of the TBRA data.
   Implementation Guide:
   - Start in `statusReportTBRA`, the new TBRA step LWC.
   - Reuse an approved existing comment field on `Status_Report__c` if one already matches the business label; otherwise create a new field on `Status_Report__c` and call out:
     - label
     - API name
     - type
   - Display the comment field at the bottom of the step.
   - Save the comment from the TBRA step save action and reload it when the tab reopens.

### PBI 24241

**Card title:** HDAP Housing Financial Tab Visibility

**Description**

HDAP needs the Housing Financial tab to display only when the parent Funding Request application is type `HDAP` and the related application contains at least one qualifying `Rental Housing Development` project.

**Acceptance criteria**

- The `Housing Financial` tab displays only when the parent Funding Request application is type `HDAP` and the related application includes at least one `Rental Housing Development` project with an allowed National Objective.
- The tab shows the standard header at the top.

**Suggested tasks**

1. **Add HDAP Housing Financial Visibility**
   Estimated effort: `4 hours`
   Goal: show the Housing Financial tab only for eligible HDAP applications.
   Description:
   Extend the Status Report wrapper so the `Housing Financial` tab appears only when the parent Funding Request application is type `HDAP` and the related application includes at least one qualifying `Rental Housing Development` project.
   Implementation Guide:
   - Start in `statusReportWrapper`, the portal Status Report wrapper LWC.
   - Reuse `statusReportHousingFinancial`, the Housing Financial step component introduced in `PBI 26197`, instead of creating a second financial-step component for HDAP.
   - Display the tab only when the parent Funding Request application is type `HDAP` and the related application includes at least one `Rental Housing Development` project with an allowed National Objective.
   - Show the standard header at the top of the step.

### PBI 26086

**Card title:** HDAP Project Selection and Grid Load

**Description**

Once the HDAP Housing Financial tab is visible, the user must be able to select the correct Rental Housing Development project and load the corresponding financial grid.

**Acceptance criteria**

- The Housing Financial tab lists all applicable Rental Housing Development Project Type / Project Name combinations.
- Selecting a project loads the financial grid for that project.
- Funding Source, Grant Number, Approved rows, Completed rows, and calculated values populate correctly.

**Suggested tasks**

1. **Load HDAP Project List**
   Estimated effort: `6 hours`
   Goal: show the selectable HDAP project list at the top of the Housing Financial step.
   Description:
   Extend the HDAP Housing Financial step so the user can choose the correct Rental Housing Development project before the financial grid loads.
   Implementation Guide:
   - Start in `statusReportHousingFinancial`, the shared Housing Financial step LWC from `PBI 26197`.
   - When the current Status Report is HDAP, load all qualifying `Rental Housing Development` projects for the related application.
   - Display the selector using the project name the user would recognize on the application.
   - Only include projects that match the HDAP Housing Financial visibility rules.

2. **Trigger HDAP Grid Load**
   Estimated effort: `8 hours`
   Goal: load the HDAP Housing Financial grid when the user selects a project.
   Description:
   When the user selects a project in the HDAP Housing Financial step, the system should load the matching site-address financial grid with the required columns and calculations.
   Implementation Guide:
   - Start in `statusReportHousingFinancial`, the shared Housing Financial step LWC, and add the HDAP branch for project-selection behavior.
   - Populate Funding Source and Grant Number using the same logic as the Grant Financial step.
   - Show Approved and Completed site addresses in separate grids.
   - Load the required calculated values for each site address when the user changes the selection.
   - Display the same core HDAP grid columns required by the PBI:
     - `Project/Activity`
     - `Proposed Addresses`
     - `Site Address`
     - `Funding Source(s)`

### PBI 26078

**Card title:** HDAP Housing Financial Step

**Description**

The HDAP Housing Financial step needs the remaining save and persistence behavior so the step can be completed and submitted like the other Status Report sections after the tab visibility from `PBI 24241` and the selector/grid work from `PBI 26086` are in place.

**Acceptance criteria**

- The step includes the comment field and Save action.
- Values persist and reload correctly.

**Suggested tasks**

1. **Finish HDAP Housing Financial Step**
   Estimated effort: `8 hours`
   Goal: finish the remaining HDAP Housing Financial behavior in the shared `statusReportHousingFinancial` step.
   Description:
   A majority of the HDAP Housing Financial work is already covered by earlier tasks. `Task 26935: Add HDAP Housing Financial Visibility` covers tab visibility, `Task 26936: HDAP Table` covers the table, and `Task 27024: Load HDAP Project List` covers the project selector. This PBI builds on the same `statusReportHousingFinancial` LWC created in `PBI 26197` and should finish the remaining HDAP-specific save and reload behavior.
   Implementation Guide:
   - Start in `statusReportHousingFinancial`, the shared Housing Financial step LWC created in `PBI 26197`.
   - Confirm the HDAP `Housing Financial` tab visibility from `PBI 24241` and the HDAP project selector and table behavior from `PBI 26086` are already wired into this shared component.
   - Do not rebuild the HDAP tab, project selector, or table in this PBI if those earlier tasks are already complete.
   - Reuse `Status_Report__c.Comment_Housing_Financial__c`, the existing long text area field on the Status Report, for the HDAP Housing Financial comment.
   - Show the comment box with the label required by the HDAP acceptance criteria.
   - Save the HDAP Housing Financial comment through the current Status Report save pattern.
   - When the user returns to the tab, reload the saved comment, the selected HDAP project, and the corresponding Approved and Completed table state.
   - Keep the HDAP-specific `Proposed Addresses` value sourced from `Number of Scattered Sites` on the related project details when the table state is rebuilt.

### PBI 26095

**Card title:** HAGP Housing Outcomes Visibility

**Description**

The HAGP Housing Outcome step should appear only when the HAGP application includes a qualifying Down Payment Assistance and/or Home Repair project type.

**Acceptance criteria**

- The `Housing Outcome` step displays only when the HAGP application includes `Down Payment Assistance` and/or `Home Repair`.
- The step stays hidden for all other HAGP project mixes.
- The step uses the Direct Benefit - Housing National Objective context required by the PBI.

**Suggested tasks**

1. **Add HAGP Housing Outcome Visibility**
   Estimated effort: `4 hours`
   Goal: show the HAGP Housing Outcome step only for qualifying HAGP applications.
   Description:
   Extend the Status Report wrapper so HAGP reports show the `Housing Outcome` tab only when the application includes a Down Payment Assistance and/or Home Repair project type.
   Implementation Guide:
   - Start in `statusReportWrapper`, the portal Status Report wrapper LWC.
   - Reuse `statusReportHousingOutcomes`, the Housing Outcomes step component introduced in `PBI 25855`, instead of creating a second outcomes-step component for HAGP.
   - Display the tab only when the related HAGP application includes at least one Project with `Project Type = Down Payment Assistance` or `Project Type = Home Repair`.
   - Require the qualifying project path to also use `National Objective = Direct Benefit - Housing`.
   - Keep the tab hidden when neither qualifying project type is present or when the qualifying project does not use the required National Objective.

### PBI 26096

**Card title:** HAGP Housing Outcomes Step

**Description**

Once the HAGP Housing Outcome tab is visible, the step needs the standard summary section, the housing-outcome grid, the comment field, and save behavior.

**Acceptance criteria**

- The tab shows the standard summary section used across Status Report tabs.
- The tab shows the required grid with Project/Activity, Proposed Addresses, Site Address, and Funding Source(s).
- The tab includes the discrepancy comment field and a working Save action.

**Suggested tasks**

1. **Build HAGP Housing Outcomes Step**
   Estimated effort: `10 hours`
   Goal: finish the HAGP branch of the shared Housing Outcomes step so the grid, comment, and save behavior work for HAGP reports.
   Description:
   Extend the shared Housing Outcomes component so HAGP reports can display the standard summary section, the required HAGP outcome grid, and the comment box.
   Implementation Guide:
   - Start in `statusReportHousingOutcomes`, the shared Housing Outcomes step LWC introduced in `PBI 25855`.
   - When the current report is HAGP, load the qualifying Down Payment Assistance and Home Repair projects and activities from the application.
   - Populate `Proposed Addresses` from the `Proposed Outcomes` value on the related Activity Outcomes data.
   - Display the required HAGP grid columns:
     - `Project/Activity`
     - `Proposed Addresses`
     - `Site Address`
     - `Funding Source(s)`
   - Make Site Address values clickable to the existing site-address detail page.
   - Reuse `Status_Report__c.Comment_Housing_Outcomes__c`, the existing long text area field on the Status Report, for the step comment.
   - Save the comment and any step-specific state through the current Status Report save pattern and reload it on return.

### PBI 26190

**Card title:** LMJ Job Information Step

**Description**

Economic Development Status Reports need a dedicated Job Information step after Activity Outcomes. Some of the backlog tasks for this PBI already exist and should be used as the template for the remaining implementation split.

**Acceptance criteria**

- The `Job Information` tab displays only for Economic Development reports with National Objective `Direct Benefit Jobs Creation (LMJ)`.
- The step appears after `Activity Outcomes`.
- The step shows the required project/activity selector, jobs table, classification summary, completion information, LMI detail sections, demographic sections, comment box, and save behavior.
- The step stores data on `Status_Job_Information__c`.

**Suggested tasks**

1. **Add Job Information Tab**
   Estimated effort: `5 hours`
   Goal: add the Job Information tab to the Status Report wrapper and create the step component that will hold LMJ job-reporting content.
   Description:
   Extend `statusReportWrapper`, the portal Status Report wrapper LWC, so Economic Development reports display a `Job Information` tab after `Activity Outcomes` and open a dedicated step component.
   Implementation Guide:
   - Start in `statusReportWrapper`, the portal Status Report wrapper LWC.
   - Add a vertical tab labeled `Job Information`.
   - Display the tab for Economic Development reports that use the LMJ reporting path.
   - Position the tab immediately after `Activity Outcomes`.
   - Create `statusReportJobInformation`, a new Status Report step LWC, and wire the tab to it.
   - When the step opens and there are no qualifying LMJ projects to display, show a user-facing message that there are no qualifying projects instead of rendering an empty working section.

2. **Add Job Information Header and Selector**
   Estimated effort: `5 hours`
   Goal: add the Job Information header and the project/activity selector at the top of the LMJ step.
   Description:
   The Job Information step should show the standard step header plus selectors for the qualifying LMJ project and activity.
   Implementation Guide:
   - Start in `statusReportJobInformation`, the new Job Information step LWC.
   - Add the step header and match the standard Status Report header styling already used in other steps.
   - Show the project dropdown for projects with National Objective `Direct Benefit Jobs Creation (LMJ)`.
   - Show the activity dropdown for the selected project where the PBI requires activity selection.
   - Reuse the dropdown and empty-state pattern from `statusReportBeneficiaryDetails` where it fits.

3. **Build Job Details Table**
   Estimated effort: `10 hours`
   Goal: display the LMJ jobs table with the required Proposed and Actual sections and calculations.
   Description:
   The Job Information step needs the main jobs table with the required job-count rows, proposed values from the Project, and actual user-entered or calculated values.
   Implementation Guide:
   - Start in `statusReportJobInformation`, the new Job Information step LWC.
   - Use `Status_Job_Information__c`, the existing child object, as the storage model for the LMJ step.
   - Display the required LMJ rows, including:
     - `Full Time Jobs Created`
     - `Part Time Jobs Created`
     - `Full Time Jobs Retained`
     - `Part Time Jobs Retained`
     - `Total FTE Jobs Created/Retained`
     - `Company's FTE Level of Employment Prior to Receiving Assistance`
     - `Company's Current FTE Level of Employment`
   - Keep the proposed values read only and source them from the selected Project.
   - Map the actual and calculated values to the existing `Status_Job_Information__c` fields, including:
     - `Full_Time_Jobs_Created_Actual__c`
     - `Part_Time_Jobs_Created_Actual__c`
     - `Full_Time_Jobs_Retained_Actual__c`
     - `Part_Time_Jobs_Retained_Actual__c`
     - `Total_FTE_Jobs_Created_Retained_Actual__c`
     - `Company_FTE_Level_Before_Assist_Act__c`
     - `Company_Current_FTE_Level_Actual__c`
   - Calculate the required actual totals in the component or supporting Apex helper based on the accepted job formulas.

4. **Add Job Classification Summary**
   Estimated effort: `5 hours`
   Goal: add the Job Classification Summary section to the LMJ step.
   Description:
   The Job Information step should capture and persist the job-classification values that support the LMJ reporting summary.
   Implementation Guide:
   - Start in `statusReportJobInformation`, the new Job Information step LWC.
   - Add the Job Classification Summary section using the LMJ wireframe and field mapping.
   - Save the values to the existing `Status_Job_Information__c` fields, including:
     - `Job_Summary_Manager_or_Professional__c`
     - `Job_Summary_Classified_Technicians__c`
     - `Job_Summary_Classified_Sales__c`
     - `Job_Summary_Classified_OfficeClerical__c`
     - `Job_Summary_Classified_Service__c`
     - `Job_Summary_Classified_Other__c`
     - `Job_Summary_Jobs_Created_Retained__c`
   - Keep the section on the same save path as the rest of the LMJ step.

5. **Add Completion Information**
   Estimated effort: `4 hours`
   Goal: add the Completion Information section to the LMJ step.
   Description:
   The Job Information step should show and save the completion-related LMJ fields for certification attachment, certification date, and jobs due date.
   Implementation Guide:
   - Start in `statusReportJobInformation`, the new Job Information step LWC.
   - Add the Completion Information inputs using the existing `Status_Job_Information__c` fields already present in the org, including:
     - `Completion Information Cert Attached` -> `Completion_Information_Cert_Attached__c`
     - `Completion Information Date of Cert` -> `Completion_Information_Date_of_Cert__c`
     - `Completion Information Jobs Due Date` -> `Completion_Information_Jobs_Due_Date__c`
   - Persist the values through the same save action as the rest of the LMJ step.

6. **Add LMI Jobs Details**
   Estimated effort: `5 hours`
   Goal: add the LMI Jobs Details section to the LMJ step.
   Description:
   The Job Information step should capture the LMJ LMI Jobs Details values and calculate the Total LMI FTE values required by the design.
   Implementation Guide:
   - Start in `statusReportJobInformation`, the new Job Information step LWC.
   - Add the LMI Jobs Details table and map the inputs to the existing `Status_Job_Information__c` fields, including the full-time and part-time 80-51, 50-31, and 30-0 LMI fields already on the object.
   - Calculate the Total LMI FTE values in the component or helper and keep the calculated totals read only.

7. **Add LMI Justification**
   Estimated effort: `4 hours`
   Goal: display and save the LMI Justification section when the LMJ rules require it.
   Description:
   The Job Information step should show the LMI Justification section conditionally and persist the user's justification text or values.
   Implementation Guide:
   - Start in `statusReportJobInformation`, the new Job Information step LWC.
   - Add the conditional LMI Justification section from the LMJ wireframe.
   - Reuse existing `Status_Job_Information__c` fields where they already exist; if a required field is missing, call out the new field label, API name, and type in this task before implementation.
   - Show the LMI Justification section when the LMJ business rule requires justification based on the entered LMI values.

8. **Add Ethnicity and Race Summary**
   Estimated effort: `5 hours`
   Goal: add the Ethnicity and Race Summary section to the LMJ step.
   Description:
   The Job Information step should display and save the required ethnicity and race entry pairs and keep the totals aligned with the LMJ job totals.
   Implementation Guide:
   - Start in `statusReportJobInformation`, the new Job Information step LWC.
   - Reuse the paired ethnicity/race layout pattern already used on `statusReportBeneficiaryDetails`.
   - Save the values to the existing `Status_Job_Information__c` demographic fields such as `Euro__c`, `African__c`, `Asian__c`, `Native_American__c`, `Pacific_Islander__c`, `Euro_Hisp__c`, and the related multi-racial fields already present on the object.
   - Add total validation so the demographic totals remain consistent with the underlying LMJ job counts.

9. **Add Gender and Disability Summary**
   Estimated effort: `4 hours`
   Goal: add the Gender and Disability Summary section to the LMJ step.
   Description:
   The Job Information step should display and save the required gender and disability numeric summary values.
   Implementation Guide:
   - Start in `statusReportJobInformation`, the new Job Information step LWC.
   - Add the Gender and Disability Summary section using the LMJ wireframe and field mapping.
   - Save the values to the existing `Status_Job_Information__c` fields, including `Femaleled_Household__c` and `Handicapped__c`, and keep the save path aligned with the rest of the LMJ step.

10. **Add Job Information Comment**
    Estimated effort: `3 hours`
    Goal: let the user save the LMJ comment from the Job Information step.
    Description:
    The Job Information step should include the required comment field and persist it on the current Status Job Information record or approved Status Report field.
    Implementation Guide:
    - Start in `statusReportJobInformation`, the new Job Information step LWC.
    - Reuse the existing `Status_Job_Information__c.Provide_any_Comments__c` field if it matches the accepted business label.
    - Display the comment box at the bottom of the step and save it through the same LWC save action.

### PBI 26188

**Card title:** LMJ Beneficiary Summary

**Description**

The LMJ Beneficiary Summary step should auto-populate from the values entered on the LMJ Job Information step so the user does not re-enter beneficiary totals and demographic values.

**Acceptance criteria**

- The Beneficiary Summary step auto-populates from Job Information for LMJ reports.
- Total Persons Benefiting, Total LMI Persons, LMI Percentage, and the income-band calculations follow the LMJ formulas for 80-51, 50-31, and 30-0 beneficiary bands.
- Demographic values display in the `Ethnicity / Race` format expected by the PBI.

**Suggested tasks**

1. **Extend Beneficiary Summary for LMJ**
   Estimated effort: `8 hours`
   Goal: make the existing Beneficiary Summary step auto-populate from LMJ Job Information data.
   Description:
   Extend the existing Beneficiary Summary implementation so LMJ reports populate the Beneficiary Summary values from the data the user entered on the Job Information step.
   Implementation Guide:
   - Start in `statusReportBeneficiarySummaryWrapper`, the existing Beneficiary Summary wrapper LWC, and `StatusReportBeneficiarySummaryController`, the current Apex controller.
   - Add the LMJ branch that reads from `Status_Job_Information__c` for the selected LMJ project/activity context.
   - Calculate `Total Persons Benefiting`, `Total LMI Persons`, `LMI Percentage`, and the 80-51 / 50-31 / 30-0 income-band values from the LMJ formulas defined for this PBI.
   - Populate the demographic display values using the `Ethnicity / Race` format already expected by the Beneficiary Summary UI.
   - Keep the current non-LMJ Beneficiary Summary behavior unchanged.

### PBI 26195

**Card title:** Permanent Supportive Housing Outcomes

**Description**

Permanent Supportive Housing reports need the PSH Proposed Outcomes step with the required tab placement, project dropdown, two outcome tables, comment box, and save behavior. Existing unfinished task names for this PBI already provide the right split and should be used here.

**Acceptance criteria**

- The `PSH Proposed Outcomes` tab displays only for Permanent Supportive Housing reports.
- The tab appears immediately after `Leveraged Funds`.
- The tab shows the standard summary section, project selector, two PSH outcome tables, a comment box, and a working Save action.

**Suggested tasks**

1. **Add PSH Proposed Outcomes Tab**
   Estimated effort: `5 hours`
   Goal: add the PSH Proposed Outcomes tab to the Status Report wrapper and wire it to the current Supportive Housing implementation pattern.
   Description:
   Extend `statusReportWrapper`, the portal Status Report wrapper LWC, so Permanent Supportive Housing reports display a `PSH Proposed Outcomes` tab below `Leveraged Funds`.
   Implementation Guide:
   - Start in `statusReportWrapper`, the portal Status Report wrapper LWC.
   - Add a vertical tab labeled `PSH Proposed Outcomes`.
   - Display the tab for reports where the Community Application Type is Permanent Supportive Housing.
   - Reuse `statusReportSupportiveHousing`, the existing Supportive Housing outcomes LWC, by adding a PSH mode/configuration instead of creating a second unrelated outcomes framework.
   - When the step opens and there are no qualifying Permanent Supportive Housing projects to display, show a user-facing message that there are no qualifying projects instead of rendering an empty working section.

2. **Add PSH Project Dropdown and Header**
   Estimated effort: `4 hours`
   Goal: add the PSH header and project selector to the PSH Proposed Outcomes step.
   Description:
   The PSH Proposed Outcomes step should display the standard header and a project dropdown filtered to Permanent Supportive Housing projects.
   Implementation Guide:
   - Start in `statusReportSupportiveHousing`, the existing Supportive Housing outcomes LWC, and add the PSH configuration branch.
   - Display the PSH-specific header text.
   - Show a project dropdown listing only projects where `Project Type = Permanent Supportive Housing`.
   - Reuse the current Status Report dropdown and empty-state pattern where possible.

3. **Build PSH Outcomes Table**
   Estimated effort: `8 hours`
   Goal: display the primary PSH outcomes table for the selected PSH project.
   Description:
   The PSH Proposed Outcomes step needs the primary measures table with hard-coded measures and units, projected values from the Project, and actual values saved to the Status Outcome model.
   Implementation Guide:
   - Start in `statusReportSupportiveHousing`, the existing Supportive Housing outcomes LWC.
   - When the user selects a project, load the PSH primary measures table for that project.
   - Reuse `Status_OHS_Outcome__c`, the existing outcome child object, for actual-value storage.
   - Keep projected values read only from the Project and save actual values on the selected project context.

4. **Build PSH Performance Measures Table**
   Estimated effort: `8 hours`
   Goal: display the PSH performance measures table for the selected PSH project.
   Description:
   The PSH Proposed Outcomes step also needs the performance-measures table with Continuum Goal, Projected, and calculated Actual values.
   Implementation Guide:
   - Start in `statusReportSupportiveHousing`, the existing Supportive Housing outcomes LWC.
   - Add the second PSH table for performance measures.
   - Populate `Continuum Goal` and `Projected` values from the related Project fields for the PSH measures shown in this table.
   - Calculate the Actual values in the component or helper according to the accepted PSH formulas.

5. **Add PSH Outcomes Comment**
   Estimated effort: `3 hours`
   Goal: let the user save the PSH discrepancy comment from the PSH Proposed Outcomes step.
   Description:
   The PSH Proposed Outcomes step should include the required discrepancy comment and persist it on the Status Report.
   Implementation Guide:
   - Start in `statusReportSupportiveHousing`, the existing Supportive Housing outcomes LWC.
   - Reuse `Status_Report__c.Comment_Housing_Outcomes__c` if that field is approved for PSH comments; otherwise create the required Status Report comment field in this task and list the label, API name, and type before build.
   - Save the comment from the same step action that saves the PSH tables.



### PBI 24450

**Card title:** ArcGIS Geocoding Service Update

**Description**

The Epic also includes the shared ArcGIS geocoding update. The Salesforce side of the current implementation is centered around `AddressBrokerUtility`, `AddressService`, and `AddressValidationCallout`, and the MuleSoft side needs to be updated in lockstep with the Salesforce service change.

**Acceptance criteria**

- All Salesforce geocoding operations route through the updated ArcGIS service endpoint and version.
- Existing geocoding callers keep working for address validation, lookup, and coordinate generation.
- Authentication, error handling, and logging are updated as needed for the new ArcGIS service.
- MuleSoft integration points that still use the old ArcGIS service are updated to match.

**Suggested tasks**

1. **Update Salesforce ArcGIS Geocoding**
   Estimated effort: `10 hours`
   Goal: update the Salesforce geocoding service integration to use the current ArcGIS endpoint and response model.
   Description:
   Update the Salesforce geocoding stack so all existing address validation and geocoding calls use the new ArcGIS service without breaking current application flows.
   Implementation Guide:
   - Start in `AddressBrokerUtility`, the current Apex geocoding utility, and `AddressValidationCallout`, the current address-validation Apex surface.
   - Update `AddressService`, the generated SOAP client or wrapper, or replace it with the new supported ArcGIS service client shape if the old generated service can no longer be used.
   - Repoint all Salesforce-side geocoding requests to the updated ArcGIS endpoint and authentication model.
   - Preserve the existing calling contract for downstream callers as much as possible so current screens do not need unnecessary rewiring.
   - Update Salesforce-side error handling and logging for any changed ArcGIS response structures.
   - Re-test the existing Salesforce geocoding entry points, including the address-validation screens for `Service Address` and `Current Mailing Address`.

2. **Update MuleSoft ArcGIS Integration**
   Estimated effort: `8 hours`
   Goal: update the MuleSoft geocoding integration to match the new ArcGIS service used by Salesforce.
   Description:
   The MuleSoft geocoding service update should stay aligned with the Salesforce ArcGIS update so address processing remains consistent across the platform.
   Implementation Guide:
   - This task is in the MuleSoft integration layer, not the Salesforce metadata repo.
   - Start from the current MuleSoft address-validation and geocoding flow that still calls the prior ArcGIS service.
   - Update the MuleSoft endpoint, authentication, and response handling to match the ArcGIS service changes implemented in the Salesforce task above.
   - Keep the MuleSoft request and response contract aligned with the systems that consume it, including the EA paper-app processing path.
   - Coordinate final endpoint and auth values with the Salesforce ArcGIS update so the two implementations do not diverge.

---

## 14. Open Questions and Design Assumptions

### Open Questions

- For CHIP TBRA comments, confirm whether an approved existing Status Report comment field already exists for the TBRA narrative, or whether the step needs a dedicated new Status Report long text area field.
- For the ArcGIS update, confirm whether the Salesforce service should remain SOAP-based through `AddressService` or if the updated ArcGIS endpoint requires a new REST-based client pattern.

### Design Assumptions Used In This Booklet

- The Epic export is being used as one release-planning source, even though it includes both Status Report feature work and the shared geocoding update.
- Existing completed or in-progress Status Report tasks are treated as the template for naming and task split where they already reflect the right implementation shape.
- The dedicated Final Status Report booklet remains the source for already-tasked Final workflow cards and is intentionally not duplicated here.
- New program-specific steps should extend the current Status Report wrapper and child-object patterns instead of creating a second Status Report experience.

---

## 15. Conclusion

The remaining Status Reports Epic work is mostly extension work on top of an already-built wrapper. The strongest delivery path is to finish the incomplete child sections and program-specific tabs in the current Status Report wrapper, then carry that same reuse mindset into the ArcGIS service update. The implementation plan above is intentionally organized so a new Salesforce dev can pick up each remaining PBI directly, open the referenced asset, and continue the build without having to rediscover the system shape first.
