"""Automated validation suite for assets/showcase.svg and README integration."""

import os
import re
import sys
import hashlib
import xml.etree.ElementTree as ET
from projects import PROJECTS
from generate_showcase import write_svg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SVG_PATH = os.path.join(ROOT, "assets", "showcase.svg")
README_PATH = os.path.join(ROOT, "README.md")


def run_checks():
    results = []

    def check(name, cond, detail=""):
        results.append((name, bool(cond), detail))

    raw = open(SVG_PATH, "r", encoding="utf-8").read() if os.path.exists(SVG_PATH) else ""
    check("14. File is non-empty", len(raw.strip()) > 0, f"{len(raw)} bytes")

    root = None
    try:
        root = ET.parse(SVG_PATH).getroot()
        check("1. XML parsing succeeds", True)
    except Exception as e:
        check("1. XML parsing succeeds", False, str(e))

    if root is not None:
        check("2. Root element is <svg>", root.tag.endswith("svg"), root.tag)
        check("3. ViewBox equals 0 0 820 320", root.attrib.get("viewBox") == "0 0 820 320", root.attrib.get("viewBox", ""))
        check("4. Width equals 820", root.attrib.get("width") == "820", root.attrib.get("width", ""))
        check("5. Height equals 320", root.attrib.get("height") == "320", root.attrib.get("height", ""))

        tags = [elem.tag.split("}")[-1].lower() for elem in root.iter()]
        check("6. No <script> elements", "script" not in tags)
        check("7. No <foreignObject> elements", "foreignobject" not in tags)
        img_hrefs = [elem.attrib.get("href", "") or elem.attrib.get("{http://www.w3.org/1999/xlink}href", "") for elem in root.iter() if elem.tag.split("}")[-1].lower() == "image"]
        ext_imgs = [h for h in img_hrefs if not h.startswith("data:image/")]
        check("8. No external <image> elements (embedded data URIs only)", len(ext_imgs) == 0 and len(img_hrefs) == 8, f"{len(img_hrefs)} embedded")

        ext_urls = [u for u in re.findall(r"https?://[^\s\"'<>]+", raw, re.I) if u != "http://www.w3.org/2000/svg"]
        check("9. No external CSS/font/URL references", len(ext_urls) == 0, str(ext_urls))

        ids = {elem.attrib.get("id") for elem in root.iter() if "id" in elem.attrib}
        proj_ok = all(f"info-{p['id']}" in ids and f"art-{p['id']}" in ids for p in PROJECTS)
        check("10. All 8 projects exist", proj_ok and len(PROJECTS) == 8, f"{len(PROJECTS)} projects")

        anim_ok = all(f"@keyframes proj{i}" in raw and f".proj-{i}" in raw for i in range(8))
        check("11. All 8 project groups have animations", anim_ok)

        bad_amp = bool(re.search(r"&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)", raw))
        check("12. No unescaped ampersands", not bad_amp)

        # Check all url(#id) references exist in ids
        url_refs = re.findall(r"url\(#([^)]+)\)", raw)
        broken_refs = [u for u in url_refs if u not in ids]
        check("13. No broken XML url(#id) references", len(broken_refs) == 0, str(broken_refs))

    # Determinism check
    h1 = hashlib.sha256(open(SVG_PATH, "rb").read()).hexdigest()
    write_svg(SVG_PATH)
    h2 = hashlib.sha256(open(SVG_PATH, "rb").read()).hexdigest()
    check("16. Deterministic output (SHA-256 identical)", h1 == h2, h1[:12])

    readme_txt = open(README_PATH, "r", encoding="utf-8").read() if os.path.exists(README_PATH) else ""
    check("15. README references assets/showcase.svg", "assets/showcase.svg" in readme_txt)

    failed = 0
    for name, ok, detail in results:
        status = "PASS" if ok else "FAIL"
        if not ok:
            failed += 1
        print(f"[{status}] {name}" + (f" ({detail})" if detail else ""))

    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(run_checks())
