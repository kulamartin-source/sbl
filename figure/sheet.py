# Contact sheet of rendered frames on white: python sheet.py <folder> <out.png> <ids> [frames shown] [tile]
import sys, glob, os
from PIL import Image, ImageDraw
d, out, ids = sys.argv[1:4]; n = int(sys.argv[4]) if len(sys.argv) > 4 else 2; T = int(sys.argv[5]) if len(sys.argv) > 5 else 300
ids = ids.split(',') if ids != 'all' else sorted({os.path.basename(p)[:-7] for p in glob.glob(d + '/*.png')}); rows = []
per = max(1, 1500 // (T * n)); im = Image.new('RGB', (per * n * T, -(-len(ids) // per) * T), 'white'); g = ImageDraw.Draw(im)
for i, e in enumerate(ids):
    fs = sorted(glob.glob(f'{d}/{e}_??.png'))
    for j in range(n):
        if not fs: continue
        a = Image.open(fs[round(j * (len(fs) - 1) / max(n - 1, 1))]).resize((T, T), Image.LANCZOS); im.paste(a, ((i % per * n + j) * T, i // per * T), a)
    g.text((i % per * n * T + 6, i // per * T + 4), e, fill='black'); g.rectangle((i % per * n * T, i // per * T, (i % per + 1) * n * T - 1, (i // per + 1) * T - 1), outline='#ccc')
im.save(out)
