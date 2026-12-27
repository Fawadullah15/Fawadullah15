import os, html

OUT_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "showcase-v2.svg")

SLIDES = [
    {
        "num": "01 / 08",
        "title": "mech-copilot",
        "subtitle": "Deterministic CAD & engineering copilot (NYLP AI Hackathon 2026)",
        "tag": "AI · CAD/CAE · PYTHON",
        "accent": "#38bdf8",
        "accent2": "#0284c7",
        "icon": '<path d="M-15,-9 L15,-9 M-15,0 L15,0 M-15,9 L8,9" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/><circle cx="14" cy="9" r="3.2" fill="#ffffff"/>',
    },
    {
        "num": "02 / 08",
        "title": "FlameLens-AI",
        "subtitle": "Microgravity combustion intelligence (NASA Space Apps 2026)",
        "tag": "FASTAPI · REACT · SCIENTIFIC AI",
        "accent": "#f97316",
        "accent2": "#dc2626",
        "icon": '<path d="M0,-16 C9,-6 13,2 9,11 C5,16 -5,16 -9,11 C-13,2 -7,-6 0,-16 Z" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linejoin="round"/><path d="M0,-4 C4,2 4,8 0,11 C-4,8 -4,2 0,-4 Z" fill="#ffffff"/>',
    },
    {
        "num": "03 / 08",
        "title": "croprotation-",
        "subtitle": "AI crop rotation & soil intelligence for Pakistani farmers",
        "tag": "GEMINI AI · LEAFLET · REACT 19",
        "accent": "#22c55e",
        "accent2": "#059669",
        "icon": '<path d="M-11,13 C-11,-2 0,-13 13,-13 C13,0 2,13 -11,13 Z" fill="none" stroke="#ffffff" stroke-width="2.8"/><path d="M-11,13 L9,-7" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>',
    },
    {
        "num": "04 / 08",
        "title": "stonic-desktop-agent",
        "subtitle": "Autonomous Windows desktop agent with Win32 & Playwright",
        "tag": "ELECTRON · CTYPES · PLAYWRIGHT",
        "accent": "#a855f7",
        "accent2": "#6d28d9",
        "icon": '<rect x="-14" y="-11" width="28" height="20" rx="4" fill="none" stroke="#ffffff" stroke-width="2.8"/><path d="M-6,14 L6,14 M0,9 L0,14" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round"/><circle cx="-5" cy="-1" r="2.3" fill="#ffffff"/><circle cx="5" cy="-1" r="2.3" fill="#ffffff"/>',
    },
    {
        "num": "05 / 08",
        "title": "lexpro-legal-management",
        "subtitle": "Enterprise advocate & legal case suite with DeepSeek AI",
        "tag": "ELECTRON · DRIZZLE · DEEPSEEK",
        "accent": "#facc15",
        "accent2": "#ca8a04",
        "icon": '<path d="M0,-14 L0,12 M-11,-7 L11,-7 M-13,2 L-7,-7 L-1,2 Z M1,2 L7,-7 L13,2 Z M-8,12 L8,12" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>',
    },
    {
        "num": "06 / 08",
        "title": "Quantum_AI",
        "subtitle": "Official Quantum AI 3D corporate platform & AI assistant",
        "tag": "NEXT.JS · THREE.JS · PRISMA",
        "accent": "#06b6d4",
        "accent2": "#2563eb",
        "icon": '<circle cx="0" cy="0" r="12" fill="none" stroke="#ffffff" stroke-width="2.6"/><ellipse cx="0" cy="0" rx="17" ry="6" transform="rotate(-30)" fill="none" stroke="#ffffff" stroke-width="2"/><circle cx="0" cy="0" r="3.2" fill="#ffffff"/>',
    },
    {
        "num": "07 / 08",
        "title": "Shop-Management-System",
        "subtitle": "Offline-first commercial POS, inventory & analytics desktop app",
        "tag": "FASTAPI · REACT · PYWEBVIEW",
        "accent": "#ec4899",
        "accent2": "#be185d",
        "icon": '<path d="M-14,-10 L-9,-10 L-5,6 L11,6 L14,-4 L-7,-4" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-4" cy="12" r="2.5" fill="#ffffff"/><circle cx="9" cy="12" r="2.5" fill="#ffffff"/>',
    },
    {
        "num": "08 / 08",
        "title": "access-ai-platform",
        "subtitle": "Multilingual AI opportunity discovery platform for Pakistan",
        "tag": "FASTAPI · REACT · DOCKER",
        "accent": "#818cf8",
        "accent2": "#4f46e5",
        "icon": '<circle cx="0" cy="0" r="12" fill="none" stroke="#ffffff" stroke-width="2.6"/><path d="M-12,0 L12,0 M0,-12 C5,-5 5,5 0,12 M0,-12 C-5,-5 -5,5 0,12" fill="none" stroke="#ffffff" stroke-width="2"/>',
    },
]

DURATION = 32
N = len(SLIDES)

css_rules = ["""
@keyframes floatY {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-7px); }
}
@keyframes pulseDot {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.35; }
}
@keyframes orbitSpin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
.float-badge { animation: floatY 3.6s ease-in-out infinite; }
.pulse-dot { animation: pulseDot 2s ease-in-out infinite; }
.orbit-ring { transform-origin: 690px 124px; animation: orbitSpin 18s linear infinite; }
"""]

for i in range(N):
    p_in = (i / N) * 100
    p_full_start = p_in + 1.5
    p_full_end = ((i + 1) / N) * 100 - 1.5
    p_out = ((i + 1) / N) * 100

    if i == 0:
        kf = f"""
@keyframes slide{i} {{
  0%, {p_full_end:.2f}% {{ opacity: 1; transform: translateY(0px); }}
  {p_out:.2f}%, 98.5% {{ opacity: 0; transform: translateY(8px); }}
  100% {{ opacity: 1; transform: translateY(0px); }}
}}"""
        dot_kf = f"""
@keyframes dot{i} {{
  0%, {p_full_end:.2f}% {{ width: 24px; fill: #f0f6fc; opacity: 1; }}
  {p_out:.2f}%, 98.5% {{ width: 7px; fill: #484f58; opacity: 0.6; }}
  100% {{ width: 24px; fill: #f0f6fc; opacity: 1; }}
}}"""
    else:
        kf = f"""
@keyframes slide{i} {{
  0%, {p_in:.2f}% {{ opacity: 0; transform: translateY(8px); }}
  {p_full_start:.2f}%, {p_full_end:.2f}% {{ opacity: 1; transform: translateY(0px); }}
  {p_out:.2f}%, 100% {{ opacity: 0; transform: translateY(8px); }}
}}"""
        dot_kf = f"""
@keyframes dot{i} {{
  0%, {p_in:.2f}% {{ width: 7px; fill: #484f58; opacity: 0.6; }}
  {p_full_start:.2f}%, {p_full_end:.2f}% {{ width: 24px; fill: #f0f6fc; opacity: 1; }}
  {p_out:.2f}%, 100% {{ width: 7px; fill: #484f58; opacity: 0.6; }}
}}"""

    css_rules.append(kf)
    css_rules.append(dot_kf)
    css_rules.append(f".s{i} {{ opacity: 0; animation: slide{i} {DURATION}s ease-in-out infinite; }}")
    css_rules.append(f".d{i} {{ animation: dot{i} {DURATION}s ease-in-out infinite; }}")

slides_svg = []
for i, s in enumerate(SLIDES):
    tag_w = len(s["tag"]) * 7.2 + 26
    slides_svg.append(f"""
  <g class="s{i}">
    <!-- Dynamic Ambient Glow Behind Emblem & Accent Top Line -->
    <circle cx="690" cy="120" r="150" fill="url(#glow{i})"/>
    <rect x="44" y="217" width="732" height="1.5" fill="{s['accent']}" fill-opacity="0.55"/>

    <!-- Tag Pill & Slide Counter -->
    <rect x="44" y="42" width="{tag_w:.0f}" height="22" rx="11" fill="{s['accent']}" fill-opacity="0.16" stroke="{s['accent']}" stroke-opacity="0.55" stroke-width="1"/>
    <text x="57" y="57" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="10.5" font-weight="700" letter-spacing="0.9" fill="{s['accent']}">{html.escape(s['tag'])}</text>
    <text x="776" y="34" text-anchor="end" font-family="'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace" font-size="11" font-weight="600" fill="#6e7681">{s['num']}</text>

    <!-- Hero Title & Tagline -->
    <text x="44" y="108" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="38" font-weight="800" letter-spacing="-0.9" fill="#f0f6fc">{html.escape(s['title'])}</text>
    <text x="44" y="140" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="15.5" font-weight="400" fill="#9ca3af">{html.escape(s['subtitle'])}</text>

    <!-- Levitating 3D Isometric Stacked Emblem -->
    <g class="float-badge">
      <g transform="translate(690, 124)">
        <!-- Deep shadow -->
        <polygon points="0,38 68,4 0,-30 -68,4" fill="#000000" opacity="0.7" transform="translate(0, 30)"/>
        <!-- Frosted glass stack layers -->
        <polygon points="0,36 65,3 0,-30 -65,3" fill="#94a3b8" fill-opacity="0.22" stroke="#cbd5e1" stroke-opacity="0.25" stroke-width="1" transform="translate(0, 21)"/>
        <polygon points="0,36 65,3 0,-30 -65,3" fill="#cbd5e1" fill-opacity="0.34" stroke="#e2e8f0" stroke-opacity="0.35" stroke-width="1" transform="translate(0, 14)"/>
        <polygon points="0,36 65,3 0,-30 -65,3" fill="#e2e8f0" fill-opacity="0.52" stroke="#f8fafc" stroke-opacity="0.5" stroke-width="1" transform="translate(0, 7)"/>
        <!-- Main gradient top plate -->
        <polygon points="0,36 65,3 0,-30 -65,3" fill="url(#grad{i})" stroke="#ffffff" stroke-opacity="0.6" stroke-width="1.3"/>
        <!-- Specular glass sheen -->
        <polygon points="0,36 65,3 0,-30 -65,3" fill="url(#sheen)"/>
        <!-- Center Vector Icon -->
        <g transform="translate(0, 3)">
          {s['icon']}
        </g>
      </g>
    </g>
  </g>""")

grads = "\n".join(
    f'''    <linearGradient id="grad{i}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="{s["accent"]}"/><stop offset="100%" stop-color="{s["accent2"]}"/></linearGradient>
    <radialGradient id="glow{i}" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="{s["accent"]}" stop-opacity="0.32"/><stop offset="100%" stop-color="{s["accent"]}" stop-opacity="0"/></radialGradient>'''
    for i, s in enumerate(SLIDES)
)

dots_svg = []
dot_x = 44
for i in range(N):
    dots_svg.append(f'  <rect class="d{i}" x="{dot_x}" y="174" width="7" height="6" rx="3" fill="#484f58"/>')
    dot_x += 18

svg = f"""<svg xmlns="http://www.w3.org/2000/svg" width="820" height="316" viewBox="0 0 820 316" role="img" aria-label="Fawadullah Imraj Flagship Projects Showcase">
  <defs>
    <clipPath id="cardClip">
      <rect x="1" y="1" width="818" height="314" rx="14"/>
    </clipPath>
    <clipPath id="geoClip">
      <rect x="1" y="218" width="818" height="97"/>
    </clipPath>
    <pattern id="dotGrid" width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="#30363d" fill-opacity="0.45"/>
    </pattern>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0b101b"/>
      <stop offset="60%" stop-color="#0d1117"/>
      <stop offset="100%" stop-color="#111827"/>
    </linearGradient>
    <linearGradient id="sheen" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.28"/>
      <stop offset="50%" stop-color="#ffffff" stop-opacity="0.04"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.15"/>
    </linearGradient>
    <linearGradient id="geoShade" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#0d1117" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.12"/>
    </linearGradient>
{grads}
  </defs>

  <style>
{chr(10).join(css_rules)}
  </style>

  <!-- Main Dark Card + Subtle Dot Grid -->
  <rect x="1" y="1" width="818" height="314" rx="14" fill="url(#bgGrad)" stroke="#30363d" stroke-width="1.5"/>
  <rect x="1" y="1" width="818" height="218" rx="14" fill="url(#dotGrid)"/>

  <!-- Top Telemetry Micro-Header -->
  <circle cx="48" cy="25" r="3.2" fill="#22c55e" class="pulse-dot"/>
  <text x="58" y="29" font-family="'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10.5" font-weight="600" letter-spacing="0.8" fill="#8b949e">FAWADULLAH15 // QUANTUM AI · FLAGSHIP BUILDS</text>

  <!-- Subtle Rotating Orbital Ring Behind Emblem -->
  <g class="orbit-ring" opacity="0.28">
    <circle cx="690" cy="124" r="82" fill="none" stroke="#64748b" stroke-width="1" stroke-dasharray="6 8"/>
    <circle cx="772" cy="124" r="3" fill="#e2e8f0"/>
    <circle cx="608" cy="124" r="2.5" fill="#94a3b8"/>
  </g>

  <!-- Geometric Bauhaus Kinetic Bottom Strip -->
  <g clip-path="url(#cardClip)">
    <g clip-path="url(#geoClip)">
      <rect x="0" y="218" width="820" height="98" fill="#0f172a"/>
      <rect x="0" y="218" width="108" height="98" fill="#f97316"/>
      <circle cx="54" cy="267" r="38" fill="#fb923c"/>
      <circle cx="54" cy="267" r="16" fill="#fff7ed" fill-opacity="0.28"/>

      <rect x="108" y="218" width="96" height="98" fill="#0f172a"/>
      <path d="M108,316 A78,78 0 0,1 186,238 L186,316 Z" fill="#eab308"/>
      <circle cx="170" cy="245" r="14" fill="#38bdf8"/>

      <rect x="204" y="218" width="96" height="98" fill="#f43f5e"/>
      <circle cx="252" cy="267" r="34" fill="#0f172a"/>
      <circle cx="252" cy="267" r="14" fill="#fb7185"/>

      <rect x="300" y="218" width="114" height="98" fill="#14b8a6"/>
      <polygon points="300,316 357,218 414,316" fill="#fde047"/>
      <polygon points="334,316 357,274 380,316" fill="#0f172a" fill-opacity="0.22"/>

      <rect x="414" y="218" width="104" height="98" fill="#3b82f6"/>
      <circle cx="466" cy="218" r="46" fill="#ec4899"/>
      <circle cx="466" cy="316" r="28" fill="#93c5fd" fill-opacity="0.4"/>

      <rect x="518" y="218" width="102" height="98" fill="#8b5cf6"/>
      <path d="M518,218 L620,316 L518,316 Z" fill="#22d3ee"/>
      <circle cx="585" cy="248" r="16" fill="#fde047" fill-opacity="0.85"/>

      <rect x="620" y="218" width="100" height="98" fill="#f59e0b"/>
      <circle cx="670" cy="267" r="33" fill="#0f172a"/>
      <rect x="655" y="252" width="30" height="30" rx="6" fill="#38bdf8" fill-opacity="0.85"/>

      <rect x="720" y="218" width="100" height="98" fill="#ec4899"/>
      <circle cx="770" cy="316" r="56" fill="#fbbf24"/>
      <circle cx="770" cy="246" r="15" fill="#ffffff" fill-opacity="0.25"/>

      <!-- Subtle depth overlay -->
      <rect x="0" y="218" width="820" height="98" fill="url(#geoShade)"/>
    </g>
  </g>

  <!-- Carousel Dots -->
{chr(10).join(dots_svg)}

  <!-- Animated Slides -->
{chr(10).join(slides_svg)}

  <!-- Crisp Border Overlay -->
  <rect x="1" y="1" width="818" height="314" rx="14" fill="none" stroke="#30363d" stroke-width="1.5"/>
</svg>
"""

with open(OUT_PATH, "w", encoding="utf-8") as f:
    f.write(svg)
print("Generated:", OUT_PATH)
