#!/usr/bin/env python3
"""Build conservative passage context from bytes fetched by verify-passages.py.

Run after the passage verifier using the adjacent archive's locked Python:
  cd /Volumes/ssd-2tb/codex/inforegs && uv run --locked python ../inforegs-web/scripts/extract-context.py
Only specified primary-source paragraphs are candidates. Check output against
rendered originals before publishing; text extraction can lose footnotes or layout.
"""

import hashlib, json, pathlib, re
import pymupdf
from bs4 import BeautifulSoup

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = pathlib.Path("/tmp/inforegs-passage-cache")
PDFS = {"a130", "fips199", "fips200", "m2614"}
# HTML sources with paragraph markup carrying source text (not search-result summaries).
HTML = {
    "44usc3504",
    "44usc3505",
    "44usc3506",
    "44usc3507",
    "44usc3511",
    "44usc3553",
    "44usc3554",
    "44usc3555",
    "44usc3613",
    "44usc3614",
    "44usc3303a",
    "5usc552",
    "40usc11312",
    "40usc11331",
    "41usc1323",
    "privacy-act",
    "section508",
}


def norm(s):
    return re.sub(r"\s+", " ", s).strip()


def pdf_candidates(data, row):
    doc = pymupdf.open(stream=data, filetype="pdf")
    for page in doc:
        # Reject table pages for the M-26-14 timeline: coordinates lose columns.
        if row["doc"] == "m2614" and "Agency Actions" in row["locator"]:
            continue
        for block in page.get_text("blocks"):
            raw = block[4]
            text = norm(raw)
            # A terminal PDF superscript citation marker is not body text.
            text = re.sub(r"(?<=[.;])\d{1,2}$", "", text)
            # Deliberately reject headings, split words, and tables.
            if not re.match(r"^(?:[A-Z]|\d+[.)]\s+[A-Z])", text) or not text.endswith(
                (".", ";")
            ):
                continue
            if re.search(r"-\s*\n", raw) or re.search(r"\n\s*\n", raw):
                continue
            if re.search(r"\b(?:Table|Figure)\s+\d", text):
                continue
            if (
                norm(row["quote"]) not in text
                or len(text) <= len(norm(row["quote"])) + 15
                or len(text) > 2000
            ):
                continue
            yield text, f"{row['locator']} (PDF page {page.number + 1})"


def html_candidates(data, row):
    soup = BeautifulSoup(data, "html.parser")
    for p in soup.find_all("p"):
        if p.find(["table", "ul", "ol", "script", "style"]):
            continue
        text = norm(p.get_text())
        # An enumerated child or dangling introduction needs its parent/siblings;
        # omit it rather than accidentally stripping a condition or exception.
        if re.match(r"^\s*\(?[\da-zA-Z]+\)", text) or not text.endswith("."):
            continue
        if (
            norm(row["quote"]) not in text
            or len(text) <= len(norm(row["quote"])) + 15
            or len(text) > 2000
        ):
            continue
        yield text, row["locator"]


results = json.loads((ROOT / "research/passage-results.json").read_text())
output = {}
for row in results:
    doc = row["doc"]
    if row["result"] != "matched" or doc not in PDFS | HTML:
        continue
    try:
        data = (CACHE / hashlib.sha256(row["url"].encode()).hexdigest()).read_bytes()
    except FileNotFoundError:
        continue
    candidates = (
        pdf_candidates(data, row)
        if doc in PDFS and data.startswith(b"%PDF")
        else html_candidates(data, row)
        if doc in HTML and not data.startswith(b"%PDF")
        else []
    )
    for text, locator in candidates:
        key = hashlib.sha256(
            (row["locator"] + "\n" + row["quote"]).encode()
        ).hexdigest()[:12]
        output.setdefault(doc, {})[key] = {
            "text": text,
            "locator": locator,
            "url": row["url"],
        }
        break
# Visually checked against page 6 of the original PDF: superscript references
# and a wrapped compound prevent safe automatic extraction of these paragraphs.
manual = {
    "Appendix B ¶ 1, PDF p. 6": "1. Retained logs must be actively searchable for a minimum of 6 months after creation to support continuous event monitoring (CEM). They must be retrievable for a year after creation to support threat-hunting, investigation, response, and forensics (THIRF). (Note that meeting these minimum retention requirements for cybersecurity purposes does not relieve agencies of the obligation to comply with other applicable requirements, such as those established by agency-specific or government-wide records schedules.)",
    "Appendix B ¶ 2, PDF p. 6": "2. Log storage may be decentralized; however, logs must be readily available to the top-level agency security operations center (SOC) to achieve CEM and THIRF objectives. Agencies are encouraged to evaluate one or more approaches to achieve this objective and to seek any guidance available in the LRA. Agencies may consider collecting logs in enterprise security information and event management software or equivalent, forwarding logs to a central location, setting appropriate access authorizations across distributed logs, or taking a hybrid approach that combines centralized storage with federated access.",
}
for row in results:
    if row["doc"] != "m2614" or row["locator"] not in manual:
        continue
    text = manual[row["locator"]]
    assert norm(row["quote"]) in text, row["locator"]
    key = hashlib.sha256((row["locator"] + "\n" + row["quote"]).encode()).hexdigest()[
        :12
    ]
    output.setdefault("m2614", {})[key] = {
        "text": text,
        "locator": row["locator"],
        "url": row["url"],
    }
(ROOT / "metadata/context.json").write_text(
    json.dumps(output, ensure_ascii=False, indent=2) + "\n"
)
print(
    sum(map(len, output.values())),
    "passage contexts:",
    ", ".join(f"{k}={len(v)}" for k, v in output.items()),
)
