# Quick look at body.npz: blender -b --python look.py -- work/body.npz out.png [kinds to skip]
import bpy, sys, numpy as np, json
a = sys.argv[sys.argv.index('--') + 1:]
d = np.load(a[0]); meta = json.loads(str(d['meta'])); v, f, o = d['v'], d['f'], d['o']
skip = set(a[2].split(',')) if len(a) > 2 else set()
bpy.ops.wm.read_factory_settings(use_empty=True)
COL = {'muscle': (.55, .2, .17), 'skin': (.8, .7, .6), 'head': (.8, .7, .6), 'hand': (.8, .7, .6), 'foot': (.8, .7, .6)}
keep = np.array([m['kind'] not in skip for m in meta])
f = f[keep[o[f[:, 0]]]]
def add(v, f, x, rot):
    me = bpy.data.meshes.new('b'); me.from_pydata([], [], []); 
    me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(len(f) * 3); me.loops.foreach_set('vertex_index', f.ravel()); me.polygons.add(len(f))
    me.polygons.foreach_set('loop_start', np.arange(0, len(f) * 3, 3)); me.polygons.foreach_set('use_smooth', np.ones(len(f), bool)); me.update(); 
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); c = np.ones((len(v), 4), 'f4'); c[:, :3] = np.array([COL[m['kind']] for m in meta])[np.tile(o, len(v) // len(o))]
    c[:, :3] *= (.75 + .5 * np.random.RandomState(1).rand(len(meta)))[np.tile(o, len(v) // len(o))][:, None]
    ca.data.foreach_set('color', c.ravel()); ob = bpy.data.objects.new('b', me); bpy.context.collection.objects.link(ob); ob.location.x = x; ob.rotation_euler.z = rot
m = v * [-1, 1, 1]; V = np.concatenate([v, m]); F = np.concatenate([f, f[:, ::-1] + len(v)])
for i, r in enumerate([0, np.pi / 2, np.pi]): add(V, F, i * 1.0, r)
s = bpy.context.scene; s.render.engine = 'BLENDER_WORKBENCH'; sh = s.display.shading; sh.light = 'STUDIO'; sh.color_type = 'VERTEX'; sh.show_cavity = True; sh.cavity_type = 'BOTH'; sh.show_shadows = True
s.render.resolution_x, s.render.resolution_y = 1500, 1000; s.view_settings.view_transform = 'Standard'
w = bpy.data.worlds.new('w'); s.world = w; w.color = (.9, .9, .9)
c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 2.8; co = bpy.data.objects.new('c', c); co.location = (1, -5, .87); co.rotation_euler = (np.pi / 2, 0, 0); bpy.context.collection.objects.link(co); s.camera = co
s.render.filepath = a[1]; bpy.ops.render.render(write_still=True)
