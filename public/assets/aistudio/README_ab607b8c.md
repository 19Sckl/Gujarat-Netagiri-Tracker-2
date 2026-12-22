# Gujarat elected representatives — relational CSV research bundle

**As-of context:** Gujarat Assembly 2022 election cohort; Lok Sabha 2024 winners and activity through 2026-12-03; sitting Gujarat Rajya Sabha roster as of 2026-12-22. This is an evidence-linked research dataset, not an official certified return. Please retain `Data_Status`, `Notes`, and source URLs when using values.

## Files

- `gujarat_assembly_2022.csv` — one record per all 182 Gujarat Assembly 2022 winners; affidavit characteristics, election turnout/votes, prior asset values where found, ITR income, case counts and expenses.
- `gujarat_lok_sabha_2024.csv` — one record for each of 26 Gujarat LS winners; affidavit facts, election turnout/expense, and PRS parliamentary activity.
- `gujarat_rajya_sabha_asof_2026-12-22.csv` — 11 sitting Gujarat RS members, current term and PRS activity fields.
- `criminal_case_details.csv` — 109 itemized case rows from available winner affidavit profiles; current court status may differ from affidavit date. Shehra affidavit details are indexed-only; Banaskantha affidavit is archived/live-accessible. Neither is live court verification.
- `campaign_spending.csv` — repeatable election-expense records for 182 Assembly and 26 Lok Sabha winners.
- `parliament_activity.csv` — one person-period row per LS/RS MP. PRS counts are cumulative to the profile date, not necessarily just the current term; ministers are marked not applicable where PRS says so.
- `mla_local_funds.csv`, `mplads_funds.csv`, `local_development_works.csv` — schemas and seat/member scope present, but figures/project records are **not populated** where official exports were not obtained. Blank is unknown, not zero.
- `assembly_private_member_bills.csv`, `lok_sabha_private_member_bills.csv`, `rajya_sabha_private_member_bills.csv` — LS/RS include PRS counts; bill-title-level histories are not extracted. Assembly rows explicitly indicate publication check not completed.
- `term_history.csv` — one current-term row for each of 182 Assembly, 26 LS and 11 RS members; prior-term chronology/party switches are not fully researched.
- `source_register.csv`, `data_dictionary.csv`, `research_metrics.json` — source provenance, field definitions, and populated-cell metrics.

## Coverage and known limitations

- Assembly has 182 winners, LS has 26 winners, RS has 11 sitting members. The CSVs are relational and repeatable records are separated; IDs join parent/child records.
- Assembly MyNeta profile and expenses were matched for 181 of 182 seats. Shehra (AC 124) was repaired from indexed affidavit snippets only because the profile endpoint returns Page Not Found. Its recorded liabilities are ₹5,16,91,028 from the detailed summary; another indexed headline says ₹5,17,41,028. Treat as unverified until the original affidavit is obtained.
- The LS affidavit cohort is matched for all 26 seats; Surat was uncontested. A full PC-wise ECI turnout set has been transcribed, but should be audited to the official Annexure before high-stakes use.
- The criminal-case child table contains 109 extracted rows (108 Assembly affidavit rows including indexed Shehra + 1 Lok Sabha affidavit row); it is not guaranteed to capture every case for candidates whose pages were inaccessible. Criminal-case child rows are affidavit disclosures, not live court-record searches. A missing case row or a blank detail is not proof of no case. `Criminal_Cases_Count` is the affidavit-declared total.
- PRS attendance/debate/question/private-member-bill data is available for the 26 LS MPs and 11 RS members. For RS, PRS totals often span prior terms, as shown in each `PRS_Data_Period`; minister exemptions are explicit.
- MPLADS/MLALAD totals and project-level works, complete bill title histories, and all prior-term histories remain outstanding research. These are intentionally not represented as zero.
- Empty values generally mean unavailable, not published, not matched, or research pending; consult row-level `Data_Status` and `Notes`.

## Units and join keys

Assets/liabilities are in crore rupees in master tables; ITR income and campaign spending are in lakh rupees. Assembly `AC_Number` and LS `Constituency_Number` are official constituency numbers. `Record_ID` identifies parent representatives; child tables have their own record IDs. CSV text is UTF-8 with BOM for spreadsheet compatibility.
