# Step 1c: bone point clouds per rig bone and joint centres. blender -b raw.blend --python bones.py -- out.npz
import bpy, sys, numpy as np, json
out = sys.argv[sys.argv.index('--') + 1]
bpy.context.view_layer.update()
def pts(n):
    o = bpy.data.objects[n]; mw = np.array(o.matrix_world); c = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', c); return c.reshape(-1, 3) @ mw[:3, :3].T + mw[:3, 3]
N = [o.name for o in bpy.data.objects if o.type == 'MESH']
def many(l): return np.concatenate([pts(n) for n in l])
ORD = ['first', 'second', 'third', 'fourth', 'fifth']; Cap = [x.capitalize() for x in ORD]
RIB = Cap + ['Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Twelfth']
disc = lambda n: pts('Intervertebral disc ' + n).mean(0)
B = {
 'pelvis': ['Hip bone.r', 'Sacrum'], 'chest': [r + ' rib.r' for r in RIB[:10]] + [f'Costal cartilage of {r.lower()} rib.r' for r in RIB[:10]] + ['Body of sternum', 'Manubrium of sternum', 'Xiphoid process'],
 'head': ['Frontal bone', 'Occipital bone', 'Parietal bone.r', 'Temporal bone.r', 'Mandible'], 'clav': ['Clavicle.r'], 'scap': ['Scapula.r'], 'hum': ['Humerus.r'], 'fore': ['Ulna.r'], 'rad': ['Radius.r'],
 'hand': [c + ' metacarpal bone.r' for c in Cap[1:]] + ['Capitate bone.r'], 'thigh': ['Femur.r'], 'shank': ['Tibia.r', 'Fibula.r', 'Patella.r'], 'foot': ['Talus.r', 'Calcaneus.r', 'Navicular bone.r'] + [c + ' metatarsal bone.r' for c in Cap],
 'toes': [f'Proximal phalanx of {o} finger of foot.r' for o in ORD] + [f'Distal phalanx of {o} finger of foot.r' for o in ORD],
}
for i, o in enumerate(ORD):
    seg = [Cap[0] + ' metacarpal bone.r', f'Proximal phalanx of {o} finger of hand.r', f'Distal phalanx of {o} finger of hand.r'] if i == 0 else [f'{p} phalanx of {o} finger of hand.r' for p in ('Proximal', 'Middle', 'Distal')]
    for j, s in enumerate(seg): B[f'f{i}{j}'] = [s]
P = {k: many(v) for k, v in B.items()}
d = {n: disc(n) for n in ('L5-S1', 'L4-L5', 'L3-L4', 'L2-L3', 'L1-L2', 'T12-L1', 'T11-T12', 'T10-T11', 'T5-T6', 'T1-T2', 'C7-T1', 'C5-C6', 'C4-C5', 'C2-C3')}
rng = np.random.RandomState(0)
def ball(c, r, n=60, ry=1): return c + rng.randn(n, 3) * [r, r * ry, .012] * .5
P['sp1'] = np.concatenate([ball(d[k] + [0, .03, 0], .035) for k in ('L4-L5', 'L3-L4')]); P['sp2'] = np.concatenate([ball(d[k] + [0, .03, 0], .035) for k in ('L1-L2', 'T12-L1', 'T11-T12')] + [pts('Eleventh rib.r'), pts('Twelfth rib.r')])
P['neck'] = np.concatenate([ball(d[k] + [0, .01, 0], .025) for k in ('C7-T1', 'C5-C6', 'C4-C5', 'C2-C3')])
def near(a, b, k=12):
    D = ((a[:, None] - b[None]) ** 2).sum(-1); i, j = np.unravel_index(np.argsort(D, None)[:k], D.shape); return (a[i].mean(0) + b[j].mean(0)) / 2
def sphere(p):
    A = np.c_[2 * p, np.ones(len(p))]; s = np.linalg.lstsq(A, (p ** 2).sum(1), rcond=None)[0]; return s[:3], np.sqrt(s[3] + (s[:3] ** 2).sum())
H, F = P['hum'], P['thigh']
J = {}
J['hum'], r1 = sphere(H[(H[:, 2] > H[:, 2].max() - .03) & (H[:, 0] > np.percentile(H[H[:, 2] > H[:, 2].max() - .03][:, 0], 45))])
hd = F[(F[:, 0] > -.095) & (F[:, 2] > .8)]; J['thigh'], r2 = sphere(hd[hd[:, 0] > np.percentile(hd[:, 0], 30)])
print('radius', r1, r2)
e = H[H[:, 2] < H[:, 2].min() + .02]; J['fore'] = np.array([(e[:, 0].min() + e[:, 0].max()) / 2, e[:, 1].mean(), H[:, 2].min() + .012])
rd = P['rad']; ul = P['fore']; J['hand'] = np.r_[(rd[rd[:, 2] < rd[:, 2].min() + .012].mean(0) * .6 + ul[ul[:, 2] < ul[:, 2].min() + .012].mean(0) * .4)] + [-.002, -.002, -.008]
k = F[F[:, 2] < F[:, 2].min() + .03]; J['shank'] = np.array([k[:, 0].mean(), (k[:, 1].min() + k[:, 1].max()) / 2 + .006, F[:, 2].min() + .022])
J['foot'] = near(P['shank'][P['shank'][:, 2] < .12], pts('Talus.r'), 60) + [0, 0, -.008]
J['toes'] = near(pts('Second metatarsal bone.r'), pts('Proximal phalanx of second finger of foot.r')) - [0, 0, .004]
cl = P['clav']; J['clav'] = cl[cl[:, 0] > cl[:, 0].max() - .012].mean(0); J['scap'] = near(cl, P['scap'], 30)
J['sp1'], J['sp2'], J['chest'] = d['L5-S1'], d['L2-L3'], d['T10-T11']; J['neck'] = d['C7-T1']; J['head'] = pts('Atlas (C1)').mean(0) + [0, -.005, .008]; J['pelvis'] = np.array([0, J['thigh'][1], J['thigh'][2]])
for i in range(5):
    a = f'f{i}0'; prev = pts('Trapezium bone.r') if i == 0 else pts(Cap[i] + ' metacarpal bone.r'); J[a] = near(prev, P[a])
    J[f'f{i}1'] = near(P[f'f{i}0'], P[f'f{i}1']); J[f'f{i}2'] = near(P[f'f{i}1'], P[f'f{i}2'])
    q = P[f'f{i}2']; x = J[f'f{i}2']; J[f'f{i}3'] = q[np.argmax(((q - x) ** 2).sum(1))]
for k in ('sp1', 'sp2', 'chest', 'neck', 'head'): J[k][0] = 0
for k, v in J.items(): print(k, np.round(v, 3).tolist())
sub = {k: v[rng.permutation(len(v))[:350]] for k, v in P.items()}
np.savez_compressed(out, joints=json.dumps({k: np.round(v, 5).tolist() for k, v in J.items()}), **{'p_' + k: v.astype('f4') for k, v in sub.items()})
