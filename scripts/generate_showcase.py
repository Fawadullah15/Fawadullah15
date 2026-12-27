"""Modular, deterministic SVG generator embedding 3x 3D renders + live CAD/HUD overlays."""

import base64
import os
import xml.etree.ElementTree as ET
from projects import PROJECTS

SVG_NS = "http://www.w3.org/2000/svg"
ET.register_namespace("", SVG_NS)

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RENDERS_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "renders")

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
    n = len(PROJECTS)
    rules = [
        "@keyframes statusPulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }",
        "@keyframes floatSoft { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-2.5px); } }",
        "@keyframes spinSlow { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }",
        "@keyframes scanX { 0%, 100% { transform: translateX(0px); opacity: 0.15; } 50% { transform: translateX(276px); opacity: 0.75; } }",
        "@keyframes scanY { 0%, 100% { transform: translateY(0px); opacity: 0.15; } 50% { transform: translateY(112px); opacity: 0.75; } }",
        "@keyframes heatRing { 0% { transform: scale(0.75); opacity: 0.75; } 100% { transform: scale(1.45); opacity: 0; } }",
        "@keyframes dashFlow { 0% { stroke-dashoffset: 48; } 100% { stroke-dashoffset: 0; } }",
        "@keyframes lightTravel { 0% { transform: translateX(0px); opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { transform: translateX(520px); opacity: 0; } }",
        "@keyframes telemSweep { 0% { transform: translateX(0px); } 100% { transform: translateX(126px); } }",
        ".status-dot { animation: statusPulse 2.2s ease-in-out infinite; }",
        ".float-soft { animation: floatSoft 4.2s ease-in-out infinite; }",
        ".spin-slow { animation: spinSlow 16s linear infinite; }",
        ".scan-x { animation: scanX 3.8s ease-in-out infinite; }",
        ".scan-y { animation: scanY 3.4s ease-in-out infinite; }",
        ".heat-ring { animation: heatRing 2.8s ease-out infinite; }",
        ".dash-flow { stroke-dasharray: 5 5; animation: dashFlow 2.6s linear infinite; }",
        ".light-travel { animation: lightTravel 4.8s linear infinite; }",
        ".telem-sweep { animation: telemSweep 3.2s ease-in-out infinite alternate; }",
    ]

    for i in range(n):
        start = (i / n) * 100.0
        fade_in = start + 1.05
        fade_out_start = ((i + 1) / n) * 100.0 - 1.05
        end = ((i + 1) / n) * 100.0

        if i == 0:
            rules.append(
                f"@keyframes proj{i} {{ "
                f"0%, {fade_out_start:.2f}% {{ opacity: 1; visibility: visible; transform: translateY(0px); }} "
                f"{end:.2f}%, 98.95% {{ opacity: 0; visibility: hidden; transform: translateY(3px); }} "
                f"100% {{ opacity: 1; visibility: visible; transform: translateY(0px); }} }}"
            )
            rules.append(
                f"@keyframes marker{i} {{ "
                f"0%, {fade_out_start:.2f}% {{ opacity: 1; transform: scaleX(1.3); }} "
                f"{end:.2f}%, 98.95% {{ opacity: 0.25; transform: scaleX(1); }} "
                f"100% {{ opacity: 1; transform: scaleX(1.3); }} }}"
            )
        else:
            rules.append(
                f"@keyframes proj{i} {{ "
                f"0%, {start:.2f}% {{ opacity: 0; visibility: hidden; transform: translateY(3px); }} "
                f"{fade_in:.2f}%, {fade_out_start:.2f}% {{ opacity: 1; visibility: visible; transform: translateY(0px); }} "
                f"{end:.2f}%, 100% {{ opacity: 0; visibility: hidden; transform: translateY(3px); }} }}"
            )
            rules.append(
                f"@keyframes marker{i} {{ "
                f"0%, {start:.2f}% {{ opacity: 0.25; transform: scaleX(1); }} "
                f"{fade_in:.2f}%, {fade_out_start:.2f}% {{ opacity: 1; transform: scaleX(1.3); }} "
                f"{end:.2f}%, 100% {{ opacity: 0.25; transform: scaleX(1); }} }}"
            )

        rules.append(f".proj-{i} {{ opacity: {'1' if i == 0 else '0'}; animation: proj{i} {CYCLE_SECONDS}s ease-in-out infinite; }}")
        rules.append(f".marker-{i} {{ opacity: {'1' if i == 0 else '0.25'}; animation: marker{i} {CYCLE_SECONDS}s ease-in-out infinite; }}")

    return "\n".join(rules)


def generate_background(root, defs):
    grid_pat = el("pattern", {"id": "fineGrid", "width": "24", "height": "24", "patternUnits": "userSpaceOnUse"}, parent=defs)
    el("path", {"d": "M 24 0 L 0 0 0 24", "fill": "none", "stroke": "#21262d", "stroke-width": "0.55", "stroke-opacity": "0.55"}, parent=grid_pat)

    for idx, p in enumerate(PROJECTS):
        rg = el("radialGradient", {"id": f"amb{idx}", "cx": "50%", "cy": "50%", "r": "50%"}, parent=defs)
        el("stop", {"offset": "0%", "stop-color": p["accent"], "stop-opacity": "0.18"}, parent=rg)
        el("stop", {"offset": "70%", "stop-color": p["accent"], "stop-opacity": "0.04"}, parent=rg)
        el("stop", {"offset": "100%", "stop-color": p["accent"], "stop-opacity": "0"}, parent=rg)

    el("rect", {"x": "1", "y": "1", "width": "818", "height": "318", "rx": "12", "fill": "#0d1117", "stroke": "#30363d", "stroke-width": "1.2"}, parent=root)
    el("rect", {"x": "1", "y": "1", "width": "818", "height": "318", "rx": "12", "fill": "url(#fineGrid)"}, parent=root)


def generate_header(root):
    hdr = el("g", {"id": "zone-a-header"}, parent=root)
    el("text", {
        "x": "32", "y": "34", "font-family": FONT_SANS, "font-size": "23", "font-weight": "700",
        "letter-spacing": "1", "fill": "#f0f6fc"
    }, text="FAWADULLAH IMRAJ", parent=hdr)

    el("text", {
        "x": "294", "y": "33", "font-family": FONT_MONO, "font-size": "11", "fill": "#8b949e"
    }, text="@Fawadullah15", parent=hdr)

    el("text", {
        "x": "32", "y": "53", "font-family": FONT_SANS, "font-size": "10", "font-weight": "600",
        "letter-spacing": "1.1", "fill": "#58A6FF"
    }, text="AI ENGINEER / AUTOMATION ENGINEER", parent=hdr)

    el("text", {
        "x": "32", "y": "69", "font-family": FONT_MONO, "font-size": "9", "letter-spacing": "0.5", "fill": "#6e7681"
    }, text="QUANTUM AI  ·  BS ARTIFICIAL INTELLIGENCE · UNIVERSITY OF PESHAWAR", parent=hdr)

    el("rect", {"x": "576", "y": "20", "width": "212", "height": "24", "rx": "12", "fill": "#161b22", "stroke": "#30363d", "stroke-width": "1"}, parent=hdr)
    el("circle", {"cx": "591", "cy": "32", "r": "3.5", "fill": "#56D364", "class": "status-dot"}, parent=hdr)
    el("text", {
        "x": "602", "y": "35.5", "font-family": FONT_MONO, "font-size": "9.2", "font-weight": "600",
        "letter-spacing": "0.6", "fill": "#f0f6fc"
    }, text="BUILDING INTELLIGENT SYSTEMS", parent=hdr)

    el("line", {"x1": "24", "y1": "84", "x2": "796", "y2": "84", "stroke": "#21262d", "stroke-width": "1"}, parent=hdr)


def generate_project_information(project, index):
    g = el("g", {"id": f"info-{project['id']}"})
    accent = project["accent"]
    idx_label = f"{index + 1:02d} / {len(PROJECTS):02d}"

    el("circle", {"cx": "635", "cy": "166", "r": "145", "fill": f"url(#amb{index})"}, parent=g)

    el("text", {"x": "32", "y": "112", "font-family": FONT_MONO, "font-size": "10.5", "font-weight": "700", "fill": accent}, text=idx_label, parent=g)
    el("text", {"x": "88", "y": "112", "font-family": FONT_MONO, "font-size": "9.5", "letter-spacing": "0.9", "fill": "#6e7681"}, text=project["category"], parent=g)

    el("text", {"x": "32", "y": "144", "font-family": FONT_SANS, "font-size": "19", "font-weight": "700", "letter-spacing": "0.2", "fill": "#f0f6fc"}, text=project["name"], parent=g)
    el("text", {"x": "32", "y": "166", "font-family": FONT_SANS, "font-size": "11", "fill": "#8b949e"}, text=project["description"], parent=g)

    tx = 32
    for tech in project["technologies"]:
        tw = len(tech) * 6.0 + 16
        el("rect", {"x": tx, "y": "184", "width": f"{tw:.0f}", "height": "20", "rx": "4", "fill": "#161b22", "stroke": "#30363d", "stroke-width": "0.9"}, parent=g)
        el("text", {"x": f"{tx + tw / 2:.1f}", "y": "197.5", "text-anchor": "middle", "font-family": FONT_MONO, "font-size": "9", "font-weight": "600", "fill": "#f0f6fc"}, text=tech, parent=g)
        tx += tw + 8

    el("rect", {"x": "32", "y": "220", "width": "180", "height": "3", "rx": "1.5", "fill": "#21262d"}, parent=g)
    prog_w = ((index + 1) / len(PROJECTS)) * 180
    el("rect", {"x": "32", "y": "220", "width": f"{prog_w:.0f}", "height": "3", "rx": "1.5", "fill": accent}, parent=g)
    return g


def add_hud_overlay(parent, project):
    c = project["accent"]
    kind = project["overlay"]
    # Subtle corner registration brackets on the 3D stage (x=482..786, y=93..239)
    for path_d in [
        "M486,105 L486,96 L495,96",
        "M773,96 L782,96 L782,105",
        "M486,227 L486,236 L495,236",
        "M773,236 L782,236 L782,227",
    ]:
        el("path", {"d": path_d, "fill": "none", "stroke": c, "stroke-width": "1", "stroke-opacity": "0.55"}, parent=parent)

    if kind == "cad_shaft":
        el("line", {"x1": "496", "y1": "104", "x2": "496", "y2": "228", "stroke": c, "stroke-width": "1", "stroke-opacity": "0.7", "class": "scan-x"}, parent=parent)
        el("text", {"x": "494", "y": "231", "font-family": FONT_MONO, "font-size": "7.5", "fill": c, "fill-opacity": "0.85"}, text="AISI 4140 · Ø42.0mm · ISO H7", parent=parent)
    elif kind == "combustion":
        el("circle", {"cx": "634", "cy": "166", "r": "26", "fill": "none", "stroke": c, "stroke-width": "1", "style": "transform-origin: 634px 166px;", "class": "heat-ring"}, parent=parent)
        el("text", {"x": "494", "y": "231", "font-family": FONT_MONO, "font-size": "7.5", "fill": c, "fill-opacity": "0.85"}, text="0g DROPLET · 1420K QUARTZ", parent=parent)
    elif kind == "agritech":
        el("line", {"x1": "496", "y1": "104", "x2": "496", "y2": "228", "stroke": c, "stroke-width": "1", "stroke-opacity": "0.65", "class": "scan-x"}, parent=parent)
        el("text", {"x": "494", "y": "231", "font-family": FONT_MONO, "font-size": "7.5", "fill": c, "fill-opacity": "0.85"}, text="NPK TELEMETRY · 3-STRATA SOIL", parent=parent)
    elif kind == "desktop":
        el("circle", {"cx": "770", "cy": "108", "r": "2.6", "fill": c, "class": "status-dot"}, parent=parent)
        el("text", {"x": "494", "y": "231", "font-family": FONT_MONO, "font-size": "7.5", "fill": c, "fill-opacity": "0.85"}, text="WIN32 CTYPES · PLAYWRIGHT AGENT", parent=parent)
    elif kind == "legal":
        el("line", {"x1": "498", "y1": "110", "x2": "770", "y2": "110", "stroke": c, "stroke-width": "1", "stroke-opacity": "0.65", "class": "scan-y"}, parent=parent)
        el("text", {"x": "494", "y": "231", "font-family": FONT_MONO, "font-size": "7.5", "fill": c, "fill-opacity": "0.85"}, text="OCR VERIFIED · DEEPSEEK LEGAL", parent=parent)
    elif kind == "quantum":
        rot = el("g", {"style": "transform-origin: 634px 166px;", "class": "spin-slow"}, parent=parent)
        el("circle", {"cx": "634", "cy": "166", "r": "62", "fill": "none", "stroke": c, "stroke-width": "0.8", "stroke-opacity": "0.45", "stroke-dasharray": "4 8"}, parent=rot)
        el("text", {"x": "494", "y": "231", "font-family": FONT_MONO, "font-size": "7.5", "fill": c, "fill-opacity": "0.85"}, text="OPTICAL CORE · MULTI-AGENT", parent=parent)
    elif kind == "pos":
        el("circle", {"cx": "770", "cy": "108", "r": "2.6", "fill": c, "class": "status-dot"}, parent=parent)
        el("text", {"x": "494", "y": "231", "font-family": FONT_MONO, "font-size": "7.5", "fill": c, "fill-opacity": "0.85"}, text="OFFLINE POS · SQLITE SYNC", parent=parent)
    elif kind == "global":
        rot = el("g", {"style": "transform-origin: 634px 166px;", "class": "spin-slow"}, parent=parent)
        el("circle", {"cx": "634", "cy": "166", "r": "58", "fill": "none", "stroke": c, "stroke-width": "0.8", "stroke-opacity": "0.45", "stroke-dasharray": "6 6"}, parent=rot)
        el("text", {"x": "494", "y": "231", "font-family": FONT_MONO, "font-size": "7.5", "fill": c, "fill-opacity": "0.85"}, text="EN · UR · PS · OPPORTUNITY GRAPH", parent=parent)


def generate_project_illustration(project, index):
    g = el("g", {"id": f"art-{project['id']}"})
    render_path = os.path.join(RENDERS_DIR, project["render_file"])
    with open(render_path, "rb") as rf:
        b64 = base64.b64encode(rf.read()).decode("ascii")

    # 304 x 146 display box (backed by 912 x 438 3x WebP render)
    img_wrap = el("g", {"class": "float-soft"}, parent=g)
    el("image", {
        "href": f"data:image/webp;base64,{b64}",
        "x": "482", "y": "93", "width": "304", "height": "146",
        "preserveAspectRatio": "xMidYMid meet",
    }, parent=img_wrap)

    add_hud_overlay(g, project)
    return g


def generate_telemetry(root):
    tel = el("g", {"id": "zone-c-telemetry"}, parent=root)
    el("line", {"x1": "24", "y1": "246", "x2": "796", "y2": "246", "stroke": "#21262d", "stroke-width": "1"}, parent=tel)
    el("rect", {"x": "24", "y": "252", "width": "772", "height": "26", "rx": "4", "fill": "#161b22", "stroke": "#21262d", "stroke-width": "0.8"}, parent=tel)

    el("circle", {"cx": "38", "cy": "265", "r": "3", "fill": "#56D364", "class": "status-dot"}, parent=tel)
    el("text", {"x": "48", "y": "268", "font-family": FONT_MONO, "font-size": "9", "fill": "#8b949e"}, text="SYSTEM: ONLINE   |   PROJECTS: 08   |   STACK: AI / ML / AUTOMATION   |   STATUS: ACTIVE", parent=tel)

    el("rect", {"x": "548", "y": "263.5", "width": "140", "height": "3", "rx": "1.5", "fill": "#21262d"}, parent=tel)
    el("rect", {"x": "548", "y": "263.5", "width": "14", "height": "3", "rx": "1.5", "fill": "#58A6FF", "class": "telem-sweep"}, parent=tel)

    rot = el("g", {"style": "transform-origin: 708px 265px;", "class": "spin-slow"}, parent=tel)
    el("polygon", {"points": "708,260 713,265 708,270 703,265", "fill": "none", "stroke": "#8b949e", "stroke-width": "1.1"}, parent=rot)

    el("path", {"d": "M726,265 L736,265 L741,259 L746,271 L751,262 L756,265 L784,265", "fill": "none", "stroke": "#58A6FF", "stroke-width": "1.1", "class": "dash-flow"}, parent=tel)


def generate_bottom_signature(root):
    sig = el("g", {"id": "zone-d-signature"}, parent=root)
    el("line", {"x1": "32", "y1": "294", "x2": "564", "y2": "294", "stroke": "#21262d", "stroke-width": "1.5"}, parent=sig)
    el("rect", {"x": "32", "y": "293", "width": "44", "height": "2", "rx": "1", "fill": "#f0f6fc", "class": "light-travel"}, parent=sig)

    mx = 32
    for idx, p in enumerate(PROJECTS):
        el("rect", {
            "x": mx, "y": "301", "width": "18", "height": "4", "rx": "2",
            "fill": p["accent"], "class": f"marker-{idx}", "style": f"transform-origin: {mx}px 303px;"
        }, parent=sig)
        mx += 26

    el("text", {
        "x": "788", "y": "304", "text-anchor": "end", "font-family": FONT_MONO,
        "font-size": "9.5", "font-weight": "600", "letter-spacing": "0.8", "fill": "#6e7681"
    }, text="ENGINEERING THE FUTURE / 2026", parent=sig)


def generate_svg():
    root = el("svg", {
        "width": str(WIDTH), "height": str(HEIGHT),
        "viewBox": f"0 0 {WIDTH} {HEIGHT}", "role": "img",
        "aria-label": "Fawadullah Imraj Animated 3D Engineering Showcase",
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
    ET.indent(root, space="  ")
    xml_bytes = ET.tostring(root, encoding="utf-8", xml_declaration=False)
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    with open(output_path, "wb") as f:
        f.write(xml_bytes + b"\n")
    return output_path


if __name__ == "__main__":
    out = os.path.join(ROOT_DIR, "assets", "showcase.svg")
    write_svg(out)
    print("Generated:", out, f"({os.path.getsize(out)/1024:.1f} KB)")
