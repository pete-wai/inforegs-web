#!/usr/bin/env python3
"""Compare local excerpts against fetched official documents. Run with the archive's locked environment.

  cd /Volumes/ssd-2tb/codex/inforegs && uv run --locked python ../inforegs-web/scripts/verify-passages.py

Network and extraction errors are reported as unverified, never as matches. PDFs use
PyMuPDF extraction, so scanned pages and unusual glyphs may need visual review.
"""

import concurrent.futures, hashlib, json, os, pathlib, re, subprocess
import requests
import pymupdf
from bs4 import BeautifulSoup

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = pathlib.Path("/tmp/inforegs-passage-cache")
CACHE.mkdir(exist_ok=True)
rows = []
for file in sorted((ROOT / "data").glob("*.json")):
    for activity in json.loads(file.read_text()):
        for step in activity["steps"]:
            rows.append({"file": file.name, "activity": activity["id"], **step})


def normalize(text, keep_hyphen=False):
    # Remove a hyphen only when extraction places it at an actual line break.
    text = re.sub(r"-\s*\n\s*", "-" if keep_hyphen else "", text)
    return re.sub(r"\(\s+", "(", re.sub(r"\s+", " ", text)).strip()


def fetch(url):
    try:
        response = requests.get(
            url,
            timeout=45,
            headers={"User-Agent": "Mozilla/5.0 InfoRegs source review"},
            allow_redirects=True,
        )
        if response.status_code == 403:
            curl = subprocess.run(
                ["curl", "-fsSL", "--max-time", "45", url],
                capture_output=True,
                check=True,
            )
            content = curl.stdout
            response_status, final_url = 200, url
        else:
            response.raise_for_status()
            content = response.content
            response_status, final_url = response.status_code, response.url
        key = hashlib.sha256(url.encode()).hexdigest()
        (CACHE / key).write_bytes(content)
        if content.startswith(b"%PDF"):
            doc = pymupdf.open(stream=content, filetype="pdf")
            text = "\n".join(page.get_text() for page in doc)
            typ = "pdf"
        else:
            soup = BeautifulSoup(content, "html.parser")
            for element in soup(["script", "style", "noscript"]):
                element.decompose()
            text = soup.get_text()
            typ = "html"
        return {
            "status": response_status,
            "final_url": final_url,
            "type": typ,
            "text": normalize(text),
            "text_hyphens": normalize(text, True),
        }
    except Exception as error:
        return {"error": str(error)}


archive = pathlib.Path(os.environ.get("INFOREGS_ARCHIVE", ROOT.parent / "inforegs")) / "sources"
archives = {}
for line in (archive / "catalog.jsonl").open():
    record = json.loads(line)
    if (
        record.get("url")
        and record.get("path")
        and record.get("availability") == "downloaded"
    ):
        archives.setdefault(record["url"], []).append(record)


def archived(url):
    for record in reversed(archives.get(url, [])):
        try:
            content = (archive / record["path"]).read_bytes()
            if content.startswith(b"%PDF"):
                doc = pymupdf.open(stream=content, filetype="pdf")
                text = "\n".join(page.get_text() for page in doc)
            else:
                soup = BeautifulSoup(content, "html.parser")
                for element in soup(["script", "style", "noscript"]):
                    element.decompose()
                text = soup.get_text()
            yield normalize(text), record
        except Exception:
            continue


urls = sorted({r["url"] for r in rows})
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
    fetched = dict(zip(urls, pool.map(fetch, urls)))
results = []
for row in rows:
    source = fetched[row["url"]]
    result = {k: row[k] for k in ("file", "activity", "doc", "locator", "url", "quote")}
    result["result"] = (
        "unavailable"
        if "error" in source
        else (
            "matched"
            if any(
                normalize(row["quote"]) in source[key]
                for key in ("text", "text_hyphens")
            )
            else "unmatched"
        )
    )
    result["source"] = {
        k: v for k, v in source.items() if k not in ("text", "text_hyphens")
    }
    if result["result"] != "matched":
        for text, record in archived(row["url"]):
            if normalize(row["quote"]) in text:
                result["result"] = "matched_archive"
                result["archive"] = {
                    k: record.get(k) for k in ("path", "sha256", "retrieved_at")
                }
                break
    results.append(result)
out = ROOT / "research" / "passage-results.json"
out.write_text(json.dumps(results, indent=2, ensure_ascii=False) + "\n")
from collections import Counter

print(len(rows), Counter(r["result"] for r in results))
for r in results:
    if r["result"] != "matched":
        print(
            r["result"],
            r["file"],
            r["activity"],
            r["doc"],
            r["locator"],
            r["source"].get("error", ""),
        )
