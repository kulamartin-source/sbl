# Close views for the Learning tab. One half of the body shows the surface, on the other the top muscles are lifted off, so the deeper ones can be seen.
# blender -b -Y --factory-startup --python atlas.py -- <work> <work/map> <views or all>     then: python atlas.py  (packs them into anim/body-<view>.webp, anim/body-<view>-id.webp and js/atlasmap.js)
# Needs work/deep.npz from deep.py and the overview from map.py, both use the same camera, so the app can zoom from one into the other.
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__ if '--python' not in sys.argv else sys.argv[sys.argv.index('--python') + 1])); PX, PY, STEP, TW = 760, 1700, 5, 1100
TRAP, PEC, HAM, GAS = ['Descending part of trap', 'Transverse part of trap', 'Ascending part of trap'], ['Clavicular head of pec', 'Sternocostal', '(Abdominal'], ['Long head of biceps f', 'Semitend', 'Semimem'], ['Medial head of gas', 'Lateral head of gas']
# side 0 front, 1 back; box: left, top, width, height in pixels of the overview; off: what is lifted off on the deep half (the figure's right, so left in front views and right in back views)
# left and right: regions labelled on that side of the picture, they are looked for on the same half; keep: which body part stays in full strength
VIEWS = {
 'chest': dict(side=0, box=(48, 128, 640, 470), off=PEC + ['Clavicular part of delt', 'fill-trunk', 'Pectoralis minor'], bones=1, left=['neck-flex', 'delt-mid', 'rot-int', 'serratus'], right=['delt-ant', 'pec-clav', 'pec-stern', 'pec-cost'], keep='trunk'),
 'core': dict(side=0, box=(118, 396, 500, 370), off=[], bones=0, left=['serratus', 'obliq'], right=['abs'], keep='trunk'),
 'arm-front': dict(side=0, box=(-70, 268, 480, 520), off=[], bones=0, left=['bic-long', 'brachialis', 'brachiorad'], right=['bic-short', 'wrist-flex'], keep='arm'),
 'thigh-front': dict(side=0, box=(58, 640, 620, 620), off=['External abd', 'Internal abd', 'Transversus', 'Rectus abd', 'brief', 'fill-trunk', 'fill-leg', 'Sartorius', 'Iliotibial', 'Tensor'], bones=1, left=['hip-flex', 'add-other'], right=['rec-fem', 'vasti'], keep='leg'),
 'shin': dict(side=0, box=(48, 1130, 640, 430), off=[], bones=0, left=['tib-ant', 'gastro'], right=['soleus'], keep='leg'),
 'back': dict(side=1, box=(48, 120, 640, 600), off=TRAP + ['Latissimus', 'fill-trunk', 'Serratus posterior inf'], bones=1, left=['trap-up', 'delt-post', 'trap-mid', 'trap-low', 'lat-thor', 'lat-lumb', 'lat-iliac'], right=['neck-ext', 'rhomb', 'rot-ext', 'teres', 'erector'], keep='trunk'),
 'arm-back': dict(side=1, box=(-70, 268, 480, 520), off=[], bones=0, left=['tri-lat', 'wrist-ext'], right=['tri-long', 'tri-med'], keep='arm'),
 'glutes': dict(side=1, box=(58, 640, 620, 620), off=['Gluteus maximus', 'Iliotibial', 'brief', 'fill-trunk', 'fill-leg'] + HAM, bones=1, left=['glute-max', 'ham-bi'], right=['glute-med', 'add-mag', 'ham-short'], keep='leg'),
 'calf': dict(side=1, box=(48, 1130, 640, 430), off=GAS + ['fill-leg'], bones=1, left=['gastro'], right=['soleus'], keep='leg'),
}
if 'bpy' in sys.modules or '--python' in sys.argv:
    want = sys.argv[sys.argv.index('--') + 3]; sys.argv = sys.argv[:sys.argv.index('--') + 3] + ['none', '1', str(PX)]; exec(open(HERE + '/render.py', encoding='utf8').read().split('\nrep = {}')[0].replace("IDS.split(',')", '[]'))  # figure, materials and light from render.py
    from moves import stand, F
    from fine import fine, faces
    [bpy.data.objects.remove(o) for o in fig.values()]; X0, Y0 = json.load(open(OUT + '/crop.json'))
    st = B.solve(stand(w=.17, arm=F(17, 0, 6, (.1, -1, 0), pron=12, curl=.25))); v = B.skin(st['G']); nb = len(B.v)
    d = np.load(W + '/deep.npz'); meta = json.loads(str(d['meta'])); dv, df, do = d['v'].astype(float), d['f'], d['o']; out = np.zeros_like(dv)
    for i, m in enumerate(meta):  # bones and deep muscles ride rigidly on one bone of the rig, only the right side and the middle exist
        b = m['bone'] if m['bone'] in st['G'] else m['bone'] + '_r'; q = do == i; out[q] = dv[q] @ st['G'][b][0].T + st['G'][b][1]
    V = np.concatenate([v, out]); FA = np.concatenate([B.f, df + nb]); names = B.names + [m['name'] for m in meta]; O = np.concatenate([B.obj, do + len(B.names)]); layer = [''] * len(B.names) + [m['layer'] for m in meta]
    col = np.ones((len(V), 4), 'f4'); col[:nb, :3] = np.array([lin('#b4b8bd'), lin('#dcdddd'), lin('#b4b6b9'), lin('#4a4f57'), C['f']])[B.kind]
    dc = {'bone': lin('#e6e4de'), 'cartilage': lin('#cfd2d4'), 'muscle': lin('#8d9196')}; col[nb:, :3] = np.array([dc[m['layer']] for m in meta])[do]; t = d['tendon'] > 0; col[nb:, :3][t] = lin('#c2c4c6')
    kind, reg, rest = np.concatenate([B.kind, np.full(len(dv), 1)]), np.concatenate([B.reg.astype(int), np.full(len(dv), -1)]), np.concatenate([B.v, dv]).astype(float)
    V, FA, O, kind, reg, rest, col = fine(B, V, FA, O, kind, reg, rest, col); fr = faces(np.where(kind == 0, reg, -1), FA)
    # how far a point is down the arm and whether it belongs to it, measured in the pose the model came in
    J = B.J; rest[:, 0] = -np.abs(rest[:, 0]); down = (rest - J['hum']) @ B.u0 / B.uL
    armb = [rig.IX[k] for k in rig.BONES if k[:-2] in ('humA', 'humB', 'tw0', 'tw1', 'tw2', 'tw3', 'hand') or (k[0] == 'f' and k[1:2].isdigit())]; arm = np.concatenate([(B.w * np.isin(B.top, armb)).sum(1), np.array([m['bone'] in ('humB', 'tw0', 'tw2') for m in meta])[do]]).astype(float); arm = np.concatenate([arm, np.zeros(len(V) - len(arm))])  # the finer muscles all belong to the trunk
    ss = lambda x, lo, hi: (lambda q: q * q * (3 - 2 * q))(np.clip((x - lo) / (hi - lo), 0, 1))
    cam.type = 'ORTHO'; MM = 1.80 / PY; fo = O[FA[:, 0]]; cen = V[FA].mean(1)
    idm = bpy.data.materials.new('id'); idm.use_nodes = True; nt = idm.node_tree; nt.nodes.clear(); vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Id'; em = nt.nodes.new('ShaderNodeEmission'); ou = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(vc.outputs['Color'], em.inputs['Color']); nt.links.new(em.outputs[0], ou.inputs[0]); skin = mat('skin', .52)
    for name, w_ in VIEWS.items():
        if want != 'all' and name not in want.split(','): continue
        off = np.array([any(n.startswith(x) for x in w_['off']) for n in names]); isdeep = np.array([bool(x) for x in layer]); mid = np.array([False] * len(B.names) + [m['mid'] for m in meta])
        half = cen[:, 0] < 0; show = np.where(half, ~off[fo], True) & (fo != SH) & (~isdeep[fo] | (half | mid[fo]) & bool(w_['bones']))
        f = FA[show]; g = fr[show]; o = mesh(name, V, f, skin); me = o.data; me.color_attributes['Col'].data.foreach_set('color', col.ravel())
        fade = arm * ss(down, .42, .8) if w_['keep'] == 'trunk' else arm if w_['keep'] == 'leg' else np.maximum(1 - arm, 0) * .85
        idc = me.color_attributes.new('Id', 'FLOAT_COLOR', 'CORNER'); q = np.ones((len(f) * 3, 4), 'f4'); q[:, 0] = np.repeat((g + 1) * STEP / 255., 3); q[:, 1] = fade[f].ravel(); q[:, 2] = 0; idc.data.foreach_set('color', q.ravel())
        L, T, BW, BH = w_['box']; s.render.resolution_x, s.render.resolution_y = TW, round(TW * BH / BW); cam.ortho_scale = max(BW, BH) * MM; cx, cz = (L + X0 + BW / 2 - PX / 2) * MM, .885 - (T + Y0 + BH / 2 - PY / 2) * MM
        R = ax(UP, 180 * w_['side']); vd = R @ V3(0, 1, 0); rt = R @ V3(1, 0, 0); pos = rt * cx + V3(0, 0, cz) - vd * 5; co.matrix_world = Matrix([[*r, p] for r, p in zip(np.c_[rt, UP, -vd], pos)] + [[0, 0, 0, 1]]); rigl.matrix_world = Matrix([[*r, 0] for r in np.c_[rt, UP, -vd]] + [[0, 0, 0, 1]])
        s.view_settings.view_transform = 'Standard'; e.taa_render_samples = int(os.environ.get('SPP', 48)); s.render.filter_size = 1.5; s.render.filepath = f'{OUT}/v-{name}.png'; bpy.ops.render.render(write_still=True)
        me.materials[0] = idm; s.view_settings.view_transform = 'Raw'; e.taa_render_samples = 1; s.render.filter_size = .01; s.render.dither_intensity = 0; s.render.filepath = f'{OUT}/v-{name}-id.png'; bpy.ops.render.render(write_still=True)
        bpy.data.objects.remove(o); print('DONE', name, flush=True)
else:
    import numpy as np, glob
    from PIL import Image, ImageFilter
    M, ROOT = HERE + '/work/map', os.path.dirname(HERE); regs = json.load(open(M + '/regs.json')); out, deep, kb = {}, {}, 0
    def middle(m):  # the point of a region that lies furthest from its border, on a mask of half the size
        im = Image.fromarray((m[::2, ::2] * 255).astype('u1')); im = Image.fromarray(np.pad(np.asarray(im), 1)); last = im
        while np.asarray(im).any(): last, im = im, im.filter(ImageFilter.MinFilter(3))
        yy, xx = np.where(np.asarray(last)); k = np.argmin((xx - xx.mean()) ** 2 + (yy - yy.mean()) ** 2); return [int(xx[k] - 1) * 2, int(yy[k] - 1) * 2]
    for name, w_ in VIEWS.items():
        L, I = [np.asarray(Image.open(f'{M}/v-{name}{q}.png').convert('RGBA')).copy() for q in ('', '-id')]; n = np.round(I[:, :, 0] / STEP).astype(int) - 1; n[(I[:, :, 3] < 128) | (n < 1)] = 0
        fd = np.where(I[:, :, 3] > 127, I[:, :, 1], 0).astype('u1'); fd = np.asarray(Image.fromarray(fd).filter(ImageFilter.MaxFilter(5))); h, w = n.shape; soft = np.clip(np.minimum(np.arange(h) + .5, h - np.arange(h) - .5) / 60, 0, 1)[:, None]  # the cut at the top and bottom ends softly
        L[:, :, 3] = np.round(L[:, :, 3] * (1 - fd / 255.) * soft * soft * (3 - 2 * soft)); n[fd > 150] = 0
        Image.fromarray(L).save(f'{ROOT}/anim/body-{name}.webp', quality=82, method=6, alpha_quality=90); Image.fromarray(np.dstack([(n * STEP).astype('u1')] * 3)).save(f'{ROOT}/anim/body-{name}-id.webp', lossless=True, method=6); kb += sum(os.path.getsize(f'{ROOT}/anim/body-{name}{q}.webp') for q in ('', '-id')) / 1024
        at = {}
        for sd, rs in ((0, w_['left']), (1, w_['right'])):
            for r in rs:
                m = n == regs.index(r); m = m.copy(); m[:, w // 2:] &= bool(sd) or w_['keep'] == 'arm'; m[:, :w // 2] &= not sd or w_['keep'] == 'arm'; assert m.sum() > 600, (name, r, m.sum()); q = m.copy(); q[:, :int(w * .34)] = q[:, int(w * .66):] = False; m = q if q.sum() > .12 * m.sum() and q.sum() > 500 else m  # labels cover the outer thirds
                at[r] = [sd, *middle(m)]
        out[name] = dict(side=w_['side'], box=w_['box'], size=[w, h], at=at)
        for r, v in (('rhomb', 'back'), ('rot-int', 'chest'), ('ham-short', 'glutes'), ('hip-flex', 'thigh-front')):
            if v == name: q = n == regs.index(r); q[:, w // 2:] &= w_['side'] == 1; q[:, :w // 2] &= w_['side'] == 0; yy, xx = np.where(q); deep[r] = [v, *[int(k) for k in (np.percentile(xx, 1), np.percentile(yy, 1), np.percentile(xx, 99), np.percentile(yy, 99))]]
    open(ROOT + '/js/atlasmap.js', 'w', encoding='utf8', newline='\n').write('// Written by figure/atlas.py. Close views of the body map. side: 0 front, 1 back, box: left, top, width, height in pixels of the overview, size of the picture,\n// at: for each labelled region the side of its label (0 left, 1 right) and the point the line leads to. A pixel of body-<view>-id.webp is 5 times the place in REGS.\n// DEEP: regions under other muscles, the view that shows them and where: left, top, right, bottom.\nexport const REGS = %s;\nexport const VIEWS = {\n%s\n};\nexport const DEEP = %s;\n' % (json.dumps(regs), ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, separators=(",", ":"))}' for k, v in out.items()), json.dumps(deep, separators=(',', ':'))))
    print(round(kb), 'kB'); print(json.dumps(out)); print(deep)
