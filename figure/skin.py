# Step 1b: welds the skin patches into one smooth surface. blender -b raw.blend --python skin.py -- skin.json skin.npz
import bpy, sys, json, numpy as np
from collections import Counter
a = sys.argv[sys.argv.index('--') + 1:]
names = json.load(open(a[0], encoding='utf8'))
bpy.context.view_layer.update()
V, F, P, off = [], [], [], 0
c = Counter()
for i, n in enumerate(names):
    o = bpy.data.objects[n]; me = o.data
    for m in o.modifiers: c[(m.type, getattr(m, 'levels', None), round(getattr(m, 'thickness', 0), 5), round(getattr(m, 'offset', 0), 3) if m.type == 'SOLIDIFY' else None)] += 1
    mw = np.array(o.matrix_world); co = np.array([v.co for v in me.vertices]) @ mw[:3, :3].T + mw[:3, 3]
    flip = np.linalg.det(mw[:3, :3]) < 0
    for p in me.polygons:
        q = [x + off for x in p.vertices]; F.append(q[::-1] if flip else q); P.append(i)
    V.append(co); off += len(co)
print('MODS', c)
V = np.concatenate(V)
from mathutils.kdtree import KDTree
k = KDTree(len(V)); [k.insert(v, i) for i, v in enumerate(V)]; k.balance()
own = np.concatenate([[i] * len(bpy.data.objects[n].data.vertices) for i, n in enumerate(names)])
d = []
for i in range(0, len(V), 7):
    for co, j, dist in k.find_n(V[i], 6):
        if own[j] != own[i]: d.append(dist); break
d = np.array(d); print('NEAREST other patch', np.percentile(d, [0, 5, 10, 20, 30, 50]).round(5), len(V))
json.dump({'n': len(V)}, open(a[1] + '.json', 'w'))
np.savez_compressed(a[1], v=V, f=np.array([x + [-1] * (8 - len(x)) for x in F]), p=np.array(P))
