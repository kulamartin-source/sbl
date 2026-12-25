# Which rig bones may move each muscle and how strongly.
import numpy as np, json
from rig import MID, BONES, IX, FING

ALLOW = [  # first match wins
 ('skin-head', 'head neck'), ('fill-head', 'head neck'), ('skin-hand', 'fore hand ' + ' '.join(FING)), ('skin-foot', 'shank foot toes'), ('shorts', 'pelvis sp1 thigh'), ('brief', 'pelvis sp1 thigh'), ('fill-trunk', 'pelvis sp1 sp2 chest neck scap humP thighP'), ('fill-arm', 'scap hum fore hand'), ('fill-leg', 'pelvis thigh shank foot'),
 ('pectoralis', 'chest clav humP'), ('deltoid', 'clav scap hum'), ('Ascending part of trap', 'head neck chest clav scap'), ('Transverse part of trap', 'chest clav scap'), ('Descending part of trap', 'chest scap'),
 ('Latissimus', 'pelvis sp1 sp2 chest humP'), ('Infraspinatus', 'scap hum'), ('Teres', 'scap hum'), ('Supraspinatus', 'scap hum'), ('Subscapularis', 'scap hum'), ('Serratus anterior', 'chest scap'), ('Rhomboid', 'chest scap'), ('Levator scap', 'neck scap'),
 ('Longissimus', 'pelvis sp1 sp2 chest'), ('Iliocostalis', 'pelvis sp1 sp2 chest'), ('Spinalis', 'sp1 sp2 chest'), ('Rectus abdominis', 'pelvis sp1 sp2 chest'), ('External abdominal', 'pelvis sp1 sp2 chest'),
 ('Sternocleido', 'chest neck head'), ('Splenius', 'chest neck head'), ('Scalenus', 'chest neck'), ('Sternohyoid', 'chest neck head'), ('Omohyoid', 'chest neck head'),
 ('biceps brachii', 'scap hum fore'), ('Coracobr', 'scap hum'), ('Brachialis', 'hum fore'), ('Long head of triceps', 'scap hum fore'), ('head of triceps', 'hum fore'), ('Anconeus', 'hum fore'),
 ('Gluteus', 'pelvis thigh'), ('Tensor', 'pelvis thigh'), ('Iliotibial', 'pelvis thigh shank'), ('Psoas', 'sp1 sp2 pelvis thigh'), ('Iliacus', 'pelvis thigh'), ('Rectus femoris', 'pelvis thigh shank'), ('Vastus', 'thigh shank'), ('Sartorius', 'pelvis thigh shank'), ('Gracilis', 'pelvis thigh shank'), ('Adductor', 'pelvis thigh'), ('Pectineus', 'pelvis thigh'),
 ('Long head of biceps femoris', 'pelvis thigh shank'), ('Short head of biceps femoris', 'thigh shank'), ('Semi', 'pelvis thigh shank'), ('gastrocnemius', 'thigh shank foot'), ('Popliteus', 'thigh shank'), ('Soleus', 'shank foot'), ('Calcaneal', 'shank foot'), ('Tibialis', 'shank foot'), ('digitorum longus', 'shank foot'), ('hallucis longus', 'shank foot'), ('Fibularis', 'shank foot'),
 ('', 'hum fore hand')]

def weights(W):
    d = np.load(W + '/figure.npz'); v, f, obj, names = d['v'].astype(float), d['f'], d['obj'], json.loads(str(d['names']))
    b = np.load(W + '/bones.npz'); J = {k: np.array(x) for k, x in json.loads(str(b['joints'])).items()}; P = {k[2:]: b[k].astype(float) for k in b.files if k.startswith('p_')}
    P['fore'] = np.concatenate([P['fore'], P['rad']])
    for i in range(5):
        for j in range(3): a, c = J[f'f{i}{j}'], J[f'f{i}{j+1}']; P[f'f{i}{j}'] = a + (c - a) * np.linspace(0.05, .95, 12)[:, None]
    for i in range(1, 5): a, c = J['hand'], J[f'f{i}0']; P['hand'] = np.concatenate([P['hand'], a + (c - a) * np.linspace(0, .97, 12)[:, None]])
    for k in ('pelvis', 'chest', 'head'): P[k] = np.concatenate([P[k], P[k] * [-1, 1, 1]])
    hp = P['hum']; P['humP'] = hp[hp[:, 2] > 1.285]; tp = P['thigh']; P['thighP'] = tp[tp[:, 2] > .74]
    for b0, ks, dy in (('chest', np.linspace(1.215, 1.43, 14), .062), ('sp2', np.linspace(1.08, 1.19, 8), .05), ('sp1', np.linspace(.98, 1.06, 6), .05), ('neck', np.linspace(1.45, 1.53, 6), .035)):
        yy = np.interp(ks, [.96, 1.067, 1.195, 1.3, 1.38, 1.443, 1.53], [.017, .002, .032, .05, .035, .021, .013]); P[b0] = np.concatenate([P[b0], np.c_[ks * 0, yy + dy, ks], np.c_[ks * 0, yy, ks]])
    left = v[:, 0] > 0; r = v.copy(); r[left, 0] *= -1  # everything is solved on the right side
    base = list(P); bi = {k: i for i, k in enumerate(base)}; w = np.zeros((len(v), len(base)), 'f4')
    for o, n in enumerate(names):
        idx = np.where(obj == o)[0]; al = next(a for k, a in ALLOW if k in n).split(); p = 5 if n == 'skin-hand' else 4 if n == 'skin-foot' else 3
        D = np.empty((len(idx), len(al)))
        for c, bn in enumerate(al):
            q = P[bn]
            for s in range(0, len(idx), 4000): D[s:s + 4000, c] = np.sqrt(((r[idx[s:s + 4000], None] - q[None]) ** 2).sum(-1).min(1))
            z = r[idx, 2]
            if bn == 'pelvis': D[:, c] *= 1 + np.clip(.86 - z, 0, 1) * 14
            if bn in ('thigh', 'thighP') and 'pelvis' in al: D[:, c] *= 1 + np.clip(z - .87, 0, 1) * 16
        x = 1 / (D + .005) ** p; x /= x.sum(1, keepdims=True)
        for c, bn in enumerate(al): w[idx, bi[{'humP': 'hum', 'thighP': 'thigh'}.get(bn, bn)]] += x[:, c]
    sh = np.where(np.isin(obj, [i for i, n in enumerate(names) if n in ('shorts', 'brief')]))[0]; un = np.where(np.isin(obj, [i for i, n in enumerate(names) if not n.startswith(('shorts', 'brief', 'skin', 'fill'))]) & (v[:, 2] > .66) & (v[:, 2] < 1.02) & (abs(v[:, 0]) < .2) & (v[:, 0] <= .002))[0]
    un = un[~np.isin(obj[un], [i for i, n in enumerate(names) if 'digit' in n or 'pollicis' in n or 'carpi' in n])]
    for a in range(0, len(sh), 1500):
        q = sh[a:a + 1500]; D = ((r[q, None] - r[un][None]) ** 2).sum(-1); j = np.argpartition(D, 6, 1)[:, :6]; k = 1 / (np.take_along_axis(D, j, 1) + 1e-5); k /= k.sum(1, keepdims=True); w[q] = (w[un[j]] * k[:, :, None]).sum(1)
    # relax along the mesh
    E = np.unique(np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1), axis=0); deg = np.bincount(E.ravel(), minlength=len(v)).astype('f4')[:, None] + 1
    hand = np.isin(obj, [i for i, n in enumerate(names) if n == 'skin-hand']); 
    for it in range(14):
        t = w.copy()
        for c in range(w.shape[1]): t[:, c] += np.bincount(E[:, 0], w[E[:, 1], c], len(v)) + np.bincount(E[:, 1], w[E[:, 0], c], len(v))
        t /= deg; w = np.where(hand[:, None], w if it > 2 else t, t)
    out = np.zeros((len(v), len(BONES)), 'f4')
    A, B = J['hum'], J['fore']; th = np.clip(((r - A) @ (B - A)) / ((B - A) @ (B - A)), 0, 1); th = np.clip((th - .05) / .6, 0, 1)
    A, B = J['fore'], J['hand']; tf = np.clip(((r - A) @ (B - A)) / ((B - A) @ (B - A)), 0, 1) * 3
    A, B = J['thigh'], J['shank']; tl = np.clip(((r - A) @ (B - A)) / ((B - A) @ (B - A)), 0, 1); tl = np.clip((tl - .0) / .6, 0, 1)
    for k, i in bi.items():
        if k in MID: out[:, IX[k]] = w[:, i]; continue
        if k in ('rad', 'humP', 'thighP'): continue
        parts = {'hum': [('humA', 1 - th), ('humB', th)], 'thigh': [('thighA', 1 - tl), ('thighB', tl)], 'fore': [(f'tw{j}', np.clip(1 - abs(tf - j), 0, 1)) for j in range(4)]}.get(k, [(k, 1)])
        for nm, m in parts: out[~left, IX[nm + '_r']] = (w[:, i] * m)[~left]; out[left, IX[nm + '_l']] = (w[:, i] * m)[left]
    top = np.argsort(-out, 1)[:, :6]; tw = np.take_along_axis(out, top, 1); tw /= tw.sum(1, keepdims=True)
    np.savez_compressed(W + '/rig.npz', top=top.astype('i2'), w=tw.astype('f4')); return top, tw
