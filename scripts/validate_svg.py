"""Automated validation suite for Showcase V2 standalone SVG, animated WebPs & README integration."""

import base64
import hashlib
import io
import os
import re
import struct
import sys
import xml.etree.ElementTree as ET
import numpy as np
from PIL import Image, ImageSequence
from projects import PROJECTS
from generate_showcase import ANIM_DIR, write_svg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SVG_PATH = os.path.join(ROOT, "assets", "showcase.svg")
README_PATH = os.path.join(ROOT, "README.md")


def parse_webp_anmf_durations(data_bytes):
    """Extract exact per-frame durations (ms) from RIFF/WEBP ANMF chunk headers."""
    pos = 12
    durations = []
    n = len(data_bytes)
    while pos + 8 <= n:
        cid = data_bytes[pos:pos + 4]
        csz = struct.unpack_from("<I", data_bytes, pos + 4)[0]
        if cid == b"ANMF" and pos + 23 <= n:
            d = data_bytes[pos + 20] | (data_bytes[pos + 21] << 8) | (data_bytes[pos + 22] << 16)
            durations.append(d)
        pos += 8 + csz + (csz & 1)
    return durations


def inspect_animated_webp(data_bytes):
    im = Image.open(io.BytesIO(data_bytes))
    n_frames = getattr(im, "n_frames", 1)
    size = im.size
    loop = im.info.get("loop", None)
    anmf_durations = parse_webp_anmf_durations(data_bytes)
    total_ms = sum(anmf_durations) if anmf_durations else sum(fr.info.get("duration", 0) for fr in ImageSequence.Iterator(im))
    frames_arr = []
    for idx, fr in enumerate(ImageSequence.Iterator(im)):
        if idx in (0, n_frames // 2, n_frames - 1):
            frames_arr.append(np.asarray(fr.convert("RGB"), dtype=np.float32))
    loop_diff = float(np.mean(np.abs(frames_arr[0] - frames_arr[-1]))) if len(frames_arr) == 3 else 999.0
    motion_diff = float(np.mean(np.abs(frames_arr[0] - frames_arr[1]))) if len(frames_arr) == 3 else 0.0
    return {
        "n_frames": n_frames,
        "size": size,
        "loop": loop,
        "total_ms": total_ms,
        "loop_diff": loop_diff,
        "motion_diff": motion_diff,
    }


def run_checks():
    results = []

    def check(name, cond, detail=""):
        results.append((name, bool(cond), detail))

    raw = open(SVG_PATH, "r", encoding="utf-8").read() if os.path.exists(SVG_PATH) else ""
    check("14. SVG file is non-empty", len(raw.strip()) > 0, f"{len(raw) / (1024*1024):.2f} MB")

    root = None
    try:
        root = ET.parse(SVG_PATH).getroot()
        check("1. XML parsing succeeds", True)
    except Exception as e:
        check("1. XML parsing succeeds", False, str(e))

    img_hrefs = []
    if root is not None:
        check("2. Root element is <svg>", root.tag.endswith("svg"), root.tag)
        check("3. ViewBox equals 0 0 820 320", root.attrib.get("viewBox") == "0 0 820 320", root.attrib.get("viewBox", ""))
        check("4. Width equals 820", root.attrib.get("width") == "820", root.attrib.get("width", ""))
        check("5. Height equals 320", root.attrib.get("height") == "320", root.attrib.get("height", ""))

        tags = [elem.tag.split("}")[-1].lower() for elem in root.iter()]
        check("6. No <script> elements", "script" not in tags)
        check("7. No <foreignObject> elements", "foreignobject" not in tags)
        img_hrefs = [
            elem.attrib.get("href", "") or elem.attrib.get("{http://www.w3.org/1999/xlink}href", "")
            for elem in root.iter()
            if elem.tag.split("}")[-1].lower() == "image"
        ]
        ext_imgs = [h for h in img_hrefs if not h.startswith("data:image/webp;base64,")]
        check("8. All 8 <image> tags embed data:image/webp;base64", len(ext_imgs) == 0 and len(img_hrefs) == 8, f"{len(img_hrefs)} WebPs")

        ext_urls = [u for u in re.findall(r"https?://[^\s\"'<>]+", raw, re.I) if u != "http://www.w3.org/2000/svg"]
        check("9. No external CSS/font/URL references", len(ext_urls) == 0, str(ext_urls))

        ids = {elem.attrib.get("id") for elem in root.iter() if "id" in elem.attrib}
        proj_ok = all(f"info-{p['id']}" in ids and f"art-{p['id']}" in ids for p in PROJECTS)
        check("10. All 8 projects exist", proj_ok and len(PROJECTS) == 8, f"{len(PROJECTS)} projects")

        anim_ok = all(f"@keyframes proj{i}" in raw and f".proj-{i}" in raw for i in range(8))
        check("11. All 8 project groups have animations", anim_ok)

        bad_amp = bool(re.search(r"&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)", raw))
        check("12. No unescaped ampersands", not bad_amp)

        url_refs = re.findall(r"url\(#([^)]+)\)", raw)
        broken_refs = [u for u in url_refs if u not in ids]
        check("13. No broken XML url(#id) references", len(broken_refs) == 0, str(broken_refs))

    # Determinism check
    h1 = hashlib.sha256(open(SVG_PATH, "rb").read()).hexdigest() if os.path.exists(SVG_PATH) else ""
    write_svg(SVG_PATH)
    h2 = hashlib.sha256(open(SVG_PATH, "rb").read()).hexdigest()
    check("16. Deterministic output (SHA-256 identical)", bool(h1) and h1 == h2, h2[:12])

    readme_txt = open(README_PATH, "r", encoding="utf-8").read() if os.path.exists(README_PATH) else ""
    check("15. README references assets/showcase.svg", "assets/showcase.svg" in readme_txt)

    # Animated WebP Quality & Pipeline Checks (17..22)
    missing_assets = [p["anim_file"] for p in PROJECTS if not os.path.isfile(os.path.join(ANIM_DIR, p["anim_file"]))]
    check("17. All 8 animation assets exist in scripts/animations/", len(missing_assets) == 0, str(missing_assets))

    if len(img_hrefs) == 8:
        all_decoded_ok = True
        dims_ok = True
        frames_ok = True
        duration_ok = True
        loop_meta_ok = True
        motion_ok = True
        seam_ok = True
        stats = []
        for idx, href in enumerate(img_hrefs):
            try:
                b64_part = href.split(",", 1)[1]
                raw_webp = base64.b64decode(b64_part, validate=True)
                info = inspect_animated_webp(raw_webp)
                stats.append(f"0{idx+1}:{info['n_frames']}f/{info['total_ms']}ms/md={info['motion_diff']:.2f}/ld={info['loop_diff']:.2f}")
                if info["size"] != (608, 292):
                    dims_ok = False
                if info["n_frames"] < 72:
                    frames_ok = False
                if not (5500 <= info["total_ms"] <= 6500):
                    duration_ok = False
                if info["loop"] != 0:
                    loop_meta_ok = False
                if info["motion_diff"] < 0.25:
                    motion_ok = False
                if info["loop_diff"] > 8.0:
                    seam_ok = False
            except Exception as exc:
                all_decoded_ok = False
                stats.append(f"0{idx+1}:ERR({exc})")

        check("18. Valid Base64 & WebP decoding for all 8 assets", all_decoded_ok)
        check("19. All 8 animations 608x292 with >=72 frames (~6.0s) & loop=0", dims_ok and frames_ok and duration_ok and loop_meta_ok, "; ".join(stats[:4]))
        check("20. Real frame motion & seamless start/end loop verified", motion_ok and seam_ok, "; ".join(stats[4:]))
        check("21. Total SVG payload < 4.90 MB (fast GitHub delivery)", len(raw.encode("utf-8")) < 4.9 * 1024 * 1024, f"{len(raw.encode('utf-8'))/(1024*1024):.2f} MB")

    failed = 0
    for name, ok, detail in results:
        status = "PASS" if ok else "FAIL"
        if not ok:
            failed += 1
        print(f"[{status}] {name}" + (f" ({detail})" if detail else ""))

    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(run_checks())
