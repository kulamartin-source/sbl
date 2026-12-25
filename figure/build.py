# Step 2: joins muscles, welded skin, shorts and filler into one mirrored mesh, figure.npz.
# blender -b -Y --factory-startup --python build.py -- <work folder>
import bpy, bmesh, sys, json, numpy as np
W = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
REG = ['none', 'pec-clav', 'pec-stern', 'pec-cost', 'delt-ant', 'delt-mid', 'delt-post', 'lat-iliac', 'lat-lumb', 'lat-thor', 'teres', 'trap-up', 'trap-mid', 'trap-low', 'rhomb', 'rot-ext', 'rot-int', 'serratus', 'bic-long', 'bic-short', 'brachialis', 'brachiorad', 'tri-long', 'tri-lat', 'tri-med', 'wrist-flex', 'wrist-ext', 'rec-fem', 'vasti', 'ham-bi', 'ham-short', 'glute-max', 'glute-med', 'add-mag', 'add-other', 'hip-flex', 'gastro', 'soleus', 'tib-ant', 'abs', 'obliq', 'erector', 'neck-flex', 'neck-ext']
R = {n: i for i, n in enumerate(REG)}
# In the model the ascending and descending trapezius are named the other way round, position decides.
MAP = {'Clavicular head of pectoralis': 'pec-clav', 'Sternocostal head of pectoralis': 'pec-stern', '(Abdominal part of pectoralis': 'pec-cost', 'Clavicular part of deltoid': 'delt-ant', 'Acromial part of deltoid': 'delt-mid', 'Scapular spinal part of deltoid': 'delt-post',
 'Latissimus': 'lat-lumb', 'Teres major': 'teres', 'Ascending part of trap': 'trap-up', 'Transverse part of trap': 'trap-mid', 'Descending part of trap': 'trap-low', 'Rhomboid': 'rhomb', 'Infraspinatus': 'rot-ext', 'Teres minor': 'rot-ext', 'Subscapularis': 'rot-int', 'Serratus anterior': 'serratus',
 'Long head of biceps brachii': 'bic-long', 'Short head of biceps brachii': 'bic-short', 'Brachialis': 'brachialis', 'Brachioradialis': 'brachiorad', 'Long head of triceps': 'tri-long', 'Lateral head of triceps': 'tri-lat', 'Medial head of triceps': 'tri-med',
 'Flexor carpi radialis': 'wrist-flex', 'Palmaris longus': 'wrist-flex', 'Humeral head of flexor carpi ulnaris': 'wrist-flex', 'Ulnar head of flexor carpi ulnaris': 'wrist-flex', 'Humero-ulnar head of flexor digitorum': 'wrist-flex', 'Flexor digitorum profundus': 'wrist-flex', 'Flexor pollicis longus': 'wrist-flex',
 'Extensor carpi': 'wrist-ext', 'Extensor digitorum.': 'wrist-ext', 'Extensor digiti minimi': 'wrist-ext', 'Humeral head of extensor carpi': 'wrist-ext', 'Ulnar head of extensor carpi': 'wrist-ext',
 'Rectus femoris': 'rec-fem', 'Vastus': 'vasti', 'Semitendinosus': 'ham-bi', 'Semimembranosus': 'ham-bi', 'Long head of biceps femoris': 'ham-bi', 'Short head of biceps femoris': 'ham-short', 'Gluteus maximus': 'glute-max', 'Gluteus medius': 'glute-med', 'Adductor magnus': 'add-mag', 'Adductor longus': 'add-other', 'Adductor brevis': 'add-other', 'Pectineus': 'add-other', 'Gracilis': 'add-other',
 'Psoas': 'hip-flex', 'Iliacus': 'hip-flex', 'Sartorius': 'hip-flex', 'Tensor fasciae': 'hip-flex', 'Medial head of gastrocnemius': 'gastro', 'Lateral head of gastrocnemius': 'gastro', 'Soleus': 'soleus', 'Tibialis anterior': 'tib-ant', 'Rectus abdominis': 'abs', 'External abdominal oblique': 'obliq',
 'Longissimus': 'erector', 'Iliocostalis': 'erector', 'Spinalis': 'erector', 'Sternocleidomastoid': 'neck-flex', 'Scalenus anterior': 'neck-flex', 'Splenius': 'neck-ext'}
KIND = {'muscle': 0, 'tendon': 1, 'skin': 2, 'shorts': 3, 'fill': 4}
V, Fa, kind, reg, obj, onames = [], [], [], [], [], []
off = 0
def put(v, f, k, r, name):
    global off
    V.append(v); Fa.append(f + off); kind.append(np.broadcast_to(k, len(v)).astype('i1')); reg.append(np.broadcast_to(r, len(v)).astype('i1')); obj.append(np.full(len(v), len(onames), 'i2')); onames.append(name); off += len(v)

d = np.load(W + '/body.npz'); meta = json.loads(str(d['meta'])); v, f, fm, o = d['v'].astype(float), d['f'], d['fm'], d['o']
fo = o[f[:, 0]]
for i, m in enumerate(meta):
    if m['kind'] != 'muscle': continue
    idx = np.where(o == i)[0]; a = idx[0]; fs = f[fo == i] - a; mi = fm[fo == i] % 100; vv = v[idx]; n = m['name']
    r = next((R[x] for k, x in MAP.items() if n.startswith(k)), 0)
    tend = np.array([t == 'Tendon' for t in m['mats']] or [False]); ft = tend[np.minimum(mi, len(tend) - 1)]
    t = np.zeros(len(vv)); c = np.zeros(len(vv)); np.add.at(t, fs.ravel(), np.repeat(ft, 3)); np.add.at(c, fs.ravel(), 1)
    k = np.where(t / np.maximum(c, 1) > .5, 1, 0); rr = np.full(len(vv), r)
    if n.startswith('Latissimus'):
        ph = np.degrees(np.arctan2(1.31 - vv[:, 2], .165 - abs(vv[:, 0]))); rr[:] = np.where(ph < 44, R['lat-thor'], np.where(ph < 68, R['lat-lumb'], R['lat-iliac']))
    if n.startswith('External abdominal'):  # its front sheet covers the rectus
        rr[(abs(vv[:, 0]) < .062 + .012 * np.clip((vv[:, 2] - .95) / .2, 0, 1)) & (vv[:, 1] < -.03)] = R['abs']
    # drop tendons that run under the skin of the hand and foot
    wr = np.array([-.265, -.016, .854]); fa = wr - [-.215, .035, 1.099]; fa /= np.linalg.norm(fa); arm = vv[:, 0] < -.19
    cut = (arm & ((vv - wr) @ fa > .004)) | (vv[:, 2] < .062); keep = ~cut[fs].all(1)
    if not keep.all():
        fs = fs[keep]; u, inv = np.unique(fs, return_inverse=True); fs = inv.reshape(-1, 3); vv, k, rr = vv[u], k[u], rr[u]
        if not len(vv): continue
    if n.startswith('Descending part of trap'): rr[vv[:, 2] > 1.345] = R['trap-mid']
    if n.startswith('Sternocostal'): rr[vv[:, 2] < 1.255 - .25 * (abs(vv[:, 0]) - .02)] = R['pec-cost']
    if n.startswith(('Soleus', 'Vastus intermedius', 'Rhomboid', 'Levator', 'Longissimus', 'Iliocostalis', 'Spinalis', 'Splenius', 'Flexor digitorum profundus')):  # deeper layers step back a little
        nn = np.zeros_like(vv); fnm = np.cross(vv[fs[:, 1]] - vv[fs[:, 0]], vv[fs[:, 2]] - vv[fs[:, 0]]); [np.add.at(nn, fs[:, q], fnm) for q in range(3)]; vv = vv - nn / np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-12) * .002
    put(vv, fs, k, rr, n[:-2] if n.endswith('.r') else n)

# skin: weld, mirror, subdivide
s = np.load(W + '/skin.npz'); names = json.load(open(W + '/skin.json', encoding='utf8'))
bm = bmesh.new(); lay = bm.faces.layers.int.new('p')
vs = [bm.verts.new(x) for x in s['v']]
for q, p in zip(s['f'], s['p']):
    try: fc = bm.faces.new([vs[j] for j in q if j >= 0]); fc[lay] = int(p)
    except ValueError: pass
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-4)
seen = {}
dup = []
for fc in bm.faces:
    k = frozenset(x.index for x in fc.verts)
    if k in seen: dup.append(fc)
    seen[k] = 1
bmesh.ops.delete(bm, geom=dup, context='FACES')
for x in bm.verts:
    if abs(x.co.x) < 5e-4: x.co.x = 0
g = bmesh.ops.duplicate(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:])['geom']
bmesh.ops.scale(bm, verts=[x for x in g if isinstance(x, bmesh.types.BMVert)], vec=(-1, 1, 1)); bmesh.ops.reverse_faces(bm, faces=[x for x in g if isinstance(x, bmesh.types.BMFace)])
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-4)
loose = [x for x in bm.verts if not x.link_faces]; bmesh.ops.delete(bm, geom=loose, context='VERTS')
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
hole = [e for e in bm.edges if e.is_boundary and all(abs(x.co.x) < .09 and .7 < x.co.z < .95 for x in e.verts)]
fl = bmesh.ops.holes_fill(bm, edges=hole, sides=0)['faces']; uid = next(i for i, n in enumerate(names) if 'rogenital' in n)
for fc in fl: fc[lay] = uid
bmesh.ops.triangulate(bm, faces=fl); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
print('HOLES filled', len(fl))
bm.verts.ensure_lookup_table(); bm.verts.index_update()
print('SKIN', len(bm.verts), len(bm.faces), 'boundary', sum(e.is_boundary for e in bm.edges), 'nonmanifold', sum(len(e.link_faces) > 2 for e in bm.edges))
uro = {i for i, n in enumerate(names) if 'rogenital' in n or 'Anal' in n}
bad = [x for x in bm.verts if any(fc[lay] in uro for fc in x.link_faces)]
ring = set(bad)
for _ in range(5): ring |= {e.other_vert(x) for x in list(ring) for e in x.link_edges}
ring = [x for x in ring if .74 < x.co.z < .93]
# the crotch: collapse the genital region to the plane of its neighbours, then relax
for _ in range(400): 
    for x in bad: x.co = sum((e.other_vert(x).co for e in x.link_edges), x.co * 0) / len(x.link_edges)
for _ in range(12): bmesh.ops.smooth_vert(bm, verts=ring, factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
bm.normal_update()
def arrays(b, sel):
    b.verts.index_update(); fs = [fc for fc in b.faces if sel(fc)]; T = []
    for fc in fs:
        q = [x.index for x in fc.verts]; T += [(q[0], q[i], q[i + 1]) for i in range(1, len(q) - 1)]
    T = np.array(T); u, inv = np.unique(T, return_inverse=True); vs = [b.verts[i] for i in u] if not b.verts.ensure_lookup_table() else 0
    return np.array([x.co for x in vs]), np.array([x.normal for x in vs]), inv.reshape(-1, 3)
HEAD = ('Frontal reg', 'Parietal', 'Occipital', 'Temporal', 'Auricular', 'Mastoid', 'Buccal', 'Parotideo', 'Zygomatic', 'Infra-orb', 'Orbital', 'Nasal', 'Oral', 'Mental', 'Eyebrow', 'Philtrum', 'Labial', 'Angle of mouth', 'Tubercle of upper', 'Nasolabial', 'Mentolabial', 'Helix', 'Antihelix', 'Concha', 'Cavity of', 'Cymba', 'Crura', 'Lobule', 'Tragus', 'Antitragus', 'Scapha', 'Triangular fossa', 'Fossa anti', 'Intertragic', 'Anterior notch', 'Apex', 'Posterior auricular', 'Eminentia', 'Submandibular', 'Submental')
HAND = ('Dorsal surfaces of digits of hand', 'Palmar surfaces', 'Dorsum of hand', 'Palm', 'Anterior region of wrist', 'Posterior region of wrist', 'Radial fov')
FOOT = ('Dorsal surfaces of digits of foot', 'Plantar surfaces', 'Dorsum of foot', 'Sole', 'Heel', 'Medial border of foot', 'Lateral border of foot', 'Metatarsal', 'Hallucial', 'Anterior region of ankle', 'Medial mall', 'Lateral mall', 'Medial retro', 'Lateral retro', 'Proximal trans', 'Distal trans')
part = ['head' if n.startswith(HEAD) else 'hand' if n.startswith(HAND) else 'foot' if n.startswith(FOOT) else 'body' for n in names]
# filler: everything under the muscles, 7 mm below the skin
LIMB = {i: 'arm' if any(k in n.lower() for k in ('arm', 'elbow', 'wrist', 'cubital', 'bicipital')) else 'leg' if any(k in n.lower() for k in ('thigh', 'knee', 'leg.', 'ankle', 'popliteal', 'femoral')) else 'trunk' for i, n in enumerate(names)}
co, no, T = arrays(bm, lambda fc: part[fc[lay]] == 'body' and fc[lay] not in uro)
own = np.array([LIMB[fc[lay]] for fc in bm.faces if part[fc[lay]] == 'body' and fc[lay] not in uro for _ in range(len(fc.verts) - 2)])
from mathutils.bvhtree import BVHTree
from mathutils import Vector
mv = np.concatenate(V); mf = np.concatenate(Fa); tree = BVHTree.FromPolygons(np.concatenate([mv, mv * [-1, 1, 1]]).tolist(), np.concatenate([mf, mf + len(mv)]).tolist())
dep = np.full(len(co), np.nan)
for i in range(len(co)):
    h = tree.ray_cast(Vector(co[i] + no[i] * .012), Vector(-no[i]), .07)
    if h[0] is not None: dep[i] = h[3] - .012
E = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0)
dep = np.where(np.isnan(dep), .018, np.clip(dep, 0, .04)) + .006
for _ in range(2):  # the deepest neighbour wins, then relax
    m = dep.copy(); np.maximum.at(m, E[:, 0], dep[E[:, 1]]); np.maximum.at(m, E[:, 1], dep[E[:, 0]]); dep = m
for _ in range(6):
    t = dep.copy(); n = np.ones(len(dep)); np.add.at(t, E[:, 0], dep[E[:, 1]]); np.add.at(t, E[:, 1], dep[E[:, 0]]); np.add.at(n, E.ravel(), 1); dep = t / n
print('FILL depth', np.percentile(dep, [5, 50, 95]).round(4))
for nm in ('trunk', 'arm', 'leg'):
    t = T[own == nm]; u, inv = np.unique(t, return_inverse=True); put((co - no * dep[:, None])[u], inv.reshape(-1, 3), 4, 0, 'fill-' + nm)
co, no, T = arrays(bm, lambda fc: part[fc[lay]] == 'head'); put(co - no * .013, T, 4, 0, 'fill-head')
bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=1, use_grid_fill=True, smooth=1.0)
bmesh.ops.smooth_vert(bm, verts=bm.verts[:], factor=.25, use_axis_x=True, use_axis_y=True, use_axis_z=True); bm.normal_update()
for p in ('head', 'hand', 'foot'):
    co, no, T = arrays(bm, lambda fc: part[fc[lay]] == p); put(co, T, 2, 0, 'skin-' + p)
for z in (.985, .735):
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, z), plane_no=(0, 0, 1))
for sx in (1, -1):  # leg line of the brief used when the glutes are the target
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(sx * .035, 0, .80), plane_no=(-sx * .75, 0, 1))
bm.normal_update()
def cloth(sel, gap, name):
    co, no, T = arrays(bm, sel); d = np.full(len(co), .02)
    for i in range(len(co)):
        h = tree.ray_cast(Vector(co[i] + no[i] * .015), Vector(-no[i]), .08)
        if h[0] is not None: d[i] = h[3] - .015
    E = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0)
    for _ in range(5): m = d.copy(); np.minimum.at(m, E[:, 0], d[E[:, 1]]); np.minimum.at(m, E[:, 1], d[E[:, 0]]); d = m
    for _ in range(25): t = d.copy(); n = np.ones(len(d)); np.add.at(t, E[:, 0], d[E[:, 1]]); np.add.at(t, E[:, 1], d[E[:, 0]]); np.add.at(n, E.ravel(), 1); d = t / n
    p = co - no * (np.clip(d, -.01, .04) - gap)[:, None]
    for _ in range(3): t = p.copy(); n = np.ones((len(p), 1)); np.add.at(t, E[:, 0], p[E[:, 1]]); np.add.at(t, E[:, 1], p[E[:, 0]]); np.add.at(n, E.ravel(), 1); q = t / n; q[:, 2] = p[:, 2]; p = q
    put(p, T, 3, 0, name)
trunk = lambda fc: part[fc[lay]] == 'body' and LIMB[fc[lay]] != 'arm'
def brief(fc):
    c = fc.calc_center_median(); x = abs(c.x); return trunk(fc) and c.z < .985 and (c.z > .80 + (x - .035) * .75 if c.y < .02 else (c.z > .955 or x < .018) and c.z > .80)
cloth(lambda fc: trunk(fc) and .735 < fc.calc_center_median().z < .985, .006, 'shorts'); cloth(brief, .005, 'brief')
V = np.concatenate(V); F = np.concatenate(Fa); K = np.concatenate(kind); G = np.concatenate(reg); O = np.concatenate(obj)
# mirror the muscles (skin is already whole)
mus = np.array([not (n.startswith(('fill', 'skin', 'shorts', 'brief'))) for n in onames])[O]
mi = np.where(mus)[0]; new = np.full(len(V), -1); new[mi] = np.arange(len(mi)) + len(V)
Fm = F[mus[F[:, 0]]]; F = np.concatenate([F, new[Fm][:, ::-1]]); V = np.concatenate([V, V[mi] * [-1, 1, 1]]); K = np.concatenate([K, K[mi]]); G = np.concatenate([G, G[mi]]); O = np.concatenate([O, O[mi]])
np.savez_compressed(W + '/figure.npz', v=V.astype('f4'), f=F.astype('i4'), kind=K, reg=G, obj=O, names=json.dumps(onames), regs=json.dumps(REG))
print('FIGURE', len(V), len(F))
