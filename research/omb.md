# OMB memorandum screening

Reviewed November 27, 2026 against the [current OMB memoranda index](https://www.whitehouse.gov/omb/information-resources/guidance/memoranda/) and selected official memoranda. The current page lists FY 2027, FY 2026 and FY 2025 material; it is not a complete historical index. Title screening is discovery, not a provision-level legal review or proof of current force. Entries below say what was actually assessed. The public dataset is selective and this screen does not establish exhaustive coverage.

## Security, privacy and digital identity

| Memorandum | Disposition |
|---|---|
| [M-26-18](https://www.whitehouse.gov/wp-content/uploads/2026/08/M-26-18-Scaling-Use-of-Login.gov-to-Deliver-a-Universal-Sign-on-for-Public-Services.pdf) | Added selected Login.gov requirement. Applies to defined public-facing authenticated services; exceptions and deadlines matter. Section I.C supersedes M-19-17 § V.5. Identity verification, alternative solutions, risk documentation, metrics and appendix actions need further provision-level coverage. |
| [M-26-15](https://www.whitehouse.gov/wp-content/uploads/2026/06/m-26-15-execution-of-the-migration-to-post-quantum-cryptography.pdf) | Added system-modernization requirement; excludes NSS. Migration phases, vendor coordination, planning, milestones, reporting and scope require further review. Appendix language must be distinguished from binding main-body text. |
| M-26-14 | Logging is addressed separately in the branches dataset; memo rescinds M-21-31. Verify all logging milestones and CISA architecture updates. |
| [M-26-05](https://www.whitehouse.gov/wp-content/uploads/2026/01/M-26-05-Adopting-a-Risk-Based-Approach-to-Software-and-Hardware-Security.pdf) | Added inventory and risk-based assurance. It explicitly rescinds M-22-18 and M-23-16 and permits, rather than universally mandates, their attestation resources and SBOM contract terms. |
| [M-22-09](https://www.whitehouse.gov/wp-content/uploads/2022/01/M-22-09.pdf) | Added one phishing-resistant authentication requirement. M-26-18 cites it as existing policy; its remaining identity, devices, network, application and data provisions need separate review. |
| [M-19-17](https://www.whitehouse.gov/wp-content/uploads/2019/05/M-19-17.pdf) | Identity policy remains cited by M-26-18; § V.5 is superseded by M-26-18 § I.C. Enterprise identity duties remain to be separately reviewed; excludes NSS. |
| [M-17-12](https://www.whitehouse.gov/wp-content/uploads/legacy_drupal_files/omb/memoranda/2017/m-17-12_0.pdf) | Added breach planning and annual exercise. Contractor terms, incident reporting, risk assessment, notification and annual reporting provisions require further detailed review and current implementing instructions. Avoid importing obsolete US-CERT deadlines from its background references. |
| M-21-04 | Referenced by M-26-18 for Privacy Act access and consent. Not yet reviewed provision by provision. |
| M-22-01 | Endpoint detection and response; cited by M-22-09. Review current implementation and later directives before adding. |
| M-23-13 | [M-26-17](https://www.whitehouse.gov/wp-content/uploads/2026/08/M-26-17-Rescission-of-M-23-13.pdf) expressly rescinds it. No current requirement should be attributed to the rescinded memo. Other governing law and agency rules remain separate. |
| M-26-02 | Secure unmanned aircraft procurement policy; conditionally relevant to agencies using UAS. Full applicability, statutory exceptions and acquisition provisions remain unreviewed. |
| M-26-10 | Federal technology oversight; § 1 reporting is limited to identified CFO Act agencies other than Defense and excludes NSS. IT reporting and CIO requirements remain unreviewed. |
| M-26-04, M-25-21, M-25-22 | AI use, governance and acquisition are conditionally relevant. Detailed applicability, security, privacy, risk-management and supersession provisions are not yet reviewed. |
| M-23-22 | Digital-first public experience; cited in M-26-18. Public-service and accessibility provisions remain unreviewed. |
| M-25-32 | Do Not Pay and privacy; conditionally relevant to program/payment systems. Not yet reviewed provision by provision. |

## Current index title screen

The index was screened by title through M-27-01 and all FY 2026 entries. M-27-01 and M-26-01, 06–09 and 13 concern lapses or agency operations; M-26-11 concerns penalty inflation; M-26-16 concerns research budget priorities; M-26-19 amends spectrum relocation funding guidance; these are not selected as general system security duties in this edition. M-26-03 is the management agenda, M-26-12 is commercial acquisition policy, and M-26-17 is a rescission; further provision review may be relevant depending on scope. The remaining directly relevant FY 2026 entries are identified above.

The FY 2025 titles on the current index were also screened. M-25-21, 22 and 32 are flagged above; M-25-25, 26, 30 and 31 concern space use, acquisition reform, oversight and procurement consolidation and may affect specific programs or IT acquisitions but have not been provision-reviewed. The other FY 2025 entries concern budgets, regulation, grants, procurement, litigation, agency operations or other policy subjects; no inference of irrelevance to every system is made. The oldest displayed FY 2025 entries and archived FY 2024 and earlier inventories have not been comprehensively reconciled, including amendment and rescission checks. This is an open publication-gate gap.

## Follow-up review: modernization policies

The follow-up added selected provision-level entries in `data/modernization.json`. This improves practical coverage but does not establish completeness for these long documents.

- **M-26-18:** Added DIRM, identity verification and rollout, supplementing the sign-on entry. Its inventory, alternate solution criteria, user metrics, provider actions and formal exception notice still require separate provision-level entries. It expressly supersedes M-19-17 § V.5.
- **M-26-15:** Added the 120-day plan, governance and risk priorities. The main-body migration objective is December 31, 2030, not an unconditional statement that all systems are fully migrated by then. TLS deadlines, annual updates, vendor duties and other timing remain to be reviewed; appendices have different legal force from main-body requirements.
- **M-26-10:** Added vendor data collection. Section 2 also requires contract provisions, machine-readable compilation, sharing on request and component compliance. Section 1's monthly CIO reports sunset in October 2026 after the sixth report unless OMB notified agencies of continuation; no continuation was verified. Do not present the monthly reports as ongoing without checking.
- **M-25-21:** Added high-impact assessments, monitoring and waiver tracking. Pre-deployment testing, determination and inventory procedures, training, impact assessment contents, safety discontinuation, review, reporting and waiver/pilot exceptions need full mapping. It rescinds and replaces M-24-10. Sections 4(a)–(b) do not apply to intelligence community elements.
- **M-25-22:** Added contract monitoring. Other procurement planning, solicitation, testing, data, performance and transparency provisions remain. It rescinds and replaces M-24-18. Its scope and relationship to other acquisition rules must be checked for each procurement.
- **M-26-04:** Added new LLM solicitation and order terms. Its March 11, 2026 agency-policy update, vendor-information requirements, open-source treatment, existing-contract recommendation, exclusions and agency implementation guidance remain to map. The memo sunsets two years after December 11, 2025 unless OMB provides otherwise. Source: [official memorandum](https://www.whitehouse.gov/wp-content/uploads/2025/12/M-26-04-Increasing-Public-Trust-in-Artificial-Intelligence-Through-Unbiased-AI-Principles.pdf).
- **M-23-22:** Added lifecycle security and alternative service channel. Accessibility, mobile design, HTTPS, authentication, digital forms, measurement, governance, data privacy and reporting remain to map. It rescinds M-17-06 and supersedes the 2012 Digital Government Strategy guidance.

The dataset remains a selected, reviewable guide. The unmodeled provisions listed above prevent claiming that even these seven documents are fully represented.
