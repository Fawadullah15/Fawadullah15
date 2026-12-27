import os, html

OUT_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "showcase-carousel.svg")

SLIDES = [
    {
        "title": "mech-copilot",
        "subtitle": "Deterministic CAD & engineering copilot (NYLP AI Hackathon 2026)",
        "tag": "AI · CAD/CAE · PYTHON",
        "accent": "#38bdf8",
        "accent2": "#0284c7",
        "icon": '<path d="M-14,-8 L14,-8 M-14,0 L14,0 M-14,8 L8,8" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/><circle cx="13" cy="8" r="3" fill="#ffffff"/>',
    },
    {
        "title": "FlameLens-AI",
        "subtitle": "Microgravity combustion intelligence (NASA Space Apps 2026)",
        "tag": "FASTAPI · REACT · SCIENTIFIC AI",
        "accent": "#f97316",
        "accent2": "#ea580c",
        "icon": '<path d="M0,-15 C8,-6 12,2 8,10 C5,15 -5,15 -8,10 C-12,2 -6,-5 0,-15 Z" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linejoin="round"/><path d="M0,-4 C4,2 4,7 0,10 C-4,7 -4,2 0,-4 Z" fill="#ffffff"/>',
    },
    {
        "title": "croprotation-",
        "subtitle": "AI crop rotation & soil intelligence for Pakistani farmers",
        "tag": "GEMINI AI · LEAFLET · REACT 19",
        "accent": "#22c55e",
        "accent2": "#16a34a",
        "icon": '<path d="M-10,12 C-10,-2 0,-12 12,-12 C12,0 2,12 -10,12 Z" fill="none" stroke="#ffffff" stroke-width="2.8"/><path d="M-10,12 L8,-6" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>',
    },
    {
        "title": "stonic-desktop-agent",
        "subtitle": "Autonomous Windows desktop agent with Win32 & Playwright",
        "tag": "ELECTRON · CTYPES · PLAYWRIGHT",
        "accent": "#a855f7",
        "accent2": "#7e22ce",
        "icon": '<rect x="-14" y="-11" width="28" height="20" rx="4" fill="none" stroke="#ffffff" stroke-width="2.8"/><path d="M-6,14 L6,14 M0,9 L0,14" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round"/><circle cx="-5" cy="-1" r="2.2" fill="#ffffff"/><circle cx="5" cy="-1" r="2.2" fill="#ffffff"/>',
    },
    {
        "title": "lexpro-legal-management",
        "subtitle": "Enterprise advocate & legal case suite with DeepSeek AI",
        "tag": "ELECTRON · DRIZZLE · DEEPSEEK",
        "accent": "#eab308",
        "accent2": "#ca8a04",
        "icon": '<path d="M0,-14 L0,12 M-11,-7 L11,-7 M-13,2 L-7,-7 L-1,2 Z M1,2 L7,-7 L13,2 Z M-8,12 L8,12" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>',
    },
    {
        "title": "Quantum_AI",
        "subtitle": "Official Quantum AI 3D corporate platform & AI assistant",
        "tag": "NEXT.JS · THREE.JS · PRISMA",
        "accent": "#06b6d4",
        "accent2": "#0891b2",
        "icon": '<circle cx="0" cy="0" r="12" fill="none" stroke="#ffffff" stroke-width="2.6"/><ellipse cx="0" cy="0" rx="16" ry="6" transform="rotate(-30)" fill="none" stroke="#ffffff" stroke-width="2"/><circle cx="0" cy="0" r="3" fill="#ffffff"/>',
    },
    {
        "title": "Shop-Management-System",
        "subtitle": "Offline-first commercial POS, inventory & analytics desktop app",
        "tag": "FASTAPI · REACT · PYWEBVIEW",
        "accent": "#ec4899",
        "accent2": "#db2777",
        "icon": '<path d="M-14,-10 L-9,-10 L-5,6 L11,6 L14,-4 L-7,-4" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-4" cy="12" r="2.5" fill="#ffffff"/><circle cx="9" cy="12" r="2.5" fill="#ffffff"/>',
    },
    {
        "title": "access-ai-platform",
        "subtitle": "Multilingual AI opportunity discovery platform for Pakistan",
        "tag": "FASTAPI · REACT · DOCKER",
        "accent": "#6366f1",
        "accent2": "#4f46e5",
        "icon": '<circle cx="0" cy="0" r="12" fill="none" stroke="#ffffff" stroke-width="2.6"/><path d="M-12,0 L12,0 M0,-12 C5,-5 5,5 0,12 M0,-12 C-5,-5 -5,5 0,12" fill="none" stroke="#ffffff" stroke-width="2"/>',
    },
]

DURATION = 32  # 4s per slide
N = len(SLIDES)

css_rules = []
for i in range(N):
    # Each slide is visible for 1/N of the cycle
    p_in = (i / N) * 100
    p_full_start = p_in + 1.5
    p_full_end = ((i + 1) / N) * 100 - 1.5
    p_out = ((i + 1) / N) * 100

    if i == 0:
        kf = f"""
@keyframes slide{i} {{
  0%, {p_full_end:.2f}% {{ opacity: 1; transform: translateY(0px); }}
  {p_out:.2f}%, 98.5% {{ opacity: 0; transform: translateY(6px); }}
  100% {{ opacity: 1; transform: translateY(0px); }}
}}"""
        dot_kf = f"""
@keyframes dot{i} {{
  0%, {p_full_end:.2f}% {{ width: 22px; fill: #f0f6fc; opacity: 1; }}
  {p_out:.2f}%, 98.5% {{ width: 7px; fill: #484f58; opacity: 0.7; }}
  100% {{ width: 22px; fill: #f0f6fc; opacity: 1; }}
}}"""
    else:
        kf = f"""
@keyframes slide{i} {{
  0%, {p_in:.2f}% {{ opacity: 0; transform: translateY(6px); }}
  {p_full_start:.2f}%, {p_full_end:.2f}% {{ opacity: 1; transform: translateY(0px); }}
  {p_out:.2f}%, 100% {{ opacity: 0; transform: translateY(6px); }}
}}"""
        dot_kf = f"""
@keyframes dot{i} {{
  0%, {p_in:.2f}% {{ width: 7px; fill: #484f58; opacity: 0.7; }}
  {p_full_start:.2f}%, {p_full_end:.2f}% {{ width: 22px; fill: #f0f6fc; opacity: 1; }}
  {p_out:.2f}%, 100% {{ width: 7px; fill: #484f58; opacity: 0.7; }}
}}"""

    css_rules.append(kf)
    css_rules.append(dot_kf)
    css_rules.append(f".s{i} {{ opacity: 0; animation: slide{i} {DURATION}s ease-in-out infinite; }}")
    css_rules.append(f".d{i} {{ animation: dot{i} {DURATION}s ease-in-out infinite; }}")

slides_svg = []
for i, s in enumerate(SLIDES):
    slides_svg.append(f"""
  <g class="s{i}">
    <!-- Tag pill -->
    <rect x="44" y="34" width="{len(s['tag']) * 7.4 + 24:.0f}" height="22" rx="11" fill="{s['accent']}" fill-opacity="0.14" stroke="{s['accent']}" stroke-opacity="0.45" stroke-width="1"/>
    <text x="56" y="49" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="10.5" font-weight="700" letter-spacing="0.8" fill="{s['accent']}">{html.escape(s['tag'])}</text>

    <!-- Title & Subtitle -->
    <text x="44" y="102" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="38" font-weight="800" letter-spacing="-0.8" fill="#f0f6fc">{html.escape(s['title'])}</text>
    <text x="44" y="136" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="16" font-weight="400" fill="#8b949e">{html.escape(s['subtitle'])}</text>

    <!-- Isometric Stacked 3D Badge (dbrrt-inspired) -->
    <g transform="translate(690, 128)">
      <!-- Bottom shadow & stacked plates -->
      <polygon points="0,34 62,2 0,-30 -62,2" fill="#010409" opacity="0.65" transform="translate(0, 26)"/>
      <polygon points="0,34 62,2 0,-30 -62,2" fill="#cbd5e1" opacity="0.35" transform="translate(0, 18)"/>
      <polygon points="0,34 62,2 0,-30 -62,2" fill="#e2e8f0" opacity="0.55" transform="translate(0, 12)"/>
      <polygon points="0,34 62,2 0,-30 -62,2" fill="#f8fafc" opacity="0.8" transform="translate(0, 6)"/>
      <!-- Top colored isometric plate -->
      <polygon points="0,34 62,2 0,-30 -62,2" fill="url(#grad{i})" stroke="#ffffff" stroke-opacity="0.35" stroke-width="1.2"/>
      <!-- Center icon on top plate -->
      <g transform="translate(0, 2) scale(0.95)">
        {s['icon']}
      </g>
    </g>
  </g>""")

grads = "\n".join(
    f'    <linearGradient id="grad{i}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="{s["accent"]}"/><stop offset="100%" stop-color="{s["accent2"]}"/></linearGradient>'
    for i, s in enumerate(SLIDES)
)

dots_svg = []
dot_x = 44
for i in range(N):
    dots_svg.append(f'  <rect class="d{i}" x="{dot_x}" y="170" width="7" height="6" rx="3" fill="#484f58"/>')
    dot_x += 16  # clean spacing

svg = f"""<svg xmlns="http://www.w3.org/2000/svg" width="820" height="310" viewBox="0 0 820 310" role="img" aria-label="Fawadullah Imraj Flagship Projects Carousel">
  <defs>
    <clipPath id="cardClip">
      <rect x="1" y="1" width="818" height="308" rx="14"/>
    </clipPath>
    <clipPath id="geoClip">
      <rect x="1" y="218" width="818" height="91" rx="0"/>
    </clipPath>
{grads}
  </defs>

  <style>
{chr(10).join(css_rules)}
  </style>

  <!-- Main Card Background -->
  <rect x="1" y="1" width="818" height="308" rx="14" fill="#0d1117" stroke="#30363d" stroke-width="1.5"/>

  <!-- Geometric Bauhaus Bottom Strip (clipped to card) -->
  <g clip-path="url(#cardClip)">
    <g clip-path="url(#geoClip)">
      <rect x="0" y="218" width="820" height="92" fill="#161b22"/>
      <!-- Geometric shapes -->
      <rect x="0" y="218" width="110" height="92" fill="#f97316"/>
      <circle cx="55" cy="264" r="38" fill="#fb923c"/>
      <path d="M110,218 L205,218 L205,310 L110,310 Z" fill="#0f172a"/>
      <path d="M110,310 A75,75 0 0,1 185,235 L185,310 Z" fill="#eab308"/>
      <rect x="205" y="218" width="95" height="92" fill="#f43f5e"/>
      <circle cx="252" cy="264" r="34" fill="#1e293b"/>
      <rect x="300" y="218" width="115" height="92" fill="#14b8a6"/>
      <polygon points="300,310 357,218 415,310" fill="#fde047"/>
      <rect x="415" y="218" width="105" height="92" fill="#3b82f6"/>
      <circle cx="467" cy="218" r="46" fill="#ec4899"/>
      <rect x="520" y="218" width="100" height="92" fill="#8b5cf6"/>
      <path d="M520,218 L620,310 L520,310 Z" fill="#22d3ee"/>
      <rect x="620" y="218" width="100" height="92" fill="#f59e0b"/>
      <circle cx="670" cy="264" r="32" fill="#0f172a"/>
      <rect x="720" y="218" width="100" height="92" fill="#ec4899"/>
      <circle cx="770" cy="310" r="55" fill="#fbbf24"/>
    </g>
  </g>

  <!-- Carousel Dots -->
{chr(10).join(dots_svg)}

  <!-- Slides -->
{chr(10).join(slides_svg)}

  <!-- Card Border Overlay -->
  <rect x="1" y="1" width="818" height="308" rx="14" fill="none" stroke="#30363d" stroke-width="1.5"/>
</svg>
"""

with open(OUT_PATH, "w", encoding="utf-8") as f:
    f.write(svg)
print("Generated:", OUT_PATH)
