# Muscles that carry several fibre groups are cut finer and the borders are laid again by the rules from build.py, otherwise they follow the coarse triangles.
import numpy as np
def fine(B, V, FA, O, kind, reg, rest, col):
    ix = B.regs.index; find = lambda *n: [i for i, q in enumerate(B.names) if q.startswith(n)]
    cut = np.isin(O, find('Latissimus', 'Descending part of trap', 'Sternocostal', 'External abd')); fc = FA[cut[FA[:, 0]]]; FA = FA[~cut[FA[:, 0]]]
    for _ in range(3):
        ed = np.sort(np.concatenate([fc[:, [0, 1]], fc[:, [1, 2]], fc[:, [2, 0]]]), 1); u, inv = np.unique(ed, axis=0, return_inverse=True); m = inv.ravel().reshape(3, -1) + len(V)
        V, rest, col = [np.concatenate([q, (q[u[:, 0]] + q[u[:, 1]]) / 2]) for q in (V, rest, col)]; kind, reg, O = np.concatenate([kind, np.maximum(kind[u[:, 0]], kind[u[:, 1]])]), np.concatenate([reg, reg[u[:, 0]]]), np.concatenate([O, O[u[:, 0]]])
        fc = np.concatenate([np.c_[fc[:, 0], m[0], m[2]], np.c_[m[0], fc[:, 1], m[1]], np.c_[m[2], m[1], fc[:, 2]], np.c_[m[0], m[1], m[2]]])
    x, y, z = np.abs(rest[:, 0]), rest[:, 1], rest[:, 2]; ph = np.degrees(np.arctan2(1.31 - z, .165 - x)); own = lambda n: np.isin(O, find(n))
    q = own('Latissimus'); reg[q] = np.where(ph < 44, ix('lat-thor'), np.where(ph < 68, ix('lat-lumb'), ix('lat-iliac')))[q]; q = own('Descending part of trap'); reg[q] = np.where(z > 1.345, ix('trap-mid'), ix('trap-low'))[q]
    q = own('Sternocostal'); reg[q] = np.where(z < 1.255 - .25 * (x - .02), ix('pec-cost'), ix('pec-stern'))[q]; q = own('External abd'); reg[q] = np.where((x < .062 + .012 * np.clip((z - .95) / .2, 0, 1)) & (y < -.03), ix('abs'), ix('obliq'))[q]
    return V, np.concatenate([FA, fc]), O, kind, reg, rest, col
def faces(rg, FA):  # a face belongs to the region of most of its corners
    a, b, c = rg[FA].T; return np.where((a == b) | (a == c), a, np.where(b == c, b, np.maximum(np.maximum(a, b), c)))
