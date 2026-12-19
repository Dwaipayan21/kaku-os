# KAKU OS Wallpaper Asset Pipeline

Generates the animated ASCII-art ocean-wave wallpaper videos and posters for `frontend/public/wallpaper/`.

## Setup

```powershell
python -m venv tools/wallpaper/.venv
tools/wallpaper/.venv/Scripts/pip install -r tools/wallpaper/requirements.txt
```

## Regenerate Assets

From the repository root (or via `npm run wallpaper:render` in `frontend/`):

```powershell
tools/wallpaper/.venv/Scripts/python tools/wallpaper/build_wallpaper.py --preset all
```

### Options

- `--preset landscape|portrait|all` (default: `all`)
- `--fps 30` (default: `30`, 14 s loop = 420 frames)
- `--skip-master` (skip re-rendering CRF-14 masters in `tools/wallpaper/masters/`)
- `--zoom 1.0` (optional scale factor for landscape framing)

## Outputs

- `frontend/public/wallpaper/waves-landscape.mp4`
- `frontend/public/wallpaper/waves-landscape.webm` (if bundled ffmpeg supports `libvpx-vp9`)
- `frontend/public/wallpaper/waves-landscape-poster.jpg`
- `frontend/public/wallpaper/waves-portrait.mp4`
- `frontend/public/wallpaper/waves-portrait-poster.jpg`
