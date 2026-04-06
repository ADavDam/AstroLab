# Salesforce Permission Set Security Model

This booklet explains the local permission sets in the repo, how they are bundled into permission set groups, and what each set appears to grant based on the metadata in the Salesforce source.

Primary source: `C:\Users\davis\OneDrive\Documents\OCEAN\OCEAN to Salesforce Migration\force-app\main\default`

## 1. Purpose

This booklet is a security-model explainer for the Salesforce repo. It is meant to help a developer, admin, or analyst answer three questions quickly:

- what permission sets exist in source control
- which permission set groups bundle them into job-based access
- what each permission set appears to do based on object, field, Apex, flow, app, tab, and user-permission metadata

---

## 2. Executive Summary

The repo currently contains `85` local permission sets and `31` local permission set groups.

High-level observations:

- `77` permission sets are assigned through at least one permission set group.
- `8` permission sets are standalone in source and are not referenced by any local permission set group.
- `9` group members are managed-package or external permission sets that are referenced by groups but are not defined in this repo.
- Most business roles are layered from many small permission sets rather than one monolithic permission set per role.
- The most common pattern is: a group defines the job role, while the member permission sets each add one capability such as funding-request access, status-report management, draw review, dashboards, or package runtime access.

---

## 3. Permission Set Group Summary

The groups below are the main role bundles. Each one lists the local permission sets it includes, plus any managed-package or external permission sets referenced in the group.

| Permission Set Group | Local Sets | External / Package Sets |
| --- | ---: | ---: |
| Accounts Receivable | 6 | 0 |
| Agency Director Permission Set Group | 19 | 3 |
| Agency Fiscal Staff Permission Set Group | 14 | 3 |
| Agency Manager Permission Set Group | 21 | 3 |
| Agency Intake Staff Permission Set Group | 13 | 3 |
| Business Administrator Permission Set Group | 31 | 3 |
| Client Permission Set Group | 5 | 1 |
| Community Grant Subgrantee | 10 | 2 |
| Community Program Analyst | 15 | 3 |
| Community Program Manager | 21 | 3 |
| Compliance Analyst Permission Set Group | 8 | 1 |
| Compliance Permission Set Group | 10 | 1 |
| Customer Support Permission Set Group | 5 | 1 |
| Deputy Chief | 19 | 3 |
| Development Budget Staff | 11 | 1 |
| Development Fiscal Staff | 16 | 2 |
| Division Chief | 7 | 1 |
| EPP Auditor | 4 | 3 |
| Fiscal and Budget Officer | 11 | 0 |
| Grant Operations | 16 | 1 |
| Grant Operations Manager | 21 | 1 |
| HWAP Inspector | 8 | 3 |
| Legal | 5 | 1 |
| Operations Manager | 7 | 1 |
| Operations Staff | 6 | 1 |
| Program Analyst | 12 | 1 |
| Program Analyst Permission Set Group | 10 | 0 |
| Program Manager | 19 | 1 |
| Support Permission Set Group | 9 | 0 |
| System Administrator Permission Set Group | 29 | 3 |
| Utility Standard User | 6 | 1 |

## 4. Permission Set Group Details A-K

### Accounts Receivable

- API name: `Accounts_Receivable`
- Local permission sets:
  - `Appeals_Management`
  - `Can_Only_Login_with_OHID`
  - `DOD_Case_Management`
  - `Department_Of_Development_App_Assignment`
  - `PublicSectorStandardUser`
  - `ReportsAndDashboardsStandardUser`

### Agency Director Permission Set Group

- API name: `Agency_Director_Permission_Set_Group`
- Local permission sets:
  - `Agency_App_Assignment`
  - `Agency_Case_Management`
  - `Agency_EAP_ApplyForAid`
  - `Agency_Management`
  - `Appeals_Management`
  - `Asset_Management`
  - `Can_Only_Login_with_OHID`
  - `EPP_Audit_App_Access`
  - `FundingRequestManagement`
  - `Generate_707_Report`
  - `GrantBudgetManagement`
  - `Grant_Application_Management`
  - `HWAP_Management`
  - `Payment_Batch_Agency_Access`
  - `PublicSectorStandardUser`
  - `ReportsAndDashboardsStandardUser`
  - `Vendor_Payment_Process`
  - `View_Agency_Director_Fields`
  - `View_Agency_Program_App_Tab`
- Managed-package or external permission sets:
  - `force__BREDesigner`
  - `force__DocGenUser`
  - `force__OmniStudioExecution`

### Agency Fiscal Staff Permission Set Group

- API name: `Agency_Fiscal_Staff_Permission_Set_Group`
- Local permission sets:
  - `Agency_App_Assignment`
  - `Appeals_Management`
  - `Can_Only_Login_with_OHID`
  - `Disbursement_Management`
  - `EPP_Audit_App_Readonly`
  - `FundingRequestManagement`
  - `Generate_707_Report`
  - `GrantBudgetManagement`
  - `Grant_Application_Management`
  - `HWAP_Management`
  - `Payment_Batch_Agency_Access`
  - `PublicSectorStandardUser`
  - `Vendor_Payment_Process`
  - `View_Agency_Program_App_Tab`
- Managed-package or external permission sets:
  - `force__BREDesigner`
  - `force__DocGenUser`
  - `force__OmniStudioExecution`

### Agency Manager Permission Set Group

- API name: `Agency_Manager_Permission_Set_Group`
- Local permission sets:
  - `Agency_App_Assignment`
  - `Agency_Case_Management`
  - `Agency_EAP_ApplyForAid`
  - `Agency_Management`
  - `Appeals_Management`
  - `Asset_Management`
  - `Can_Only_Login_with_OHID`
  - `EPP_Audit_App_Readonly`
  - `Edit_Agencies`
  - `FundingRequestManagement`
  - `Funding_Program_Management`
  - `Generate_707_Report`
  - `GrantBudgetManagement`
  - `Grant_Application_Management`
  - `HWAP_Management`
  - `Payment_Batch_Agency_Access`
  - `PublicSectorStandardUser`
  - `ReportsAndDashboardsStandardUser`
  - `ReviewAndRevisionUser`
  - `Vendor_Payment_Process`
  - `View_Agency_Program_App_Tab`
- Managed-package or external permission sets:
  - `force__BREDesigner`
  - `force__DocGenUser`
  - `force__OmniStudioExecution`

### Agency Intake Staff Permission Set Group

- API name: `Agency_Staff_Permission_Set_Group`
- Local permission sets:
  - `Agency_App_Assignment`
  - `Agency_EAP_ApplyForAid`
  - `Appeals_Management`
  - `Can_Only_Login_with_OHID`
  - `EPP_Audit_App_Readonly`
  - `FundingRequestManagement`
  - `Grant_Read_Only`
  - `HWAP_Management`
  - `Payment_Batch_Agency_Access`
  - `PublicSectorStandardUser`
  - `ReviewAndRevisionUser`
  - `Vendor_Payment_Process`
  - `View_Agency_Program_App_Tab`
- Managed-package or external permission sets:
  - `force__BREDesigner`
  - `force__DocGenUser`
  - `force__OmniStudioExecution`

### Business Administrator Permission Set Group

- API name: `Business_Administrator_Permission_Set_Group`
- Local permission sets:
  - `Action_Plan_Management`
  - `Agency_App_Assignment`
  - `Appeals_Management`
  - `Budget_Management`
  - `Business_Super_User`
  - `Can_Only_Login_with_OHID`
  - `Community_Application_Review`
  - `Community_Grant_LOC_Position_Edit_Access`
  - `Community_Grant_Program_Setup`
  - `DOD_Case_Management`
  - `Department_Of_Development_App_Assignment`
  - `Department_of_Dev_View_all_Cases`
  - `Disbursement_Management`
  - `Enable_Update_Social_Security_Number`
  - `FundingRequestManagement`
  - `Funding_Program_Management`
  - `Funding_Source_Creation_and_Revenue_Details`
  - `GrantBudgetAdministration`
  - `Grant_Administration`
  - `Grant_Application_Management`
  - `HWAP_Budget_Validations`
  - `HWAP_Management`
  - `IDIS_Management`
  - `Knowledge_LSF_Permission_Set`
  - `Marketing_Materials_Administration`
  - `OneSpan_Standard_User`
  - `PublicSectorStandardUser`
  - `ReportsAndDashboardsStandardUser`
  - `Reports_Dashboards_Super_User`
  - `Subgrantee_Account_Management`
  - `USF_Management`
- Managed-package or external permission sets:
  - `ESL__e_SignLive_Admin`
  - `force__DocGenUser`
  - `force__OmniStudioExecution`

### Client Permission Set Group

- API name: `Client_Permission_Set_Group`
- Local permission sets:
  - `Can_Only_Login_with_OHID`
  - `OmniStudio_Runtime_for_Communities`
  - `Portal_Create_Case`
  - `Public_Sector_Constituent_User`
  - `View_Published_Articles`
- Managed-package or external permission sets:
  - `force__BRECmtyRuntime`

### Community Grant Subgrantee

- API name: `Community_Grant_Subgrantee`
- Description: Community Grant Subgrantee Permission Set Group
- Local permission sets:
  - `Can_Only_Login_with_OHID`
  - `Community_Application_Revision`
  - `Community_Subgrantee_Standard_User`
  - `Portal_Create_Case`
  - `Public_Sector_Constituent_User`
  - `Subgrantee_Account_Management`
  - `Subgrantee_Application_Revision`
  - `Subgrantee_Draw_Request`
  - `Subgrantee_Site_Address`
  - `Subgrantee_Status_Report`
- Managed-package or external permission sets:
  - `force__BRECmtyRuntime`
  - `force__DocGenRuntimeCC`

### Community Program Analyst

- API name: `Community_Program_Analyst`
- Description: Community Program Analyst permission set group
- Local permission sets:
  - `Can_Only_Login_with_OHID`
  - `Community_Application_Review`
  - `Community_Application_Revision`
  - `DOD_Case_Management`
  - `Department_Of_Development_App_Assignment`
  - `Edit_Compliance_information_fields`
  - `FundingRequestManagement`
  - `IDIS_Management`
  - `Pre_Application_Management`
  - `PublicSectorStandardUser`
  - `ReportsAndDashboardsStandardUser`
  - `ReviewAndRevisionUser`
  - `Site_Address_Review`
  - `Status_Report_Management`
  - `Subgrantee_Account_Management`
- Managed-package or external permission sets:
  - `force__BudgetManagement`
  - `force__DocGenUser`
  - `force__OmniStudioExecution`

### Community Program Manager

- API name: `Community_Program_Manager`
- Description: Community Program Manager Permission Group
- Local permission sets:
  - `Action_Plan_Management`
  - `Approval_of_Application_Review`
  - `Budget_Management`
  - `Can_Only_Login_with_OHID`
  - `Community_Application_Review`
  - `Community_Application_Revision`
  - `Community_Grant_Program_Setup`
  - `DOD_Case_Management`
  - `Department_Of_Development_App_Assignment`
  - `Edit_Compliance_information_fields`
  - `FundingRequestManagement`
  - `Funding_Program_Management`
  - `Funding_Source_Creation_and_Revenue_Details`
  - `IDIS_Management`
  - `Pre_Application_Management`
  - `PublicSectorStandardUser`
  - `ReportsAndDashboardsStandardUser`
  - `ReviewAndRevisionUser`
  - `Site_Address_Review`
  - `Status_Report_Management`
  - `Subgrantee_Account_Management`
- Managed-package or external permission sets:
  - `force__BudgetManagement`
  - `force__DocGenUser`
  - `force__OmniStudioExecution`

### Compliance Analyst Permission Set Group

- API name: `Compliance_Analyst_Permission_Set_Group`
- Local permission sets:
  - `Appeals_Management`
  - `Can_Only_Login_with_OHID`
  - `DOD_Case_Management`
  - `Department_Of_Development_App_Assignment`
  - `Edit_Compliance_information_fields`
  - `Environmental_Review_Compliance`
  - `PublicSectorStandardUser`
  - `ReportsAndDashboardsStandardUser`
- Managed-package or external permission sets:
  - `force__OmniStudioExecution`

### Compliance Permission Set Group

- API name: `Compliance_Permission_Set_Group`
- Local permission sets:
  - `Agency_App_Assignment`
  - `Appeals_Management`
  - `Can_Only_Login_with_OHID`
  - `DOD_Case_Management`
  - `Department_Of_Development_App_Assignment`
  - `FundingRequestManagement`
  - `HWAP_Management`
  - `PublicSectorStandardUser`
  - `ReviewAndRevisionUser`
  - `Subgrantee_Account_Management`
- Managed-package or external permission sets:
  - `force__OmniStudioExecution`

### Customer Support Permission Set Group

- API name: `Customer_Support_Permission_Set_Group`
- Local permission sets:
  - `Appeals_Management`
  - `Can_Only_Login_with_OHID`
  - `Customer_Support`
  - `Department_of_Dev_View_all_Cases`
  - `Marketing_Materials_Administration`
- Managed-package or external permission sets:
  - `force__OmniStudioExecution`

### Deputy Chief

- API name: `Deputy_Chief`
- Local permission sets:
  - `Action_Plan_Management`
  - `Appeals_Management`
  - `Asset_Management`
  - `Budget_Management`
  - `Can_Only_Login_with_OHID`
  - `Community_Application_Review`
  - `Community_Grant_Program_Setup`
  - `DOD_Case_Management`
  - `Department_Of_Development_App_Assignment`
  - `Department_of_Dev_View_all_Cases`
  - `Edit_Program_Close_Date`
  - `Enable_Update_Social_Security_Number`
  - `FundingRequestManagement`
  - `Funding_Program_Management`
  - `Funding_Source_Creation_and_Revenue_Details`
  - `IDIS_Management`
  - `PublicSectorStandardUser`
  - `ReportsAndDashboardsStandardUser`
  - `Subgrantee_Account_Management`
- Managed-package or external permission sets:
  - `force__BudgetManagement`
  - `force__DocGenUser`
  - `force__OmniStudioExecution`

### Development Budget Staff

- API name: `Development_Budget_Staff`
- Local permission sets:
  - `Appeals_Management`
  - `Can_Only_Login_with_OHID`
  - `DOD_Case_Management`
  - `Department_Of_Development_App_Assignment`
  - `Department_of_Dev_View_all_Cases`
  - `Funding_Source_Creation_and_Revenue_Details`
  - `Grant_Ops_Funding_Request_Access`
  - `IDIS_Funding`
  - `IDIS_Management`
  - `PublicSectorStandardUser`
  - `ReportsAndDashboardsStandardUser`
- Managed-package or external permission sets:
  - `force__OmniStudioExecution`

### Development Fiscal Staff

- API name: `Development_Fiscal_Staff`
- Local permission sets:
  - `Agency_App_Assignment`
  - `Appeals_Management`
  - `Budget_Management`
  - `Business_Super_User`
  - `Can_Only_Login_with_OHID`
  - `Convert_Redirect_Payment`
  - `DOD_Case_Management`
  - `Department_Of_Development_App_Assignment`
  - `Department_of_Dev_View_all_Cases`
  - `Fiscal_Payment_File_Access`
  - `FundingRequestManagement`
  - `PublicSectorStandardUser`
  - `ReportsAndDashboardsStandardUser`
  - `Site_Address_Approval`
  - `Vendor_Payment_Process`
  - `X301_302_Review`
- Managed-package or external permission sets:
  - `force__DocGenUser`
  - `force__OmniStudioExecution`

### Division Chief

- API name: `Division_Chief`
- Local permission sets:
  - `Appeals_Management`
  - `Approval_of_Application_Review`
  - `Can_Only_Login_with_OHID`
  - `DOD_Case_Management`
  - `Department_Of_Development_App_Assignment`
  - `PublicSectorStandardUser`
  - `ReportsAndDashboardsStandardUser`
- Managed-package or external permission sets:
  - `force__OmniStudioExecution`

### EPP Auditor

- API name: `EPP_Auditor`
- Description: For EPP Auditors
- Local permission sets:
  - `Can_Only_Login_with_OHID`
  - `EPP_Audit_App_Access`
  - `OneSpan_Standard_User`
  - `PublicSectorStandardUser`
- Managed-package or external permission sets:
  - `ESL__e_SignLive_User`
  - `force__DocGenUser`
  - `force__OmniStudioExecution`

### Fiscal and Budget Officer

- API name: `Fiscal_and_Budget_Officer`
- Local permission sets:
  - `Budget_Management`
  - `Can_Only_Login_with_OHID`
  - `Department_Of_Development_App_Assignment`
  - `Fiscal_Payment_File_Access`
  - `Funding_Source_Creation_and_Revenue_Details`
  - `IDIS_Funding`
  - `IDIS_Management`
  - `PublicSectorStandardUser`
  - `ReportsAndDashboardsStandardUser`
  - `Site_Address_Approval`
  - `Subgrantee_Account_Management`

### Grant Operations

- API name: `Grant_Operations`
- Description: Grant Operations permission set
- Local permission sets:
  - `Action_Plan_Management`
  - `Appeals_Management`
  - `Can_Only_Login_with_OHID`
  - `Cancel_Community_Grants`
  - `Community_Grant_LOC_Position_Edit_Access`
  - `DOD_Case_Management`
  - `Department_Of_Development_App_Assignment`
  - `Department_of_Dev_View_all_Cases`
  - `Draw_Request_Review`
  - `Grant_Encumbering_and_Grant_Funding`
  - `Grant_Ops_Funding_Request_Access`
  - `IDIS_Management`
  - `PublicSectorStandardUser`
  - `ReportsAndDashboardsStandardUser`
  - `Status_Report_Management`
  - `Subgrantee_Account_Management`
- Managed-package or external permission sets:
  - `force__OmniStudioExecution`

### Grant Operations Manager

- API name: `Grant_Operations_Manager`
- Local permission sets:
  - `Action_Plan_Management`
  - `Appeals_Management`
  - `Asset_Management`
  - `Can_Only_Login_with_OHID`
  - `Cancel_Community_Grants`
  - `Community_Grant_LOC_Position_Edit_Access`
  - `DOD_Case_Management`
  - `Department_Of_Development_App_Assignment`
  - `Department_of_Dev_View_all_Cases`
  - `Draw_Request_Review`
  - `FundingRequestManagement`
  - `Funding_Source_Creation_and_Revenue_Details`
  - `Grant_Administration`
  - `Grant_Encumbering_and_Grant_Funding`
  - `Grant_Ops_Funding_Request_Access`
  - `IDIS_Management`
  - `PublicSectorStandardUser`
  - `ReportsAndDashboardsStandardUser`
  - `ReviewAndRevisionUser`
  - `Status_Report_Management`
  - `Subgrantee_Account_Management`
- Managed-package or external permission sets:
  - `force__OmniStudioExecution`

### HWAP Inspector

- API name: `HWAP_Inspector`
- Local permission sets:
  - `Agency_App_Assignment`
  - `Can_Only_Login_with_OHID`
  - `EPP_Audit_App_Readonly`
  - `FundingRequestManagement`
  - `Grant_Read_Only`
  - `HWAP_Management`
  - `PublicSectorStandardUser`
  - `ReviewAndRevisionUser`
- Managed-package or external permission sets:
  - `force__BREDesigner`
  - `force__DocGenUser`
  - `force__OmniStudioExecution`

## 5. Permission Set Group Details L-R

### Legal

- API name: `Legal`
- Local permission sets:
  - `Can_Only_Login_with_OHID`
  - `DOD_Case_Management`
  - `Department_Of_Development_App_Assignment`
  - `PublicSectorStandardUser`
  - `ReportsAndDashboardsStandardUser`
- Managed-package or external permission sets:
  - `force__OmniStudioExecution`

### Operations Manager

- API name: `Operations_Manager`
- Local permission sets:
  - `DOD_Case_Management`
  - `Funding_Source_Creation_and_Revenue_Details`
  - `GrantBudgetManagement`
  - `Grant_Administration`
  - `Grant_Application_Management`
  - `HWAP_Management`
  - `PublicSectorStandardUser`
- Managed-package or external permission sets:
  - `force__OmniStudioExecution`

### Operations Staff

- API name: `Operations_Staff`
- Local permission sets:
  - `DOD_Case_Management`
  - `GrantBudgetManagement`
  - `Grant_Administration`
  - `Grant_Application_Management`
  - `HWAP_Management`
  - `PublicSectorStandardUser`
- Managed-package or external permission sets:
  - `force__OmniStudioExecution`

### Program Analyst

- API name: `Program_Analyst`
- Description: Program Analyst permission set group
- Local permission sets:
  - `Agency_App_Assignment`
  - `Appeals_Management`
  - `Asset_Management`
  - `Can_Only_Login_with_OHID`
  - `DOD_Case_Management`
  - `Department_Of_Development_App_Assignment`
  - `FundingRequestManagement`
  - `HWAP_Management`
  - `OneSpan_Standard_User`
  - `PublicSectorStandardUser`
  - `ReportsAndDashboardsStandardUser`
  - `ReviewAndRevisionUser`
- Managed-package or external permission sets:
  - `force__OmniStudioExecution`

### Program Analyst Permission Set Group

- API name: `Program_Analyst_Permission_Set_Group`
- Local permission sets:
  - `Agency_App_Assignment`
  - `Appeals_Management`
  - `Can_Only_Login_with_OHID`
  - `Department_Of_Development_App_Assignment`
  - `FundingRequestManagement`
  - `HWAP_Management`
  - `OneSpan_Standard_User`
  - `PublicSectorStandardUser`
  - `ReportsAndDashboardsStandardUser`
  - `ReviewAndRevisionUser`

### Program Manager

- API name: `Program_Manager`
- Description: Program Manager Permission Set Group
- Local permission sets:
  - `Action_Plan_Management`
  - `Appeals_Management`
  - `Asset_Management`
  - `Can_Only_Login_with_OHID`
  - `Community_Grant_Program_Setup`
  - `DOD_Case_Management`
  - `Department_Of_Development_App_Assignment`
  - `EPP_Audit_App_Access`
  - `Edit_Program_Close_Date`
  - `Enable_Update_Social_Security_Number`
  - `FundingRequestManagement`
  - `Funding_Program_Management`
  - `Grant_Administration`
  - `HWAP_Management`
  - `OneSpan_Standard_User`
  - `PublicSectorStandardUser`
  - `ReportsAndDashboardsStandardUser`
  - `Reports_Dashboards_Super_User`
  - `ReviewAndRevisionUser`
- Managed-package or external permission sets:
  - `force__OmniStudioExecution`

## 6. Permission Set Group Details S-U

### Support Permission Set Group

- API name: `Support_Permission_Set_Group`
- Local permission sets:
  - `Agency_App_Assignment`
  - `Appeals_Management`
  - `Business_Super_User`
  - `Can_Only_Login_with_OHID`
  - `DOD_Case_Management`
  - `Department_Of_Development_App_Assignment`
  - `FundingRequestManagement`
  - `HWAP_Management`
  - `PublicSectorStandardUser`

### System Administrator Permission Set Group

- API name: `System_Administrator_Permission_Set_Group`
- Local permission sets:
  - `Agency_App_Assignment`
  - `Appeals_Management`
  - `Business_Super_User`
  - `Cancel_Community_Grants`
  - `Community_Grant_LOC_Position_Edit_Access`
  - `Community_Grant_Program_Setup`
  - `Convert_Redirect_Payment`
  - `DOD_Case_Management`
  - `Department_Of_Development_App_Assignment`
  - `Disbursement_Management`
  - `Edit_Agencies`
  - `Edit_Compliance_information_fields`
  - `Enable_Update_Social_Security_Number`
  - `FundingRequestManagement`
  - `Funding_Program_Management`
  - `Generate_707_Report`
  - `GrantBudgetAdministration`
  - `Grant_Administration`
  - `Grant_Application_Management`
  - `HWAP_Budget_Validations`
  - `IT_Super_User`
  - `Knowledge_LSF_Permission_Set`
  - `Marketing_Materials_Administration`
  - `MuleSoft_Integration_User`
  - `OneSpan_Standard_User`
  - `PublicSectorStandardUser`
  - `Reports_Dashboards_Super_User`
  - `Subgrantee_Account_Management`
  - `USF_Management`
- Managed-package or external permission sets:
  - `ESL__e_SignLive_Admin`
  - `force__DocGenUser`
  - `force__OmniStudioAdmin`

### Utility Standard User

- API name: `Utility_Standard_User`
- Local permission sets:
  - `Can_Only_Login_with_OHID`
  - `OmniStudio_Runtime_for_Communities`
  - `OmnistudioExperienceCloudUsers`
  - `Portal_Create_Case`
  - `Utility_Portal_User`
  - `View_Published_Articles`
- Managed-package or external permission sets:
  - `force__DocGenRuntimeCC`

---

## 7. Standalone Permission Sets

These permission sets are present in the repo but are not referenced by any local permission set group. They may be assigned directly, used only in specific orgs, or be partially retired.

| Permission Set | What it appears to do |
| --- | --- |
| `Announcement_Management` | No description in metadata. Based on the file contents, this set primarily grants field-level access centered on Notification. |
| `CommunityEverything` | No description in metadata. Based on the file contents, this set primarily grants object access for Account, Activity Funding Source, BusinessMilestone; field-level access centered on Project, Corporate Disclosure, BusinessMilestone. |
| `CSD_Marketing` | Perm set for CSD Marketing site guest user |
| `EverythingCommunity` | No description in metadata. Based on the file contents, this set primarily grants object access for Account, Activity Funding Source, Activity Outcome; field-level access centered on Funding Request, Account, Contact. |
| `Funding_Program_Configurator` | Perm set for Apex, Flows, Custom Metadata or any other bit of automation/configuration needed to run the configurator. |
| `Manage_Appeals` | Set that enables management and visibility of the appeals process for Applied Programs. Fields, Objects, Tabs, etc. belong in this set. |
| `Query_All_Files` | No description in metadata. Based on the file contents, this set primarily grants supporting access with no description in metadata. |
| `Run_Flow_Community_User` | 'Run Flow' permission is enabled for Community Users. |

---

## 8. Permission Set Catalog A-G

Each subsection below describes one local permission set, what it appears to grant, and which permission set groups include it.

### Action Plan Management

- API name: `Action_Plan_Management`
- What it appears to do: Allows users access to Action Plan Management.
- Mapped permission set groups: `Business Administrator Permission Set Group`, `Community Program Manager`, `Deputy Chief`, `Grant Operations`, `Grant Operations Manager`, `Program Manager`
- Metadata footprint: `4` object-permission entries, `16` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Community_Action_Plan_Revisions__c` (Create, Read, Edit); `Community_Action_Plan__c` (Create, Read, Edit); `Community_Funding_Source__c` (Read); `Community_Program_Type__c` (Read)
  - Field-heavy objects: `Community_Action_Plan__c` (13 fields), `Community_Action_Plan_Revisions__c` (2 fields), `Budget` (1 fields)
  - Visible tabs: `Community_Funding_Source__c`

### Agency Grants Management App Assignment

- API name: `Agency_App_Assignment`
- What it appears to do: Grants visibility to the "Agency Grants Management" App within the Salesforce platform
- Mapped permission set groups: `Agency Director Permission Set Group`, `Agency Fiscal Staff Permission Set Group`, `Agency Intake Staff Permission Set Group`, `Agency Manager Permission Set Group`, `Business Administrator Permission Set Group`, `Compliance Permission Set Group`, `Development Fiscal Staff`, `HWAP Inspector`, `Program Analyst`, `Program Analyst Permission Set Group`, `Support Permission Set Group`, `System Administrator Permission Set Group`
- Metadata footprint: `0` object-permission entries, `10` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Field-heavy objects: `outfunds__Funding_Request__c` (7 fields), `Funding_Request_Program__c` (3 fields)
  - Apps: `Agency`

### Agency Case Management

- API name: `Agency_Case_Management`
- What it appears to do: Allow Agency users to view and close cases
- Mapped permission set groups: `Agency Director Permission Set Group`, `Agency Manager Permission Set Group`
- Metadata footprint: `1` object-permission entries, `7` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Case` (Read, Edit)
  - Field-heavy objects: `Case` (7 fields)
  - Visible tabs: `standard-Case`

### Agency EAP ApplyForAid

- API name: `Agency_EAP_ApplyForAid`
- What it appears to do: No description in metadata. Based on the file contents, this set primarily grants object access for Account, Agency Assignment, Contact; field-level access centered on Funding Program, Account, Agency Assignment.
- Mapped permission set groups: `Agency Director Permission Set Group`, `Agency Intake Staff Permission Set Group`, `Agency Manager Permission Set Group`
- Metadata footprint: `4` object-permission entries, `11` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Read); `Agency_Assignment__c` (Read); `Contact` (Read); `outfunds__Funding_Program__c` (Read)
  - Field-heavy objects: `outfunds__Funding_Program__c` (8 fields), `Account` (1 fields), `Agency_Assignment__c` (1 fields), `User` (1 fields)

### Client and Household Management

- API name: `Agency_Management`
- What it appears to do: Facilitates access to household and household related objects including Accounts, Contacts, ACRs, and income.
- Mapped permission set groups: `Agency Director Permission Set Group`, `Agency Manager Permission Set Group`
- Metadata footprint: `18` object-permission entries, `989` field-permission entries, `22` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Create, Read, Edit, View All); `Budget` (Read, Edit, View All); `Budget__c` (Read, Edit, View All); `Contact` (Create, Read, Edit, View All); `EPP_Monthly_Utility_Summary__c` (Create, Read)
  - Field-heavy objects: `omnistudio__Interface_DRGeneric__c` (95 fields), `Account` (83 fields), `ESL__Package__c` (66 fields), `Income__c` (66 fields)
  - Apex classes: `AddressBrokerUtility`, `AddressBrokerUtilityTest`, `AddressService`, `AddressServiceMockWebService`, `AddressService_Test` and 17 more
  - Visible tabs: `Funding_Request_Program__c`, `Funding_Source__c`, `outfunds__Funding_Program__c`, `Program_Application_History`
  - User permissions: `CreateCustomizeDashboards`, `EditMyDashboards`, `EditTask`

### Announcement Management

- API name: `Announcement_Management`
- What it appears to do: No description in metadata. Based on the file contents, this set primarily grants field-level access centered on Notification.
- Mapped permission set groups: not referenced by any local permission set group
- Metadata footprint: `0` object-permission entries, `3` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Field-heavy objects: `Notification__c` (3 fields)

### Appeals Management

- API name: `Appeals_Management`
- What it appears to do: Set that enables management and visibility of the appeals process for Applied Programs. Fields, Objects, Tabs, etc. belong in this set.
- Mapped permission set groups: `Accounts Receivable`, `Agency Director Permission Set Group`, `Agency Fiscal Staff Permission Set Group`, `Agency Intake Staff Permission Set Group`, `Agency Manager Permission Set Group`, `Business Administrator Permission Set Group`, `Compliance Analyst Permission Set Group`, `Compliance Permission Set Group`, `Customer Support Permission Set Group`, `Deputy Chief`, `Development Budget Staff`, `Development Fiscal Staff`, `Division Chief`, `Grant Operations`, `Grant Operations Manager`, `Program Analyst`, `Program Analyst Permission Set Group`, `Program Manager`, `Support Permission Set Group`, `System Administrator Permission Set Group`
- Metadata footprint: `3` object-permission entries, `11` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Appeal__c` (Create, Read, Edit); `Funding_Request_Program__c` (Read); `outfunds__Funding_Request__c` (Read)
  - Field-heavy objects: `Appeal__c` (6 fields), `outfunds__Funding_Request__c` (4 fields), `Grant__c` (1 fields)
  - Visible tabs: `Appeal__c`

### Approval of Application Review

- API name: `Approval_of_Application_Review`
- What it appears to do: No description in metadata. Based on the file contents, this set primarily grants object access for Funding Request; field-level access centered on Funding Request, Community Grant.
- Mapped permission set groups: `Community Program Manager`, `Division Chief`
- Metadata footprint: `1` object-permission entries, `114` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `outfunds__Funding_Request__c` (Read, Edit)
  - Field-heavy objects: `outfunds__Funding_Request__c` (110 fields), `Community_Grant__c` (4 fields)

### Asset Management

- API name: `Asset_Management`
- What it appears to do: No description in metadata. Based on the file contents, this set primarily grants object access for Account, Asset, Contact; field-level access centered on Asset, Product2.
- Mapped permission set groups: `Agency Director Permission Set Group`, `Agency Manager Permission Set Group`, `Deputy Chief`, `Grant Operations Manager`, `Program Analyst`, `Program Manager`
- Metadata footprint: `4` object-permission entries, `57` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Read); `Asset` (Create, Read, Edit); `Contact` (Read); `Product2` (Create, Read, Edit)
  - Field-heavy objects: `Asset` (52 fields), `Product2` (5 fields)
  - Visible tabs: `standard-Asset`
  - User permissions: `ViewRoles`

### Budget Management (Custom)

- API name: `Budget_Management`
- What it appears to do: Allows users access to Budget Management.
- Mapped permission set groups: `Business Administrator Permission Set Group`, `Community Program Manager`, `Deputy Chief`, `Development Fiscal Staff`, `Fiscal and Budget Officer`
- Metadata footprint: `5` object-permission entries, `48` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Budget` (Create, Read, Edit); `Community_Action_Plan__c` (Read, Edit); `Community_Funding_Source__c` (Read); `Community_Program_Type__c` (Read); `outfunds__Funding_Program__c` (Read, Edit)
  - Field-heavy objects: `Budget` (24 fields), `outfunds__Funding_Program__c` (13 fields), `Community_Action_Plan__c` (11 fields)

### Business Administrator

- API name: `Business_Super_User`
- What it appears to do: Enables limited system administrative abilities for Business Administrators. Unless absolutely necessary, do not directly insert object or field access into this set. This set goes into the Business Administrator Permission Set Group.
- Mapped permission set groups: `Business Administrator Permission Set Group`, `Development Fiscal Staff`, `Support Permission Set Group`, `System Administrator Permission Set Group`
- Metadata footprint: `51` object-permission entries, `1844` field-permission entries, `6` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Read); `Account_User__c` (Create, Read, Edit); `Activity_Template__c` (Create, Read, Edit, Delete, View All); `Agency_Assignment__c` (Create, Read, Edit, Delete); `Application_Domain__c` (Create, Read, Edit)
  - Field-heavy objects: `outfunds__Funding_Request__c` (155 fields), `X301_302_Entry__c` (106 fields), `omnistudio__Interface_DRGeneric__c` (95 fields), `BWR_Funding_Source__c` (77 fields)
  - Apex classes: `AuditAssignedRecordsController`, `AuditAssignedRecordsControllerTest`, `EppAuditActionsControllerTest`, `EppAuditActionsSuggestedController`, `JobActivitiesController` and 1 more
  - Apps: `EPP_Audit`
  - Visible tabs: `Activity_Template__c`, `Audit_Action__c`, `Audit_Appliance__c`, `Audit_Measure__c`, `Audit__c` and 16 more
  - User permissions: `CreateCustomizeDashboards`, `CreateCustomizeFilters`, `CreateCustomizeReports`, `CreateDashboardFolders`, `CreateLtngTempFolder` and 29 more
  - Custom permissions: `Edit_Submitted_Grants`

### Can Only Login with OHID

- API name: `Can_Only_Login_with_OHID`
- What it appears to do: No description in metadata. Based on the file contents, this set primarily grants supporting access with no description in metadata.
- Mapped permission set groups: `Accounts Receivable`, `Agency Director Permission Set Group`, `Agency Fiscal Staff Permission Set Group`, `Agency Intake Staff Permission Set Group`, `Agency Manager Permission Set Group`, `Business Administrator Permission Set Group`, `Client Permission Set Group`, `Community Grant Subgrantee`, `Community Program Analyst`, `Community Program Manager`, `Compliance Analyst Permission Set Group`, `Compliance Permission Set Group`, `Customer Support Permission Set Group`, `Deputy Chief`, `Development Budget Staff`, `Development Fiscal Staff`, `Division Chief`, `EPP Auditor`, `Fiscal and Budget Officer`, `Grant Operations`, `Grant Operations Manager`, `HWAP Inspector`, `Legal`, `Program Analyst`, `Program Analyst Permission Set Group`, `Program Manager`, `Support Permission Set Group`, `Utility Standard User`
- Metadata footprint: `0` object-permission entries, `0` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - User permissions: `IsSsoEnabled`

### Cancel Community Grants

- API name: `Cancel_Community_Grants`
- What it appears to do: This permission set holds the custom permission to allow user to make Community Grant Grant Status "Cancelled."
- Mapped permission set groups: `Grant Operations`, `Grant Operations Manager`, `System Administrator Permission Set Group`
- Metadata footprint: `0` object-permission entries, `0` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Custom permissions: `Cancel_Community_Grants`

### Community Application Review

- API name: `Community_Application_Review`
- What it appears to do: This is for being able to update Funding Request to perform Application Review and Grant Request Budgets, Activity Outcome
- Mapped permission set groups: `Business Administrator Permission Set Group`, `Community Program Analyst`, `Community Program Manager`, `Deputy Chief`
- Metadata footprint: `5` object-permission entries, `126` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Community_Grant__c` (Create, Read, Edit); `Funding_Request_Special_Condition__c` (Create, Read, Edit, Delete); `Grant_Activity__c` (Create, Read, Edit); `outfunds__Funding_Program__c` (Read); `outfunds__Funding_Request__c` (Read, Edit)
  - Field-heavy objects: `outfunds__Funding_Request__c` (112 fields), `Community_Grant__c` (5 fields), `Funding_Request_Special_Condition__c` (4 fields), `outfunds__Funding_Program__c` (3 fields)

### Community Application Revision

- API name: `Community_Application_Revision`
- What it appears to do: This permission set is for being able to clone the Funding Request.
- Mapped permission set groups: `Community Grant Subgrantee`, `Community Program Analyst`, `Community Program Manager`
- Metadata footprint: `3` object-permission entries, `108` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Project_Activity__c` (Read); `Project__c` (Read); `outfunds__Funding_Request__c` (Read, Edit)
  - Field-heavy objects: `outfunds__Funding_Request__c` (104 fields), `Community_Grant__c` (4 fields)
  - Custom permissions: `Enable_Create_Community_Grant_Revisions`

### Community Grant LOC Position Edit Access

- API name: `Community_Grant_LOC_Position_Edit_Access`
- What it appears to do: Providing edit access for the field only to Grant Ops/Manager/Bus Admin - Task 25407
- Mapped permission set groups: `Business Administrator Permission Set Group`, `Grant Operations`, `Grant Operations Manager`, `System Administrator Permission Set Group`
- Metadata footprint: `1` object-permission entries, `1` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Community_Grant__c` (Read, Edit)
  - Field-heavy objects: `Community_Grant__c` (1 fields)

### Community Grant Program Set-Up

- API name: `Community_Grant_Program_Setup`
- What it appears to do: No description in metadata. Based on the file contents, this set primarily grants object access for Account, Activity Template, Contact; field-level access centered on Funding Program, Funding Program Role, Program National Objective; Apex class access used by the feature area.
- Mapped permission set groups: `Business Administrator Permission Set Group`, `Community Program Manager`, `Deputy Chief`, `Program Manager`, `System Administrator Permission Set Group`
- Metadata footprint: `8` object-permission entries, `34` field-permission entries, `1` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Read); `Activity_Template__c` (Create, Read, Edit); `Contact` (Read); `Funding_Program_Role__c` (Create, Read, Edit); `Program_Assignment__c` (Create, Read, Edit, Delete)
  - Field-heavy objects: `outfunds__Funding_Program__c` (18 fields), `Funding_Program_Role__c` (4 fields), `Program_National_Objective__c` (4 fields), `Project_Template__c` (4 fields)
  - Apex classes: `FPCCustomTreeGridController`

### Community Subgrantee Standard User

- API name: `Community_Subgrantee_Standard_User`
- What it appears to do: No description in metadata. Based on the file contents, this set primarily grants object access for Activity Outcome, Budget, Community Grant; field-level access centered on Funding Request, Status HOPWA Details, Site Address; Apex class access used by the feature area.
- Mapped permission set groups: `Community Grant Subgrantee`
- Metadata footprint: `23` object-permission entries, `576` field-permission entries, `5` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Activity_Outcome__c` (Create, Read, Edit, Delete); `Budget` (Read); `Community_Grant__c` (Read); `Corporate_Disclosure__c` (Create, Read, Edit, Delete); `Corporate_Ownership__c` (Create, Read, Edit, Delete)
  - Field-heavy objects: `outfunds__Funding_Request__c` (148 fields), `Status_HOPWA_Details__c` (119 fields), `Site_Address__c` (61 fields), `Status_Beneficiary_Detail__c` (33 fields)
  - Apex classes: `CommunityGrantValidationController`, `CustomActivityTreeGridController`, `FundActivityValidationController`, `ProjectActivityOutcomeController`, `StatusReportController`
  - Custom permissions: `Community_Grant_Portal`

### CommunityEverything

- API name: `CommunityEverything`
- What it appears to do: No description in metadata. Based on the file contents, this set primarily grants object access for Account, Activity Funding Source, BusinessMilestone; field-level access centered on Project, Corporate Disclosure, BusinessMilestone.
- Mapped permission set groups: not referenced by any local permission set group
- Metadata footprint: `14` object-permission entries, `72` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Read); `Activity_Funding_Source__c` (Create, Read, Edit); `BusinessMilestone` (Create, Read, Edit); `Contact` (Read); `Corporate_Disclosure__c` (Create, Read, Edit)
  - Field-heavy objects: `Project__c` (21 fields), `Corporate_Disclosure__c` (17 fields), `BusinessMilestone` (8 fields), `sfdo_grants__FundRqstCollaboratorInvt__c` (7 fields)

### Convert/Redirect Payment

- API name: `Convert_Redirect_Payment`
- What it appears to do: Allows users to access the 'Convert/Redirect Payment' button on payments
- Mapped permission set groups: `Development Fiscal Staff`, `System Administrator Permission Set Group`
- Metadata footprint: `0` object-permission entries, `0` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Custom permissions: `Convert_Redirect_Payment`

### CSD Marketing

- API name: `CSD_Marketing`
- What it appears to do: Perm set for CSD Marketing site guest user
- Mapped permission set groups: not referenced by any local permission set group
- Metadata footprint: `1` object-permission entries, `2` field-permission entries, `2` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Contact` (Read)
  - Field-heavy objects: `Product2` (2 fields)
  - Apex classes: `OhioCSDOrderFormController`, `Recaptcha`

### Customer Support

- API name: `Customer_Support`
- What it appears to do: No description in metadata. Based on the file contents, this set primarily grants object access for Account, Appeal, Contact; field-level access centered on Funding Request, Account, Review; app visibility for Agency, Department_of_Development; Apex class access used by the feature area.
- Mapped permission set groups: `Customer Support Permission Set Group`
- Metadata footprint: `12` object-permission entries, `682` field-permission entries, `1` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Read); `Appeal__c` (Read, Edit); `Contact` (Read); `Determination__c` (Create, Read, Edit); `EPP_Monthly_Utility_Summary__c` (Create, Read, Edit)
  - Field-heavy objects: `outfunds__Funding_Request__c` (186 fields), `Account` (153 fields), `outfunds__Review__c` (103 fields), `Income__c` (68 fields)
  - Apex classes: `ImageController`
  - Apps: `Agency`, `Department_of_Development`
  - Visible tabs: `Appeal__c`, `Funding_Request_Note__c`, `Funding_Request_Program__c`, `Income__c`, `Payment__c` and 3 more

### Department of Dev View all Cases

- API name: `Department_of_Dev_View_all_Cases`
- What it appears to do: Gives view all permission for Cases
- Mapped permission set groups: `Business Administrator Permission Set Group`, `Customer Support Permission Set Group`, `Deputy Chief`, `Development Budget Staff`, `Development Fiscal Staff`, `Grant Operations`, `Grant Operations Manager`
- Metadata footprint: `1` object-permission entries, `1` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Case` (Read, View All)
  - Field-heavy objects: `Case` (1 fields)

### Department Of Development App Assignment

- API name: `Department_Of_Development_App_Assignment`
- What it appears to do: Permission set for enabling visibility for the Department of Development app within the Salesforce core platform.
- Mapped permission set groups: `Accounts Receivable`, `Business Administrator Permission Set Group`, `Community Program Analyst`, `Community Program Manager`, `Compliance Analyst Permission Set Group`, `Compliance Permission Set Group`, `Deputy Chief`, `Development Budget Staff`, `Development Fiscal Staff`, `Division Chief`, `Fiscal and Budget Officer`, `Grant Operations`, `Grant Operations Manager`, `Legal`, `Program Analyst`, `Program Analyst Permission Set Group`, `Program Manager`, `Support Permission Set Group`, `System Administrator Permission Set Group`
- Metadata footprint: `0` object-permission entries, `1` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Field-heavy objects: `outfunds__Funding_Request__c` (1 fields)
  - Apps: `Department_of_Development`

### Disbursement Management

- API name: `Disbursement_Management`
- What it appears to do: Permission set to enable management and access for the disbursement process. Objects, field, tab and other similar permissions can be inserted into this set.
- Mapped permission set groups: `Agency Fiscal Staff Permission Set Group`, `Business Administrator Permission Set Group`, `System Administrator Permission Set Group`
- Metadata footprint: `14` object-permission entries, `9` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Create, Read, Edit, View All); `Budget` (Create, Read, Edit, View All); `Budget__c` (Create, Read, Edit, View All); `Contact` (Create, Read, Edit, View All); `Funding_Request_Note__c` (Read, Edit, View All)
  - Field-heavy objects: `outfunds__Disbursement__c` (6 fields), `Funding_Request_Program__c` (2 fields), `outfunds__Funding_Request__c` (1 fields)
  - Visible tabs: `outfunds__Funding_Program__c`

### DOD Case Management

- API name: `DOD_Case_Management`
- What it appears to do: Allow Development users to manage cases
- Mapped permission set groups: `Accounts Receivable`, `Business Administrator Permission Set Group`, `Community Program Analyst`, `Community Program Manager`, `Compliance Analyst Permission Set Group`, `Compliance Permission Set Group`, `Deputy Chief`, `Development Budget Staff`, `Development Fiscal Staff`, `Division Chief`, `Grant Operations`, `Grant Operations Manager`, `Legal`, `Operations Manager`, `Operations Staff`, `Program Analyst`, `Program Manager`, `Support Permission Set Group`, `System Administrator Permission Set Group`
- Metadata footprint: `6` object-permission entries, `130` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Read); `Case` (Create, Read, Edit, Delete, View All); `Contact` (Read); `Customer_Information_Report__c` (Read); `Utility__c` (Read)
  - Field-heavy objects: `X301_302_Entry__c` (107 fields), `Case` (20 fields), `Utility__c` (2 fields), `outfunds__Funding_Program__c` (1 fields)
  - Visible tabs: `Utility__c`, `X301_302_Entry__c`, `standard-Case`

### Draw Request Review

- API name: `Draw_Request_Review`
- What it appears to do: Draw Request Review permission set
- Mapped permission set groups: `Grant Operations`, `Grant Operations Manager`
- Metadata footprint: `8` object-permission entries, `117` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Budget` (Read); `Community_Grant__c` (Read, Edit); `Draw_Line__c` (Read, Edit); `Draw_Request__c` (Create, Read, Edit); `Grant_Activity__c` (Read)
  - Field-heavy objects: `Community_Grant__c` (43 fields), `Project__c` (24 fields), `Draw_Request__c` (19 fields), `Project_Activity__c` (15 fields)

### Edit Agencies

- API name: `Edit_Agencies`
- What it appears to do: Part of a validation rule that only allows certain users to edit agencies
- Mapped permission set groups: `Agency Manager Permission Set Group`, `System Administrator Permission Set Group`
- Metadata footprint: `0` object-permission entries, `0` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Custom permissions: `Edit_Agencies`

### Edit Compliance information fields

- API name: `Edit_Compliance_information_fields`
- What it appears to do: Edit Compliance information fields for program manager and analysts
- Mapped permission set groups: `Community Program Analyst`, `Community Program Manager`, `Compliance Analyst Permission Set Group`, `System Administrator Permission Set Group`
- Metadata footprint: `3` object-permission entries, `8` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Project_Activity__c` (Read, Edit); `Project__c` (Read); `outfunds__Funding_Request__c` (Read)
  - Field-heavy objects: `Project_Activity__c` (8 fields)
  - Custom permissions: `Edit_Compliance_Fields`

### Edit Program Close Date

- API name: `Edit_Program_Close_Date`
- What it appears to do: Gives edit access to the 'Program Close Date' field on 'Funding Program'
- Mapped permission set groups: `Deputy Chief`, `Program Manager`
- Metadata footprint: `0` object-permission entries, `1` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Field-heavy objects: `outfunds__Funding_Program__c` (1 fields)

### Enable Update Social Security Number

- API name: `Enable_Update_Social_Security_Number`
- What it appears to do: No description in metadata. Based on the file contents, this set primarily grants field-level access centered on Contact.
- Mapped permission set groups: `Business Administrator Permission Set Group`, `Deputy Chief`, `Program Manager`, `System Administrator Permission Set Group`
- Metadata footprint: `0` object-permission entries, `1` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Field-heavy objects: `Contact` (1 fields)
  - Custom permissions: `Enable_Update_Social_Security_Number`

### Environmental Review Compliance

- API name: `Environmental_Review_Compliance`
- What it appears to do: No description in metadata. Based on the file contents, this set primarily grants object access for Project Activity, Project, Funding Request; field-level access centered on Project Activity.
- Mapped permission set groups: `Compliance Analyst Permission Set Group`
- Metadata footprint: `3` object-permission entries, `16` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Project_Activity__c` (Read, Edit); `Project__c` (Read); `outfunds__Funding_Request__c` (Read)
  - Field-heavy objects: `Project_Activity__c` (16 fields)
  - Visible tabs: `Project_Activity__c`
  - Custom permissions: `Assign_Compliance_Reviewer`

### EPP Audit App Access

- API name: `EPP_Audit_App_Access`
- What it appears to do: Permission set for EPP Audit App
- Mapped permission set groups: `Agency Director Permission Set Group`, `EPP Auditor`, `Program Manager`
- Metadata footprint: `21` object-permission entries, `377` field-permission entries, `6` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Read, Edit); `Account_User__c` (Read); `Address` (Read); `Asset` (Read); `Audit_Action__c` (Create, Read, Edit, Delete)
  - Field-heavy objects: `Account` (82 fields), `Audit_Appliance__c` (67 fields), `Contact` (46 fields), `Audit__c` (43 fields)
  - Apex classes: `AuditAssignedRecordsController`, `AuditAssignedRecordsControllerTest`, `EppAuditActionsControllerTest`, `EppAuditActionsSuggestedController`, `JobActivitiesController` and 1 more
  - Apps: `EPP_Audit`
  - Visible tabs: `Audit_Action__c`, `Audit_Appliance__c`, `Audit_Measure__c`, `Audit__c`
  - Custom permissions: `Edit_EPP_Audit`

### EPP Audit App Readonly

- API name: `EPP_Audit_App_Readonly`
- What it appears to do: Permission set for EPP Audit App readonly access.
- Mapped permission set groups: `Agency Fiscal Staff Permission Set Group`, `Agency Intake Staff Permission Set Group`, `Agency Manager Permission Set Group`, `HWAP Inspector`
- Metadata footprint: `15` object-permission entries, `352` field-permission entries, `6` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Read); `Address` (Read); `Audit_Action__c` (Read); `Audit_Appliance__c` (Read); `Audit_Measure__c` (Read)
  - Field-heavy objects: `Account` (82 fields), `Audit_Appliance__c` (67 fields), `Contact` (47 fields), `Audit__c` (42 fields)
  - Apex classes: `AuditAssignedRecordsController`, `AuditAssignedRecordsControllerTest`, `EppAuditActionsControllerTest`, `EppAuditActionsSuggestedController`, `JobActivitiesController` and 1 more
  - Apps: `EPP_Audit`
  - Visible tabs: `Audit__c`

### EverythingCommunity

- API name: `EverythingCommunity`
- What it appears to do: No description in metadata. Based on the file contents, this set primarily grants object access for Account, Activity Funding Source, Activity Outcome; field-level access centered on Funding Request, Account, Contact.
- Mapped permission set groups: not referenced by any local permission set group
- Metadata footprint: `8` object-permission entries, `278` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Create, Read, Edit, Delete); `Activity_Funding_Source__c` (Create, Read, Edit, Delete); `Activity_Outcome__c` (Create, Read, Edit, Delete); `Contact` (Create, Read, Edit); `Funding_Source__c` (Create, Read, Edit, Delete)
  - Field-heavy objects: `outfunds__Funding_Request__c` (110 fields), `Account` (70 fields), `Contact` (50 fields), `Project__c` (21 fields)

### Fiscal Payment File Access

- API name: `Fiscal_Payment_File_Access`
- What it appears to do: Access to fields on Payment File and Transaction Summary objects
- Mapped permission set groups: `Development Fiscal Staff`, `Fiscal and Budget Officer`
- Metadata footprint: `5` object-permission entries, `13` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Read); `Contact` (Read); `Payment_File__c` (Read, Edit); `Transaction_Summary__c` (Read, Edit); `Utility__c` (Read)
  - Field-heavy objects: `Transaction_Summary__c` (8 fields), `Payment_File__c` (5 fields)

### Funding Program Configurator

- API name: `Funding_Program_Configurator`
- What it appears to do: Perm set for Apex, Flows, Custom Metadata or any other bit of automation/configuration needed to run the configurator.
- Mapped permission set groups: not referenced by any local permission set group
- Metadata footprint: `0` object-permission entries, `0` field-permission entries, `1` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Apex classes: `FPCCustomTreeGridController`

### Funding Program Management

- API name: `Funding_Program_Management`
- What it appears to do: Permission set to facilitate the access to the Funding Program object as well as any relevant objects for the creation, modification, and deletion of Programs. Objects, Fields, Tabs, etc.
- Mapped permission set groups: `Agency Manager Permission Set Group`, `Business Administrator Permission Set Group`, `Community Program Manager`, `Deputy Chief`, `Program Manager`, `System Administrator Permission Set Group`
- Metadata footprint: `44` object-permission entries, `939` field-permission entries, `9` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Create, Read, Edit, Delete, View All, Modify All); `ActionPlan` (Read, Edit); `ActionPlanTemplate` (Create, Read, Edit, Delete); `Activity_Funding_Source__c` (Create, Read, Edit, Delete); `Activity_Outcome__c` (Create, Read, Edit, Delete)
  - Field-heavy objects: `omnistudio__Interface_DRGeneric__c` (95 fields), `ESL__Package__c` (66 fields), `Income__c` (66 fields), `Asset` (55 fields)
  - Apex classes: `AuditAssignedRecordsController`, `AuditAssignedRecordsControllerTest`, `EppAuditActionsControllerTest`, `EppAuditActionsSuggestedController`, `FPCCustomTreeGridController` and 4 more
  - Apps: `EPP_Audit`
  - Visible tabs: `Activity_Outcome__c`, `Activity_Template__c`, `Audit_Action__c`, `Funding_Program_Role__c`, `Funding_Request_Note__c` and 10 more
  - User permissions: `AllowUniversalSearch`, `AssignPermissionSets`, `CreateCustomizeReports`, `RunReports`, `ShareInternalArticles` and 3 more

### Funding Source Creation and Revenue Details

- API name: `Funding_Source_Creation_and_Revenue_Details`
- What it appears to do: No description in metadata. Based on the file contents, this set primarily grants object access for Community Funding Source, Revenue Detail; field-level access centered on Community Funding Source, Revenue Detail.
- Mapped permission set groups: `Business Administrator Permission Set Group`, `Community Program Manager`, `Deputy Chief`, `Development Budget Staff`, `Fiscal and Budget Officer`, `Grant Operations Manager`, `Operations Manager`
- Metadata footprint: `2` object-permission entries, `37` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Community_Funding_Source__c` (Create, Read, Edit); `Revenue_Detail__c` (Create, Read, Edit)
  - Field-heavy objects: `Community_Funding_Source__c` (29 fields), `Revenue_Detail__c` (8 fields)
  - Visible tabs: `Community_Funding_Source__c`

### Funding Request Management

- API name: `FundingRequestManagement`
- What it appears to do: Permission set to facilitate the access to the Funding Request & Program Application objects as well as any relevant objects for the creation, modification, and deletion of Funding Requests & Applied Programs. Objects, Fields, Tabs, etc.
- Mapped permission set groups: `Agency Director Permission Set Group`, `Agency Fiscal Staff Permission Set Group`, `Agency Intake Staff Permission Set Group`, `Agency Manager Permission Set Group`, `Business Administrator Permission Set Group`, `Community Program Analyst`, `Community Program Manager`, `Compliance Permission Set Group`, `Deputy Chief`, `Development Fiscal Staff`, `Grant Operations Manager`, `HWAP Inspector`, `Program Analyst`, `Program Analyst Permission Set Group`, `Program Manager`, `Support Permission Set Group`, `System Administrator Permission Set Group`
- Metadata footprint: `58` object-permission entries, `1369` field-permission entries, `7` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Create, Read, Edit); `ActionPlan` (Read, Edit); `ActionPlanTemplate` (Read, Edit); `Activity_Funding_Source__c` (Read, Edit); `Activity_Outcome__c` (Read, Edit)
  - Field-heavy objects: `outfunds__Funding_Request__c` (107 fields), `Account` (98 fields), `omnistudio__Interface_DRGeneric__c` (95 fields), `Funding_Request_Program__c` (78 fields)
  - Apex classes: `ApplicationSaveUtility`, `CSBGDomainModalController`, `CSBG_FNPIRelatedDomainController`, `ClientCommunicationDatatableController`, `FundingRequestActionUtil` and 2 more
  - Visible tabs: `Assistance_Program_Overview`, `Clients_Not_Receiving_EPP`, `Payment_Batch__c`, `Payment__c`, `Utility__c` and 2 more
  - User permissions: `ManageCustomPermissions`

### Generate 707 Report

- API name: `Generate_707_Report`
- What it appears to do: holds custom permission to generate 707 report on Reimbursement object
- Mapped permission set groups: `Agency Director Permission Set Group`, `Agency Fiscal Staff Permission Set Group`, `Agency Manager Permission Set Group`, `System Administrator Permission Set Group`
- Metadata footprint: `0` object-permission entries, `0` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Custom permissions: `Generate_707_Report`

## 9. Permission Set Catalog G-O

### Grant Administration

- API name: `Grant_Administration`
- What it appears to do: Department of Development (Full CRUD)
- Mapped permission set groups: `Business Administrator Permission Set Group`, `Grant Operations Manager`, `Operations Manager`, `Operations Staff`, `Program Manager`, `System Administrator Permission Set Group`
- Metadata footprint: `6` object-permission entries, `84` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Agency_Assignment__c` (Read); `Budget` (Create, Read, Edit, Delete); `County_Allocation__c` (Create, Read, Edit); `Grant__c` (Create, Read, Edit, Delete, View All, Modify All); `Special_Conditions__c` (Create, Read, Edit, Delete)
  - Field-heavy objects: `Grant__c` (38 fields), `outfunds__Funding_Program__c` (19 fields), `Account` (7 fields), `Agency_Assignment__c` (7 fields)
  - Visible tabs: `Grant__c`
  - Custom permissions: `Publish_OCA_Grants`

### Grant Application Management

- API name: `Grant_Application_Management`
- What it appears to do: Agency (View-only for all Grant fields except Grant Application fields)
- Mapped permission set groups: `Agency Director Permission Set Group`, `Agency Fiscal Staff Permission Set Group`, `Agency Manager Permission Set Group`, `Business Administrator Permission Set Group`, `Operations Manager`, `Operations Staff`, `System Administrator Permission Set Group`
- Metadata footprint: `7` object-permission entries, `95` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Budget` (Create, Read, Edit); `BudgetAllocation` (Create, Read, Edit, Delete); `County_Allocation__c` (Read); `Grant__c` (Read, Edit); `Reimbursement__c` (Create, Read, Edit)
  - Field-heavy objects: `Grant__c` (43 fields), `Reimbursement__c` (17 fields), `outfunds__Funding_Program__c` (15 fields), `Account` (7 fields)
  - Visible tabs: `Grant__c`, `Reimbursement__c`, `outfunds__Funding_Program__c`
  - Custom permissions: `Create_Payment_Batch`, `View_Grant_Application_Tab`

### Grant Encumbering and Grant Funding

- API name: `Grant_Encumbering_and_Grant_Funding`
- What it appears to do: Grant Encumbering and Grant Funding permission set
- Mapped permission set groups: `Grant Operations`, `Grant Operations Manager`
- Metadata footprint: `3` object-permission entries, `91` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Budget` (Read, Edit); `Community_Grant__c` (Create, Read, Edit); `Grant_Activity__c` (Create, Read, Edit)
  - Field-heavy objects: `Community_Grant__c` (41 fields), `Grant_Activity__c` (37 fields), `Budget` (13 fields)
  - Custom permissions: `Enable_Create_Revisions_Button`

### Community Grant Funding Request Read Only

- API name: `Grant_Ops_Funding_Request_Access`
- What it appears to do: Read Only Access for Funding Requests
- Mapped permission set groups: `Development Budget Staff`, `Grant Operations`, `Grant Operations Manager`
- Metadata footprint: `2` object-permission entries, `103` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `outfunds__Funding_Program__c` (Read); `outfunds__Funding_Request__c` (Read)
  - Field-heavy objects: `outfunds__Funding_Request__c` (98 fields), `Community_Grant__c` (4 fields), `outfunds__Funding_Program__c` (1 fields)

### Grant Read-Only

- API name: `Grant_Read_Only`
- What it appears to do: Department of Development (Read-only)
- Mapped permission set groups: `Agency Intake Staff Permission Set Group`, `HWAP Inspector`
- Metadata footprint: `5` object-permission entries, `61` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Budget` (Read); `County_Allocation__c` (Read); `Grant__c` (Read); `Special_Conditions__c` (Read, View All); `outfunds__Funding_Program__c` (Read)
  - Field-heavy objects: `Grant__c` (37 fields), `Account` (6 fields), `Budget` (6 fields), `outfunds__Funding_Program__c` (5 fields)
  - Visible tabs: `Grant__c`, `outfunds__Funding_Program__c`

### Grant Budget Administration

- API name: `GrantBudgetAdministration`
- What it appears to do: Allows users access to Budget objects with CRUD Access
- Mapped permission set groups: `Business Administrator Permission Set Group`, `System Administrator Permission Set Group`
- Metadata footprint: `5` object-permission entries, `30` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Budget` (Create, Read, Edit); `BudgetAllocation` (Create, Read, Edit, Delete); `BudgetCategory` (Create, Read, Edit, Delete); `BudgetCategoryValue` (Create, Read, Edit, Delete); `BudgetPeriod` (Create, Read, Edit, Delete)
  - Field-heavy objects: `Budget` (15 fields), `BudgetAllocation` (7 fields), `BudgetCategoryValue` (5 fields), `BudgetCategory` (3 fields)
  - User permissions: `AccessBudgetManagement`

### Grant Budget Management

- API name: `GrantBudgetManagement`
- What it appears to do: Allows users access to Budget objects with Create, Read, Write access
- Mapped permission set groups: `Agency Director Permission Set Group`, `Agency Fiscal Staff Permission Set Group`, `Agency Manager Permission Set Group`, `Operations Manager`, `Operations Staff`
- Metadata footprint: `5` object-permission entries, `39` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Budget` (Create, Read, Edit); `BudgetAllocation` (Create, Read, Edit); `BudgetCategory` (Create, Read, Edit, Delete); `BudgetCategoryValue` (Create, Read, Edit, Delete); `BudgetPeriod` (Create, Read, Edit)
  - Field-heavy objects: `BudgetCategoryValue` (15 fields), `Budget` (12 fields), `BudgetAllocation` (6 fields), `BudgetCategory` (6 fields)
  - User permissions: `AccessBudgetManagement`

### HWAP Budget Validations

- API name: `HWAP_Budget_Validations`
- What it appears to do: Ability to edit DOE and HHS min/max percentages on the Funding Program
- Mapped permission set groups: `Business Administrator Permission Set Group`, `System Administrator Permission Set Group`
- Metadata footprint: `0` object-permission entries, `9` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Field-heavy objects: `outfunds__Funding_Program__c` (9 fields)

### HWAP Management

- API name: `HWAP_Management`
- What it appears to do: Allows users access to HWAP object granting Read/Write Access.
- Mapped permission set groups: `Agency Director Permission Set Group`, `Agency Fiscal Staff Permission Set Group`, `Agency Intake Staff Permission Set Group`, `Agency Manager Permission Set Group`, `Business Administrator Permission Set Group`, `Compliance Permission Set Group`, `HWAP Inspector`, `Operations Manager`, `Operations Staff`, `Program Analyst`, `Program Analyst Permission Set Group`, `Program Manager`, `Support Permission Set Group`
- Metadata footprint: `6` object-permission entries, `280` field-permission entries, `3` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `BWR_Funding_Source__c` (Create, Read, Edit, Delete, View All, Modify All); `BWR_Structure__c` (Create, Read, Edit, Delete); `BWR__c` (Create, Read, Edit); `HWAP_Enhancement__c` (Create, Read, Edit); `Job__c` (Create, Read, Edit)
  - Field-heavy objects: `BWR_Funding_Source__c` (79 fields), `BWR__c` (60 fields), `HWAP_Enhancement__c` (40 fields), `BWR_Structure__c` (29 fields)
  - Apex classes: `ImageController`, `JobSearchController`, `StructureSearchController`
  - Apps: `Agency`
  - Visible tabs: `BWR__c`, `HWAP_Enhancement__c`, `Job__c`, `Reimbursement__c`, `Structure_Search`

### IDIS Funding

- API name: `IDIS_Funding`
- What it appears to do: Enables permission to access IDIS Funding
- Mapped permission set groups: `Development Budget Staff`, `Fiscal and Budget Officer`
- Metadata footprint: `0` object-permission entries, `0` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Custom permissions: `Enable_IDIS_Funding`

### IDIS Management

- API name: `IDIS_Management`
- What it appears to do: Allows users access to IDIS Management.
- Mapped permission set groups: `Business Administrator Permission Set Group`, `Community Program Analyst`, `Community Program Manager`, `Deputy Chief`, `Development Budget Staff`, `Fiscal and Budget Officer`, `Grant Operations`, `Grant Operations Manager`
- Metadata footprint: `7` object-permission entries, `24` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Budget` (Read); `Community_Grant__c` (Read); `Grant_Activity__c` (Read, Edit); `Project__c` (Read); `Site_Address_Grant_Activity__c` (Create, Read)
  - Field-heavy objects: `Grant_Activity__c` (11 fields), `Site_Address_Grant_Activity__c` (11 fields), `Community_Grant__c` (2 fields)

### System Administrator

- API name: `IT_Super_User`
- What it appears to do: Enables system administrative abilities for System Administrators. Unless absolutely necessary, do not directly insert object or field access into this set. This set goes into the System Administrator Permission Set Group.
- Mapped permission set groups: `System Administrator Permission Set Group`
- Metadata footprint: `119` object-permission entries, `4398` field-permission entries, `40` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Create, Read, Edit, Delete, View All); `AccountContactRelation_History__c` (Create, Read, View All); `Account_User__c` (Create, Read, Edit, Delete); `Activity_Outcome__c` (Create, Read, Edit, Delete, View All, Modify All); `Additional_Benefit__c` (Create, Read, Edit, Delete, View All, Modify All)
  - Field-heavy objects: `outfunds__Funding_Request__c` (342 fields), `Project__c` (177 fields), `Account` (153 fields), `Status_HOPWA_Details__c` (119 fields)
  - Apex classes: `AddressBrokerUtility`, `AddressBrokerUtilityTest`, `AddressService`, `AddressServiceMockWebService`, `AddressService_Test` and 35 more
  - Apps: `Department_of_Development`, `EPP_Audit`
  - Visible tabs: `Account_User__c`, `Activity_Outcome__c`, `Activity_Template__c`, `Assistance_Program_Overview`, `Audit_Action__c` and 38 more
  - User permissions: `ApiEnabled`, `CreateCustomizeDashboards`, `CreateCustomizeFilters`, `CreateCustomizeReports`, `CreateDashboardFolders` and 30 more
  - Custom permissions: `Assign_Compliance_Reviewer`, `Edit_EPP_Audit`, `Enable_Create_Community_Grant_Revisions`, `Enable_Create_Revisions_Button`, `Enable_IDIS_Funding`

### Knowledge LSF Permission Set

- API name: `Knowledge_LSF_Permission_Set`
- What it appears to do: Grants CRUD permission for Knowledge, as well as Knowledge user permissions.
- Mapped permission set groups: `Business Administrator Permission Set Group`, `System Administrator Permission Set Group`
- Metadata footprint: `1` object-permission entries, `0` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Knowledge__kav` (Create, Read, Edit, Delete, View All, Modify All)
  - User permissions: `ArchiveArticles`, `EditKnowledge`, `ManageKnowledge`, `PublishArticles`, `ViewArchivedArticles` and 1 more

### Manage Appeals

- API name: `Manage_Appeals`
- What it appears to do: Set that enables management and visibility of the appeals process for Applied Programs. Fields, Objects, Tabs, etc. belong in this set.
- Mapped permission set groups: not referenced by any local permission set group
- Metadata footprint: `0` object-permission entries, `2` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Field-heavy objects: `Grant__c` (1 fields), `outfunds__Funding_Request__c` (1 fields)

### Marketing Materials Administration

- API name: `Marketing_Materials_Administration`
- What it appears to do: CURD Access to Orders and Products and RE access to All fields
- Mapped permission set groups: `Business Administrator Permission Set Group`, `Customer Support Permission Set Group`, `System Administrator Permission Set Group`
- Metadata footprint: `2` object-permission entries, `39` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Order` (Create, Read, Edit, Delete); `Product2` (Create, Read, Edit, Delete)
  - Field-heavy objects: `Order` (30 fields), `Product2` (9 fields)

### MuleSoft Integration User

- API name: `MuleSoft_Integration_User`
- What it appears to do: The permission set that enables MuleSoft integration work. External IDs, GUIDs, and other similar fields and related migration/integration privileges need inserted on this set.
- Mapped permission set groups: `System Administrator Permission Set Group`
- Metadata footprint: `110` object-permission entries, `3070` field-permission entries, `7` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Create, Read, Edit, Delete, View All, Modify All); `Account_User__c` (Create, Read, Edit, Delete); `Activity_Outcome__c` (Create, Read, Edit, Delete, View All, Modify All); `Activity_Template__c` (Create, Read, Edit, Delete, View All, Modify All); `Additional_Benefit__c` (Create, Read, Edit, Delete)
  - Field-heavy objects: `outfunds__Funding_Request__c` (328 fields), `Account` (182 fields), `Project__c` (177 fields), `X301_302_Entry__c` (102 fields)
  - Apex classes: `AuditAssignedRecordsController`, `AuditAssignedRecordsControllerTest`, `CommunityGrantRequestBudgetController`, `EppAuditActionsControllerTest`, `EppAuditActionsSuggestedController` and 2 more
  - Visible tabs: `Activity_Outcome__c`, `Activity_Template__c`, `Audit_Action__c`, `Audit_Appliance__c`, `Audit_Measure__c` and 23 more
  - User permissions: `PasswordNeverExpires`
  - Custom permissions: `Edit_Agencies`, `Edit_Submitted_Grants`

### OmniStudio Runtime for Communities

- API name: `OmniStudio_Runtime_for_Communities`
- What it appears to do: OmniStudio Runtime for Communities Permission
- Mapped permission set groups: `Client Permission Set Group`, `Utility Standard User`
- Metadata footprint: `0` object-permission entries, `0` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - User permissions: `OmniStudioRuntimeCC`

### OmnistudioExperienceCloudUsers

- API name: `OmnistudioExperienceCloudUsers`
- What it appears to do: No description in metadata. Based on the file contents, this set primarily grants object access for Account, CalcProcStepRelationship, CalculationMatrix; field-level access centered on OmniDataTransform, OmniDataTransformItem, OmniProcess; Apex class access used by the feature area.
- Mapped permission set groups: `Utility Standard User`
- Metadata footprint: `25` object-permission entries, `115` field-permission entries, `3` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Create, Read, Edit); `CalcProcStepRelationship` (Read); `CalculationMatrix` (Read); `CalculationMatrixColumn` (Read); `CalculationMatrixRow` (Read)
  - Field-heavy objects: `OmniDataTransform` (37 fields), `OmniDataTransformItem` (34 fields), `OmniProcess` (20 fields), `OmniProcessElement` (10 fields)
  - Apex classes: `omnistudio__BusinessProcessDisplayController`, `omnistudio__NewportUtilities`, `sfdo_grants__FileController`
  - User permissions: `ViewContent`

### OneSpan Standard User

- API name: `OneSpan_Standard_User`
- What it appears to do: Assigns the access to the OneSpan Sign for Salesforce
- Mapped permission set groups: `Business Administrator Permission Set Group`, `EPP Auditor`, `Program Analyst`, `Program Analyst Permission Set Group`, `Program Manager`, `System Administrator Permission Set Group`
- Metadata footprint: `32` object-permission entries, `281` field-permission entries, `0` Apex class accesses, `1` flow accesses
- Notable access signals:
  - Objects: `Account` (Read); `AssessmentTask` (Read); `Case` (Read); `Contact` (Read); `Contract` (Read)
  - Field-heavy objects: `ESL__Package__c` (67 fields), `ESL__Package_Template__c` (33 fields), `ESL__Anchor__c` (28 fields), `ESL__Package_Signer__c` (27 fields)
  - Flows: `New_User_Registration`
  - Visible tabs: `ESL__Package_Template__c`, `ESL__Package__c`, `standard-home`
  - User permissions: `LightningExperienceUser`

### Payment Batch Agency Access

- API name: `Payment_Batch_Agency_Access`
- What it appears to do: Permission set to assign a custom permission to limit payment batch access to only user's agency
- Mapped permission set groups: `Agency Director Permission Set Group`, `Agency Fiscal Staff Permission Set Group`, `Agency Intake Staff Permission Set Group`, `Agency Manager Permission Set Group`
- Metadata footprint: `0` object-permission entries, `0` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Custom permissions: `Payment_Batch_Restriction`

### Portal Create Case

- API name: `Portal_Create_Case`
- What it appears to do: Allow portal users to submit and view a case
- Mapped permission set groups: `Client Permission Set Group`, `Community Grant Subgrantee`, `Utility Standard User`
- Metadata footprint: `1` object-permission entries, `20` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Case` (Create, Read)
  - Field-heavy objects: `Case` (20 fields)
  - Visible tabs: `standard-Case`

### Pre-Application Management

- API name: `Pre_Application_Management`
- What it appears to do: Allows users access to Pre-Application Management.
- Mapped permission set groups: `Community Program Analyst`, `Community Program Manager`
- Metadata footprint: `3` object-permission entries, `154` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Read, Edit); `Contact` (Read); `outfunds__Funding_Request__c` (Read, Edit)
  - Field-heavy objects: `outfunds__Funding_Request__c` (104 fields), `Account` (41 fields), `Contact` (5 fields), `Community_Grant__c` (4 fields)

## 10. Permission Set Catalog P-Z

### Public Sector Constituent User

- API name: `Public_Sector_Constituent_User`
- What it appears to do: The permission set for dedicated portal users (clients/constituents/grantees). All permissions required for portal users to complete applications, change personal settings or navigate the portal is included.
- Mapped permission set groups: `Client Permission Set Group`, `Community Grant Subgrantee`
- Metadata footprint: `62` object-permission entries, `1447` field-permission entries, `441` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Create, Read, Edit); `Activity_Template__c` (Read); `Additional_Benefit__c` (Create, Read, Edit, Delete); `Address` (Create, Read, Edit); `Appeal__c` (Read, Edit)
  - Field-heavy objects: `outfunds__Funding_Request__c` (134 fields), `Account` (115 fields), `omnistudio__Interface_DRGeneric__c` (95 fields), `Income__c` (67 fields)
  - Apex classes: `AddressBrokerUtility`, `AddressKeyNormalizationService`, `AddressKeyService`, `AddressSearch`, `AddressService` and 436 more
  - Visible tabs: `outfunds__Funding_Program__c`
  - User permissions: `AccessBudgetManagement`, `ApiEnabled`, `OmniStudioRuntimeCC`, `RunFlow`, `SelectFilesFromSalesforce` and 1 more

### Public Sector Standard User

- API name: `PublicSectorStandardUser`
- What it appears to do: Core platform access for users with basic object access. Fields, Objects, Basic System settings, Apex classes, VF pages are all included in this set.
- Mapped permission set groups: `Accounts Receivable`, `Agency Director Permission Set Group`, `Agency Fiscal Staff Permission Set Group`, `Agency Intake Staff Permission Set Group`, `Agency Manager Permission Set Group`, `Business Administrator Permission Set Group`, `Community Program Analyst`, `Community Program Manager`, `Compliance Analyst Permission Set Group`, `Compliance Permission Set Group`, `Deputy Chief`, `Development Budget Staff`, `Development Fiscal Staff`, `Division Chief`, `EPP Auditor`, `Fiscal and Budget Officer`, `Grant Operations`, `Grant Operations Manager`, `HWAP Inspector`, `Legal`, `Operations Manager`, `Operations Staff`, `Program Analyst`, `Program Analyst Permission Set Group`, `Program Manager`, `Support Permission Set Group`, `System Administrator Permission Set Group`
- Metadata footprint: `84` object-permission entries, `2120` field-permission entries, `127` Apex class accesses, `1` flow accesses
- Notable access signals:
  - Objects: `Account` (Read); `ActionPlan` (Read); `ActionPlanTemplate` (Read); `Activity_Outcome__c` (Read); `Activity_Template__c` (Read)
  - Field-heavy objects: `Project__c` (176 fields), `Status_HOPWA_Details__c` (119 fields), `omnistudio__Interface_DRGeneric__c` (95 fields), `outfunds__Funding_Request__c` (84 fields)
  - Apex classes: `AddressBrokerUtility`, `AddressKeyNormalizationService`, `AddressKeyNormalizationServiceTest`, `AddressKeyService`, `AddressSearch` and 122 more
  - Flows: `New_User_Registration`
  - Visible tabs: `Community_Grant__c`, `Job_Search`, `Monthly_Utility_Summary__c`, `PaperApplicationQueue`, `Payment_Batch__c` and 13 more
  - User permissions: `AddDirectMessageMembers`, `AllowLightningLogin`, `AllowUniversalSearch`, `AssignTopics`, `CanApproveFeedPost` and 28 more

### Query All Files

- API name: `Query_All_Files`
- What it appears to do: No description in metadata. Based on the file contents, this set primarily grants supporting access with no description in metadata.
- Mapped permission set groups: not referenced by any local permission set group
- Metadata footprint: `0` object-permission entries, `0` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - User permissions: `ContentAdministrator`, `CustomizeApplication`, `ManageContentPermissions`, `ManageContentProperties`, `ManageContentTypes` and 12 more

### Reports & Dashboards Admin

- API name: `Reports_Dashboards_Super_User`
- What it appears to do: Permission set that enables the creation and management of both reports and dashboards. Please do not add fields, objects, tabs, etc. unless absolutely necessary.
- Mapped permission set groups: `Business Administrator Permission Set Group`, `Program Manager`, `System Administrator Permission Set Group`
- Metadata footprint: `0` object-permission entries, `1` field-permission entries, `2` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Field-heavy objects: `outfunds__Funding_Request__c` (1 fields)
  - Apex classes: `ocaApplicationReportsBreakdownTest`, `ocaApplicationReportsBreakdown`
  - Visible tabs: `standard-Dashboard`, `standard-report`
  - User permissions: `CanUseNewDashboardBuilder`, `ChangeDashboardColors`, `CreateCustomizeDashboards`, `CreateCustomizeReports`, `CreateDashboardFolders` and 28 more

### Reports And Dashboards Standard User

- API name: `ReportsAndDashboardsStandardUser`
- What it appears to do: Ability to view, subscribe to reports as well as dashboards. Do not add fields, objects, apex classes, etc. to this set.
- Mapped permission set groups: `Accounts Receivable`, `Agency Director Permission Set Group`, `Agency Manager Permission Set Group`, `Business Administrator Permission Set Group`, `Community Program Analyst`, `Community Program Manager`, `Compliance Analyst Permission Set Group`, `Deputy Chief`, `Development Budget Staff`, `Development Fiscal Staff`, `Division Chief`, `Fiscal and Budget Officer`, `Grant Operations`, `Grant Operations Manager`, `Legal`, `Program Analyst`, `Program Analyst Permission Set Group`, `Program Manager`
- Metadata footprint: `0` object-permission entries, `1` field-permission entries, `1` Apex class accesses, `1` flow accesses
- Notable access signals:
  - Field-heavy objects: `outfunds__Funding_Request__c` (1 fields)
  - Apex classes: `ocaApplicationReportsBreakdown`
  - Flows: `New_User_Registration`
  - Apps: `sfdo_grants__Grants_Management`
  - Visible tabs: `standard-Dashboard`, `standard-report`
  - User permissions: `CanUseNewDashboardBuilder`, `CreateCustomizeDashboards`, `CreateCustomizeReports`, `CreateDashboardFolders`, `CreateReportFolders` and 14 more

### Review and Revision User

- API name: `ReviewAndRevisionUser`
- What it appears to do: Ability to manage reviews and revisions for funding requests and applied programs. Objects, fields, tabs, are all a part of this permission set.
- Mapped permission set groups: `Agency Intake Staff Permission Set Group`, `Agency Manager Permission Set Group`, `Community Program Analyst`, `Community Program Manager`, `Compliance Permission Set Group`, `Grant Operations Manager`, `HWAP Inspector`, `Program Analyst`, `Program Analyst Permission Set Group`, `Program Manager`
- Metadata footprint: `32` object-permission entries, `1200` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Read); `ActionPlan` (Read, Edit); `ActionPlanTemplate` (Read, Edit); `Activity_Funding_Source__c` (Read, Edit); `Activity_Outcome__c` (Read, Edit)
  - Field-heavy objects: `outfunds__Funding_Request__c` (137 fields), `outfunds__Review__c` (103 fields), `Financial_Statement__c` (102 fields), `omnistudio__Interface_DRGeneric__c` (95 fields)

### Run Flow Community User

- API name: `Run_Flow_Community_User`
- What it appears to do: 'Run Flow' permission is enabled for Community Users.
- Mapped permission set groups: not referenced by any local permission set group
- Metadata footprint: `0` object-permission entries, `0` field-permission entries, `0` Apex class accesses, `0` flow accesses

### Site Address Approval

- API name: `Site_Address_Approval`
- What it appears to do: No description in metadata. Based on the file contents, this set primarily grants object access for Project, Rental Unit, Site Address Leveraged Fund; field-level access centered on Site Address, Rental Unit, Site Address Leveraged Fund.
- Mapped permission set groups: `Development Fiscal Staff`, `Fiscal and Budget Officer`
- Metadata footprint: `5` object-permission entries, `77` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Project__c` (Read); `Rental_Unit__c` (Read, Edit); `Site_Address_Leveraged_Fund__c` (Read, Edit); `Site_Address__c` (Read, Edit); `outfunds__Funding_Request__c` (Read)
  - Field-heavy objects: `Site_Address__c` (64 fields), `Rental_Unit__c` (10 fields), `Site_Address_Leveraged_Fund__c` (3 fields)

### Site Address Review

- API name: `Site_Address_Review`
- What it appears to do: Allows users access to Site Address Review.
- Mapped permission set groups: `Community Program Analyst`, `Community Program Manager`
- Metadata footprint: `4` object-permission entries, `69` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Project__c` (Read); `Rental_Unit__c` (Read, Edit); `Site_Address__c` (Read, Edit); `outfunds__Funding_Request__c` (Read)
  - Field-heavy objects: `Site_Address__c` (59 fields), `Rental_Unit__c` (10 fields)
  - Visible tabs: `Site_Address__c`

### Status Report Management

- API name: `Status_Report_Management`
- What it appears to do: This permission set if for being able to Update Status Reports
- Mapped permission set groups: `Community Program Analyst`, `Community Program Manager`, `Grant Operations`, `Grant Operations Manager`
- Metadata footprint: `18` object-permission entries, `340` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Budget` (Read); `Community_Grant__c` (Read); `Fund_Activity__c` (Read); `Grant_Activity__c` (Read); `Leveraged_Fund__c` (Read)
  - Field-heavy objects: `Status_HOPWA_Details__c` (119 fields), `Status_OHS_Outcome__c` (60 fields), `Status_Job_Information__c` (49 fields), `Status_Report__c` (34 fields)
  - Visible tabs: `Status_Report__c`

### Subgrantee Account Management

- API name: `Subgrantee_Account_Management`
- What it appears to do: Community Grant – Account Object Field Access Permission Set
- Mapped permission set groups: `Business Administrator Permission Set Group`, `Community Grant Subgrantee`, `Community Program Analyst`, `Community Program Manager`, `Compliance Permission Set Group`, `Deputy Chief`, `Fiscal and Budget Officer`, `Grant Operations`, `Grant Operations Manager`, `System Administrator Permission Set Group`
- Metadata footprint: `2` object-permission entries, `2` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Read, Edit); `Contact` (Read)
  - Field-heavy objects: `Account` (2 fields)

### Subgrantee Application Revision

- API name: `Subgrantee_Application_Revision`
- What it appears to do: Allows Subgrantee to access the Application Revision.
- Mapped permission set groups: `Community Grant Subgrantee`
- Metadata footprint: `4` object-permission entries, `342` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Project_Activity__c` (Create, Read, Edit, Delete); `Project__c` (Create, Read, Edit, Delete); `Service_Area__c` (Read, Edit); `outfunds__Funding_Request__c` (Create, Read, Edit)
  - Field-heavy objects: `Project__c` (176 fields), `outfunds__Funding_Request__c` (119 fields), `Project_Activity__c` (32 fields), `Service_Area__c` (11 fields)

### Subgrantee Draw Request

- API name: `Subgrantee_Draw_Request`
- What it appears to do: No description in metadata. Based on the file contents, this set primarily grants object access for Budget, Community Grant, Draw Line; field-level access centered on Draw Request, Site Address Grant Activity, Community Grant.
- Mapped permission set groups: `Community Grant Subgrantee`
- Metadata footprint: `11` object-permission entries, `68` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Budget` (Read); `Community_Grant__c` (Read); `Draw_Line__c` (Create, Read, Edit, Delete); `Draw_Request__c` (Create, Read, Edit); `Grant_Activity__c` (Read)
  - Field-heavy objects: `Draw_Request__c` (19 fields), `Site_Address_Grant_Activity__c` (16 fields), `Community_Grant__c` (10 fields), `Draw_Line__c` (10 fields)

### Subgrantee Site Address

- API name: `Subgrantee_Site_Address`
- What it appears to do: Allows Subgrantee to access the Site Address.
- Mapped permission set groups: `Community Grant Subgrantee`
- Metadata footprint: `7` object-permission entries, `110` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Community_Grant__c` (Read); `Grant_Activity__c` (Read); `Project__c` (Read); `Rental_Unit__c` (Read, Edit); `Site_Address_Grant_Activity__c` (Create, Read, Edit)
  - Field-heavy objects: `Site_Address__c` (70 fields), `Site_Address_Grant_Activity__c` (19 fields), `Rental_Unit__c` (10 fields), `Grant_Activity__c` (8 fields)

### Subgrantee Status Report

- API name: `Subgrantee_Status_Report`
- What it appears to do: Allows Subgrantee to access the Status Report.
- Mapped permission set groups: `Community Grant Subgrantee`
- Metadata footprint: `12` object-permission entries, `353` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Community_Grant__c` (Read); `Grant_Activity__c` (Read); `Project__c` (Read); `Status_Beneficiary_Detail__c` (Read, Edit); `Status_Grant_Line__c` (Create, Read, Edit)
  - Field-heavy objects: `Status_HOPWA_Details__c` (119 fields), `Status_OHS_Outcome__c` (60 fields), `Status_Job_Information__c` (49 fields), `Status_Beneficiary_Detail__c` (33 fields)

### USF Management

- API name: `USF_Management`
- What it appears to do: Permissions set for USF Utility History object
- Mapped permission set groups: `Business Administrator Permission Set Group`, `System Administrator Permission Set Group`
- Metadata footprint: `4` object-permission entries, `15` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Read); `Contact` (Read); `USF_Utility_History__c` (Create, Read, Edit, Delete); `Utility__c` (Read)
  - Field-heavy objects: `USF_Utility_History__c` (15 fields)

### Utility Portal User

- API name: `Utility_Portal_User`
- What it appears to do: No description in metadata. Based on the file contents, this set primarily grants object access for Account, Contact, Customer Information Report; field-level access centered on X301 302 Entry, Monthly Utility Summary, Customer Information Report; Apex class access used by the feature area.
- Mapped permission set groups: `Utility Standard User`
- Metadata footprint: `24` object-permission entries, `424` field-permission entries, `11` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Read); `Contact` (Read); `Customer_Information_Report__c` (Read); `Funding_Request_Program__c` (Read, Edit); `Integration_Exception__c` (Read)
  - Field-heavy objects: `X301_302_Entry__c` (103 fields), `Monthly_Utility_Summary__c` (76 fields), `Customer_Information_Report__c` (38 fields), `OmniDataTransform` (37 fields)
  - Apex classes: `BusinessProcessDisplayControllerMethods`, `DisplayNotificationsBannerController`, `PaymentReportController`, `SflAcknowledgeGenericController`, `UtilityFilesUploadController` and 6 more
  - Visible tabs: `Integration_Exception__c`, `Monthly_Utility_Summary__c`, `Notification__c`, `Payment__c`
  - User permissions: `ApiEnabled`, `RunFlow`, `ViewContent`
  - Custom permissions: `UtilityAccess`

### Vendor Payment Process

- API name: `Vendor_Payment_Process`
- What it appears to do: Gives Read/Edit access to the Payment Object
- Mapped permission set groups: `Agency Director Permission Set Group`, `Agency Fiscal Staff Permission Set Group`, `Agency Intake Staff Permission Set Group`, `Agency Manager Permission Set Group`, `Development Fiscal Staff`
- Metadata footprint: `4` object-permission entries, `55` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Read); `Contact` (Read); `Payment__c` (Read, Edit); `Utility__c` (Read)
  - Field-heavy objects: `Payment__c` (55 fields)

### View Agency Director Fields

- API name: `View_Agency_Director_Fields`
- What it appears to do: Allows Agency Directors to see fields that are hidden from other Agency Staff (FEIN, Agency Email, Provider Grant Number)
- Mapped permission set groups: `Agency Director Permission Set Group`
- Metadata footprint: `0` object-permission entries, `0` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Custom permissions: `View_Agency_Director_Fields`

### View Agency Program App Tab

- API name: `View_Agency_Program_App_Tab`
- What it appears to do: Allows users to view the Agency Program Applications tab
- Mapped permission set groups: `Agency Director Permission Set Group`, `Agency Fiscal Staff Permission Set Group`, `Agency Intake Staff Permission Set Group`, `Agency Manager Permission Set Group`
- Metadata footprint: `0` object-permission entries, `0` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Visible tabs: `Client_Program_Applications`

### View Published Articles

- API name: `View_Published_Articles`
- What it appears to do: Allows portal users to view published articles
- Mapped permission set groups: `Client Permission Set Group`, `Utility Standard User`
- Metadata footprint: `1` object-permission entries, `2` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Knowledge__kav` (Read)
  - Field-heavy objects: `Knowledge__kav` (2 fields)

### 301/302 Review

- API name: `X301_302_Review`
- What it appears to do: No description in metadata. Based on the file contents, this set primarily grants object access for Account, Contact, Customer Information Report; field-level access centered on X301 302 Entry.
- Mapped permission set groups: `Development Fiscal Staff`
- Metadata footprint: `4` object-permission entries, `105` field-permission entries, `0` Apex class accesses, `0` flow accesses
- Notable access signals:
  - Objects: `Account` (Read); `Contact` (Read); `Customer_Information_Report__c` (Read); `X301_302_Entry__c` (Read, Edit)
  - Field-heavy objects: `X301_302_Entry__c` (105 fields)

---

## 11. Managed Package and External Dependencies

Some permission set groups reference permission sets that are not defined in this repo. Those are usually managed-package entitlements or package runtime/admin sets that the local business-role groups depend on.

- `ESL__e_SignLive_Admin`
- `ESL__e_SignLive_User`
- `force__BRECmtyRuntime`
- `force__BREDesigner`
- `force__BudgetManagement`
- `force__DocGenRuntimeCC`
- `force__DocGenUser`
- `force__OmniStudioAdmin`
- `force__OmniStudioExecution`

These should be treated as part of the effective role model even though their metadata does not live in this source tree.

---

## 12. Security Design Notes

- The group model is additive. Most job roles are assembled from many small permission sets rather than a single all-in-one set.
- Some permission sets are clearly business capability sets, such as `Status_Report_Management`, `Subgrantee_Draw_Request`, and `FundingRequestManagement`.
- Some permission sets are app-shell or runtime entitlements, such as report/dashboard access, package runtime access, and SSO-only login requirements.
- Some groups blend business access with platform or package entitlements, so reviewing only one member set rarely gives the full picture of a role.
- The largest and riskiest sets are the broad administrator-style bundles such as `Business_Super_User`, `Grant_Administration`, `FundingRequestManagement`, and other high-footprint sets with many field or object grants.
- `Can_Only_Login_with_OHID` is a cross-cutting gate that appears in many role groups and should be treated as a baseline identity control, not as business-function access.
- Standalone permission sets deserve special review because they may represent direct assignments, legacy access, or utilities that bypass the normal group model.

---

## 13. Conclusion

The repo uses a layered permission model. Permission set groups define the user-facing job roles, and the permission sets underneath those groups each contribute one slice of capability: record access, feature access, admin capability, app visibility, runtime entitlements, or package integration.

That means the safest way to reason about access is usually:

- start with the permission set group
- review every local member permission set
- include the managed-package permission sets referenced by that group

For implementation work, this booklet should be used as the map of what already exists before adding new permission sets or expanding an existing role.
