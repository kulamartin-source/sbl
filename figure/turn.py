# The light figure that Learning turns with a finger: python turn.py [triangles]   (numpy, trimesh, embreex and fast-simplification, no Blender)
# Takes figure.npz, rig.npz and bones.npz from work/, drops what no camera can see, thins out the right half and packs it with a few poses into anim/body-3d.bin. js/turn.js draws it and mirrors the left half.
import sys, os, gzip, numpy as np, trimesh, fast_simplification
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); os.chdir(HERE)
import rig; from rig import quat, BONES, IX
from moves import stand, F, AB
NT = int(sys.argv[1]) if len(sys.argv) > 1 else 15000; KEYS = 7; B = rig.Body('work'); FN = [b for b in BONES if b[0] == 'f' and b[1:2].isdigit()]
rest = stand(w=.13, toe=.3, arm=F(13, 12, 10, (.1, -1, 0), pron=48, curl=.3))
arm = lambda el, pl, fore, pron: dict(arm=dict(up=(el, pl), fore=fore, el=8, pron=pron, curl=.3))
side = arm(90, 2, (0, -1, 0), 75)
MOVES = {'sagittal': AB(rest, arm(96, 88, (.35, 0, 1), 100)), 'frontal': AB(rest, side), 'transverse': AB(AB(rest, side)(1), arm(90, 94, (1, 0, 0), 75))}
G = {k: [B.solve(p(i / (KEYS - 1)))['G'] for i in range(KEYS)] for k, p in MOVES.items()}
# The fingers stay as they are in every pose, so bake them and let the hand carry them.
g0 = G['sagittal'][0]; I = (np.eye(3), np.zeros(3)); fix = {b: I for b in BONES}
for b in FN: Rh, th = g0['hand' + b[-2:]]; R, t = g0[b]; fix[b] = (Rh.T @ R, Rh.T @ (t - th))
v0 = B.skin(fix).astype(float); ids = [b for b in BONES if b[-2:] != '_l' and b not in FN]; to = np.array([ids.index(('hand' + b[-2:]) if b in FN else b) if b[-2:] != '_l' else ids.index('hand_r' if b in FN else b[:-2] + '_r') for b in BONES])
# Some parts of the model are inside out, Blender does not mind. The volume of each side of a part tells, so turn those faces around.
fo = B.obj[B.f[:, 0]]; part = fo * 2 + (v0[B.f][:, :, 0].mean(1) > 0); mid = np.array([np.bincount(part, v0[B.f].mean(1)[:, k], fo.max() * 2 + 2) for k in range(3)]).T / np.maximum(np.bincount(part, minlength=fo.max() * 2 + 2), 1)[:, None]
c = v0[B.f] - mid[part][:, None]; vol = np.bincount(part, np.einsum('ij,ij->i', c[:, 0], np.cross(c[:, 1], c[:, 2])), fo.max() * 2 + 2); B.f = np.where((vol[part] < 0)[:, None], B.f[:, ::-1], B.f); print('turned around', (vol < 0).sum(), 'of', (vol != 0).sum())
# Right half only, without the shorts, faces across the middle are cut there.
f = B.f[(fo != B.names.index('shorts')) & (v0[B.f][:, :, 0].min(1) < -1e-4)]
# What can be seen in any of the poses: rays outwards from each face.
rng = np.random.RandomState(1); D = rng.normal(size=(64, 3)); D /= np.linalg.norm(D, axis=1)[:, None]; seen = np.zeros(len(f), bool); full = B.f[fo != B.names.index('shorts')]
for g in (g0, G['sagittal'][3], G['sagittal'][-1], G['frontal'][3], G['frontal'][-1], G['transverse'][3], G['transverse'][-1]):
    v = B.skin(g).astype(float); m = trimesh.Trimesh(v, full, process=False); E = m.ray; c = v[f].mean(1); n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-12
    for d in D:
        q = np.where(~seen)[0]; q = q[n[q] @ d > .05]
        if len(q): seen[q[~E.intersects_any(c[q] + n[q] * 2e-4, np.tile(d, (len(q), 1)))]] = True
print('visible', seen.sum(), 'of', len(f))
vs = np.zeros(len(v0), bool); vs[f[seen]] = True
for _ in range(2): vs[f[vs[f].any(1)]] = True  # two rings more, so the edges of the patches stay under their neighbours
f = f[vs[f].all(1)]; use, inv = np.unique(f, return_inverse=True); P, FA = v0[use], inv.reshape(-1, 3)
N = np.zeros_like(v0); fn = np.cross(v0[B.f[:, 1]] - v0[B.f[:, 0]], v0[B.f[:, 2]] - v0[B.f[:, 0]]); [np.add.at(N, B.f[:, k], fn) for k in range(3)]; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12
P[:, 0] = np.minimum(P[:, 0], 0); p, t = fast_simplification.simplify(P.astype('f4'), FA.astype('i4'), target_count=NT, agg=4); p = p.astype(float); p[:, 0] = np.minimum(p[:, 0], 0)
ed = np.sort(np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1); u, n = np.unique(ed, axis=0, return_counts=True); rim = np.unique(u[n == 1]); p[rim[p[rim, 0] > -.007], 0] = 0  # the halves meet without a gap
k = cKDTree(np.c_[v0[use], N[use] * .004]); tn = np.zeros_like(p); fn = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]); [np.add.at(tn, t[:, j], fn) for j in range(3)]; tn /= np.linalg.norm(tn, axis=1)[:, None] + 1e-12
src = use[k.query(np.c_[p, tn * .004])[1]]; nrm = N[src]
W = np.zeros((len(p), len(ids))); [np.add.at(W, (np.arange(len(p)), to[B.top[src, j]]), B.w[src, j]) for j in range(6)]
J = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, J, 1); w /= w.sum(1)[:, None]; w8 = np.round(w * 255).astype(int); w8[:, 0] += 255 - w8.sum(1)
# Soft shadow in the folds, the mean of the standing pose and the arms out.
ao = np.zeros(len(p)); H = rng.normal(size=(160, 3)); H /= np.linalg.norm(H, axis=1)[:, None]
for g in (g0, G['frontal'][-1]):
    v = B.skin(g).astype(float); E = trimesh.Trimesh(v, full, process=False).ray; x = v[src]; q = np.zeros_like(v); fn = np.cross(v[full[:, 1]] - v[full[:, 0]], v[full[:, 2]] - v[full[:, 0]]); [np.add.at(q, full[:, j], fn) for j in range(3)]; q /= np.linalg.norm(q, axis=1)[:, None] + 1e-12; q = q[src]; a, b = np.zeros(len(p)), np.zeros(len(p))
    for d in H:
        c = q @ d; s = np.where(c > 0)[0]; loc, ri, _ = E.intersects_location(x[s] + q[s] * 1.5e-3, np.tile(d, (len(s), 1)), multiple_hits=False); dist = np.full(len(s), 9.); dist[ri] = np.linalg.norm(loc - x[s][ri], axis=1); a[s] += c[s] * np.clip(dist / .16, 0, 1) ** .7; b[s] += c[s]
    ao += a / b / 2
grey = np.array([178, 214, 186, 82, 128])[B.kind[src]]  # muscle, tendon, skin, briefs, what fills the gaps
lo, hi = p.min(0), p.max(0); q = np.round((p - lo) / (hi - lo) * 65535).astype('<u2')
def dq(g):
    out = []
    for b in ids: R, tr = g[b]; r = quat(R); r = r / np.linalg.norm(r); r = -r if r[0] < 0 else r; out += [*r, -.5 * np.dot(tr, r[1:]), *(.5 * (r[0] * tr + np.cross(tr, r[1:])))]
    return out
poses = np.array([[dq(g) for g in G[m]] for m in MOVES], '<f4')
# An order that packs better: triangles by place, vertices by first use.
t = t[np.lexsort(np.round(p[t].mean(1) / .05).T)]; seq, at = np.unique(t.ravel(), return_index=True); vo = seq[np.argsort(at)]; new = np.zeros(len(p), int); new[vo] = np.arange(len(vo)); t = new[t]
vert = np.zeros(len(vo), [('p', '<u2', 4), ('n', 'i1', 4), ('j', 'u1', 4), ('w', 'u1', 4)]); vert['p'] = np.c_[q[vo], np.round(ao[vo] * 65535)]; vert['n'] = np.round(np.c_[nrm[vo] * 127, grey[vo] / 2]); vert['j'] = J[vo]; vert['w'] = w8[vo]
raw = np.array([len(vo), len(t), len(ids), len(MOVES), KEYS], '<u4').tobytes() + np.r_[lo, hi - lo].astype('<f4').tobytes() + poses.tobytes() + b''.join(vert[x].tobytes() for x in vert.dtype.names) + t.astype('<u2').tobytes()
open('../anim/body-3d.bin', 'wb').write(gzip.compress(raw, 9, mtime=0)); print(len(vo), 'points', len(t), 'triangles', len(raw) // 1024, 'kB, packed', os.path.getsize('../anim/body-3d.bin') // 1024, 'kB; ao', np.percentile(ao, [1, 20, 50, 90]).round(2))
