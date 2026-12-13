"""Read the same immutable, paginated Actions interface as get_rmf_plan."""
import json
import sys
from pathlib import Path

repo = Path(sys.argv[1]).resolve()
sys.path.insert(0, str(repo))
from inforegs_search.actions import Actions

archive = Actions(repo)
folder = Path(__file__).resolve().parents[1] / "data/routes"
master = json.loads((folder / "subactions.json").read_text())
pin = master["version"]
phases = ("prepare", "categorize", "select", "implement", "assess", "authorize", "monitor")
plans, controls = {}, {}


def read(view, **args):
    page = archive.read(view, action_version=pin, limit=30, **args)
    assert page["action_version"] == pin and page["route_version"] == master["route_version"]
    assert page["generation"] == master["generation"]
    return page


def pages(view, **args):
    offset = 0
    while offset is not None:
        page = read(view, offset=offset, **args)
        yield page
        offset = page["next_offset"]


for baseline in ("low", "moderate", "high"):
    for route in master["routes"]:
        coverage = read("summary", baseline=baseline, route_id=route)
        assert coverage["current_generation_matches"] and coverage["current_route_matches"]
        if baseline == "moderate":
            assert coverage["counts"]["all"] == sum(master["steps"][i]["counts"]["all"] for i in master["routes"][route])
    catalog = {row["control_id"]:row["uri"] for page in pages("children",key="tailor.catalog",baseline=baseline) for row in page["results"]}
    for privacy in (False, True):
        name = baseline + ("-privacy" if privacy else "")
        args = dict(baseline=baseline, include_privacy=privacy)
        checkpoints, links = {}, {}
        for phase in phases:
            rows = {}
            for page in pages("rmf", phase=phase, **args):
                checks = page["checkpoints"][phase]
                assert checkpoints.setdefault(phase, checks) == checks
                for row in page["results"]:
                    cid = row["control_id"]
                    assert cid not in rows
                    assert row["activity_uri"] == catalog.get(cid)
                    assert cid in catalog or (privacy and "privacy" in row["profiles"])
                    assert links.setdefault(cid, row["activity_uri"]) == row["activity_uri"]
                    control = controls.setdefault(cid, {"work": {}})
                    for key in ("label","title","parent_control","profiles","family","overlaps","methods"):
                        if key in row:
                            assert control.setdefault(key,row[key]) == row[key]
                    rows[cid] = row["work"][phase]
                    assert control["work"].setdefault(phase, rows[cid]) == rows[cid]
            totals = page["plan"]["phases"][phase]
            assert len(rows) == page["total"]
            assert sum(map(len, rows.values())) == totals["per_control"]
            assert len(checkpoints[phase]) == totals["system"]
            if rows:
                assert list(links) == list(rows)
        assert len(links) == page["plan"]["controls"]
        assert list(k for k,v in links.items() if v) == list(catalog)
        if not privacy:
            assert page["plan"] == coverage["plan"]
        plans[name] = dict(baseline=baseline, **page["plan"], checkpoints=checkpoints, links=links, inputs=page["inputs"])
        print(name, len(links), sum(t["total"] for t in page["plan"]["phases"].values()))

data = dict(version=pin, route_version=master["route_version"], generation=master["generation"],
            sources=page["sources"], plans=plans, controls=controls)
(folder / "rmf.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",",":")) + "\n")
