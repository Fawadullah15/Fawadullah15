"""Deterministic frame-by-frame WebGL renderer -> optimized animated WebP encoder."""

import http.server
import os
import sys
import threading
import time
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCENES_DIR = os.path.join(ROOT, "scripts", "scenes")
THREE_DIR = r"C:\Users\Pc\.gemini\antigravity\scratch\Quantum AI website\node_modules\three"
ANIM_DIR = os.path.join(ROOT, "scripts", "animations")
SCRATCH_FRAMES = r"C:\Users\Pc\.gemini\antigravity\brain\e86f2016-c79c-47a7-9432-ed96a080261f\scratch\frames"
os.makedirs(ANIM_DIR, exist_ok=True)
os.makedirs(SCRATCH_FRAMES, exist_ok=True)


class StudioHandler(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        path = self.path.split("?")[0]
        if path.startswith("/three/"):
            rel = path[len("/three/"):].replace("/", os.sep)
            fp = os.path.join(THREE_DIR, rel)
        elif path.startswith("/scenes/"):
            rel = path[len("/scenes/"):].replace("/", os.sep)
            fp = os.path.join(SCENES_DIR, rel)
        else:
            fp = os.path.join(SCENES_DIR, "studio_runner.html")

        if not os.path.isfile(fp):
            self.send_response(404)
            self.end_headers()
            return

        ct = "text/html"
        if fp.endswith(".js") or fp.endswith(".mjs"):
            ct = "application/javascript"
        elif fp.endswith(".css"):
            ct = "text/css"

        self.send_response(200)
        self.send_header("Content-Type", ct)
        self.end_headers()
        with open(fp, "rb") as f:
            self.wfile.write(f.read())

    def log_message(self, *args):
        pass


def render_scene(scene_name, out_filename, width=608, height=292, fps=18, duration_s=6.0, quality=78):
    total_frames = int(round(fps * duration_s))  # 108 frames -> 6.00s
    frame_ms = int(round(1000 / fps))

    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), StudioHandler)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()

    frames_dir = os.path.join(SCRATCH_FRAMES, scene_name)
    os.makedirs(frames_dir, exist_ok=True)

    frames = []
    t0 = time.time()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            channel="chrome",
            args=[
                "--use-gl=angle",
                "--use-angle=swiftshader",
                "--enable-webgl",
                "--ignore-gpu-blocklist",
            ],
        )
        page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=1)
        page.on("pageerror", lambda err: print("PAGEERROR:", err))
        page.goto(f"http://127.0.0.1:{port}/?scene={scene_name}&w={width}&h={height}")
        page.wait_for_function("() => window.__SCENE_READY__ === true", timeout=20000)

        for i in range(total_frames):
            page.evaluate(f"() => window.renderFrame({i}, {total_frames})")
            png_bytes = page.locator("canvas").screenshot()
            fpath = os.path.join(frames_dir, f"f_{i:03d}.png")
            with open(fpath, "wb") as pf:
                pf.write(png_bytes)
            frames.append(Image.open(fpath).convert("RGB"))

        browser.close()
    srv.shutdown()

    out_path = os.path.join(ANIM_DIR, out_filename)
    frames[0].save(
        out_path,
        format="WEBP",
        save_all=True,
        append_images=frames[1:],
        duration=[frame_ms] * len(frames),
        loop=0,
        quality=quality,
        method=4,
        minimize_size=True,
    )
    sz_kb = os.path.getsize(out_path) / 1024
    print(f"[DONE] {out_filename}: {total_frames} frames @ {fps}fps ({width}x{height}), size={sz_kb:.1f} KB, elapsed={time.time()-t0:.1f}s")
    return out_path


if __name__ == "__main__":
    scene = sys.argv[1]
    out = sys.argv[2]
    render_scene(scene, out)
