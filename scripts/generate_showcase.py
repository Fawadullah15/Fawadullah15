"""Modular, deterministic SVG generator for Fawadullah15 GitHub profile showcase."""

import os
import xml.etree.ElementTree as ET
from projects import PROJECTS

SVG_NS = "http://www.w3.org/2000/svg"
ET.register_namespace("", SVG_NS)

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
        "@keyframes statusPulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }",
        "@keyframes spinSlow { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }",
        "@keyframes spinReverse { 0% { transform: rotate(360deg); } 100% { transform: rotate(0deg); } }",
        "@keyframes scanX { 0%, 100% { transform: translateX(0px); opacity: 0.2; } 50% { transform: translateX(220px); opacity: 0.9; } }",
        "@keyframes scanY { 0%, 100% { transform: translateY(0px); opacity: 0.25; } 50% { transform: translateY(72px); opacity: 0.9; } }",
        "@keyframes sway { 0%, 100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg); } }",
        "@keyframes cursorMove { 0%, 100% { transform: translate(0px, 0px); } 33% { transform: translate(78px, -18px); } 66% { transform: translate(118px, 24px); } }",
        "@keyframes scaleTilt { 0%, 100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }",
        "@keyframes heatRing { 0% { transform: scale(0.75); opacity: 0.85; } 100% { transform: scale(1.35); opacity: 0; } }",
        "@keyframes barPulse1 { 0%, 100% { transform: scaleY(0.65); } 50% { transform: scaleY(1); } }",
        "@keyframes barPulse2 { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(0.55); } }",
        "@keyframes dashFlow { 0% { stroke-dashoffset: 60; } 100% { stroke-dashoffset: 0; } }",
        "@keyframes lightTravel { 0% { transform: translateX(0px); opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { transform: translateX(520px); opacity: 0; } }",
        "@keyframes telemSweep { 0% { transform: translateX(0px); } 100% { transform: translateX(130px); } }",
        ".status-dot { animation: statusPulse 2.2s ease-in-out infinite; }",
        ".spin-slow { animation: spinSlow 14s linear infinite; }",
        ".spin-rev { animation: spinReverse 10s linear infinite; }",
        ".scan-x { animation: scanX 3.4s ease-in-out infinite; }",
        ".scan-y { animation: scanY 3.0s ease-in-out infinite; }",
        ".sway { animation: sway 3.2s ease-in-out infinite; }",
        ".cursor-move { animation: cursorMove 4.5s ease-in-out infinite; }",
        ".scale-tilt { animation: scaleTilt 4.0s ease-in-out infinite; }",
        ".heat-ring { animation: heatRing 2.6s ease-out infinite; }",
        ".bar-p1 { animation: barPulse1 2.2s ease-in-out infinite; }",
        ".bar-p2 { animation: barPulse2 2.2s ease-in-out infinite; }",
        ".dash-flow { stroke-dasharray: 6 6; animation: dashFlow 2.4s linear infinite; }",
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
                f"{end:.2f}%, 98.95% {{ opacity: 0; visibility: hidden; transform: translateY(4px); }} "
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
                f"0%, {start:.2f}% {{ opacity: 0; visibility: hidden; transform: translateY(4px); }} "
                f"{fade_in:.2f}%, {fade_out_start:.2f}% {{ opacity: 1; visibility: visible; transform: translateY(0px); }} "
                f"{end:.2f}%, 100% {{ opacity: 0; visibility: hidden; transform: translateY(4px); }} }}"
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
    el("path", {"d": "M 24 0 L 0 0 0 24", "fill": "none", "stroke": "#21262d", "stroke-width": "0.6", "stroke-opacity": "0.65"}, parent=grid_pat)

    for idx, p in enumerate(PROJECTS):
        rg = el("radialGradient", {"id": f"amb{idx}", "cx": "50%", "cy": "50%", "r": "50%"}, parent=defs)
        el("stop", {"offset": "0%", "stop-color": p["accent"], "stop-opacity": "0.14"}, parent=rg)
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

    # Upper-right compact status indicator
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

    # Ambient subtle glow on right
    el("circle", {"cx": "650", "cy": "164", "r": "125", "fill": f"url(#amb{index})"}, parent=g)

    # Index & category
    el("text", {"x": "32", "y": "110", "font-family": FONT_MONO, "font-size": "10.5", "font-weight": "700", "fill": accent}, text=idx_label, parent=g)
    el("text", {"x": "88", "y": "110", "font-family": FONT_MONO, "font-size": "9.5", "letter-spacing": "0.9", "fill": "#6e7681"}, text=project["category"], parent=g)

    # Project name & description
    el("text", {"x": "32", "y": "142", "font-family": FONT_SANS, "font-size": "19", "font-weight": "700", "letter-spacing": "0.2", "fill": "#f0f6fc"}, text=project["name"], parent=g)
    el("text", {"x": "32", "y": "164", "font-family": FONT_SANS, "font-size": "11", "fill": "#8b949e"}, text=project["description"], parent=g)

    # Technology tags
    tx = 32
    for tech in project["technologies"]:
        tw = len(tech) * 6.5 + 16
        el("rect", {"x": tx, "y": "182", "width": f"{tw:.0f}", "height": "20", "rx": "4", "fill": "#161b22", "stroke": "#30363d", "stroke-width": "0.9"}, parent=g)
        el("text", {"x": f"{tx + 8}", "y": "195.5", "font-family": FONT_MONO, "font-size": "9", "font-weight": "600", "fill": "#f0f6fc"}, text=tech, parent=g)
        tx += tw + 8

    # Animated progress indicator for this project
    el("rect", {"x": "32", "y": "218", "width": "180", "height": "3", "rx": "1.5", "fill": "#21262d"}, parent=g)
    prog_w = ((index + 1) / len(PROJECTS)) * 180
    el("rect", {"x": "32", "y": "218", "width": f"{prog_w:.0f}", "height": "3", "rx": "1.5", "fill": accent}, parent=g)

    return g


def draw_mechanical_shaft(parent, c):
    # Fine engineering grid
    for gx in range(530, 780, 20):
        el("line", {"x1": gx, "y1": "104", "x2": gx, "y2": "224", "stroke": "#21262d", "stroke-width": "0.6"}, parent=parent)
    for gy in range(114, 224, 20):
        el("line", {"x1": "518", "y1": gy, "x2": "782", "y2": gy, "stroke": "#21262d", "stroke-width": "0.6"}, parent=parent)
    # Bearing blocks
    el("rect", {"x": "558", "y": "132", "width": "28", "height": "64", "rx": "3", "fill": "#161b22", "stroke": c, "stroke-width": "1.4"}, parent=parent)
    el("rect", {"x": "714", "y": "132", "width": "28", "height": "64", "rx": "3", "fill": "#161b22", "stroke": c, "stroke-width": "1.4"}, parent=parent)
    # Central shaft
    el("rect", {"x": "536", "y": "153", "width": "228", "height": "22", "rx": "3", "fill": "#0d1117", "stroke": "#f0f6fc", "stroke-width": "1.3"}, parent=parent)
    el("line", {"x1": "536", "y1": "164", "x2": "764", "y2": "164", "stroke": c, "stroke-width": "0.9", "stroke-dasharray": "4 3"}, parent=parent)
    # Rotating angular indicator
    rot = el("g", {"style": "transform-origin: 650px 164px;", "class": "spin-slow"}, parent=parent)
    el("circle", {"cx": "650", "cy": "164", "r": "24", "fill": "none", "stroke": c, "stroke-width": "1.1", "stroke-dasharray": "5 4"}, parent=rot)
    el("line", {"x1": "650", "y1": "140", "x2": "650", "y2": "188", "stroke": c, "stroke-width": "1"}, parent=rot)
    # Dimension lines & bearing pulse
    el("line", {"x1": "558", "y1": "208", "x2": "742", "y2": "208", "stroke": "#8b949e", "stroke-width": "0.9", "class": "dash-flow"}, parent=parent)
    el("text", {"x": "635", "y": "219", "font-family": FONT_MONO, "font-size": "8", "fill": c}, text="Ø 42.0mm", parent=parent)
    el("circle", {"cx": "572", "cy": "142", "r": "3", "fill": c, "class": "status-dot"}, parent=parent)
    el("circle", {"cx": "728", "cy": "142", "r": "3", "fill": c, "class": "status-dot"}, parent=parent)
    # Blue scanning line
    el("line", {"x1": "532", "y1": "108", "x2": "532", "y2": "220", "stroke": c, "stroke-width": "1.2", "class": "scan-x"}, parent=parent)


def draw_combustion_chamber(parent, c):
    # Stylized chamber frame
    el("rect", {"x": "548", "y": "112", "width": "204", "height": "104", "rx": "14", "fill": "#161b22", "stroke": "#30363d", "stroke-width": "1.2"}, parent=parent)
    el("circle", {"cx": "650", "cy": "164", "r": "40", "fill": "none", "stroke": c, "stroke-width": "1", "stroke-opacity": "0.5"}, parent=parent)
    # Expanding heat rings
    r1 = el("circle", {"cx": "650", "cy": "164", "r": "26", "fill": "none", "stroke": c, "stroke-width": "1.2", "style": "transform-origin: 650px 164px;", "class": "heat-ring"}, parent=parent)
    # Central flame geometry
    flame = el("g", {"style": "transform-origin: 650px 180px;", "class": "sway"}, parent=parent)
    el("path", {"d": "M650,132 C666,150 672,170 662,186 C656,193 644,193 638,186 C628,170 634,150 650,132 Z", "fill": c, "fill-opacity": "0.28", "stroke": c, "stroke-width": "1.6"}, parent=flame)
    el("path", {"d": "M650,150 C658,160 660,173 650,182 C640,173 642,160 650,150 Z", "fill": "#f0f6fc", "fill-opacity": "0.85"}, parent=flame)
    # Orbital particle trajectories
    orb = el("g", {"style": "transform-origin: 650px 164px;", "class": "spin-slow"}, parent=parent)
    el("ellipse", {"cx": "650", "cy": "164", "rx": "62", "ry": "22", "fill": "none", "stroke": "#8b949e", "stroke-width": "0.8", "stroke-dasharray": "3 3"}, parent=orb)
    el("circle", {"cx": "712", "cy": "164", "r": "3", "fill": c}, parent=orb)
    el("circle", {"cx": "588", "cy": "164", "r": "2.5", "fill": "#f0f6fc"}, parent=orb)
    el("text", {"x": "558", "y": "126", "font-family": FONT_MONO, "font-size": "8", "fill": c}, text="0g · 1420K", parent=parent)
    el("circle", {"cx": "738", "cy": "123", "r": "2.8", "fill": c, "class": "status-dot"}, parent=parent)


def draw_crop_rotation_field(parent, c):
    # Isometric field & soil cross-section
    el("polygon", {"points": "650,114 762,150 650,188 538,150", "fill": "#161b22", "stroke": c, "stroke-width": "1.2"}, parent=parent)
    el("polygon", {"points": "538,150 650,188 650,210 538,172", "fill": "#0d1117", "stroke": "#30363d", "stroke-width": "1"}, parent=parent)
    el("polygon", {"points": "762,150 650,188 650,210 762,172", "fill": "#161b22", "stroke": "#30363d", "stroke-width": "1"}, parent=parent)
    # Three distinct crop rows & swaying stems
    for rx, ry in [(610, 146), (650, 152), (690, 146)]:
        st = el("g", {"style": f"transform-origin: {rx}px {ry}px;", "class": "sway"}, parent=parent)
        el("line", {"x1": rx, "y1": ry, "x2": rx, "y2": ry - 22, "stroke": c, "stroke-width": "1.6"}, parent=st)
        el("circle", {"cx": rx - 5, "cy": ry - 14, "r": "3", "fill": c, "fill-opacity": "0.7"}, parent=st)
        el("circle", {"cx": rx + 5, "cy": ry - 18, "r": "3", "fill": "#f0f6fc", "fill-opacity": "0.7"}, parent=st)
        # Root structures
        el("path", {"d": f"M{rx},{ry+18} L{rx-6},{ry+32} M{rx},{ry+18} L{rx+6},{ry+30}", "stroke": "#6e7681", "stroke-width": "0.9"}, parent=parent)
    # Circular crop-rotation indicator
    rot = el("g", {"style": "transform-origin: 742px 128px;", "class": "spin-slow"}, parent=parent)
    el("circle", {"cx": "742", "cy": "128", "r": "14", "fill": "none", "stroke": c, "stroke-width": "1.3", "stroke-dasharray": "16 6"}, parent=rot)
    el("circle", {"cx": "650", "cy": "198", "r": "2.6", "fill": c, "class": "status-dot"}, parent=parent)
    el("line", {"x1": "540", "y1": "114", "x2": "540", "y2": "210", "stroke": c, "stroke-width": "1", "class": "scan-x"}, parent=parent)


def draw_desktop_intelligence(parent, c):
    # Minimal desktop monitor
    el("rect", {"x": "542", "y": "110", "width": "216", "height": "98", "rx": "6", "fill": "#161b22", "stroke": "#30363d", "stroke-width": "1.4"}, parent=parent)
    el("line", {"x1": "650", "y1": "208", "x2": "650", "y2": "220", "stroke": "#8b949e", "stroke-width": "2"}, parent=parent)
    el("line", {"x1": "626", "y1": "220", "x2": "674", "y2": "220", "stroke": "#8b949e", "stroke-width": "2"}, parent=parent)
    # Floating app windows
    el("rect", {"x": "554", "y": "122", "width": "86", "height": "52", "rx": "4", "fill": "#0d1117", "stroke": c, "stroke-width": "1.1"}, parent=parent)
    el("rect", {"x": "660", "y": "134", "width": "84", "height": "58", "rx": "4", "fill": "#0d1117", "stroke": "#8b949e", "stroke-width": "1"}, parent=parent)
    # Connection lines & automation nodes
    el("path", {"d": "M640,148 L660,156", "stroke": c, "stroke-width": "1.2", "class": "dash-flow"}, parent=parent)
    el("circle", {"cx": "572", "cy": "148", "r": "3.5", "fill": c, "class": "status-dot"}, parent=parent)
    el("circle", {"cx": "680", "cy": "162", "r": "3.5", "fill": c, "class": "status-dot"}, parent=parent)
    # Moving cursor
    cur = el("g", {"class": "cursor-move"}, parent=parent)
    el("polygon", {"points": "564,158 564,174 570,170 576,176", "fill": "#f0f6fc", "stroke": c, "stroke-width": "1"}, parent=cur)


def draw_legal_suite(parent, c):
    # Geometric document stack
    el("rect", {"x": "548", "y": "124", "width": "86", "height": "92", "rx": "4", "fill": "#0d1117", "stroke": "#30363d", "stroke-width": "1.1"}, parent=parent)
    el("rect", {"x": "556", "y": "116", "width": "86", "height": "92", "rx": "4", "fill": "#161b22", "stroke": c, "stroke-width": "1.2"}, parent=parent)
    for ly in (134, 148, 162, 176):
        el("line", {"x1": "568", "y1": ly, "x2": "628", "y2": ly, "stroke": "#6e7681", "stroke-width": "1.4"}, parent=parent)
    # Vertical verification scan line
    el("line", {"x1": "562", "y1": "124", "x2": "636", "y2": "124", "stroke": c, "stroke-width": "1.5", "class": "scan-y"}, parent=parent)
    # Vector scales of justice
    el("line", {"x1": "710", "y1": "122", "x2": "710", "y2": "204", "stroke": "#f0f6fc", "stroke-width": "1.6"}, parent=parent)
    el("line", {"x1": "692", "y1": "204", "x2": "728", "y2": "204", "stroke": "#f0f6fc", "stroke-width": "1.6"}, parent=parent)
    beam = el("g", {"style": "transform-origin: 710px 136px;", "class": "scale-tilt"}, parent=parent)
    el("line", {"x1": "676", "y1": "136", "x2": "744", "y2": "136", "stroke": c, "stroke-width": "1.6"}, parent=beam)
    el("polygon", {"points": "676,136 664,164 688,164", "fill": "none", "stroke": c, "stroke-width": "1.2"}, parent=beam)
    el("polygon", {"points": "744,136 732,164 756,164", "fill": "none", "stroke": c, "stroke-width": "1.2"}, parent=beam)
    el("circle", {"cx": "710", "cy": "120", "r": "4", "fill": c, "class": "status-dot"}, parent=parent)


def draw_quantum_structure(parent, c):
    # Orbital rotating rings
    r1 = el("g", {"style": "transform-origin: 650px 164px;", "class": "spin-slow"}, parent=parent)
    el("ellipse", {"cx": "650", "cy": "164", "rx": "74", "ry": "26", "fill": "none", "stroke": c, "stroke-width": "1.2"}, parent=r1)
    el("circle", {"cx": "724", "cy": "164", "r": "3.2", "fill": "#f0f6fc"}, parent=r1)
    r2 = el("g", {"style": "transform-origin: 650px 164px;", "class": "spin-rev"}, parent=parent)
    el("ellipse", {"cx": "650", "cy": "164", "rx": "26", "ry": "60", "fill": "none", "stroke": "#8b949e", "stroke-width": "1.1"}, parent=r2)
    el("circle", {"cx": "650", "cy": "104", "r": "3", "fill": c}, parent=r2)
    # 3D geometric lattice & central pulsing node
    el("polygon", {"points": "650,126 686,164 650,202 614,164", "fill": c, "fill-opacity": "0.12", "stroke": c, "stroke-width": "1.4", "class": "dash-flow"}, parent=parent)
    el("circle", {"cx": "650", "cy": "164", "r": "8", "fill": c, "class": "status-dot"}, parent=parent)
    el("circle", {"cx": "650", "cy": "164", "r": "3", "fill": "#ffffff"}, parent=parent)


def draw_pos_analytics(parent, c):
    # POS terminal + bar chart + database cylinder
    el("rect", {"x": "538", "y": "124", "width": "66", "height": "78", "rx": "5", "fill": "#161b22", "stroke": c, "stroke-width": "1.3"}, parent=parent)
    el("rect", {"x": "548", "y": "134", "width": "46", "height": "22", "rx": "2", "fill": "#0d1117", "stroke": "#30363d", "stroke-width": "1"}, parent=parent)
    el("text", {"x": "554", "y": "149", "font-family": FONT_MONO, "font-size": "9", "fill": c}, text="POS OK", parent=parent)
    # Analytics bars
    el("rect", {"x": "622", "y": "160", "width": "12", "height": "42", "rx": "2", "fill": c, "style": "transform-origin: 628px 202px;", "class": "bar-p1"}, parent=parent)
    el("rect", {"x": "640", "y": "142", "width": "12", "height": "60", "rx": "2", "fill": "#f0f6fc", "style": "transform-origin: 646px 202px;", "class": "bar-p2"}, parent=parent)
    el("rect", {"x": "658", "y": "150", "width": "12", "height": "52", "rx": "2", "fill": c, "style": "transform-origin: 664px 202px;", "class": "bar-p1"}, parent=parent)
    # Database cylinder
    el("ellipse", {"cx": "734", "cy": "138", "rx": "26", "ry": "8", "fill": "#161b22", "stroke": c, "stroke-width": "1.3"}, parent=parent)
    el("path", {"d": "M708,138 L708,190 A26,8 0 0,0 760,190 L760,138", "fill": "#161b22", "stroke": c, "stroke-width": "1.3"}, parent=parent)
    el("line", {"x1": "604", "y1": "164", "x2": "708", "y2": "164", "stroke": c, "stroke-width": "1.1", "class": "dash-flow"}, parent=parent)
    el("circle", {"cx": "734", "cy": "164", "r": "3.5", "fill": c, "class": "status-dot"}, parent=parent)


def draw_knowledge_network(parent, c):
    # Central AI knowledge node + connected opportunity nodes
    nodes = [(566, 130), (734, 130), (558, 194), (742, 194), (650, 118)]
    for nx, ny in nodes:
        el("line", {"x1": "650", "y1": "164", "x2": nx, "y2": ny, "stroke": c, "stroke-width": "1.1", "class": "dash-flow"}, parent=parent)
        el("circle", {"cx": nx, "cy": ny, "r": "7", "fill": "#161b22", "stroke": c, "stroke-width": "1.3"}, parent=parent)
        el("circle", {"cx": nx, "cy": ny, "r": "2.5", "fill": "#f0f6fc", "class": "status-dot"}, parent=parent)
    # Central node
    el("circle", {"cx": "650", "cy": "164", "r": "18", "fill": "#161b22", "stroke": c, "stroke-width": "1.8"}, parent=parent)
    el("circle", {"cx": "650", "cy": "164", "r": "6", "fill": c, "class": "status-dot"}, parent=parent)
    # Search indicator ring
    sr = el("g", {"style": "transform-origin: 650px 164px;", "class": "spin-slow"}, parent=parent)
    el("circle", {"cx": "650", "cy": "164", "r": "32", "fill": "none", "stroke": "#8b949e", "stroke-width": "0.9", "stroke-dasharray": "8 6"}, parent=sr)
    el("text", {"x": "584", "y": "214", "font-family": FONT_MONO, "font-size": "8", "fill": "#8b949e"}, text="EN · UR · PS · MULTILINGUAL", parent=parent)


ILLUSTRATORS = {
    "mechanical_shaft": draw_mechanical_shaft,
    "combustion_chamber": draw_combustion_chamber,
    "crop_rotation_field": draw_crop_rotation_field,
    "desktop_intelligence": draw_desktop_intelligence,
    "legal_suite": draw_legal_suite,
    "quantum_structure": draw_quantum_structure,
    "pos_analytics": draw_pos_analytics,
    "knowledge_network": draw_knowledge_network,
}


def generate_project_illustration(project, index):
    g = el("g", {"id": f"art-{project['id']}"})
    # Clean technical viewport frame (270 x 125px)
    el("rect", {"x": "516", "y": "102", "width": "270", "height": "125", "rx": "8", "fill": "#0d1117", "stroke": "#21262d", "stroke-width": "1"}, parent=g)
    ILLUSTRATORS[project["illustration"]](g, project["accent"])
    return g


def generate_telemetry(root):
    tel = el("g", {"id": "zone-c-telemetry"}, parent=root)
    el("line", {"x1": "24", "y1": "246", "x2": "796", "y2": "246", "stroke": "#21262d", "stroke-width": "1"}, parent=tel)
    el("rect", {"x": "24", "y": "252", "width": "772", "height": "26", "rx": "4", "fill": "#161b22", "stroke": "#21262d", "stroke-width": "0.8"}, parent=tel)

    # Pulsing dot + labels
    el("circle", {"cx": "38", "cy": "265", "r": "3", "fill": "#56D364", "class": "status-dot"}, parent=tel)
    el("text", {"x": "48", "y": "268", "font-family": FONT_MONO, "font-size": "9", "fill": "#8b949e"}, text="SYSTEM: ONLINE   |   PROJECTS: 08   |   STACK: AI / ML / AUTOMATION   |   STATUS: ACTIVE", parent=tel)

    # Moving telemetry bar
    el("rect", {"x": "548", "y": "263.5", "width": "140", "height": "3", "rx": "1.5", "fill": "#21262d"}, parent=tel)
    el("rect", {"x": "548", "y": "263.5", "width": "14", "height": "3", "rx": "1.5", "fill": "#58A6FF", "class": "telem-sweep"}, parent=tel)

    # Rotating tiny geometric marker
    rot = el("g", {"style": "transform-origin: 708px 265px;", "class": "spin-slow"}, parent=tel)
    el("polygon", {"points": "708,260 713,265 708,270 703,265", "fill": "none", "stroke": "#8b949e", "stroke-width": "1.1"}, parent=rot)

    # Subtle signal trace
    el("path", {"d": "M726,265 L736,265 L741,259 L746,271 L751,262 L756,265 L784,265", "fill": "none", "stroke": "#58A6FF", "stroke-width": "1.1", "class": "dash-flow"}, parent=tel)


def generate_bottom_signature(root):
    sig = el("g", {"id": "zone-d-signature"}, parent=root)
    # Thin horizontal segmented line + traveling light
    el("line", {"x1": "32", "y1": "294", "x2": "564", "y2": "294", "stroke": "#21262d", "stroke-width": "1.5"}, parent=sig)
    el("rect", {"x": "32", "y": "293", "width": "44", "height": "2", "rx": "1", "fill": "#f0f6fc", "class": "light-travel"}, parent=sig)

    # 8 project markers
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
        "aria-label": "Fawadullah Imraj Animated Engineering Showcase",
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
    out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "showcase.svg")
    write_svg(out)
    print("Generated:", out)
