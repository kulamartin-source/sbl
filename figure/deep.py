# Step 1c, only for the body map: bones and the muscles between them for the half that shows the deeper layer, work/deep.npz.
# blender -b -Y --factory-startup raw.blend --python deep.py -- work/deep.npz
import bpy, sys, json, numpy as np
out = sys.argv[sys.argv.index('--') + 1]
RIB = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Twelfth']
# name in the model : (wanted vertex count, layer, bone of the rig that carries it)
WANT = {**{f'{r} rib': (1100, 'bone', 'chest') for r in RIB}, **{f'Costal cartilage of {r.lower()} rib': (700, 'cartilage', 'chest') for r in RIB},
 **{f'Vertebra C{i}': (900, 'bone', 'neck') for i in range(3, 8)}, 'Atlas (C1)': (700, 'bone', 'neck'), 'Axis (C2)': (700, 'bone', 'neck'), 'Occipital bone': (1500, 'bone', 'head'),
 **{f'Vertebra T{i}': (1000, 'bone', 'chest') for i in range(1, 13)}, **{f'Vertebra L{i}': (1300, 'bone', 'sp1' if i > 2 else 'sp2') for i in range(1, 6)},
 **{f'Intervertebral disc {a}': (300, 'cartilage', b) for a, b in [('C7-T1', 'chest'), *[(f'T{i}-T{i + 1}', 'chest') for i in range(1, 12)], ('T12-L1', 'sp2'), ('L1-L2', 'sp2'), ('L2-L3', 'sp2'), ('L3-L4', 'sp1'), ('L4-L5', 'sp1'), ('L5-S1', 'pelvis')]},
 'Manubrium of sternum': (900, 'bone', 'chest'), 'Body of sternum': (1100, 'bone', 'chest'), 'Xiphoid process': (300, 'bone', 'chest'), 'Sacrum': (2600, 'bone', 'pelvis'), 'Coccyx': (400, 'bone', 'pelvis'), 'Pubic symphysis': (60, 'cartilage', 'pelvis'),
 'Hip bone': (1900, 'bone', 'pelvis'), 'Scapula': (2600, 'bone', 'scap'), 'Clavicle': (800, 'bone', 'clav'), 'Humerus': (2200, 'bone', 'humB'), 'Femur': (1900, 'bone', 'thighB'), 'Patella': (140, 'bone', 'shank'), 'Tibia': (840, 'bone', 'shank'), 'Fibula': (650, 'bone', 'shank'), 'Radius': (400, 'bone', 'tw2'), 'Ulna': (460, 'bone', 'tw0'),
 'External intercostal muscles': (6000, 'muscle', 'chest'), 'Internal intercostal muscles': (5000, 'muscle', 'chest'), 'Serratus posterior superior muscle': (900, 'muscle', 'chest'), 'Serratus posterior inferior muscle': (1200, 'muscle', 'chest'), 'Quadratus lumborum muscle': (900, 'muscle', 'sp1'), 'Transversus abdominis muscle': (3000, 'muscle', 'sp1'), 'Internal abdominal oblique muscle': (3500, 'muscle', 'sp1'),
 'Pectoralis minor muscle': (900, 'muscle', 'chest'), 'Gluteus minimus muscle': (1000, 'muscle', 'pelvis'), 'Piriformis muscle': (600, 'muscle', 'pelvis'), 'Quadratus femoris muscle': (400, 'muscle', 'pelvis'), 'Superior gemellus muscle': (200, 'muscle', 'pelvis'), 'Inferior gemellus muscle': (200, 'muscle', 'pelvis'), 'Obturator internus muscle': (600, 'muscle', 'pelvis')}
names = {o.name for o in bpy.data.objects if o.type == 'MESH'}
for o in bpy.data.objects: o.hide_viewport = False
bpy.context.view_layer.update()
V, F, meta, own, tend, off = [], [], [], [], [], 0
for n, (want, layer, bone) in WANT.items():
    k = n + '.r' if n + '.r' in names else n if n in names else None
    if not k: print('MISSING', n); continue
    o = bpy.data.objects[k]; dg = bpy.context.evaluated_depsgraph_get(); have = len(o.evaluated_get(dg).to_mesh().vertices); o.evaluated_get(dg).to_mesh_clear()
    if have > want * 1.15: m = o.modifiers.new('thin', 'DECIMATE'); m.ratio = want / have; m.use_collapse_triangulate = True
    dg = bpy.context.evaluated_depsgraph_get(); ev = o.evaluated_get(dg); me = ev.to_mesh(); co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    mw = np.array(o.matrix_world); co = co @ mw[:3, :3].T + mw[:3, 3]; me.calc_loop_triangles(); t = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', t); t = t.reshape(-1, 3)
    if np.linalg.det(mw[:3, :3]) < 0: t = t[:, ::-1]
    mats = [s.material.name if s.material else '' for s in o.material_slots]; mi = np.zeros(len(t), int); me.loop_triangles.foreach_get('material_index', mi); td = np.zeros(len(co)); [np.maximum.at(td, t[:, q], np.array([m == 'Tendon' for m in mats] or [False])[np.minimum(mi, max(len(mats) - 1, 0))]) for q in range(3)]
    V.append(co); F.append(t + off); own.append(np.full(len(co), len(meta))); tend.append(td); off += len(co); meta.append(dict(name=n, layer=layer, bone=bone, mid=not k.endswith('.r'))); ev.to_mesh_clear()
np.savez_compressed(out, v=np.concatenate(V).astype('f4'), f=np.concatenate(F).astype('i4'), o=np.concatenate(own).astype('i2'), tendon=np.concatenate(tend).astype('i1'), meta=json.dumps(meta))
print('DEEP', off, len(meta), [round(float(x), 2) for x in np.concatenate(V).min(0)], [round(float(x), 2) for x in np.concatenate(V).max(0)])
