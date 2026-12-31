# Packs rendered frames for the app: anim/<id>.webp is a vertical strip of frames on white, anim/thumbs.webp an atlas of small pictures,
# js/media.js says how tall a frame is, which version it is and whether the strip loops or goes there and back.
# python pack.py [ids...]   (without ids packs everything)
import sys, os, glob, json, hashlib, re, numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); W, ROOT = HERE + '/work', os.path.dirname(HERE); OUT = ROOT + '/anim'; CELL, COLS = 128, 12
def moves():
    sys.path.insert(0, HERE); import importlib; M = {}
    for p in sorted(glob.glob(HERE + '/moves_*.py')): M.update(importlib.import_module(os.path.basename(p)[:-3]).M)
    return {k: dict(cycle=v.get('cycle'), th=v.get('th', -1)) for k, v in M.items()}
def frames(id): return [Image.open(p).convert('RGBA') for p in sorted(glob.glob(f'{W}/out/{id}_??.png'))]
def white(im): b = Image.new('RGBA', im.size, 'white'); b.alpha_composite(im); return b.convert('RGB')
def one(a):
    id, m = a; F = frames(id); w, h = F[0].size; al = np.max([np.asarray(f)[:, :, 3] for f in F], 0); ys = np.where(al.max(1) > 8)[0]
    t, b = max(0, ys[0] - 12), min(h, ys[-1] + 13); need = max(b - t, 272); c = (t + b) // 2; t = min(max(0, c - need // 2), h - need); H = need - need % 2
    s = Image.new('RGB', (w, H * len(F)), 'white'); [s.paste(white(f).crop((0, t, w, t + H)), (0, i * H)) for i, f in enumerate(F)]; s.save(f'{OUT}/{id}.webp', quality=70, method=6)
    f = F[m['th']]; q = np.asarray(f)[:, :, 3] > 8; y, x = np.where(q); y0, y1, x0, x1 = y.min(), y.max(), x.min(), x.max(); S = max(y1 - y0, x1 - x0) * 1.06; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    tb = Image.new('RGB', (w * 2, h * 2), 'white'); tb.paste(white(f), (w // 2, h // 2)); tb = tb.crop([int(round(v)) for v in (cx - S / 2 + w / 2, cy - S / 2 + h / 2, cx + S / 2 + w / 2, cy + S / 2 + h / 2)]).resize((CELL, CELL), Image.LANCZOS)
    return id, int(H), len(F), hashlib.sha256(open(f'{OUT}/{id}.webp', 'rb').read()).hexdigest()[:6], tb
if __name__ == '__main__':
    M = moves(); ids = sorted(M); todo = sys.argv[1:] or ids; miss = [i for i in todo if not glob.glob(f'{W}/out/{i}_??.png')]
    if miss: sys.exit('No frames for: ' + ' '.join(miss))
    pj = W + '/thumbs'; os.makedirs(pj, exist_ok=True); js = ROOT + '/js/media.js'; old = json.loads(re.search(r'= (\{.*?\});', open(js, encoding='utf8').read(), re.S)[1]) if os.path.exists(js) and len(sys.argv) > 1 else {}; was = list(old)
    with ProcessPoolExecutor(6) as ex:
        for id, H, n, v, tb in ex.map(one, [(i, M[i]) for i in todo]): tb.save(f'{pj}/{id}.png'); old[id] = [H, v] + ([M[id]['cycle'] if isinstance(M[id]['cycle'], (int, float)) and M[id]['cycle'] is not True else 2] if M[id]['cycle'] else [])
    if os.path.exists(OUT + '/thumbs.webp'):  # small pictures that are not in work/ on this computer come from the atlas in the app
        T = Image.open(OUT + '/thumbs.webp').convert('RGB'); [T.crop((k % COLS * CELL, k // COLS * CELL, (k % COLS + 1) * CELL, (k // COLS + 1) * CELL)).save(f'{pj}/{i}.png') for k, i in enumerate(was) if not os.path.exists(f'{pj}/{i}.png')]
    A = Image.new('RGB', (COLS * CELL, -(-len(ids) // COLS) * CELL), 'white'); [A.paste(Image.open(f'{pj}/{i}.png'), (k % COLS * CELL, k // COLS * CELL)) for k, i in enumerate(ids)]; A.save(OUT + '/thumbs.webp', quality=78, method=6)
    tv = hashlib.sha256(open(OUT + '/thumbs.webp', 'rb').read()).hexdigest()[:6]
    open(js, 'w', encoding='utf8', newline='\n').write('// Written by figure/pack.py. id: [frame height at 480 px width, version, seconds if the strip loops]\nexport const FRAMES = %d, COLS = %d, ROWS = %d, THUMBS = %r;\nexport const MB = %d; // size of all strips\nexport const MEDIA = %s;\n' % (n, COLS, -(-len(ids) // COLS), 'anim/thumbs.webp?v=' + tv, round(sum(os.path.getsize(f'{OUT}/{i}.webp') for i in ids) / 1e6), json.dumps({i: old[i] for i in ids}, separators=(',', ':'))))
    sz = [os.path.getsize(f'{OUT}/{i}.webp') for i in ids]; print(len(ids), 'strips', round(sum(sz) / 1e6, 1), 'MB, largest', max(sz) // 1024, 'kB, thumbs', os.path.getsize(OUT + '/thumbs.webp') // 1024, 'kB')
