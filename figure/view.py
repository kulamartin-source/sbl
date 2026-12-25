# Quick look at figure.npz in the rest pose: blender -b --python view.py -- work out.png mode
import bpy, sys, numpy as np, json
W, out, mode = sys.argv[sys.argv.index('--') + 1:][:3]
d = np.load(W + '/figure.npz'); v, f, K, G = d['v'], d['f'], d['kind'], d['reg']; bpy.ops.wm.read_factory_settings(use_empty=True)
c = np.array([(.62, .62, .62), (.85, .85, .83), (.72, .72, .72), (.06, .06, .07), (.3, .3, .3)])[K]
if mode == 'reg':
    rng = np.random.RandomState(3); P = rng.rand(60, 3) * .8 + .1; P[0] = (.6, .6, .6); m = (K == 0) & (G > 0); c[m] = P[G[m]]
if mode == 'noshorts': f = f[K[f[:, 0]] != 3]
def add(x, rot):
    me = bpy.data.meshes.new('b'); me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(len(f) * 3); me.loops.foreach_set('vertex_index', f.ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, len(f) * 3, 3)); me.polygons.foreach_set('use_smooth', np.ones(len(f), bool)); me.update()
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', np.c_[c, np.ones(len(c))].astype('f4').ravel()); ob = bpy.data.objects.new('b', me); bpy.context.collection.objects.link(ob); ob.location.x = x; ob.rotation_euler.z = rot
for i, r in enumerate([0, np.pi * .3, np.pi]): add(i * .95, r)
s = bpy.context.scene; s.render.engine = 'BLENDER_WORKBENCH'; sh = s.display.shading; sh.light = 'STUDIO'; sh.color_type = 'VERTEX'; sh.show_cavity = True; sh.cavity_type = 'BOTH'
s.render.resolution_x, s.render.resolution_y = 1600, 1040; s.view_settings.view_transform = 'Standard'
w = bpy.data.worlds.new('w'); s.world = w; w.color = (1, 1, 1)
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 2.8; co = bpy.data.objects.new('c', cam); co.location = (.95, -5, .87); co.rotation_euler = (np.pi / 2, 0, 0); bpy.context.collection.objects.link(co); s.camera = co
s.render.filepath = out; bpy.ops.render.render(write_still=True)
