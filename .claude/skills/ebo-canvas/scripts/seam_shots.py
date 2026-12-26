#!/usr/bin/env python3
"""把預覽頁放大到使用者會用的非整數倍率，拼成一張圖看切線。
用法：uv run -q --with pillow python seam_shots.py <play 名> <板子寬x高> <x,y,寬,高（1 倍座標）> <輸出.png>
"""
import importlib.util, os, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

spec = importlib.util.spec_from_file_location('canvas', os.environ.get('CANVAS_PY') or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'canvas.py'))
canvas = importlib.util.module_from_spec(spec); spec.loader.exec_module(canvas)
name, size, box, out = sys.argv[1:5]
width, height = map(int, size.split('x')); x, y, w, h = map(float, box.split(','))
page = open(canvas.d('play', name + '.html'), encoding='utf-8').read()
SCALES = [1.1, 1.37, 1.5, 1.8, 1.91, 2.0]


def shot(scale):
    made = canvas.d('play', f'{name}-seam-{scale}.html'); png = made[:-5] + '.png'
    css = f'body{{transform:translate(.37px,.41px) scale({scale});transform-origin:0 0;will-change:transform}}</style>'
    open(made, 'w', encoding='utf-8').write(page.replace('</style>', css, 1))
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
        subprocess.run([canvas.BROWSER, '--headless=new', f'--user-data-dir={profile}', '--no-first-run', '--virtual-time-budget=6000',
                        '--force-device-scale-factor=2', f'--window-size={int(width * scale) + 4},{int(height * scale) + 4}',
                        f'--screenshot={png}', f'http://localhost:{canvas.PORT}/play/{os.path.basename(made)}'], capture_output=True, timeout=100)
    k = scale * 2
    image = Image.open(png).convert('RGB').crop((int(x * k), int(y * k), int((x + w) * k), int((y + h) * k)))
    os.remove(made); os.remove(png)
    return image.resize((int(w * 3), int(h * 3)), Image.LANCZOS)


if not canvas.serving(): canvas.cmd_serve(None)
with ThreadPoolExecutor(2) as pool: images = list(pool.map(shot, SCALES))
cw, ch = images[0].size
sheet = Image.new('RGB', (cw * 2 + 10, (ch + 10) * 3), 'white')
for i, image in enumerate(images): sheet.paste(image, (i % 2 * (cw + 10), i // 2 * (ch + 10)))
sheet.save(out); print(out, '順序', SCALES)
