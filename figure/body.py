# Step 1: picks the right half of the figure from the Z-Anatomy model, thins it out and saves body.npz.
# blender -b -Y --factory-startup raw.blend --python body.py -- work/body.npz
import bpy, sys, numpy as np, json
out = sys.argv[sys.argv.index('--') + 1]

# name of the object without .r : (wanted vertex count, kind)
M = 'muscle'; S = 'skin'; T = 'shorts'; F = 'fill'
WANT = {
 # chest, trunk
 'Clavicular head of pectoralis major muscle': 700, 'Sternocostal head of pectoralis major muscle': 1600, '(Abdominal part of pectoralis major muscle)': 600,
 'Rectus abdominis muscle': 2600, 'External abdominal oblique muscle': 3000, 'Serratus anterior muscle': 2600,
 'Descending part of trapezius muscle': 1200, 'Transverse part of trapezius muscle': 900, 'Ascending part of trapezius muscle': 1200,
 'Latissimus dorsi muscle': 3000, 'Infraspinatus muscle': 1000, 'Teres minor muscle': 500, 'Teres major muscle': 600, 'Supraspinatus muscle': 500, 'Subscapularis muscle': 600,
 'Rhomboid major muscle': 700, 'Rhomboid minor muscle': 300, 'Longissimus thoracis muscle': 1600, 'Iliocostalis lumborum muscle': 1500, 'Iliocostalis thoracis muscle': 900, 'Spinalis thoracis muscle': 800,
 # neck
 'Sternocleidomastoid muscle': 900, 'Splenius capitis muscle': 700, 'Splenius colli muscle': 500, 'Levator scapulae': 500, 'Scalenus medius muscle': 400, 'Scalenus anterior muscle': 300, 'Sternohyoid muscle': 300, 'Omohyoid muscle': 400,
 # shoulder, arm
 'Clavicular part of deltoid muscle': 900, 'Acromial part of deltoid muscle': 900, 'Scapular spinal part of deltoid muscle': 1000,
 'Long head of biceps brachii': 900, 'Short head of biceps brachii': 800, 'Brachialis muscle': 900, 'Coracobrachialis muscle': 400,
 'Long head of triceps brachii': 1000, 'Lateral head of triceps brachii': 900, 'Medial head of triceps brachii': 800, 'Anconeus muscle': 300,
 # forearm
 'Brachioradialis muscle': 900, 'Extensor carpi radialis longus': 700, 'Extensor carpi radialis brevis': 600, 'Extensor digitorum': 900, 'Extensor digiti minimi': 400,
 'Humeral head of extensor carpi ulnaris': 400, 'Ulnar head of extensor carpi ulnaris': 250, 'Flexor carpi radialis': 600, 'Superficial head of pronator teres': 500, 'Palmaris longus muscle': 500,
 'Humeral head of flexor carpi ulnaris': 700, 'Ulnar head of flexor carpi ulnaris': 400, 'Humero-ulnar head of flexor digitorum superficialis': 1200, 'Flexor digitorum profundus': 1000,
 'Abductor pollicis longus': 400, 'Extensor pollicis brevis': 300, 'Flexor pollicis longus': 400,
 # hip, thigh
 'Gluteus maximus muscle': 1600, 'Gluteus medius muscle': 1200, 'Tensor fasciae latae': 600, 'Iliotibial tract': 1400, 'Psoas major': 500, 'Iliacus muscle': 500,
 'Rectus femoris muscle': 1500, 'Vastus lateralis muscle': 1600, 'Vastus medialis muscle': 1300, 'Vastus intermedius muscle': 900, 'Sartorius muscle': 1200, 'Gracilis muscle': 800,
 'Adductor longus': 700, 'Adductor magnus': 1200, 'Adductor brevis': 400, 'Pectineus muscle': 400,
 'Long head of biceps femoris': 1100, 'Short head of biceps femoris': 600, 'Semitendinosus muscle': 1000, 'Semimembranosus muscle': 1000,
 # leg
 'Medial head of gastrocnemius': 1100, 'Lateral head of gastrocnemius': 1000, 'Soleus muscle': 1300, 'Calcaneal tendon': 500, 'Tibialis anterior muscle': 900, 'Extensor digitorum longus': 700, 'Extensor hallucis longus': 400,
 'Fibularis longus muscle': 800, 'Fibularis brevis muscle': 500, 'Flexor digitorum longus': 500, 'Flexor hallucis longus': 500, 'Tibialis posterior muscle': 500, 'Popliteus muscle': 200,
}
SKIN_HEAD = ['Frontal region', 'Parietal region', 'Occipital region', 'Temporal region', 'Auricular region', 'Mastoid region', 'Buccal region', 'Parotideomasseteric region', 'Zygomatic region', 'Infra-orbital region', 'Orbital region', 'Nasal region', 'Oral region', 'Mental region', 'Eyebrow', 'Philtrum', 'Labial commissure', 'Angle of mouth', 'Tubercle of upper lip', 'Nasolabial sulcus', 'Mentolabial sulcus',
 'Helix', 'Antihelix', 'Concha of auricle', 'Cavity of concha', 'Cymba conchae', 'Crura of antihelix', 'Lobule of auricle', 'Tragus', 'Antitragus', 'Scapha', 'Triangular fossa', 'Fossa antihelica', 'Intertragic incisure', 'Anterior notch of auricle', 'Apex of auricle', 'Auricular tubercle', 'Posterior auricular groove', 'Eminentia conchae', 'Eminentia fossae triangularis', 'Eminentia scaphae', 'Submandibular triangle', 'Submental triangle']
SKIN_HAND = ['Dorsal surfaces of digits of hand', 'Palmar surfaces of digits of hand', 'Dorsum of hand', 'Palm of hand', 'Thenar eminence', 'Hypothenar eminence', 'Anterior region of wrist', 'Posterior region of wrist', 'Radial foveola', 'Metacarpal region', 'Palmar region']
SKIN_FOOT = ['Dorsal surfaces of digits of foot', 'Plantar surfaces of digits of foot', 'Dorsum of foot', 'Sole of foot', 'Heel region', 'Medial border of foot', 'Lateral border of foot', 'Metatarsal region', 'Hallucial eminence', 'Anterior region of ankle', 'Medial malleolus', 'Lateral malleolus', 'Medial retromalleolar region', 'Lateral retromalleolar region', 'Plantar region', 'Longitudinal arch of foot', 'Tarsal region']
names = {o.name for o in bpy.data.objects if o.type == 'MESH'}
kinds = {}
for n, c in WANT.items():
    if n + '.r' in names: kinds[n + '.r'] = (M, c)
    elif n in names: kinds[n] = (M, c)
    else: print('MISSING', n)
REG = json.load(open(sys.argv[sys.argv.index('--') + 2], encoding='utf8'))  # all skin objects
for n in REG:
    b = n[:-2]
    k = 'head' if b in SKIN_HEAD else 'hand' if b in SKIN_HAND else 'foot' if b in SKIN_FOOT else 'skin'
    if n in names: kinds[n] = (k, 0)
dg = bpy.context.evaluated_depsgraph_get()
for o in bpy.data.objects: o.hide_viewport = False
bpy.context.view_layer.update()
V, Fs, Fl, ob, meta, off = [], [], [], [], [], 0
import bmesh
for n, (k, want) in kinds.items():
    o = bpy.data.objects[n]
    if want:
        me0 = o.evaluated_get(dg).to_mesh(); have = len(me0.vertices); o.evaluated_get(dg).to_mesh_clear()
        if have > want * 1.15:
            m = o.modifiers.new('thin', 'DECIMATE'); m.ratio = want / have; m.use_collapse_triangulate = True
    dg = bpy.context.evaluated_depsgraph_get()
    ev = o.evaluated_get(dg); me = ev.to_mesh()
    co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    mw = np.array(o.matrix_world); co = co @ mw[:3, :3].T + mw[:3, 3]
    me.calc_loop_triangles()
    tri = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', tri); tri = tri.reshape(-1, 3)
    if np.linalg.det(mw[:3, :3]) < 0: tri = tri[:, ::-1]
    mats = [s.material.name if s.material else '' for s in o.material_slots]
    mi = np.zeros(len(me.loop_triangles), int); me.loop_triangles.foreach_get('material_index', mi)
    V.append(co); Fs.append(tri + off); ob.append(np.full(len(co), len(meta))); Fl.append(np.array([len(meta)] * len(tri)) * 100 + mi); off += len(co)
    meta.append({'name': n, 'kind': k, 'mats': mats, 'n': len(co), 'min': co.min(0).round(3).tolist(), 'max': co.max(0).round(3).tolist(), 'mods': [m.type for m in o.modifiers]})
    ev.to_mesh_clear()
np.savez_compressed(out, v=np.concatenate(V).astype('f4'), f=np.concatenate(Fs).astype('i4'), fm=np.concatenate(Fl).astype('i4'), o=np.concatenate(ob).astype('i2'), meta=json.dumps(meta))
print('VERTS', off, 'OBJECTS', len(meta))
