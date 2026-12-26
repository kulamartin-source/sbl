# Body map for the app: front and back of the standing figure, once shaded in neutral grey and once with a flat number per muscle region.
# blender -b -Y --factory-startup --python map.py -- <work> <work/map>     then: python map.py  (packs work/map into anim/body.webp, anim/body-id.webp and js/bodymap.js)
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__ if '--python' not in sys.argv else sys.argv[sys.argv.index('--python') + 1])); PX, PY, STEP = 760, 1700, 5
if 'bpy' in sys.modules or '--python' in sys.argv:
    sys.argv += ['none', '1', str(PX)]; exec(open(HERE + '/render.py', encoding='utf8').read().split('\nrep = {}')[0].replace("IDS.split(',')", '[]'))  # figure, materials and light from render.py
    from moves import stand, F
    from fine import fine, faces
    s.render.resolution_x, s.render.resolution_y = PX, PY; fig['shorts'].hide_render = True; o = fig['brief']; me = o.data
    st = B.solve(stand(w=.17, arm=F(17, 0, 6, (.1, -1, 0), pron=12, curl=.25))); v = B.skin(st['G']); me.vertices.foreach_set('co', v.astype('f4').ravel()); me.update()
    f = B.f[fo != SH]; col = np.ones((len(B.v), 4), 'f4'); col[:, :3] = np.array([lin('#b4b8bd'), lin('#dcdddd'), lin('#b4b6b9'), lin('#4a4f57'), C['f']])[B.kind]; me.color_attributes['Col'].data.foreach_set('color', col.ravel())
    V, f, _, kind, reg, r0, _ = fine(B, v, f, B.obj, B.kind, B.reg.astype(int), B.v.astype(float), col); rg = np.where(kind == 0, reg, -1); x, y, z = np.abs(r0[:, 0]), r0[:, 1], r0[:, 2]
    er = (x > .012) & (x < np.interp(z, [.90, .97, 1.12, 1.30], [.030, .066, .062, .040])) & (y > .04) & (z > .90) & (z < 1.30) & (kind < 2); rg[er] = B.regs.index('erector'); fr = faces(rg, f)
    ido = mesh('ids', V, f, me.materials[0]); idm = ido.data
    idc = idm.color_attributes.new('Id', 'FLOAT_COLOR', 'CORNER'); q = np.ones((len(f) * 3, 4), 'f4'); q[:, :3] = np.repeat((fr + 1) * STEP / 255., 3)[:, None]; idc.data.foreach_set('color', q.ravel())
    m = bpy.data.materials.new('id'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Id'; em = nt.nodes.new('ShaderNodeEmission'); ou = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(vc.outputs['Color'], em.inputs['Color']); nt.links.new(em.outputs[0], ou.inputs[0]); idm.materials[0] = m
    cam.type = 'ORTHO'; cam.ortho_scale = 1.80
    for name, az in (('front', 0), ('back', 180)):
        R = ax(UP, az); vd = R @ V3(0, 1, 0); rt = R @ V3(1, 0, 0); pos = V3(0, 0, .885) - vd * 5; co.matrix_world = Matrix([[*r, p] for r, p in zip(np.c_[rt, UP, -vd], pos)] + [[0, 0, 0, 1]]); rigl.matrix_world = Matrix([[*r, 0] for r in np.c_[rt, UP, -vd]] + [[0, 0, 0, 1]])
        o.hide_render, ido.hide_render = False, True; s.view_settings.view_transform = 'Standard'; e.taa_render_samples = 48; s.render.filter_size = 1.5; s.render.filepath = f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True)
        o.hide_render, ido.hide_render = True, False; s.view_settings.view_transform = 'Raw'; e.taa_render_samples = 1; s.render.filter_size = .01; s.render.dither_intensity = 0; s.render.filepath = f'{OUT}/{name}-id.png'; bpy.ops.render.render(write_still=True)
    json.dump(B.regs, open(OUT + '/regs.json', 'w')); print('DONE map', flush=True)
else:
    import numpy as np
    from PIL import Image
    M, ROOT = HERE + '/work/map', os.path.dirname(HERE); regs = json.load(open(M + '/regs.json')); L = [np.asarray(Image.open(f'{M}/{n}.png').convert('RGBA')) for n in ('front', 'back')]; I = [np.asarray(Image.open(f'{M}/{n}-id.png').convert('RGBA')) for n in ('front', 'back')]
    al = np.maximum(L[0][:, :, 3], L[1][:, :, 3]); ys, xs = np.where(al > 20); y0, y1, x0, x1 = max(ys.min() - 6, 0), ys.max() + 7, max(xs.min() - 6, 0), xs.max() + 7
    L, I = np.concatenate([a[y0:y1, x0:x1] for a in L], 1), np.concatenate([a[y0:y1, x0:x1] for a in I], 1); n = np.round(I[:, :, 0] / STEP).astype(int) - 1; bad = np.abs(I[:, :, 0] - (n + 1.) * STEP).max(); n[I[:, :, 3] < 128] = -1; assert bad <= 1, bad
    seen = [r for i, r in enumerate(regs) if r != 'none' and (n == i).sum() > 60]; lut = {regs.index(r): k + 1 for k, r in enumerate(seen)}; out = np.zeros(n.shape, 'u1')
    for i, k in lut.items(): out[n == i] = k
    Image.fromarray(L).save(ROOT + '/anim/body.webp', quality=82, method=6, alpha_quality=90); Image.fromarray(np.dstack([out * STEP] * 3)).save(ROOT + '/anim/body-id.webp', lossless=True, method=6)
    w = L.shape[1] // 2; box = {}
    for r in seen:  # where the region is, on the side that shows more of it: side, left, top, right, bottom
        q = out == lut[regs.index(r)]; k = int(q[:, w:].sum() > q[:, :w].sum()); yy, xx = np.where(q[:, k * w:(k + 1) * w]); box[r] = [k, int(xx.min()), int(yy.min()), int(xx.max()), int(yy.max())]
    open(ROOT + '/js/bodymap.js', 'w', encoding='utf8', newline='\n').write('// Written by figure/map.py. Front and back lie side by side, W is the width of one. A pixel of body-id.webp is STEP times the place in KEYS plus one.\n// BOX: [0 front or 1 back, left, top, right, bottom] of each region.\nexport const W = %d, H = %d, STEP = %d;\nexport const KEYS = %s;\nexport const BOX = %s;\n' % (w, L.shape[0], STEP, json.dumps(seen), json.dumps(box, separators=(',', ':'))))
    print(L.shape, len(seen), 'seen; hidden:', [r for r in regs if r not in seen], [os.path.getsize(f'{ROOT}/anim/{f}') // 1024 for f in ('body.webp', 'body-id.webp')], 'kB')
