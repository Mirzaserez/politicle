#!/usr/bin/env python3
"""Builds the decorative modern world map (v1) from Natural Earth (public domain).

Outputs, in maps/modern/:
  world-desktop.svg  full 1:110m geometry
  world-mobile.svg   simplified border geometry for phones

Style: board-game territory colours by continent, thick navy borders.
No dependencies beyond the Python standard library.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / ".cache"
OUT = ROOT / "modern"
SOURCE_URL = (
    "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/"
    "geojson/ne_110m_admin_0_countries.geojson"
)

WIDTH = 2000
LAT_TOP, LAT_BOTTOM = 84.0, -58.0  # crop Antarctica and the far Arctic

# Muted territory colours per continent (navy-friendly). Each country gets a small lightness shift.
CONTINENT_COLOURS = {
    "Europe": (82, 98, 140),
    "Asia": (122, 92, 62),
    "Africa": (120, 104, 52),
    "North America": (64, 110, 92),
    "South America": (110, 70, 80),
    "Oceania": (70, 108, 124),
}
DEFAULT_COLOUR = (80, 90, 110)
BORDER = "#060f20"


def miller_y(lat: float) -> float:
    r = math.radians(lat)
    return 1.25 * math.log(math.tan(math.pi / 4 + 0.4 * r))


Y_TOP, Y_BOTTOM = miller_y(LAT_TOP), miller_y(LAT_BOTTOM)
HEIGHT = round(WIDTH * (Y_TOP - Y_BOTTOM) / (2 * math.pi))


def project(lon: float, lat: float) -> tuple[float, float]:
    lat = max(min(lat, LAT_TOP), LAT_BOTTOM)
    x = (lon + 180.0) / 360.0 * WIDTH
    y = (Y_TOP - miller_y(lat)) / (Y_TOP - Y_BOTTOM) * HEIGHT
    return x, y


def simplify(points: list[tuple[float, float]], tolerance: float) -> list[tuple[float, float]]:
    """Douglas-Peucker on projected points."""
    if tolerance <= 0 or len(points) < 4:
        return points

    def perp(p, a, b):
        (x, y), (x1, y1), (x2, y2) = p, a, b
        dx, dy = x2 - x1, y2 - y1
        if dx == dy == 0:
            return math.hypot(x - x1, y - y1)
        return abs(dy * x - dx * y + x2 * y1 - y2 * x1) / math.hypot(dx, dy)

    keep = [False] * len(points)
    keep[0] = keep[-1] = True
    stack = [(0, len(points) - 1)]
    while stack:
        start, end = stack.pop()
        best, index = 0.0, -1
        for i in range(start + 1, end):
            d = perp(points[i], points[start], points[end])
            if d > best:
                best, index = d, i
        if best > tolerance and index != -1:
            keep[index] = True
            stack += [(start, index), (index, end)]
    return [p for p, k in zip(points, keep) if k]


def ring_path(ring: list[list[float]], tolerance: float, min_area: float) -> str:
    pts = simplify([project(lon, lat) for lon, lat in ring], tolerance)
    if len(pts) < 4:
        return ""
    area = abs(sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2) in zip(pts, pts[1:]))) / 2
    if area < min_area:
        return ""
    return "M" + "L".join(f"{x:.1f},{y:.1f}" for x, y in pts) + "Z"


def colour_for(props: dict) -> str:
    base = CONTINENT_COLOURS.get(props.get("CONTINENT", ""), DEFAULT_COLOUR)
    seed = int(hashlib.md5(str(props.get("ADM0_A3", "")).encode()).hexdigest(), 16)
    shift = (seed % 31) - 15
    r, g, b = (max(0, min(255, c + shift)) for c in base)
    return f"#{r:02x}{g:02x}{b:02x}"


def build_svg(features: list[dict], tolerance: float, min_area: float, stroke: float) -> str:
    paths = []
    for feature in features:
        geom = feature.get("geometry") or {}
        polygons = geom["coordinates"] if geom.get("type") == "MultiPolygon" else [geom.get("coordinates", [])]
        d = "".join(ring_path(poly[0], tolerance, min_area) for poly in polygons if poly)
        if d:
            paths.append(f'<path d="{d}" fill="{colour_for(feature["properties"])}"/>')
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {HEIGHT}" preserveAspectRatio="xMidYMid slice">'
        f'<g stroke="{BORDER}" stroke-width="{stroke}" stroke-linejoin="round">'
        + "".join(paths)
        + "</g></svg>\n"
    )


def load_geojson() -> dict:
    CACHE.mkdir(exist_ok=True)
    cached = CACHE / "ne_110m_admin_0_countries.geojson"
    if not cached.exists():
        print(f"Downloading {SOURCE_URL}")
        with urllib.request.urlopen(SOURCE_URL, timeout=60) as res:
            cached.write_bytes(res.read())
    return json.loads(cached.read_text(encoding="utf-8"))


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.parse_args()
    features = [f for f in load_geojson()["features"] if f["properties"].get("CONTINENT") != "Antarctica"]
    OUT.mkdir(exist_ok=True)
    outputs = {
        "world-desktop.svg": build_svg(features, tolerance=0.6, min_area=4, stroke=3.5),
        "world-mobile.svg": build_svg(features, tolerance=6, min_area=60, stroke=5),
    }
    for name, svg in outputs.items():
        (OUT / name).write_text(svg, encoding="utf-8")
        print(f"Wrote maps/modern/{name} ({len(svg) // 1024} KB)")


if __name__ == "__main__":
    main()
