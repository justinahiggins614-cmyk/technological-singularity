#!/usr/bin/env python3
"""Generate the site's shipped data files from verified program sources.

Sources (read-only, never modified here):
  - pair records: ~/workspace/hidden_files/jahn-technological-singularity/singularity/files/*/records.json
  - conversion archive: ~/workspace/signature-math/data/mathdata.json (live copy of the math DB)
  - bitstring: ~/workspace/signature-math/data/signature-bitstring.json
Outputs: data/archive.json, data/conversions.json, data/figures.json
All figures in figures.json are the CORRECTED 2026-11-26/27 set (see ORDER.md).
Re-run any time the pair merges or the math DB changes; verify counts after.
"""
import json, os

HOME = os.path.expanduser("~")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data")
os.makedirs(OUT, exist_ok=True)

def load(p):
    with open(p) as f:
        return json.load(f)

# --- Archive: the 48 pair records (public + Signature editions) ---
archive = []
for slug in ("jahn-technological-singularity", "jahn-technological-singularity-signature"):
    p = os.path.join(HOME, "workspace/hidden_files/jahn-technological-singularity/singularity/files", slug, "records.json")
    recs = load(p)
    for r in recs:
        archive.append({
            "id": r["id"],
            "title": r["title"],
            "description": r.get("description", ""),
            "edition": r.get("edition", "public" if "signature" not in slug else "signature"),
            "src": r.get("src", "public-harvest"),
            "db": slug,
            "db_url": "https://justinahiggins614-cmyk.github.io/jah-databases/",  # db/{slug}/ shard-pending (404); index serves
            "db_status": "shard-pending — db page not serving yet; jah-databases index serves",
        })
archive.sort(key=lambda r: (r["edition"] != "public", r["id"]))
with open(os.path.join(OUT, "archive.json"), "w") as f:
    json.dump({"count": len(archive), "records": archive}, f, indent=1)
print("archive.json:", len(archive), "records")

# --- Conversions: the 32 JAH-MATHDATA records (live math DB copy) ---
m = load(os.path.join(HOME, "workspace/signature-math/data/mathdata.json"))
recs = m if isinstance(m, list) else m.get("records", [])
convs = [{
    "id": r["id"], "name": r["name"], "cat": r.get("cat", ""),
    "system": r.get("system", ""), "mapping": r.get("mapping", ""),
    "ex_in": r.get("ex_in", ""), "ex_out": r.get("ex_out", ""),
} for r in recs]
with open(os.path.join(OUT, "conversions.json"), "w") as f:
    json.dump({"count": len(convs), "records": convs}, f, indent=1)
print("conversions.json:", len(convs), "records")

# --- Corrected figure set (2026-11-26 double-check, final report) ---
b = load(os.path.join(HOME, "workspace/signature-math/data/signature-bitstring.json"))
figures = {
    "crossing_acute_deg": 44.26, "crossing_obtuse_deg": 135.74,
    "cross_meeting_point": [7.0936, 5.7375],
    "cross_stroke_start": [7.09, 5.74], "cross_stroke_end": [10.61, 4.92],
    "cross_stroke_length_in": 3.61, "cross_stroke_angle_deg": -13.09,
    "trace_in": 4.93, "trace_provisional": True, "trace_range_in": [4.74, 5.03],
    "dot_centre": [4.54, 4.96], "dot_diameter_in": 0.18, "dot_height_in": 0.13,
    "arc_start": [1.78, 7.48], "fitted_R_in": 4.45, "fitted_R_provisional": True,
    "fitted_R_range_in": [3.36, 18], "central_angle_deg": 45.88,
    "arc_length_in": 3.56, "sagitta_in": 0.35, "sagitta_provisional": True,
    "inscribed_angle_deg": 157.06, "inscribed_provisional": True,
    "inscribed_span_deg": [148.9, 174.47],
    "vertex_deg": 108.68, "leg_A_length_in": 3.47, "leg_A_angle_deg": 47.57,
    "net_displacement_in": 4.11, "net_angle_deg": 29.24,
    "bounds_in": [8.83, 3.52], "ink_extent_in": [8.96, 3.56],
    "rendered_scale_svg_units_per_in": 40,
    "original_source_grid_px_per_in": 56,
    "binary_ones": 13, "binary_zeros": 131, "binary_cells": 144,
    "sha256": "89ef179b704e5f3f9705c97855355bad659da8d245c35015732ac0c26a381a6d",
    "bitstring": b["bitstring"],
    "grid_in": 12,
}
with open(os.path.join(OUT, "figures.json"), "w") as f:
    json.dump(figures, f, indent=1)
print("figures.json: bitstring len", len(b["bitstring"]),
      "ones", b["bitstring"].count("1"), "zeros", b["bitstring"].count("0"))
assert len(b["bitstring"]) == 144 and b["bitstring"].count("1") == 13
assert len(archive) == 48 and len(convs) == 32
print("OK — all counts verified")
