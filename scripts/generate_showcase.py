"""Modular, deterministic SVG generator embedding 8 cinematic animated 3D WebP scenes."""

import base64
import os
import xml.etree.ElementTree as ET
from projects import PROJECTS

SVG_NS = "http://www.w3.org/2000/svg"
ET.register_namespace("", SVG_NS)

SCRIPTS_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(SCRIPTS_DIR)
ANIM_DIR = os.path.join(SCRIPTS_DIR, "animations")

WIDTH = 820
HEIGHT = 320
CYCLE_SECONDS = 48
FONT_SANS = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
FONT_MONO = '"SFMono-Regular", Consolas, "Liberation Mono", monospace'


def el(tag, attrib=None, text=None, parent=None):
    node = ET.Element(f"{{{SVG_NS}}}{tag}", {k: str(v) for k, v in (attrib or {}).items()})
    if text is not None:
        node.text = str(text)
    if parent is not None:
        parent.append(node)
    return node


def generate_animations():
    """CSS keyframe engine for 48s synchronized rotation, HUD telemetry & subtle transitions."""
    n = len(PROJECTS)
    rules = [
        "@keyframes statusPulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }",
        "@keyframes spinSlow { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }",
        "@keyframes dashFlow { 0% { stroke-dashoffset: 48; } 100% { stroke-dashoffset: 0; } }",
        "@keyframes lightTravel { 0% { transform: translateX(0px); opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { transform: translateX(520px); opacity: 0; } }",
        "@keyframes telemSweep { 0% { transform: translateX(0px); } 100% { transform: translateX(126px); } }",
        ".status-dot { animation: statusPulse 2.2s ease-in-out infinite; }",
        ".spin-slow { animation: spinSlow 16s linear infinite; }",
        ".dash-flow { stroke-dasharray: 5 5; animation: dashFlow 2.6s linear infinite; }",
        ".light-travel { animation: lightTravel 4.8s linear infinite; }",
        ".telem-sweep { animation: telemSweep 3.2s ease-in-out infinite alternate; }",
    ]

    for i in range(n):
        start = (i / n) * 100.0
        fade_in = start + 1.00
        fade_out_start = ((i + 1) / n) * 100.0 - 1.00
        end = ((i + 1) / n) * 100.0

        if i == 0:
            rules.append(
                f"@keyframes proj{i} {{ "
                f"0%, {fade_out_start:.2f}% {{ opacity: 1; visibility: visible; transform: translateY(0px); }} "
                f"{end:.2f}%, 99.00% {{ opacity: 0; visibility: hidden; transform: translateY(2px); }} "
                f"100% {{ opacity: 1; visibility: visible; transform: translateY(0px); }} }}"
            )
            rules.append(
                f"@keyframes marker{i} {{ "
                f"0%, {fade_out_start:.2f}% {{ opacity: 1; transform: scaleX(1.35); }} "
                f"{end:.2f}%, 99.00% {{ opacity: 0.25; transform: scaleX(1); }} "
                f"100% {{ opacity: 1; transform: scaleX(1.35); }} }}"
            )
        else:
            rules.append(
                f"@keyframes proj{i} {{ "
                f"0%, {start:.2f}% {{ opacity: 0; visibility: hidden; transform: translateY(2px); }} "
                f"{fade_in:.2f}%, {fade_out_start:.2f}% {{ opacity: 1; visibility: visible; transform: translateY(0px); }} "
                f"{end:.2f}%, 100% {{ opacity: 0; visibility: hidden; transform: translateY(2px); }} }}"
            )
            rules.append(
                f"@keyframes marker{i} {{ "
                f"0%, {start:.2f}% {{ opacity: 0.25; transform: scaleX(1); }} "
                f"{fade_in:.2f}%, {fade_out_start:.2f}% {{ opacity: 1; transform: scaleX(1.35); }} "
                f"{end:.2f}%, 100% {{ opacity: 0.25; transform: scaleX(1); }} }}"
            )

        rules.append(
            f".proj-{i} {{ opacity: {'1' if i == 0 else '0'}; "
            f"animation: proj{i} {CYCLE_SECONDS}s ease-in-out infinite; }}"
        )
        rules.append(
            f".marker-{i} {{ opacity: {'1' if i == 0 else '0.25'}; "
            f"animation: marker{i} {CYCLE_SECONDS}s ease-in-out infinite; }}"
        )

    return "\n".join(rules)


def generate_background(root, defs):
    grid_pat = el("pattern", {"id": "fineGrid", "width": "24", "height": "24", "patternUnits": "userSpaceOnUse"}, parent=defs)
    el("path", {"d": "M 24 0 L 0 0 0 24", "fill": "none", "stroke": "#21262d", "stroke-width": "0.55", "stroke-opacity": "0.45"}, parent=grid_pat)

    for idx, p in enumerate(PROJECTS):
        rg = el("radialGradient", {"id": f"amb{idx}", "cx": "50%", "cy": "50%", "r": "50%"}, parent=defs)
        el("stop", {"offset": "0%", "stop-color": p["accent"], "stop-opacity": "0.16"}, parent=rg)
        el("stop", {"offset": "68%", "stop-color": p["accent"], "stop-opacity": "0.04"}, parent=rg)
        el("stop", {"offset": "100%", "stop-color": p["accent"], "stop-opacity": "0"}, parent=rg)

    el("rect", {"x": "1", "y": "1", "width": "818", "height": "318", "rx": "12", "fill": "#0d1117", "stroke": "#30363d", "stroke-width": "1.2"}, parent=root)
    el("rect", {"x": "1", "y": "1", "width": "818", "height": "318", "rx": "12", "fill": "url(#fineGrid)"}, parent=root)


def generate_header(root):
    hdr = el("g", {"id": "zone-a-header"}, parent=root)
    el("text", {
        "x": "32", "y": "33", "font-family": FONT_SANS, "font-size": "23", "font-weight": "700",
        "letter-spacing": "1", "fill": "#f0f6fc"
    }, text="FAWADULLAH IMRAJ", parent=hdr)

    el("text", {
        "x": "294", "y": "32", "font-family": FONT_MONO, "font-size": "11", "fill": "#8b949e"
    }, text="@Fawadullah15", parent=hdr)

    el("text", {
        "x": "32", "y": "51", "font-family": FONT_SANS, "font-size": "10", "font-weight": "600",
        "letter-spacing": "1.1", "fill": "#58A6FF"
    }, text="AI ENGINEER / AUTOMATION ENGINEER", parent=hdr)

    el("text", {
        "x": "32", "y": "66", "font-family": FONT_MONO, "font-size": "9", "letter-spacing": "0.5", "fill": "#6e7681"
    }, text="QUANTUM AI  ·  BS ARTIFICIAL INTELLIGENCE · UNIVERSITY OF PESHAWAR", parent=hdr)

    el("rect", {"x": "576", "y": "19", "width": "212", "height": "24", "rx": "12", "fill": "#161b22", "stroke": "#30363d", "stroke-width": "1"}, parent=hdr)
    el("circle", {"cx": "591", "cy": "31", "r": "3.5", "fill": "#56D364", "class": "status-dot"}, parent=hdr)
    el("text", {
        "x": "602", "y": "34.5", "font-family": FONT_MONO, "font-size": "9.2", "font-weight": "600",
        "letter-spacing": "0.6", "fill": "#f0f6fc"
    }, text="BUILDING INTELLIGENT SYSTEMS", parent=hdr)

    el("line", {"x1": "24", "y1": "79", "x2": "796", "y2": "79", "stroke": "#21262d", "stroke-width": "1"}, parent=hdr)


def generate_project_information(project, index):
    """Left 340px column (x=32..372) for clear hierarchy without crowding 3D stage."""
    g = el("g", {"id": f"info-{project['id']}"})
    accent = project["accent"]
    idx_label = f"{index + 1:02d} / {len(PROJECTS):02d}"

    # Ambient illumination halo centered behind the right-hand 3D kinetic stage
    el("circle", {"cx": "608", "cy": "170", "r": "178", "fill": f"url(#amb{index})"}, parent=g)

    el("text", {"x": "32", "y": "116", "font-family": FONT_MONO, "font-size": "10.5", "font-weight": "700", "fill": accent}, text=idx_label, parent=g)
    el("text", {"x": "88", "y": "116", "font-family": FONT_MONO, "font-size": "9.5", "letter-spacing": "0.9", "fill": "#6e7681"}, text=project["category"], parent=g)

    el("text", {"x": "32", "y": "148", "font-family": FONT_SANS, "font-size": "19", "font-weight": "700", "letter-spacing": "0.2", "fill": "#f0f6fc"}, text=project["name"], parent=g)
    el("text", {"x": "32", "y": "171", "font-family": FONT_SANS, "font-size": "11", "fill": "#8b949e"}, text=project["description"], parent=g)

    tx = 32
    for tech in project["technologies"]:
        tw = len(tech) * 6.0 + 16
        el("rect", {"x": tx, "y": "191", "width": f"{tw:.0f}", "height": "20", "rx": "4", "fill": "#161b22", "stroke": "#30363d", "stroke-width": "0.9"}, parent=g)
        el("text", {"x": f"{tx + tw / 2:.1f}", "y": "204.5", "text-anchor": "middle", "font-family": FONT_MONO, "font-size": "9", "font-weight": "600", "fill": "#f0f6fc"}, text=tech, parent=g)
        tx += tw + 8

    el("rect", {"x": "32", "y": "230", "width": "192", "height": "3", "rx": "1.5", "fill": "#21262d"}, parent=g)
    prog_w = ((index + 1) / len(PROJECTS)) * 192
    el("rect", {"x": "32", "y": "230", "width": f"{prog_w:.0f}", "height": "3", "rx": "1.5", "fill": accent}, parent=g)
    return g


def generate_project_illustration(project, index):
    """Right 374x180px stage embedding genuine 108-frame animated 3D WebP scene."""
    g = el("g", {"id": f"art-{project['id']}"})
    anim_path = os.path.join(ANIM_DIR, project["anim_file"])
    if not os.path.isfile(anim_path):
        raise FileNotFoundError(f"Missing animated WebP asset: {anim_path}")

    with open(anim_path, "rb") as af:
        b64 = base64.b64encode(af.read()).decode("ascii")

    # Stage coordinates: x=420, y=81, width=374, height=179 (matches 608:292 aspect ratio 2.082)
    el("image", {
        "href": f"data:image/webp;base64,{b64}",
        "x": "420", "y": "81", "width": "374", "height": "179",
        "preserveAspectRatio": "xMidYMid meet",
    }, parent=g)

    # Whisper-subtle corner framing brackets + technical stage caption (no fake CSS motion)
    c = project["accent"]
    for d in [
        "M422,93 L422,83 L432,83",
        "M782,83 L792,83 L792,93",
        "M422,248 L422,258 L432,258",
        "M782,258 L792,258 L792,248",
    ]:
        el("path", {"d": d, "fill": "none", "stroke": c, "stroke-width": "1", "stroke-opacity": "0.48"}, parent=g)

    el("text", {
        "x": "432", "y": "94", "font-family": FONT_MONO, "font-size": "7.5",
        "fill": c, "fill-opacity": "0.82", "letter-spacing": "0.4"
    }, text=project["hud_label"], parent=g)
    return g


def generate_telemetry(root):
    tel = el("g", {"id": "zone-c-telemetry"}, parent=root)
    el("line", {"x1": "24", "y1": "262", "x2": "796", "y2": "262", "stroke": "#21262d", "stroke-width": "1"}, parent=tel)
    el("rect", {"x": "24", "y": "266", "width": "772", "height": "22", "rx": "4", "fill": "#161b22", "stroke": "#21262d", "stroke-width": "0.8"}, parent=tel)

    el("circle", {"cx": "38", "cy": "277", "r": "2.8", "fill": "#56D364", "class": "status-dot"}, parent=tel)
    el("text", {
        "x": "48", "y": "280", "font-family": FONT_MONO, "font-size": "8.8", "fill": "#8b949e"
    }, text="SYSTEM: ONLINE   |   PROJECTS: 08   |   STACK: AI / ML / AUTOMATION   |   STATUS: ACTIVE", parent=tel)

    el("rect", {"x": "548", "y": "275.5", "width": "140", "height": "3", "rx": "1.5", "fill": "#21262d"}, parent=tel)
    el("rect", {"x": "548", "y": "275.5", "width": "14", "height": "3", "rx": "1.5", "fill": "#58A6FF", "class": "telem-sweep"}, parent=tel)

    rot = el("g", {"style": "transform-origin: 708px 277px;", "class": "spin-slow"}, parent=tel)
    el("polygon", {"points": "708,272 713,277 708,282 703,277", "fill": "none", "stroke": "#8b949e", "stroke-width": "1.1"}, parent=rot)

    el("path", {"d": "M726,277 L736,277 L741,272 L746,282 L751,274 L756,277 L784,277", "fill": "none", "stroke": "#58A6FF", "stroke-width": "1.1", "class": "dash-flow"}, parent=tel)


def generate_bottom_signature(root):
    sig = el("g", {"id": "zone-d-signature"}, parent=root)
    el("line", {"x1": "32", "y1": "295", "x2": "564", "y2": "295", "stroke": "#21262d", "stroke-width": "1.5"}, parent=sig)
    el("rect", {"x": "32", "y": "294", "width": "44", "height": "2", "rx": "1", "fill": "#f0f6fc", "class": "light-travel"}, parent=sig)

    mx = 32
    for idx, p in enumerate(PROJECTS):
        el("rect", {
            "x": mx, "y": "302", "width": "18", "height": "4", "rx": "2",
            "fill": p["accent"], "class": f"marker-{idx}", "style": f"transform-origin: {mx}px 304px;"
        }, parent=sig)
        mx += 26

    el("text", {
        "x": "788", "y": "305", "text-anchor": "end", "font-family": FONT_MONO,
        "font-size": "9.5", "font-weight": "600", "letter-spacing": "0.8", "fill": "#6e7681"
    }, text="ENGINEERING THE FUTURE / 2026", parent=sig)


def generate_svg():
    root = el("svg", {
        "width": str(WIDTH), "height": str(HEIGHT),
        "viewBox": f"0 0 {WIDTH} {HEIGHT}", "role": "img",
        "aria-label": "Fawadullah Imraj Kinetic 3D Engineering Showcase",
    })
    defs = el("defs", parent=root)
    el("style", text=generate_animations(), parent=root)

    generate_background(root, defs)
    generate_header(root)

    showcase = el("g", {"id": "zone-b-showcase"}, parent=root)
    for idx, proj in enumerate(PROJECTS):
        grp = el("g", {"class": f"proj-{idx}", "id": f"project-{idx+1:02d}"}, parent=showcase)
        grp.append(generate_project_information(proj, idx))
        grp.append(generate_project_illustration(proj, idx))

    generate_telemetry(root)
    generate_bottom_signature(root)
    return root


def write_svg(output_path):
    root = generate_svg()
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    xml_bytes = ET.tostring(root, encoding="utf-8", xml_declaration=True)
    with open(output_path, "wb") as f:
        f.write(xml_bytes)


if __name__ == "__main__":
    out = os.path.join(ROOT_DIR, "assets", "showcase.svg")
    write_svg(out)
    sz = os.path.getsize(out) / (1024 * 1024)
    print(f"Generated {out} ({sz:.2f} MB)")
