"""Project the read-only InfoRegs MCP release into the fields the website uses."""
import json
import sqlite3
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
folder = root / "data/routes"
releases = Path(sys.argv[1]).resolve()
pin = json.loads((releases / "current.json").read_text())
bundle = json.loads((folder / "snapshot.json").read_text())
assert pin["route_version"] == bundle["catalog"]["version"]
dbpath = releases / (pin["version"] + ".sqlite")
db = sqlite3.connect(dbpath.as_uri() + "?mode=ro&immutable=1", uri=True)
meta = {key: json.loads(value) for key, value in db.execute("select * from meta")}
assert meta["route_version"] == pin["route_version"]
assert meta["routes"] == {key: list(m["steps"]) for key, m in bundle["maps"].items()}

def pick(record, names):
    return {key: record[key] for key in names.split() if key in record}

sources = {}
for key, raw in db.execute("select key,detail from sources order by key"):
    sources[key] = pick(json.loads(raw), "label url authority status sha256")
steps = {}
for key, raw in db.execute("select * from summary order by 1"):
    steps[key] = pick(json.loads(raw), "sets counts complexity difficulty")

result = {**pin, **pick(meta, "generation reviewed inputs routes"), "steps": steps, "sources": sources}
with (folder / "subactions.json").open("w") as out:
    def encode(row):
        return json.dumps(row, ensure_ascii=False, separators=(",", ":"))
    out.write(encode(result)[:-1] + ',"nodes":[\n')
    for index, (raw,) in enumerate(db.execute("select detail from nodes order by seq")):
        action = json.loads(raw)
        node = pick(action, "id parent kind title summary when control_id profiles overlaps phase_counts decision_after_children complexity difficulty transitions")
        if action.get("methods"):
            node["methods"] = action["methods"]
        node["origin"] = pick(action["origin"], "source anchor uri file locator also control")
        if index:
            out.write(",\n")
        out.write(encode(node))
    out.write("\n]}\n")
