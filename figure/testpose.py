import bpy, sys, os, time, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(sys.argv[sys.argv.index('--python') + 1])))
import rig
W, out = sys.argv[sys.argv.index('--') + 1:][:2]; bpy.ops.wm.read_factory_settings(use_empty=True)
t = time.time(); B = rig.Body(W); print('LOAD', round(time.time() - t, 1), 'v', len(B.v))
stand = dict(pos=(0, .005, .861), leg=dict(hip=(0, 4, 10), knee=2))
sq = dict(pos=(0, .22, .52), rot=(38, 0, 0), leg=dict(foot=(-.17, .03, 0), toe=(-.4, -1, 0), pole=(-.45, -1, 0)))
T = [
 {**stand, 'arm': dict(up=(90, 0), fore=(0, -1, 0), el=0, pron=60)}, {**stand, 'arm': dict(up=(170, 30), fore=(0, 0, 1), el=5, pron=90)}, {**stand, 'arm': dict(up=(85, 90), fore=(0, 0, 1), el=90, pron=0)},
 {**stand, 'arm': dict(up=(8, 0), fore=(0, -1, 0), el=135, pron=0)}, {**stand, 'arm': dict(up=(45, -90), fore=(0, -1, 0), el=90, pron=80)}, {**sq, 'arm': dict(up=(70, 90), fore=(1, 0, 0), el=10, pron=90)},
 {**stand, 'arm': dict(hand=(-.35, -.33, 1.33), thumb=(1, 0, 0), pole=(-1, 0, -.7))}, {**stand, 'arm': dict(hand=(-.35, .0, 1.95), thumb=(1, 0, 0), pole=(-1, 0, -.2))}]
SEL = [int(x) for x in sys.argv[sys.argv.index('--') + 3].split(',')] if len(sys.argv) > sys.argv.index('--') + 3 else range(len(T))
s = bpy.context.scene
ARGS = sys.argv[sys.argv.index("--") + 1:]
C = np.array([(.62, .62, .62), (.85, .85, .83), (.72, .72, .72), (.06, .06, .07), (.3, .3, .3)])[B.kind]; pal = np.random.RandomState(3).rand(60, 3) * .8 + .1; m = (B.kind == 0) & (B.reg > 0); C[m] = pal[B.reg[m]]
def add(v, f, x, y, rot, col):
    me = bpy.data.meshes.new('b'); me.vertices.add(len(v)); me.vertices.foreach_set('co', np.asarray(v, 'f4').ravel()); me.loops.add(len(f) * 3); me.loops.foreach_set('vertex_index', f.ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, len(f) * 3, 3)); me.polygons.foreach_set('use_smooth', np.ones(len(f), bool)); me.update()
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', np.c_[col, np.ones(len(col))].astype('f4').ravel()); o = bpy.data.objects.new('b', me); bpy.context.collection.objects.link(o); o.location = (x, 0, y); o.rotation_euler.z = rot
for i, p in enumerate([T[j] for j in SEL]):
    st = B.solve(p); t = time.time(); v = B.skin(st['G']); dt = time.time() - t
    if 0: print('IK', {k: np.round(x, 2).tolist() if isinstance(x, np.ndarray) else round(float(x), 2) for k, x in st['armr'].items()}, round(dt, 2))
    for j, r in enumerate((.5, np.pi - .5)): add(v, B.f[B.obj[B.f[:, 0]] != B.names.index('brief' if j == 0 else 'shorts')], (i % 4) * 2.2 + j * 1.05, -(i // 4) * 2.15, r, C)
s.render.engine = 'BLENDER_WORKBENCH'; sh = s.display.shading; sh.light = 'STUDIO'; sh.color_type = 'VERTEX'; sh.show_cavity = True; sh.cavity_type = 'BOTH'
s.render.resolution_x, s.render.resolution_y = 1900, 1000; s.view_settings.view_transform = 'Standard'; w = bpy.data.worlds.new('w'); s.world = w; w.color = (1, 1, 1)
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 9; co = bpy.data.objects.new('c', cam); co.location = (3.8, -9, -.1); co.rotation_euler = (np.pi / 2, 0, 0); bpy.context.collection.objects.link(co); s.camera = co
if len(SEL) < 5: cam.ortho_scale = 2.2 * len(SEL); co.location = (1.1 * len(SEL) - .57, -9, .95 if len(SEL) > 1 else .75)
s.render.filepath = out; bpy.ops.render.render(write_still=True)
