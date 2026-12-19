"""Orchestrates master render -> web encodes -> poster -> contact sheet."""

import argparse
import os
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg
from PIL import Image

WALLPAPER_DIR = Path(__file__).resolve().parent
REPO_ROOT = WALLPAPER_DIR.parents[1]
MASTERS_DIR = WALLPAPER_DIR / "masters"
PREVIEW_DIR = WALLPAPER_DIR / "preview"
PUBLIC_DIR = REPO_ROOT / "frontend" / "public" / "wallpaper"
WAVE_SCRIPT = WALLPAPER_DIR / "wave.py"

MAX_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB


def run_wave_helper(preset: str, zoom: float, code: str, extra_args=None):
    env = os.environ.copy()
    env["WAVE_PRESET"] = preset
    env["WAVE_ZOOM"] = str(zoom)
    cmd = [sys.executable, "-c", code, *(extra_args or [])]
    subprocess.run(cmd, env=env, check=True)


def check_ffmpeg_has_libvpx(ffmpeg_exe: str) -> bool:
    res = subprocess.run(
        [ffmpeg_exe, "-hide_banner", "-encoders"],
        capture_output=True,
        text=True,
        check=False,
    )
    return "libvpx-vp9" in res.stdout


def render_master(preset: str, fps: int, zoom: float, skip_master: bool) -> Path:
    MASTERS_DIR.mkdir(parents=True, exist_ok=True)
    master_path = MASTERS_DIR / f"waves-{preset}-master.mp4"
    if skip_master and master_path.exists():
        print(f"[{preset}] Skipping master render (using {master_path})")
        return master_path

    print(f"[{preset}] Rendering master at {fps} fps (zoom={zoom}) -> {master_path}")
    code = f"""
import sys
sys.path.insert(0, {str(WALLPAPER_DIR)!r})
import wave
import numpy as np

c0, r0 = wave.waves(0)
c14, r14 = wave.waves(wave.SECONDS)
assert np.array_equal(c0, c14) and np.array_equal(r0, r14), "Loop mismatch!"
print(f"[{preset}] Loop check PASSED: waves(0) == waves({{wave.SECONDS}})")

wave.render(filename={str(master_path)!r}, fps={fps}, seconds=wave.SECONDS, crf=14)
"""
    run_wave_helper(preset, zoom, code)
    return master_path


def generate_poster_and_preview(preset: str, zoom: float):
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)

    poster_path = PUBLIC_DIR / f"waves-{preset}-poster.jpg"
    contact_path = PREVIEW_DIR / f"waves-{preset}-contact.png"

    code = f"""
import sys
sys.path.insert(0, {str(WALLPAPER_DIR)!r})
import wave
from PIL import Image

# Poster at t = 6.0s
poster_img = wave.print_art(*wave.waves(6.0))
if {preset!r} == "portrait":
    poster_img = poster_img.resize((720, 1280), Image.Resampling.NEAREST)
poster_img.save({str(poster_path)!r}, "JPEG", quality=85)

# Contact sheet at t = 0, 3.5, 7, 10.5
times = [0.0, 3.5, 7.0, 10.5]
thumbs = []
for t in times:
    im = wave.print_art(*wave.waves(t))
    im.save({str(PREVIEW_DIR)!r} + f"/waves-{preset}-t{{t}}.png")
    thumbs.append(im.resize((im.width // 2, im.height // 2), Image.Resampling.NEAREST))

w, h = thumbs[0].size
sheet = Image.new("RGB", (w * 2, h * 2))
sheet.paste(thumbs[0], (0, 0))
sheet.paste(thumbs[1], (w, 0))
sheet.paste(thumbs[2], (0, h))
sheet.paste(thumbs[3], (w, h))
sheet.save({str(contact_path)!r})
"""
    run_wave_helper(preset, zoom, code)
    print(f"[{preset}] Saved poster -> {poster_path}")
    print(f"[{preset}] Saved contact sheet -> {contact_path}")


def encode_web_assets(preset: str, master_path: Path, fps: int):
    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()

    mp4_out = PUBLIC_DIR / f"waves-{preset}.mp4"
    vf_args = ["-vf", "scale=720:1280:flags=neighbor"] if preset == "portrait" else []

    crf = 27
    target_fps = fps
    while True:
        cmd = [
            ffmpeg_exe,
            "-y",
            "-i",
            str(master_path),
            "-an",
            *vf_args,
            "-c:v",
            "libx264",
            "-preset",
            "slow",
            "-crf",
            str(crf),
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            "-r",
            str(target_fps),
            str(mp4_out),
        ]
        subprocess.run(cmd, check=True)
        size = mp4_out.stat().st_size
        if size <= MAX_SIZE_BYTES or crf >= 35:
            print(f"[{preset}] Encoded {mp4_out.name}: {size / (1024 * 1024):.2f} MB (crf={crf}, fps={target_fps})")
            break
        crf += 3

    if preset == "landscape":
        if check_ffmpeg_has_libvpx(ffmpeg_exe):
            webm_out = PUBLIC_DIR / "waves-landscape.webm"
            webm_crf = 38
            while True:
                cmd = [
                    ffmpeg_exe,
                    "-y",
                    "-i",
                    str(master_path),
                    "-an",
                    "-c:v",
                    "libvpx-vp9",
                    "-b:v",
                    "0",
                    "-crf",
                    str(webm_crf),
                    "-row-mt",
                    "1",
                    "-pix_fmt",
                    "yuv420p",
                    "-r",
                    str(target_fps),
                    str(webm_out),
                ]
                subprocess.run(cmd, check=True)
                size = webm_out.stat().st_size
                if size <= MAX_SIZE_BYTES or webm_crf >= 46:
                    print(f"[{preset}] Encoded {webm_out.name}: {size / (1024 * 1024):.2f} MB (crf={webm_crf})")
                    break
                webm_crf += 4
        else:
            print("[landscape] Bundled ffmpeg lacks libvpx-vp9; skipping WebM encode.")


def main():
    parser = argparse.ArgumentParser(description="Build KAKU OS ASCII-ocean wallpaper assets.")
    parser.add_argument("--preset", choices=["landscape", "portrait", "all"], default="all")
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--skip-master", action="store_true")
    parser.add_argument("--zoom", type=float, default=1.0)
    args = parser.parse_args()

    presets = ["landscape", "portrait"] if args.preset == "all" else [args.preset]
    for preset in presets:
        master = render_master(preset, args.fps, args.zoom, args.skip_master)
        encode_web_assets(preset, master, args.fps)
        generate_poster_and_preview(preset, args.zoom)


if __name__ == "__main__":
    main()
