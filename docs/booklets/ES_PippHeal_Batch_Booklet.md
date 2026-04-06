# ES_PippHeal_Batch

## PIPP Status Healing Batch

Document date: 2026-03-27  
Primary source: `C:\Users\davis\OneDrive\Documents\OCEAN\OCEAN to Salesforce Migration\force-app\main\default\classes\ES_PippHeal_Batch.cls`  
Test source: `C:\Users\davis\OneDrive\Documents\OCEAN\OCEAN to Salesforce Migration\force-app\main\default\classes\ES_PippHeal_BatchTest.cls`

---

## 1. Purpose

`ES_PippHeal_Batch` is a Salesforce batch class that recalculates PIPP-related status fields on `Energy_Source__c` records. Its job is to determine the best available source of truth for each energy source and stamp both the resulting status and the rule that produced that outcome.

At a high level, the class:

- identifies `Energy_Source__c` records that still need a PIPP decision
- gathers related account, utility event, and monthly summary data in bulk
- decides whether `Monthly_Utility_Summary__c` or `Utility_Event__c` should drive the outcome
- writes the resulting status, rule, and decision-source references back to the energy source

This behavior is implemented in the batch lifecycle methods at:

- `start()` in lines 13-42 of `ES_PippHeal_Batch.cls`
- `execute()` in lines 44-243 of `ES_PippHeal_Batch.cls`
- `finish()` in line 245 of `ES_PippHeal_Batch.cls`

---

## 2. Executive Summary

This class acts as a repair and normalization process for PIPP status tracking.

It first queries energy sources where `PIPP_Update_Rule__c` is still blank and the source is not inactive. For each record in the batch scope, it then:

1. resolves the household account through `AssociatedLocation`
2. finds the latest relevant `Monthly_Utility_Summary__c` for the household and utility
3. finds the most recent same-day `Utility_Event__c` records for the energy source
4. decides whether a valid monthly summary should override events
5. otherwise ranks the utility events and applies the strongest rule
6. records which source drove the decision

The core business idea is simple: prefer a valid and newer monthly utility summary when one exists; otherwise, fall back to a ranked interpretation of the latest utility events.

---

## 3. Batch Lifecycle

```mermaid
flowchart TD
    A[Batch start] --> B[Find Mulesoft Integration user]
    B --> C[Query Energy_Source__c records where PIPP_Update_Rule__c is null and Status__c is not Inactive]
    C --> D[Return QueryLocator]
    D --> E[Execute on batch scope]
    E --> F[Collect Energy Source ids and related location ids]
    F --> G[Resolve AssociatedLocation to Household Account]
    G --> H[Load Utility Events grouped by Energy Source]
    H --> I[Load latest Monthly Utility Summary by Household and Utility]
    I --> J[Evaluate each Energy Source]
    J --> K[Stage partial updates]
    K --> L[Database.update with allOrNone false]
    L --> M[Finish]
```

### Notes

- `start()` also captures the `Mulesoft Integration` user id so later event-ranking logic can treat Mulesoft-created events differently.
- The constructor optionally accepts a `utilityId`, allowing the batch to target a single utility.
- The class implements `Database.Stateful`, primarily to retain `muleSoftUserId` across batch executions.

---

## 4. Main Decision Flow

This decision flow is centered in lines 117-237 of `ES_PippHeal_Batch.cls`.

```mermaid
flowchart TD
    A[Energy Source in scope] --> B[Resolve household account from AssociatedLocation]
    B --> C[Look up latest MUS for household plus utility]
    C --> D[Gather most recent Utility Events for this Energy Source]
    D --> E{Does MUS exist and match this Energy Source?}
    E -->|Yes| F{Is MUS newer than latest UE or are there no UEs?}
    E -->|No| U1[Evaluate latest Utility Events]
    F -->|Yes| M1[Use MUS]
    F -->|No| U1

    subgraph MUS_Path [MUS Path]
        direction TB
        M1 --> M2{MUS says active or graduated?}
        M2 --> M3[Apply MUS status outcome]
        M3 --> M4[Store MUS decision reference and clear UE reference]
    end

    subgraph UE_Path [Utility Event Path]
        direction TB
        U1 --> U2{Best ranked UE found?}
        U2 -->|No| U3[Set fallback rule: No Valid UE or MUS Found]
        U2 -->|Yes| U4{Is it a No Status rule?}
        U4 -->|Yes| U5[Keep current PIPP status and stamp the rule]
        U4 -->|No| U6[Apply ranked event status outcome]
        U5 --> U7[Store Utility Event decision reference]
        U6 --> U7
    end

    M4 --> Z[Add update to DML list]
    U3 --> Z
    U7 --> Z
```

---

## 5. Data Relationships

The diagram below shows the key fields the batch actually reads or writes, rather than every field on each object.

```mermaid
classDiagram
    direction LR

    class Energy_Source__c {
        Utility__c
        Associated_Location__c
        Utility_Name__c
        Account_Number__c
        PIPP_Status__c
        PIPP_Update_Rule__c
    }

    class AssociatedLocation {
        ParentRecordId
        LocationId
    }

    class Account {
        Id
    }

    class Monthly_Utility_Summary__c {
        Household_Account__c
        Date_Processed__c
        PIPP_Active__c
        Post_PIPP_Customer__c
        Graduate_PIPP__c
        Utility_Name__c
        Bill_Account_Number__c
    }

    class Customer_Information_Report__c {
        Utility__c
    }

    class Utility_Event__c {
        Energy_Source__c
        Response_Date__c
        Event_Type__c
        Action__c
        Response_Status__c
        CreatedById
    }

    Energy_Source__c --> AssociatedLocation : Associated_Location__c
    AssociatedLocation --> Account : ParentRecordId
    Monthly_Utility_Summary__c --> Account : Household_Account__c
    Monthly_Utility_Summary__c --> Customer_Information_Report__c : CIR ref
    Customer_Information_Report__c --> Energy_Source__c : shared Utility__c
    Utility_Event__c --> Energy_Source__c : Energy_Source__c
```

### Relationship Summary

- `Energy_Source__c` ties to a household account indirectly through `AssociatedLocation`.
- `Monthly_Utility_Summary__c` is evaluated by household account plus utility.
- `Utility_Event__c` is evaluated directly by energy source.
- The batch chooses between monthly-summary evidence and utility-event evidence.

---

## 6. Source Selection Rules

### 6.1 When a Monthly Utility Summary Can Win

A `Monthly_Utility_Summary__c` record is considered usable only when all of the following are true:

- a summary exists for the resolved household account and utility
- `Date_Processed__c` is populated
- either:
  - `PIPP_Active__c = true` and both `Post_PIPP_Customer__c` and `Graduate_PIPP__c` are false
  - or `Graduate_PIPP__c = true`
- the summary matches the energy source using the helper matcher

The matcher in lines 247-266 checks:

- case-insensitive equality of `Utility_Name__c`
- fuzzy equality of account numbers after removing non-digits and trimming leading zeros

If the MUS is valid, it is used only when:

- there are no utility events
- or the MUS `Date_Processed__c` is newer than the top utility-event response date

### 6.2 MUS Outcomes

When a valid MUS wins:

- active PIPP maps to `PIPP_Status__c = Enrolled`
- graduated PIPP maps to `PIPP_Status__c = Graduated`
- `PIPP_Status_Before_Decision__c` stores the prior status
- `PIPP_Decision_MUS__c` stores the selected monthly summary id
- `PIPP_Decision_Utility_Event__c` is cleared

---

## 7. Utility Event Ranking Rules

If MUS does not win, the class looks only at the most recent utility events tied for the top `Response_Date__c`. Among those same-day events, the class chooses the lowest numerical rank.

| Rank | Rule | Logic Summary | Resulting Status |
| --- | --- | --- | --- |
| 1 | `Grad Initiated` | `PIPP Graduate` with `Utility Initiated`, or null type from Mulesoft | `Graduated` |
| 2 | `Drop Initiated` | `PIPP Drop` with `Utility Initiated`, or null type from Mulesoft | `Dropped` |
| 3 | `Grad Approve` | `PIPP Graduate` and `Approved` | `Graduated` |
| 4 | `Drop Approve` | `PIPP Drop` and `Approved` | `Dropped` |
| 5 | `Enroll Approve` | `PIPP Enroll` and `Approved` | `Enrolled` |
| 6 | `Reverification Approve` | `PIPP Reverification` and `Approved` | `Reverified` |
| 7 | `Enroll Reject` | `PIPP Enroll` and `Rejected` | `PIPP Rejected` |
| 8 | `Reverification Reject` | `PIPP Reverification` and `Rejected` | `PIPP Rejected` |
| 9 | `Grad Reject` | `PIPP Graduate` and `Rejected` | `PIPP Rejected` |
| 10 | `Drop Reject` | `PIPP Drop` and `Rejected` | `PIPP Rejected` |
| 11 | `Grad No Status` | `PIPP Graduate` with date present and non-Mulesoft creator | status unchanged |
| 12 | `Enroll No Status` | `PIPP Enroll` with date present and non-Mulesoft creator | status unchanged |
| 13 | `Reverification No Status` | `PIPP Reverification` with date present and non-Mulesoft creator | status unchanged |
| 14 | `Drop No Status` | `PIPP Drop` with date present and non-Mulesoft creator | status unchanged |

### Interpretation

- ranks 1-10 actively set a new `PIPP_Status__c`
- ranks 11-14 only document the best rule and decision-source event while preserving the previous status
- if no rule matches, the class falls through to the final fallback rule

The event ranking logic is implemented in lines 178-230 of `ES_PippHeal_Batch.cls`.

---

## 8. Fallback Behavior

If neither a valid MUS nor a rankable utility event is found, the class still writes an update record with:

- `PIPP_Update_Rule__c = No Valid UE or MUS Found`
- `PIPP_Decision_MUS__c = null`
- `PIPP_Decision_Utility_Event__c = null`

This gives downstream users and support staff a clear indicator that the batch evaluated the record but could not find acceptable evidence.

---

## 9. Field Impact Summary

The class can update the following `Energy_Source__c` fields:

- `PIPP_Status__c`
- `PIPP_Update_Rule__c`
- `PIPP_Status_Before_Decision__c`
- `PIPP_Decision_MUS__c`
- `PIPP_Decision_Utility_Event__c`

Not every path sets every field. For example:

- a MUS path sets both the before-status field and the MUS decision reference
- a no-status UE path sets the rule and event decision reference but intentionally leaves `PIPP_Status__c` unchanged
- the fallback path sets only the rule and clears both decision references

---

## 10. Test Coverage Map

The companion test class validates the major decision branches.

### 10.1 MUS Wins When Valid and Newer

Test: `test_MUS_sets_enrolled_when_valid_and_newer_than_UE()`  
Location: lines 163-213 of `ES_PippHeal_BatchTest.cls`

What it proves:

- a valid monthly summary can outrank an older utility event
- fuzzy account matching supports values like `0001234` versus `1234`
- the class stores the MUS decision reference and clears the utility-event reference

### 10.2 Utility Event Ranking Prefers the Strongest Same-Day Event

Test: `test_UE_ranking_prefers_grad_initiated_over_drop_approve()`  
Location: lines 216-269 of `ES_PippHeal_BatchTest.cls`

What it proves:

- multiple same-day events are compared by rule priority, not insertion order
- `Grad Initiated` outranks `Drop Approve`
- the chosen event drives the final status and decision reference

### 10.3 No-Status Events Preserve Existing Status

Test: `test_UE_no_status_sets_rule_but_does_not_change_status()`  
Location: lines 272-311 of `ES_PippHeal_BatchTest.cls`

What it proves:

- a recognized event can still be useful even when it does not warrant changing `PIPP_Status__c`
- the batch carries forward the prior status while stamping the best-matching rule

### 10.4 Fallback Path Is Explicit

Test: `test_fallback_no_valid_ue_or_mus_found()`  
Location: lines 314-339 of `ES_PippHeal_BatchTest.cls`

What it proves:

- records with no acceptable MUS and no acceptable utility event are still processed
- the fallback rule provides an audit-friendly outcome instead of silent omission

### 10.5 Matching Helper Normalizes Account Numbers

Test: `test_accountNumberFuzzyMatch()`  
Location: lines 342-351 of `ES_PippHeal_BatchTest.cls`

What it proves:

- punctuation and leading-zero differences do not prevent a match
- nulls and genuinely different numbers do not match

---

## 11. Sequence View

```mermaid
sequenceDiagram
    participant Scheduler as Batch Scheduler
    participant Batch as ES_PippHeal_Batch
    participant ES as Energy_Source__c
    participant AL as AssociatedLocation
    participant MUS as Monthly_Utility_Summary__c
    participant UE as Utility_Event__c

    Scheduler->>Batch: executeBatch()
    Batch->>Batch: start()
    Batch->>ES: Query candidate records
    Batch->>Batch: execute(scope)
    Batch->>AL: Resolve household accounts
    Batch->>UE: Load latest events
    Batch->>MUS: Load latest monthly summaries
    loop each Energy Source
        Batch->>Batch: Validate MUS match
        alt MUS is valid and newer
            Batch->>ES: Set Enrolled or Graduated from MUS
        else Ranked UE exists
            Batch->>ES: Apply best event rule
        else No evidence found
            Batch->>ES: Set fallback rule only
        end
    end
    Batch->>ES: Bulk update records
    Batch->>Batch: finish()
```

---

## 12. Operational Notes

### Strengths

- bulk-oriented data loading reduces repeated queries inside the per-record loop
- decision-source fields improve auditability
- same-day utility events are handled explicitly instead of relying on the first row returned
- fuzzy account matching helps bridge formatting differences across upstream systems

### Important Constraints

- matching depends on utility name text equality, so inconsistent utility naming can block MUS usage
- only the top response-date utility events are considered for ranking
- `finish()` is currently empty, so the class does not send a summary or log aggregate results after completion
- updates use `Database.update(updates, false)`, which allows partial success but also means failures must be reviewed separately if operational visibility is needed

---

## 13. Conclusion

`ES_PippHeal_Batch` is effectively a reconciliation engine. It evaluates historical utility evidence, picks the strongest applicable source, and leaves behind an audit trail that explains not just the final PIPP status, but also why that status was chosen.

That combination of bulk processing, explicit rule selection, and decision-source stamping makes it a strong candidate for booklet-style documentation because the value of the class is in the business logic more than in the mechanics of the batch framework itself.
