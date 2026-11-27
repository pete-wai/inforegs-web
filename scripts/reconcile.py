#!/usr/bin/env python3
"""Produce a metadata-only archive-to-dataset reconciliation ledger."""

import argparse, collections, hashlib, json, re
from pathlib import Path
from urllib.parse import unquote, urlsplit, urlunsplit

FAMILIES = {
    "accessibility",
    "acquisition",
    "cisa",
    "executive",
    "fedramp",
    "legislation",
    "nara",
    "nist",
    "omb",
    "regulations",
    "uscode",
}


def norm_url(value):
    try:
        p = urlsplit((value or "").strip())
        if p.scheme not in {"http", "https"} or not p.hostname:
            return ""
        host = p.hostname.lower().removeprefix("www.")
        path = re.sub("/+", "/", unquote(p.path)).rstrip("/") or "/"
        return urlunsplit(("https", host, path, "", ""))
    except ValueError:
        return ""


def stable(prefix, value):
    return prefix + "-" + hashlib.sha256(value.encode()).hexdigest()[:20]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--archive", required=True, type=Path, help="inforegs archive root")
    ap.add_argument("--output", type=Path, default=Path("research/inventory.jsonl"))
    ap.add_argument(
        "--summary", type=Path, default=Path("research/inventory-summary.json")
    )
    a = ap.parse_args()
    src = a.archive / "sources"
    dataset = Path("data")
    matches = collections.defaultdict(set)
    for file in sorted(dataset.glob("*.json")):
        data = json.loads(file.read_text())
        if not isinstance(data, list):
            continue
        for activity in data:
            if not isinstance(activity, dict):
                continue
            for step in activity.get("steps", []):
                u = norm_url(step.get("url", ""))
                if u:
                    matches[u].add(
                        f"{file.name}:{activity.get('id', '')}:{step.get('doc', '')}"
                    )
    rows = []
    for name in ("catalog.jsonl", "gaps.jsonl"):
        with (src / name).open() as f:
            for line in f:
                v = json.loads(line)
                family = v.get("family", "")
                if family not in FAMILIES:
                    continue
                kind = (
                    "acquired_version"
                    if name == "catalog.jsonl"
                    else "failed_candidate"
                )
                urls = [v.get("url", ""), v.get("resolved_url", "")] + v.get(
                    "source_urls", []
                )
                linked = sorted({m for u in urls for m in matches.get(norm_url(u), ())})
                identity = (
                    v.get("record_id")
                    or v.get("candidate_id")
                    or stable(kind, (v.get("url") or "") + "|" + (v.get("title") or ""))
                )
                rows.append(
                    dict(
                        id=identity,
                        group="mapped_candidate" if linked else "outstanding",
                        record_type=kind,
                        family=family,
                        title=v.get("title", ""),
                        number=v.get("document_number") or "",
                        date=v.get("date") or "",
                        url=v.get("url") or "",
                        source_status=v.get("status") or "",
                        review_status=v.get("review_status") or "",
                        dataset_matches=linked,
                        archive_path=v.get("path") or "",
                        error=(v.get("error") or "").split("\n")[0][:240]
                        if kind == "failed_candidate"
                        else "",
                    )
                )
    seen = set()
    for f in sorted((src / "discovery/inventories").glob("*exclusions.json")):
        x = json.loads(f.read_text())
        values = x if isinstance(x, list) else x.get("exclusions", [])
        for v in values:
            family = v.get("family") or ("nist" if f.name.startswith("nist") else "")
            if family not in FAMILIES:
                continue
            url = v.get("url") or v.get("source_url") or ""
            reason = v.get("exclusion_reason") or v.get("reason") or ""
            key = (family, norm_url(url), v.get("title") or "", reason)
            if key in seen:
                continue
            seen.add(key)
            rows.append(
                dict(
                    id=v.get("candidate_id") or stable("exclusion", "|".join(key)),
                    group="archive_exclusion",
                    record_type="excluded_candidate",
                    family=family,
                    title=v.get("title", ""),
                    number=v.get("document_number") or "",
                    date=v.get("date") or "",
                    url=url,
                    source_status=v.get("status") or "",
                    review_status="archive_scope_exclusion",
                    dataset_matches=[],
                    archive_path="",
                    error="",
                    reason=reason,
                    exclusion_source=f.name,
                )
            )
    rows.sort(key=lambda x: (x["family"], x["record_type"], x["id"], x["url"]))
    a.output.parent.mkdir(parents=True, exist_ok=True)
    with a.output.open("w") as f:
        for row in rows:
            f.write(json.dumps(row, ensure_ascii=False, separators=(",", ":")) + "\n")
    by = collections.defaultdict(collections.Counter)
    for x in rows:
        by[x["family"]][x["record_type"] + ":" + x["group"]] += 1
    summary = {
        "families": {k: dict(sorted(v.items())) for k, v in sorted(by.items())},
        "total": len(rows),
        "mapping": "Normalized exact URL match only; candidate mapping is not provision completeness or current-force review.",
    }
    a.summary.write_text(json.dumps(summary, indent=2, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
