"""A4 regression test: verifies portrait preset matches _reference/wave.py bit-for-bit."""

import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np

WALLPAPER_DIR = Path(__file__).resolve().parent
REF_SCRIPT = WALLPAPER_DIR / "_reference" / "wave.py"
NEW_SCRIPT = WALLPAPER_DIR / "wave.py"
TIMES = [0, 3.3, 7.1, 11.9]

DUMP_CODE = """
import importlib.util, json, sys
import numpy as np

script_path, out_dir = sys.argv[1], sys.argv[2]
times = [0, 3.3, 7.1, 11.9]

spec = importlib.util.spec_from_file_location("wave_mod", script_path)
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

for idx, t in enumerate(times):
    chars, rgb = mod.waves(t)
    np.save(f"{out_dir}/chars_{idx}.npy", chars)
    np.save(f"{out_dir}/rgb_{idx}.npy", rgb)
    img = np.array(mod.print_art(chars, rgb))
    np.save(f"{out_dir}/img_{idx}.npy", img)
"""


def main():
    with tempfile.TemporaryDirectory() as tmp:
        ref_dir = Path(tmp) / "ref"
        new_dir = Path(tmp) / "new"
        ref_dir.mkdir()
        new_dir.mkdir()

        subprocess.run(
            [sys.executable, "-c", DUMP_CODE, str(REF_SCRIPT), str(ref_dir)],
            check=True,
        )
        subprocess.run(
            [
                sys.executable,
                "-c",
                DUMP_CODE,
                str(NEW_SCRIPT),
                str(new_dir),
                "--preset",
                "portrait",
            ],
            check=True,
        )

        for idx, t in enumerate(TIMES):
            ref_chars = np.load(ref_dir / f"chars_{idx}.npy")
            new_chars = np.load(new_dir / f"chars_{idx}.npy")
            ref_rgb = np.load(ref_dir / f"rgb_{idx}.npy")
            new_rgb = np.load(new_dir / f"rgb_{idx}.npy")
            ref_img = np.load(ref_dir / f"img_{idx}.npy")
            new_img = np.load(new_dir / f"img_{idx}.npy")

            assert np.array_equal(ref_chars, new_chars), f"chars mismatch at t={t}"
            assert np.array_equal(ref_rgb, new_rgb), f"rgb mismatch at t={t}"
            assert np.array_equal(ref_img, new_img), f"print_art mismatch at t={t}"
            print(f"t={t}: chars, rgb, print_art bit-identical PASS")

    print("A4 regression test PASSED (all frames identical).")


if __name__ == "__main__":
    main()
