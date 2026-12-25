# Renders exercises to PNG frames. blender -b -Y --factory-startup --python render.py -- <work> <out> <ids or all> [frames] [size] [part/of]
import bpy, sys, os, json, time, numpy as np
HERE = os.path.dirname(os.path.abspath(sys.argv[sys.argv.index('--python') + 1])); sys.path.insert(0, HERE)
import rig, kit, importlib, glob
from rig import nz, ax, V3, UP
A = sys.argv[sys.argv.index('--') + 1:]; W, OUT, IDS = A[:3]; NF = int(A[3]) if len(A) > 3 else 12; SZ = int(A[4]) if len(A) > 4 else 480; PART = A[5] if len(A) > 5 else '0/1'
M = {}
for p in sorted(glob.glob(HERE + '/moves_*.py')): M.update(importlib.import_module(os.path.basename(p)[:-3]).M)
TG = json.load(open(W + '/targets.json')); ids = [i for i in TG if i in M] if IDS == 'all' else IDS.split(','); k, n = map(int, PART.split('/')); ids = ids[k::n]
bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; B = rig.Body(W); os.makedirs(OUT, exist_ok=True)
fo = B.obj[B.f[:, 0]]; SH, BR = B.names.index('shorts'), B.names.index('brief')
def lin(h): c = np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255; return np.where(c < .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
C = {'m': lin('#94979c'), 't': lin('#cfd0d0'), 's': lin('#a6a8ab'), 'c': lin('#26282c'), 'f': lin('#7c8085'), 'p': lin('#d4281f'), 'h': lin('#dc978c')}
MT = [lin('#4a4e54'), lin('#a3a8ae'), lin('#2e3238'), lin('#33363b'), lin('#22252a'), lin('#1f2226')]
def mat(name, rough, met=0, vc=True, col=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = met; b.inputs['Specular IOR Level'].default_value = .35
    if vc: a = m.node_tree.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; m.node_tree.links.new(a.outputs['Color'], b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value = (*col, 1)
    return m
def mesh(name, v, f, mt, smooth=True):
    me = bpy.data.meshes.new(name); me.vertices.add(len(v)); me.vertices.foreach_set('co', np.asarray(v, 'f4').ravel()); me.loops.add(len(f) * 3); me.loops.foreach_set('vertex_index', np.asarray(f, 'i4').ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, len(f) * 3, 3)); me.polygons.foreach_set('use_smooth', np.full(len(f), smooth)); me.update(); me.materials.append(mt); me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o
fig = {kd: mesh(kd, B.v, B.f[fo != (BR if kd == 'shorts' else SH)], mat('skin' + kd, .52)) for kd in ('shorts', 'brief')}
KM = [mat(f'k{i}', r, me, False, c) for i, (c, r, me) in enumerate(zip(MT, (.45, .3, .6, .5, .5, .7), (.2, .55, 0, .1, 0, 0)))]
s.render.engine = 'BLENDER_EEVEE'; e = s.eevee; e.taa_render_samples = int(os.environ.get('SPP', 24)); e.use_shadows = True; e.use_raytracing = os.environ.get('RT', '1') == '1'; e.ray_tracing_method = 'SCREEN'; e.use_fast_gi = True; e.fast_gi_method = 'AMBIENT_OCCLUSION_ONLY'; e.fast_gi_distance = .12
s.render.film_transparent = True; s.render.resolution_x = s.render.resolution_y = SZ; s.view_settings.view_transform = 'Standard'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.image_settings.compression = 15; s.render.use_persistent_data = True
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; bg = next(x for x in w.node_tree.nodes if x.type == 'BACKGROUND'); bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = .42
rigl = bpy.data.objects.new('L', None); bpy.context.collection.objects.link(rigl)
for nm, en, dr, an in (('key', 2.6, (-.55, .5, .9), 12), ('fill', .9, (.9, .45, .3), 40), ('rim', 1.0, (.3, -.9, .6), 25)):  # directions in camera space
    l = bpy.data.lights.new(nm, 'SUN'); l.energy = en; l.angle = np.radians(an); o = bpy.data.objects.new(nm, l); bpy.context.collection.objects.link(o); o.parent = rigl; from mathutils import Vector; o.rotation_euler = Vector(dr).to_track_quat('Z', 'Y').to_euler()
cam = bpy.data.cameras.new('c'); cam.lens = 85; co = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(co); s.camera = co; eq = None
from mathutils import Matrix
rep = {}
for id in ids:
    t0 = time.time(); mv = M[id]; kd = 'brief' if mv.get('brief') else 'shorts'; [setattr(o, 'hide_render', q != kd) for q, o in fig.items()]
    col = np.empty((len(B.v), 4), 'f4'); col[:, 3] = 1; base = np.array([C['m'], C['t'], C['s'], C['c'], C['f']])[B.kind]
    for key, q in (('s', 'h'), ('p', 'p')):
        mk = np.isin(B.reg, [B.regs.index(r) for r in TG[id][key]]); base[mk & (B.kind == 0)] = C[q]; tn = mk & (B.kind == 1); base[tn] = base[tn] * .7 + C[q] * .3
    if 'erector' in TG[id]['p'] + TG[id]['s']:  # the erectors lie under fascia and lats, so paint them through
        x, y, z = np.abs(B.v[:, 0]), B.v[:, 1], B.v[:, 2]; mk = (x > .012) & (x < np.interp(z, [.90, .97, 1.12, 1.30], [.030, .066, .062, .040])) & (y > .04) & (z > .90) & (z < 1.30) & (B.kind < 2); base[mk] = C['p' if 'erector' in TG[id]['p'] else 'h']
    col[:, :3] = base; me = fig[kd].data; me.color_attributes['Col'].data.foreach_set('color', col.ravel())
    P = []; warn = {}; foc = []
    for i in range(NF):
        x = i / max(NF - 1, 1); u = i / NF if mv.get('cycle') else x * x * (3 - 2 * x); st = B.solve(mv['pose'](u)); v = B.skin(st['G']); K = kit.Kit(); mv['eq'](K, st, u) if mv.get('eq') else None; P.append((v, K)); foc.append(st['at'](*mv['focus'][:2])) if 'focus' in mv else None
        for p in ('armr', 'arml', 'legr', 'legl'):
            if st[p].get('over', 0) > .01: warn[p + ' short'] = round(max(warn.get(p + ' short', 0), st[p]['over']), 3)
        for p in ('armr', 'arml'):
            if not -35 < (st[p]['pron'] + 90) % 360 - 90 < 178 or st[p]['wrist'] > 62: warn[p] = (round(float(st[p]['pron'])), round(float(st[p]['wrist'])))
    az, el = mv['cam']; R = ax(UP, az) @ ax(V3(1, 0, 0), -el); vd = R @ V3(0, 1, 0); rt = R @ V3(1, 0, 0); up = R @ UP  # az 0 looks at the face, 90 from the figure's left
    t1 = time.time(); al = np.concatenate([p[0][::15] for p in P] + [x for p in P for x in p[1].keep] + ([np.array(mv['fit'], float)] if 'fit' in mv else [])); c = al.mean(0); D = 6.
    for _ in range(6):
        d = al - c; z = D + d @ vd; X = d @ rt / z; Y = d @ up / z; c = c + rt * (X.max() + X.min()) / 2 * D + up * (Y.max() + Y.min()) / 2 * D
    sp = max(np.ptp(X), np.ptp(Y)) * 1.07 * mv.get('zoom', 1)
    if foc: c = np.mean([foc[0], foc[-1]], 0); sp = mv['focus'][2] / D  # close view around one body point
    cam.sensor_width = 36; cam.lens = 36 / sp; pos = c - vd * D; mw = Matrix([[*r, q] for r, q in zip(np.c_[rt, up, -vd], pos)] + [[0, 0, 0, 1]]); co.matrix_world = mw; rigl.matrix_world = Matrix([[*r, 0] for r in np.c_[rt, up, -vd]] + [[0, 0, 0, 1]])
    for i, (v, K) in enumerate(P):
        me.vertices.foreach_set('co', v.astype('f4').ravel()); me.update()
        if eq: old = eq.data; bpy.data.objects.remove(eq); bpy.data.meshes.remove(old); eq = None
        if K.n:
            m2 = bpy.data.meshes.new('eq'); m2.from_pydata(np.concatenate(K.v).tolist(), [], K.f); [m2.materials.append(x) for x in KM]; m2.polygons.foreach_set('material_index', K.m); m2.polygons.foreach_set('use_smooth', np.ones(len(K.f), bool)); m2.set_sharp_from_angle(angle=np.radians(38)); eq = bpy.data.objects.new('eq', m2); bpy.context.collection.objects.link(eq)
        s.render.filepath = f'{OUT}/{id}_{i:02d}.png'; bpy.ops.render.render(write_still=True)
    rep[id] = warn; print('DONE', id, round(t1 - t0, 1), round(time.time() - t1, 1), warn or '', flush=True)
