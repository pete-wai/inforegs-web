# Passage comparison

Run on November 27, 2026 against the then-present data files. `scripts/verify-passages.py` compares all quoted passages with text extracted from each linked document. It uses the adjacent archive's locked Python environment; see the script for the command. Detailed, per-passage results, URLs and response status are in `passage-results.json`. Re-run after edits: this is a snapshot, not an ongoing current-law determination.

The snapshot contained 190 passage occurrences across twelve JSON files, including the statutory and executive-order records. Of these, 175 matched the fetched source after whitespace normalization and line-break dehyphenation. A match establishes only that the extracted text contains the quote somewhere in the document. It does not independently establish the locator, completeness, applicability, legal status, or whether the context has been represented fairly. All 45 CISA passage occurrences matched live page text after a curl fallback; Python requests alone received 403. A 200 response does not by itself establish the current status of a directive.

The remaining 15 automated mismatches are listed below. A mismatch is not a verified error; extraction can insert page markers, omit text in a JavaScript shell, or interpose footnote numbers. No blanket claim that all passages were verified is made here.

## Manually checked against source display

- `branches / records / § 1236.10` and `conditional / records-lifecycle / §§ 1236.12(b), 1236.26(a)`, `records-transfer / § 1236.58`, `records-digitization / §§ 1236.36(a), 1236.36(c)`: the linked [eCFR part 1236](https://www.ecfr.gov/current/title-36/chapter-XII/subchapter-B/part-1236) displayed each quoted text at the cited section. The local HTTP response provided the eCFR application shell rather than the regulation text, and the direct XML request returned 406; the display reported title 36 current through November 24, 2026.
- `identity / cui / §§ 2002.14(g), 2002.14(h)(2)`: the [eCFR section display](https://www.ecfr.gov/current/title-32/subtitle-B/chapter-XX/part-2002/subpart-B/section-2002.14) displayed both quotations. It reported title 32 current through November 24, 2026. The direct response likewise did not yield regulation text for the automated comparison.
- `conditional / privacy-contract / FAR 52.224-2`: the [official FAR page](https://www.acquisition.gov/far/52.224-2) displays the quoted prescription. The source divides the sentence around a linked citation; the extractor concatenates the inline elements without a separating space.
- `branches / privacy / E-Government Act § 208(b)(1)(A)(ii)`: the source contains the words, but inserts a printed-page marker within the quoted sentence. The quotation was checked against the [GovInfo source](https://www.govinfo.gov/content/pkg/PLAW-107publ347/html/PLAW-107publ347.htm).
- `conditional / privacy-sorn / 5 U.S.C. § 552a(e)(4)`: the source has an embedded discretionary hyphen in “records”; the displayed word and surrounding text match the [House Code page](https://uscode.house.gov/us/usc/t5/s552a/).
- `branches / logging / M-26-14 Appendix B ¶ 1`: extraction places superscript footnote markers 6 and 7 in the sentence after “searchable” and “retrievable”; the quoted words otherwise appear in sequence in the [memorandum](https://www.whitehouse.gov/wp-content/uploads/2026/05/M-26-14-Ensuring-Effective-and-Efficient-Agency-Logging-and-Network-Visibility-to-Defend-Against-Evolving-Cyber-Threats.pdf). The footnotes are not represented in the excerpt.
- `executive / piv-identity / FIPS 201-3 § 2.2`: the [NIST PDF](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.201-3.pdf) places superscript footnote markers 3 and 4 after “(OPM)” and “OMB”; the cited words otherwise appear in sequence. The excerpt omits the footnote markers.

## Statutory and executive sources

All quoted passages in `statutes.json` matched their fetched official text. All `executive.json` passages matched except the FIPS excerpt identified above. The two executive orders link to accessible GovInfo HTML documents; their corresponding [EO 14028 PDF](https://www.govinfo.gov/content/pkg/DCPD-202100401/pdf/DCPD-202100401.pdf) and [EO 14306 PDF](https://www.govinfo.gov/content/pkg/DCPD-202500669/pdf/DCPD-202500669.pdf) both returned HTTP 200 with PDF content on this check. These results do not determine whether either order has been amended or remains applicable to a particular agency.

## Continuing policy excerpts

The rendered source pages confirm two additional passages that did not match PDF text extraction. M-21-04 page 4 wraps “identity-proofing” at its hyphen. M-17-12 page 20 prints “risk of harm” with the space missing from the extraction. The remaining seven continuing-policy excerpts matched automatically.

## Corrections and PDF line breaks

Corrected the M-26-14 logging locator from ¶¶ 2–3 to ¶ 2. Corrected the A-130 connections apostrophe and the M-26-10 and M-17-12 apostrophes to match extracted source characters. The PDF extractor inserts a space after an opening parenthesis in the M-25-22 excerpt; whitespace normalization accounts for that without changing its words. The checker now tries both preserving and removing hyphens at extracted line breaks, so wrapped compound words match without replacing punctuation elsewhere. This resolved the previously flagged M-26-14, M-22-09, M-26-18, M-26-15 and A-130 line-break cases.

This audit does not independently validate every document's current legal effect; issuance, rescission, applicable exceptions, and time-sensitive status remain separate checks.
