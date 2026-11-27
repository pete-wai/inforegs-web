# Independent evidence review

Reviewed 2026-11-27 against the official sources below. This is a targeted review, not a complete legal or line-by-line validation of every record. The data files may change after this review.

## Finding: rescinded logging policy

The initial `logging` record in `data/branches.json` treated M-21-31 and its event logging tiers as current. [OMB M-26-14](https://www.whitehouse.gov/wp-content/uploads/2026/05/M-26-14-Ensuring-Effective-and-Efficient-Agency-Logging-and-Network-Visibility-to-Defend-Against-Evolving-Cyber-Threats.pdf), issued May 22, 2026, expressly rescinds M-21-31 immediately and establishes a replacement framework. The record should use M-26-14 and its own scope and requirements. Reported to the data author and project lead.

## Checks completed

- [44 U.S.C. § 3505](https://uscode.house.gov/us/usc/t44/s3505/) contains two subsections labeled (c), including the second inventory-of-information-systems subsection cited in `inventory`. It includes the quoted language, annual update, and interface requirements. The duplicate label makes the record's “Second subsection (c)(1)” locator useful.
- [OMB Circular A-130, Appendix I](https://www.archives.gov/files/records-mgmt/pdf/a130revised.pdf) contains the `authorize` quotation at § 4(d)(2) and `monitor` quotation at § 5(e). The latter text distinguishes monitoring all implemented controls at agency-determined frequencies from formally assessing every control annually.
- [44 U.S.C. § 3613(a)(2)](https://uscode.house.gov/us/usc/t44/s3613/) supports the `cloud` record's quotation about checking for an existing authorization before beginning a FedRAMP authorization. The provision is subject to guidance and the section's statutory repeal provision; it should not be read as a blanket requirement to authorize every cloud service.
- [FAR 39.203(a)](https://www.acquisition.gov/far/39.203) contains the `accessibility` quotation and explicitly points to exceptions and exemptions. [FAR 39.106](https://www.acquisition.gov/far/39.106) contains the `acquisition` clause quotation and its conditions. Agency deviations can change application to a particular acquisition.
- NIST's [FIPS 200 publication page](https://csrc.nist.gov/pubs/fips/200/final) identifies the standard as final; its scope must be assessed for the system and information involved.
