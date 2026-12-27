# Legs and glutes
from moves import *
M = {}
def m(id, cam, pose, eq=None, **k): M[id] = dict(cam=cam, pose=pose, eq=eq, **k)
GRAB = dict(up=(16, 40), fore=(0, -1, 0), el=70, pron=88)
# machines you sit in
def legx(K, st, u, back=True): seatpad(K, st, L=.46, fy=-.12); back and backpad(K, st, .93, 1.50); k = (st['legr']['K'] + st['legl']['K']) / 2; i = st['legr']; f = i['f']; n = nz(np.cross(f, X)); n = n if np.dot(n, i['toe']) > 0 else -n; r = (st['legr']['A'] + st['legl']['A']) / 2 - f * .06 + n * .095; K.roller(r, X, .40, .05); s = X * .27; K.tube([k + s, r + s * .8 + f * 0], .02, 1); K.tube([k - s, r - s * .8], .02, 1); [K.cyl(k + q * X * .24, k + q * X * .30, .06, 0) for q in (-1, 1)]; [K.cyl(st['arm' + q]['grip'] - Z * .06, st['arm' + q]['grip'] + Z * .06, .016, 5) for q in 'rl']
m('leg-extension', (-42, 12), AB(sit(.52, -26, arm=dict(up=(20, 20), fore=(0, -1, 0), el=40, thumb=UPT), leg=dict(hip=(0, 0, 0))), {}), legx)
def lx(u): p = dict(pos=(0, 0, .60), rot=(-26, 0, 0), arm=dict(up=(14, -30), fore=(0, -1, -.3), el=36, pron=85), leg=dict(hip=(62, 5, 2), knee=98 - 94 * u, ankle=5)); return p
M['leg-extension']['pose'] = lx
def legxf(K, st, u):  # the same machine, the body leans off the backrest
    n = V3(0, -np.cos(np.radians(8)), np.sin(np.radians(8))); legx(K, st, u, back=False); K.pad((0, .245, .86), .62, .30, .07, np.cross(n, -X), n); K.beam((0, .29, .80), (0, .29, .03), .06)
def lxf(u): return dict(pos=(0, 0, .60), rot=(30, 0, 0), spine=(12, 0, 0), neck=(-22, 0, 0), arm=dict(hand=(-.27, -.20, .60), thumb=FWDT, pole=(-.5, 1, .1), rel=0), leg=dict(hip=(118, 5, 2), knee=98 - 94 * u, ankle=5))
m('leg-extension-forward', (-42, 12), lxf, legxf)
def lcs(u): return dict(pos=(0, 0, .60), rot=(-14, 0, 0), arm=dict(up=(14, 20), fore=(0, -1, -.2), el=46, pron=85), leg=dict(hip=(76, 5, 2), knee=8 + 98 * u, ankle=12))
def legc(K, st, u): seatpad(K, st, L=.46, fy=-.12); backpad(K, st, .93, 1.50); k = (st['legr']['K'] + st['legl']['K']) / 2; i = st['legr']; f = i['f']; n = nz(np.cross(f, X)); n = n if np.dot(n, i['toe']) > 0 else -n; r = (st['legr']['A'] + st['legl']['A']) / 2 - f * .06 - n * .09; K.roller(r, X, .40, .05); [K.tube([k + q * X * .27, r + q * X * .22], .02, 1) for q in (-1, 1)]; [K.cyl(k + q * X * .24, k + q * X * .30, .06, 0) for q in (-1, 1)]; t = k - st['legr']['u'] * .12 + Z * .125; K.roller(t, X, .46, .05); [K.tube([t + q * X * .27, k + q * X * .27], .016, 1) for q in (-1, 1)]
m('seated-leg-curl', (-78, 10), lcs, legc)
def lyb(K, st, u): h = .60; K.pad((0, -.24, h - .035), 1.10, .34, .07, Y, UP); [(K.beam((0, y, h - .07), (0, y, .03), .06), K.beam((-.24, y, .025), (.24, y, .025), .05)) for y in (.12, -.60)]; k = (st['legr']['K'] + st['legl']['K']) / 2; i = st['legr']; f = i['f']; n = nz(np.cross(f, X)); n = n if np.dot(n, i['toe']) > 0 else -n; r = (st['legr']['A'] + st['legl']['A']) / 2 - f * .06 - n * .09; K.roller(r, X, .38, .05); [K.tube([k + q * X * .26, r + q * X * .21], .02, 1) for q in (-1, 1)]; [K.cyl(k + q * X * .23, k + q * X * .29, .06, 0) for q in (-1, 1)]
m('lying-leg-curl', (-118, 18), AB(prone(.60, y=-.02, neck=(-20, 0, 0), arm=dict(hand=(-.20, -.10, 1.62), thumb=UPT, pole=(-1, -.2, .2)), leg=dict(hip=(8, 5, 0), knee=4, ankle=12)), dict(leg=dict(knee=112))), lyb)
def slc(K, st, u): i = st['legr']; f = i['f']; n = nz(np.cross(f, X)); n = n if np.dot(n, i['toe']) > 0 else -n; r = i['A'] - f * .06 - n * .09; K.roller(r, X, .16, .045); k = i['K']; K.tube([k - X * .13, r - X * .11], .018, 1); K.cyl(k - X * .10, k - X * .16, .05, 0); K.beam((-.24, -.20, .03), (-.24, -.20, 1.25), .06); K.tube([k - X * .13, (-.24, -.20, k[2])], .018, 1); K.pad((-.05, k[1] - .13, k[2] + .22), .34, .30, .06, Z, -Y); K.beam((-.24, -.20, 1.05), (.24, -.36, 1.05), .05); K.beam((-.24, .30, .03), (-.24, -.50, .03), .06); g = mid(st); K.cyl(g - X * .25, g + X * .25, .016, 5); K.tube([(-.24, -.20, 1.2), g - X * .22], .018, 1)
m('standing-leg-curl', (-112, 10), AB(stand(rot=(14, 0, 0), y=.08, arm=H(.19, -.40, 1.15, OVER, (-1, .5, -1)), legr=dict(hip=(16, 3, 0), knee=6, ankle=12)), dict(legr=dict(knee=108))), slc)
def slcp(u): p = stand(rot=(14, 0, 0), y=.08, arm=H(.19, -.40, 1.15, OVER, (-1, .5, -1))); p['legl'] = p.pop('leg'); p['legr'] = dict(hip=(17, 3, 0), knee=8 + 100 * u, ankle=12); return p
M['standing-leg-curl']['pose'] = slcp
def hipm(a, b): return lambda u: dict(pos=(0, .0, .54), rot=(-14, 0, 0), arm=dict(up=(12, 0), fore=(0, -1, 0), el=52, pron=88), leg=dict(hip=(80, a + (b - a) * u, 0), knee=84, ankle=8))
def hipp(out, back=True):
    def f(K, st, u):
        seatpad(K, st, L=.42, fy=-.08); backpad(K, st, .93, 1.48) if back else None
        for s, q in (('r', -1), ('l', 1)):
            i = st['leg' + s]; o = nz(np.cross(i['u'], Z)) * q; o = o if np.dot(o, V3(q, 0, 0)) > 0 else -o; o = o * (1 if out else -1); c = i['K'] - i['u'] * .07 + o * .095; K.pad(c, .24, .16, .05, i['u'], o); p = V3(q * .16, -.02, .32); K.tube([c + o * .03, c + o * .05 - Z * .20, p], .02, 1)
        K.beam((0, 0, .32), (0, -.35, .32), .06)
    return f
m('hip-abduction', (-128, 20), lambda u: merge(hipm(5, 40)(u), dict(rot=(14, 0, 0), leg=dict(hip=(104, 5 + 35 * u, 0)), arm=dict(up=(16, 50), fore=(.1, -1, 0), el=40))), hipp(True, False), brief=True); m('hip-adduction', (-16, 26), hipm(42, 4), hipp(False), brief=True)
m('hip-abduction-forward', (-128, 20), lambda u: merge(hipm(5, 40)(u), dict(rot=(43, 0, 0), spine=(1, 0, 0), neck=(-26, 0, 0), leg=dict(hip=(133, 5 + 35 * u, 0)), arm=dict(hand=(-.16, -.74, .84), thumb=OVER, pole=(-.6, .6, -1), rel=0))), lambda K, st, u: (hipp(True, False)(K, st, u), K.cyl(mid(st) - X * .24, mid(st) + X * .24, .016, 5), K.beam((0, -.76, .03), (0, -.76, .84), .05), K.beam((0, -.76, .03), (0, 0, .03), .05)), brief=True)
# squats: the bar stays over the mid foot
def sq(rests, lean, z, w=.17, toe=.45, by=-.02, fy=.04, top=.845, **k):
    def f(u):
        t = 1 - u; p = merge(dict(rot=(lean * t + 1.5, 0, 0), spine=(-4 * t, 0, 0), neck=(-lean * .35 * t, 0, 0), leg=dict(foot=(-w, fy, 0), toe=(-toe, -1, 0), pole=(-toe * 1.15, -1, 0)), arm=REST), k); p['pos'] = (0, 0, z + (top - z) * u); st = B0.solve(p); p['pos'] = (0, by - st['at']('chest', rests)[1], p['pos'][2]); return p
    return f
BK = V3(0, .115, 1.425); BARM = H(.36, .10, 1.43, OVER, (-.5, .7, -1))
def onback(K, st, u, **k): K.bar(st['at']('chest', BK), st['dir']('chest', X), **k)
m('squat', (-58, 10), sq(BK, 40, .47, arm=BARM), onback, th=0)
m('smith-squat', (-58, 10), sq(BK, 26, .47, by=.10, fy=-.08, arm=BARM), lambda K, st, u: smith(K, st['at']('chest', BK), top=1.95))
FR = V3(0, -.125, 1.425)
m('front-squat', (-50, 10), sq(FR, 24, .46, by=-.04, arm=dict(hand=(.10, -.135, 1.455), thumb=(.3, .5, .8), pole=(-.35, -1, .15), curl=.7)), lambda K, st, u: K.bar(st['at']('chest', FR), st['dir']('chest', X)))
m('goblet-squat', (-46, 10), sq(FR, 24, .46, by=-.03, arm=dict(hand=(-.045, -.215, 1.30), thumb=(.5, .5, .7), pole=(-.45, -.3, -1), curl=.6)), lambda K, st, u: K.db(st['at']('chest', (0, -.225, 1.24)), st['dir']('chest', Z), .085, .14, .10))
def belt(K, st, u): p = st['at']('pelvis', (0, .0, .93)); n = 20; R = st['G']['pelvis'][0]; q = [p + R @ V3(.175 * np.cos(t), .125 * np.sin(t) + .01, -.03 * abs(np.sin(t))) for t in np.linspace(0, 2 * np.pi, n)]; K.tube(q, .022, 5); a = p + V3(0, -.05, -.32); K.tube([q[0], a], .008, 5); K.tube([q[n // 2], a], .008, 5); K.cable(a, (0, a[1], -.02), .006); [K.box((x, -.04, -.06), (.30, .56, .12), None, 0) for x in (-.24, .24)]; g = mid(st); K.cyl(g - X * .30, g + X * .30, .018, 5); [K.beam((x, g[1], g[2]), (x, g[1] - .02, -.10), .05) for x in (-.33, .33)]
m('belt-squat', (-52, 12), lambda u: merge(sq(BK, 26, .47, w=.20, by=.06)(u), dict(arm=dict(hand=(-.24, -.46, 1.02), rel=0, thumb=OVER, pole=(-1, .6, -1)))), belt)
D35 = np.radians(33); RD, BD = V3(0, np.sin(D35), np.cos(D35)), V3(0, np.cos(D35), -np.sin(D35)); FC = V3(0, -.42, .20)
SH_ = dict(hand=(-.20, -.12, 1.50), thumb=(.1, 1, .2), pole=(-1, -.6, -.6))
def hack(K, st, u):
    t = np.radians(20); n = V3(0, np.sin(t), np.cos(t)); K.pad(FC + V3(0, 0, 0) - n * .02, .46, .62, .035, np.cross(n, X), n, 0, .008); backpad(K, st, .86, 1.52, post=False, w=.32); b = st['at']('chest', (0, .19, 1.0))
    for q in (-1, 1): a = b + X * q * .26; s0 = FC + V3(q * .26, .30, -.12); K.tube([a + RD * ((FC + BD * .40 - b) @ RD - .02), a + RD * (((FC + BD * .4 + RD * 1.55) - b) @ RD)], .022, 1); K.beam(b, a, .05); h = st['at']('chest', (q * .13, .02, 1.475)); K.pad(h, .26, .11, .07, st['dir']('chest', Y), st['dir']('chest', Z)); K.disc(st['at']('chest', (q * .42, .19, .98)), X, .18, .06); K.cyl(b, st['at']('chest', (q * .48, .19, .98)), .02, 1)
    K.beam(FC + V3(0, 0, -.03), (0, FC[1] - .02, .03), .06); e = FC + BD * .4 + RD * 1.5; K.beam(e, (0, e[1], .03), .06); K.beam((0, FC[1] - .1, .03), (0, e[1], .03), .06); K.beam(e - X * .28, e + X * .28, .05)
def hk(u): r = .34 + .445 * u; return dict(pos=tuple(FC + RD * r + BD * .23 + V3(0, 0, .05)), rot=(-33, 0, 0), spine=(-3, 0, 0), neck=(10, 0, 0), leg=dict(foot=(-.17, FC[1], FC[2]), toe=tuple(nz(V3(-.35, -np.cos(np.radians(20)), np.sin(np.radians(20))))), sole=(0, np.sin(np.radians(20)), np.cos(np.radians(20))), pole=(-.4, -1, .6)), arm=SH_)
m('hack-squat', (-64, 12), hk, hack)
def pen(u):
    c = V3(0, 1.05, 1.62); a = np.radians(-112 + 27 * u); r = 1.02; return None
def pendp(u): p = hk(u); th = -30 + 22 * (1 - u); p['rot'] = (th, 0, 0); y = -.02 + .06 * u + .07 * np.sin(np.pi * u) * -1; p['pos'] = (0, FC[1] + .34 + .10 * np.sin(np.pi * u) + .12 * u, .52 + .41 * u); return p
def pendk(K, st, u):
    t = np.radians(20); n = V3(0, np.sin(t), np.cos(t)); K.pad(FC - n * .02, .46, .62, .035, np.cross(n, X), n, 0, .008); K.beam(FC + V3(0, 0, -.03), (0, FC[1] - .02, .03), .06); backpad(K, st, .86, 1.52, post=False, w=.32); b = st['at']('chest', (0, .19, 1.30)); pv = V3(0, 1.10, 1.78)
    for q in (-1, 1): K.tube([b + X * q * .12, pv + X * q * .12], .024, 1); h = st['at']('chest', (q * .13, .02, 1.475)); K.pad(h, .26, .11, .07, st['dir']('chest', Y), st['dir']('chest', Z)); d = nz(pv - b); w = pv + d * .30; K.tube([pv + X * q * .12, w + X * q * .12], .024, 1); K.disc(w + X * q * .24, X, .18, .06)
    K.cyl(pv - X * .2, pv + X * .2, .05, 0); K.beam(pv, (0, pv[1] + .1, .03), .08); K.beam((0, FC[1] - .1, .03), (0, pv[1] + .2, .03), .06); K.cyl(w - X * .3, w + X * .3, .022, 1)
m('pendulum-squat', (-64, 12), pendp, pendk)
LR = nz(V3(0, -1, 1)); LU = nz(V3(0, 1, 1)); LP0 = V3(0, .30, .42)
def lpress(K, st, u, h=None):
    backpad(K, st, .84, 1.55, w=.34, post=False); c = st['at']('pelvis', (0, .01, .75)); K.pad(c, .10, .34, .20, st['dir']('pelvis', Z), st['dir']('pelvis', -Y)); f = (st['legr']['sole'] + st['legl']['sole']) / 2; f = f if h is None else h; K.pad(f + LR * .02 + LU * .06, .52, .62, .04, LU, -LR, 0, .008)
    for q in (-1, 1): a = LP0 + X * q * .36 + LR * .10 - LU * .16; K.tube([a, a + LR * 1.25], .024, 1); K.disc(f + LR * .16 + X * q * .44, X, .2, .07); K.disc(f + LR * .16 + X * q * .52, X, .2, .07); e = a + LR * 1.22; K.beam(e, (e[0], e[1], .03), .06); K.beam((a[0], a[1], a[2]), (a[0], a[1], .03), .06)
    K.cyl(f + LR * .16 - X * .58, f + LR * .16 + X * .58, .024, 1); K.beam(f + LR * .05, f + LR * .18, .1); K.beam((0, -.1, .03), (0, .85, .03), .06); q = st['at']('chest', (0, .2, 1.2)); K.beam(q, (0, q[1] + .1, .03), .06)
LPA = dict(up=(14, 10), fore=(0, -1, -.4), el=30, pron=88)
def lp(u, w=.17, a=.44, b=.80, h=0): r = a + (b - a) * u; c = LP0 + LR * r + LU * .10; return dict(pos=tuple(LP0), rot=(-48, 0, 0), spine=(3 * (1 - u), 0, 0), neck=(16, 0, 0), arm=LPA, leg=dict(foot=(-w, c[1], c[2]), toe=tuple(LU + V3(-.25, 0, 0)), sole=tuple(-LR), pole=(-.45, .5, 1)))
m('leg-press', (-66, 12), lp, lpress)
# single leg
UP2 = dict(up=(8, 0), fore=(0, -1, 0), el=6, pron=80)
def bss(u): return dict(pos=(0, .10 - .05 * u, .50 + .26 * u), rot=(16 - 8 * u, 0, 0), neck=(-6, 0, 0), arm=UP2, legr=dict(foot=(-.10, -.30, 0), toe=(-.15, -1, 0), pole=(-.2, -1, 0)), legl=dict(foot=(-.12, .76, .525), sole=(0, -.45, -.9), toe=(0, .9, -.45), pole=(-.12, -.8, -.7)))
m('split-squat', (-62, 10), bss, lambda K, st, u: (dbs(K, st, .068), K.pad((0, .80, .395), .32, 1.0, .07, Y, UP), [(K.beam((x, .80, .36), (x, .80, .03), .05), K.beam((x, .62, .025), (x, .98, .025), .05)) for x in (-.35, .35)]))
def lunge(u):  # up is standing, down is the lunge
    t = 1 - u; return dict(pos=(0, .02 - .22 * t, .849 - .36 * t), rot=(6 * t, 0, 0), arm=UP2, legr=dict(foot=(-.11, .04 - .62 * t, .10 * np.sin(np.pi * t)), toe=(-.12, -1, 0), pole=(-.15, -1, 0)), legl=tiptoe((-.11, -.085, 0), 62 * t, .08))
m('lunge', (-66, 10), lunge, lambda K, st, u: dbs(K, st, .068))
def stepup(u): t = np.clip(u, 0, 1); return dict(pos=(-.03, .10 - .24 * t, .82 + .42 * t), rot=(22 * (1 - t) + 2, 0, 0), arm=UP2, legr=dict(foot=(-.11, -.20, .42), toe=(-.12, -1, 0), pole=(-.2, -1, .3)), legl={**tiptoe((-.10, .22 - .30 * t, .43 * t ** .8), 30 * np.sin(np.pi * min(1, .25 + t)) * (1 - t), .1), 'pole': (-.12, -1, 0)})
m('step-up', (-62, 10), stepup, lambda K, st, u: (dbs(K, st, .068), K.box((0, -.24, .21), (.52, .44, .42), None, 0, .012)))
def sissy(u):
    t = 1 - u; sh, th = 52 * t, 40 * t; p = dict(rot=(-th, 0, 0), spine=(-2, 0, 0), neck=(14 * t, 0, 0), leg=dict(hip=(0, 5, 3), knee=sh + th, ankle=0), arml=dict(hand=(-.33, -.24, 1.12 - .14 * t), rel=0, thumb=BACKT, pole=(-1, .5, -.5), curl=.8), armr=dict(up=(30, 70), fore=(.9, -.5, .3), el=100, pron=60, curl=.4)); f = tiptoe((-.12, -.08, 0), 34 * t); p['leg'].update(sole=f['sole'], toe=f['toe'], toes=f['toes']); return plant(p, lambda st: (st['legr']['ball'] + st['legl']['ball']) / 2, (0, -.09, .0))
m('sissy-squat', (-74, 8), sissy, lambda K, st, u: (K.beam((.33, -.24, .03), (.33, -.24, 1.6), .05), K.beam((.15, -.24, .025), (.55, -.24, .025), .06)))
def rn(u): t = 1 - u; return kneel(-58 * t, 0, 90 + 58 * t - 4, neck=(20 * t, 0, 0), arm=CROSS)
MAT = lambda K, y0, y1, w=.62: K.box((0, (y0 + y1) / 2, -.008), (w, abs(y1 - y0), .025), None, 5, .008)
m('reverse-nordic', (-76, 8), rn, lambda K, st, u: MAT(K, -.35, .62))
def nord(u): t = 1 - u; a = 66 * t; return kneel(a, 6, 90 - a + 6, neck=(-10 * t, 0, 0), arm=dict(up=(20, 60), fore=(.2, -.6, 1), el=105, pron=90, curl=.1))
def anchor(K, st, u): MAT(K, -.75, .62); a = (st['legr']['A'] + st['legl']['A']) / 2; K.roller(a + V3(0, -.05, .085), X, .42, .045); K.beam((-.27, a[1] - .05, .03), (-.27, a[1] - .05, a[2] + .085), .04); K.beam((.27, a[1] - .05, .03), (.27, a[1] - .05, a[2] + .085), .04)
m('nordic-curl', (-104, 10), nord, anchor)
def ghr(u): a = 88 - 76 * u; p = dict(rot=(a, 0, 0), spine=(-4, 0, 0), neck=(-8, 0, 0), leg=dict(hip=(4, 5, 0), knee=94 - a, ankle=0), arm=CROSS); return plant(p, lambda st: (st['legr']['K'] + st['legl']['K']) / 2, (0, 0, .98))
def ghd(K, st, u): k = (st['legr']['K'] + st['legl']['K']) / 2; a = (st['legr']['A'] + st['legl']['A']) / 2; [K.cyl((q * .02, -.11, .86), (q * .28, -.11, .86), .13, 2, n=28) for q in (-1, 1)]; K.roller(a + V3(-.0, -.06, .085), X, .40, .05); K.roller(a + V3(0, -.03, -.10), X, .40, .05); K.pad(st['legr']['sole'] * [0, 1, 1] + V3(0, .03, 0), .40, .5, .03, Z, -Y, 0, .008); K.beam((0, -.11, .86), (0, -.11, .03), .07); K.beam((0, a[1] + .10, a[2] + .1), (0, a[1] + .10, .03), .07); K.beam((0, -.35, .03), (0, .75, .03), .07); K.beam((0, -.11, .62), (0, a[1] + .10, .62), .05)
m('glute-ham-raise', (-110, 12), ghr, ghd, brief=True)
# hinges
def dl(lean, y, z, bar0, bar1, x=.25, w=.12, toe=.2, th=OVER, sp=-4, top=.847, by0=None, k0=(0, 0, 0), **k):
    def f(u): t = 1 - u; b = V3(-x, bar0[0] + (bar1[0] - bar0[0]) * u, bar0[1] + (bar1[1] - bar0[1]) * u); return merge(dict(pos=(0, .02 + (y - .02) * t, top + (z - top) * t), rot=(lean * t, 0, 0), spine=(sp * t, 0, 0), neck=(-lean * .35 * t, 0, 0), leg=dict(foot=(-w, .04, 0), toe=(-toe, -1, 0), pole=(-toe * 1.1, -1, 0)), arm=dict(hand=tuple(b), thumb=th, pole=(-1, .6, -.2), rel=0)), k)
    return f
BB = lambda **k: (lambda K, st, u: K.bar(mid(st), X, **k))
P45 = ((.225, .05), (.225, .05))
m('rdl', (-118, 10), dl(72, .27, .79, (-.09, .42), (-.115, .80)), BB(), brief=True)
m('db-rdl', (-118, 10), dl(72, .27, .79, (-.13, .40), (-.14, .80), x=.17), lambda K, st, u: dbs(K, st, .072), brief=True)
m('deadlift', (-118, 10), dl(64, .27, .59, (-.06, .235), (-.115, .80), x=.27, sp=-2), BB(plates=P45), brief=True)
m('sumo-deadlift', (-32, 10), dl(56, .22, .53, (-.05, .235), (-.115, .77), x=.15, w=.40, toe=1.1, top=.80), BB(plates=P45), brief=True)
def trapb(K, st, u): c = mid(st); h = [(-.0, -.42), (.36, -.24), (.36, .24), (0, .42), (-.36, .24), (-.36, -.24), (0, -.42)]; z = c - Z * 0; K.tube([z + V3(x, y, 0) for x, y in h], .018, 1); [K.cyl(g - Y * .07, g + Y * .07, .017, 5) for g in grips(st)]; [K.tube([g + Y * q * .07, (np.sign(g[0]) * .36, g[1] + q * .07, g[2])], .012, 1) for g in grips(st) for q in (-1, 1)]; [(K.cyl(z + X * q * .36, z + X * q * .72, .025, 1), K.disc(z + X * q * .47, X, .225, .05), K.disc(z + X * q * .53, X, .225, .05)) for q in (-1, 1)]
m('trap-bar-deadlift', (-52, 12), dl(52, .29, .53, (-.08, .27), (-.02, .76), x=.31, w=.14, th=FWDT, sp=-2), trapb, brief=True)
def rackp(K, st, u): K.bar(mid(st), X, plates=P45, fit=.62); [(K.beam((q * .60, y, .03), (q * .60, y, 1.9), .06, fit=False), K.beam((q * .60, -.32, .455), (q * .60, .52, .455), .05)) for q in (-1, 1) for y in (-.32, .52)]
m('rack-pull', (-138, 12), dl(56, .26, .78, (-.10, .50), (-.115, .80), x=.27), rackp, brief=True)
def slr(u): t = 1 - u; return dict(pos=(.0, .02 + .10 * t, .84 - .02 * t), rot=(74 * t + 2, 0, 0), spine=(-3, 0, 0), neck=(-22 * t, 0, 0), legr=dict(foot=(-.06, .04, 0), toe=(-.05, -1, 0), pole=(-.05, -1, 0)), legl=dict(hip=(-4 * t, 2, 0), knee=14 * t + 4, ankle=25 * t), arml=dict(hand=(-.15, -.36 * t - .10, .80 - .38 * t), rel=0, thumb=(.9, -.4, 0), pole=(-1, .6, -.2)), armr=dict(up=(30, 0), fore=(0, -1, 0), el=8, pron=60, curl=.3))
m('sl-rdl', (-122, 10), slr, lambda K, st, u: dbs(K, st, .072, 'l'), brief=True)
m('good-morning', (-112, 10), lambda u: dict(pos=(0, .02 + .25 * (1 - u), .847 - .05 * (1 - u)), rot=(70 * (1 - u) + 2, 0, 0), spine=(-4, 0, 0), neck=(-24 * (1 - u), 0, 0), leg=dict(foot=(-.14, .04, 0), toe=(-.25, -1, 0), pole=(-.25, -1, 0)), arm=BARM), onback, brief=True)
HTP = V3(0, .115, 1.27)
def ht(u):
    a = -52 - 38 * u; p = dict(pos=(0, 0, .5), rot=(a, 0, 0), spine=(6 - 6 * u, 0, 0), neck=(26, 0, 0), leg=dict(foot=(-.18, -.50, 0), toe=(-.3, -1, 0), pole=(-.4, -.6, 1)), arm=dict(hand=(-.30, -.155, .90), thumb=OVER, pole=(-1, .8, 0))); st = B0.solve(p); d = V3(0, .40, .435) - st['at']('chest', HTP); p['pos'] = tuple(np.array(p['pos']) + d); return p
def hteq(K, st, u): K.pad((0, .56, .40), .32, 1.05, .07, Y, UP); [(K.beam((x, .56, .36), (x, .56, .03), .05), K.beam((x, .38, .025), (x, .74, .025), .05)) for x in (-.38, .38)]; c = st['at']('pelvis', (0, -.135, .885)); K.bar(c, X, plates=((.125, .06),)); K.cyl(c - X * .16, c + X * .16, .045, 2)  # small plates, big ones hide the glutes
m('hip-thrust', (-70, 0), ht, hteq, brief=True, th=-1)
def gb(u): a = -90 - 30 * u; p = dict(pos=(0, 0, .3), rot=(a, 0, 0), spine=(4 * u, 0, 0), neck=(14 + 24 * u, 0, 0), leg=dict(foot=(-.16, -.44, 0), toe=(-.2, -1, 0), pole=(-.2, -.6, 1)), arm=dict(hand=(-.27, -.09, .05), rel=0, thumb=(1, 0, 0), world=True, pole=(-1, 0, .3), curl=.1)); st = B0.solve(p); d = V3(0, .42, .115) - st['at']('chest', (0, .0, 1.36)); p['pos'] = tuple(np.array(p['pos']) + d); return p
m('glute-bridge', (-66, 4), gb, lambda K, st, u: MAT(K, -.62, .78), brief=True, th=-1)
def be(u): a = 128 - 80 * u; return dict(pos=(0, 0, .92), rot=(a, 0, 0), spine=(10 - 12 * u, 0, 0), neck=(-6, 0, 0), leg=dict(hip=(a - 46, 6, 0), knee=2, ankle=-6), arm=CROSS)
def beq(K, st, u): d = nz(V3(0, -np.sin(np.radians(46)), np.cos(np.radians(46)))); n = V3(0, -np.cos(np.radians(46)), -np.sin(np.radians(46))); c = V3(0, 0, .92) - d * .10 + n * .15; [K.pad(c + X * q * .115, .28, .19, .08, d, -n) for q in (-1, 1)]; a = (st['legr']['A'] + st['legl']['A']) / 2; K.roller(a - n * .075 - d * -.05, X, .40, .05); f = (st['legr']['sole'] + st['legl']['sole']) / 2; K.pad(f - d * .015, .30, .44, .03, n, d, 0, .008); K.beam(c + n * .05, f + n * .12, .07); K.beam(c + n * .05, (0, c[1] - .12, .03), .07); K.beam((0, c[1] - .2, .03), (0, f[1] + .15, .03), .07); K.beam(f - d * .02, (0, f[1], .03), .06)
m('back-ext', (-104, 10), be, beq, brief=True)
def rh(u): return dict(pos=(0, .03, 1.08), rot=(90, 0, 0), neck=(-14, 0, 0), leg=dict(hip=(82 - 92 * u, 4, 0), knee=6, ankle=25), arm=dict(hand=(-.27, -.20, 1.44), thumb=(0, .3, 1), pole=(-1, .2, -.2)))
def rheq(K, st, u): K.pad((0, -.36, .925), .86, .40, .08, Y, UP); [K.beam((q * .2, y, .89), (q * .26, y, .03), .06) for q in (-1, 1) for y in (-.05, -.68)]; [K.beam((q * .26, .15, .03), (q * .26, -.85, .03), .05) for q in (-1, 1)]; a = (st['legr']['A'] + st['legl']['A']) / 2; f = st['legr']['f']; K.roller(a - f * .05 + nz(np.cross(f, X)) * -.09, X, .36, .045); p = V3(0, -.02, .90); K.tube([(.24, p[1], p[2]), a - f * .05 + X * .20], .018, 1); [K.cyl(g - Z * .05, g + Z * .12, .016, 5) for g in grips(st)]
m('reverse-hyper', (-112, 12), rh, rheq, brief=True)
KP = V3(-.10, -.75, .12)
def kick(u): return dict(pos=(0, .06, .845), rot=(24, 0, 0), spine=(-3, 0, 0), neck=(-8, 0, 0), arm=dict(hand=(-.13, -.56, 1.18), rel=0, thumb=UPT, pole=(-1, .4, -1)), legl=dict(foot=(-.09, .05, 0), toe=(-.1, -1, 0), pole=(-.1, -1, 0)), legr=dict(hip=(52 - 60 * u, 3, 4), knee=30 - 18 * u, ankle=6))
def pole2(K, st): g = mid(st); K.beam((0, -.70, .03), (0, -.70, 1.9), .08, fit=False); K.box((0, -.72, .02), (.4, .4, .04), None, 0, .01, fit=False); K.cyl(g - X * .18, g + X * .18, .016, 5); K.tube([g, (0, -.70, g[2])], .018, 1)
m('kickback', (-108, 10), kick, lambda K, st, u: (pole2(K, st), anklecuff(K, st, (-.05, -.66, .14))), brief=True, th=-1)
PTC = V3(0, 1.15, .15)
def pt(u): t = 1 - u; return dict(pos=(0, .02 + .22 * t, .84 - .06 * t), rot=(66 * t, 0, 0), spine=(-3, 0, 0), neck=(-20 * t, 0, 0), leg=dict(foot=(-.22, .04, 0), toe=(-.35, -1, 0), pole=(-.4, -1, 0)), arm=dict(hand=(-.05, -.16 + .30 * t, .80 - .20 * t), rel=0, thumb=(.2, -1, .2), pole=(-1, -.2, .3)))
m('pull-through', (-116, 12), pt, lambda K, st, u: (K.rope(st['armr']['grip'], st['arml']['grip'], PTC), K.tower(PTC, (0, -1, 0), top=1.9)), brief=True, fit=[(0, .95, .3)])
AC, DC = V3(.85, .02, .10), V3(-.95, .02, .10)
def side(a, b, dy=0): return lambda u: dict(pos=(.03, .02, .847), rot=(0, -3, 0), arml=ONHIP, armr=ONHIP, legl=dict(foot=(-.07, .04, 0), toe=(-.1, -1, 0), pole=(-.1, -1, 0)), legr=dict(hip=(dy, a + (b - a) * u, 3), knee=3, ankle=4))
m('cable-abduction', (-160, 10), side(-6, 34, 4), lambda K, st, u: (anklecuff(K, st, AC), K.tower(AC, (-1, 0, 0), top=1.7)), brief=True, th=-1, fit=[(.65, 0, .3)])
m('cable-adduction', (-14, 10), side(30, -16, 10), lambda K, st, u: (anklecuff(K, st, DC), K.tower(DC, (1, 0, 0), top=1.7)), brief=True, fit=[(-.75, 0, .3)])
def cop(u):
    z = .27 + .16 * u; a = 90 - (9 + 9 * u) + 14 * (1 - u); return dict(pos=(0, 0, z), rot=(0, a, 0), spine=(0, -10 * (1 - u), 0), neck=(0, -8, 0), legr=dict(hip=(0, 14 - 8 * u, 0), knee=2, ankle=10), legl=dict(hip=(8, -14 + 24 * (1 - u) * 0, 0), knee=2, ankle=10), arml=dict(up=(84, 14), fore=(0, -1, 0), el=90, pron=90, curl=.2), armr=ONHIP)
def copq(K, st, u): a = st['legr']['A']; K.pad((a[0] - .02, a[1], a[2] - .095), .9, .30, .07, Y, UP); [(K.beam((a[0], y, a[2] - .13), (a[0], y, .03), .05), K.beam((a[0] - .2, y, .025), (a[0] + .2, y, .025), .05)) for y in (-.3, .3)]; K.box((.35, 0, -.008), (1.2, .6, .025), None, 5, .008)
m('copenhagen', (6, 12), cop, copq, brief=True, th=-1)
FCB = V3(-.12, 1.0, .12)
m('hip-flexion', (-66, 10), lambda u: dict(pos=(0, .02, .847), rot=(-3, 0, 0), spine=(2 + 6 * u, 0, 0), arml=ONHIP, armr=ONHIP, legl=dict(foot=(-.08, .04, 0), toe=(-.1, -1, 0), pole=(-.1, -1, 0)), legr=dict(hip=(-12 + 116 * u, 3, 0), knee=20 + 75 * u, ankle=5)), lambda K, st, u: (anklecuff(K, st, FCB), K.tower(FCB, (0, -1, 0), top=1.8)), brief=True, th=-1, fit=[(-.1, .8, .3)])
# calves
def calf(h, lean=0, two=True):
    def f(u): p = -22 + 60 * u; dz = .125 * np.sin(np.radians(p)); d = dict(pos=(0, .02, HIP - .006 + h + dz), rot=(lean, 0, 0), arm=REST); t = tiptoe((-.12, -.085, h), p); d['leg'] = {**t, 'pole': (-.1, -1, 0)}; return d
    return f
def calfm(K, st, u): K.box((0, -.12, .07), (.62, .18, .14), None, 0, .01); K.box((0, -.02, .015), (.8, .9, .03), None, 0, .008); b = st['at']('chest', (0, -.30, 1.47)); [K.pad(st['at']('chest', (q * .14, -.03, 1.485)), .30, .11, .08, Y, UP) for q in (-1, 1)]; [K.tube([st['at']('chest', (q * .14, -.16, 1.49)), st['at']('chest', (q * .14, -.42, 1.49))], .022, 1) for q in (-1, 1)]; K.beam((0, -.46, .03), (0, -.46, 1.95), .09); K.beam((-.2, b[1] - .13, b[2] + .02), (.2, b[1] - .13, b[2] + .02), .06); [K.cyl(g - X * .05, g + X * .05, .016, 5) for g in grips(st)]
m('standing-calf', (-148, 8), lambda u: merge(calf(.14)(u), dict(arm=dict(hand=(-.24, -.20, 1.44), thumb=OVER, pole=(-1, -.2, -1)))), calfm)
def slc_(u): d = calf(.14)(u); d['legr'] = dict(d.pop('leg')); d['legr']['foot'] = (d['legr']['foot'][0] + .05, *d['legr']['foot'][1:]); d['legl'] = dict(hip=(10, 0, 0), knee=70, ankle=-25); d['armr'] = UP2; d['arml'] = dict(hand=(-.24, -.40, 1.22), rel=0, thumb=BACKT, pole=(-1, .4, -.6)); return d
m('sl-calf', (-142, 8), slc_, lambda K, st, u: (K.box((-.05, -.12, .07), (.46, .18, .14), None, 0, .01), K.db(st['armr']['grip'], st['armr']['g'], .07), K.beam((.24, -.40, .03), (.24, -.40, 1.7), .05), K.beam((.1, -.40, .02), (.4, -.40, .02), .05)))
def scal(u):
    p = -20 + 52 * u; t = tiptoe((-.13, -.52, .12), p, .08); k = .125 * np.sin(np.radians(p)); return dict(pos=(0, 0, .53), rot=(-4, 0, 0), leg={**t, 'pole': (-.1, -.5, 1)}, arm=dict(hand=(-.13, -.47, .72 + k), rel=0, thumb=OVER, pole=(-1, .4, -.4)))
def scaq(K, st, u): seatpad(K, st, fy=.0); k = (st['legr']['K'] + st['legl']['K']) / 2; c = k + V3(0, .07, .115); K.pad(c, .16, .52, .09, Y, UP); K.box((0, -.55, .06), (.52, .16, .12), None, 0, .01); pv = V3(0, -.98, .50); K.beam(c + V3(0, -.04, .06), pv, .05); K.beam(pv, (0, pv[1], .03), .06); K.beam((0, -1.0, .03), (0, .1, .03), .06); q = c + (pv - c) * .45; [K.disc(q + X * s * .10 + Z * .02, X, .13, .05) for s in (-1, 1)]; g = mid(st); K.cyl(g - X * .2, g + X * .2, .016, 5); [K.tube([g + X * s * .19, c + X * s * .19], .014, 1) for s in (-1, 1)]
m('seated-calf', (-96, 0), scal, scaq)
def lpc(u):
    p = -20 + 52 * u; b = LP0 + LR * .80 + LU * .02 + LR * .125 * np.sin(np.radians(p)) * 1.0; c, s = np.cos(np.radians(p)), np.sin(np.radians(p)); toe = LU * c + LR * s; sole = -LR * c + LU * s; f = b - toe * .125; q = lp(1); q['leg'] = dict(foot=(-.12, f[1], f[2]), toe=tuple(toe + V3(-.08, 0, 0)), sole=tuple(sole), pole=(-.2, .5, 1), toes=max(p, 0)); q['spine'] = (0, 0, 0); return q
m('leg-press-calf', (-76, 12), lpc, lambda K, st, u: lpress(K, st, u, (st['legr']['ball'] + st['legl']['ball']) / 2 + LU * .16))
def tib(u): p = -4 - 26 * u; c, s = np.cos(np.radians(p)), np.sin(np.radians(p)); heel = V3(-.12, -.18, 0); toe = V3(-.08, -c, -s); sole = V3(0, -s, c); return dict(pos=(0, .10, .80), rot=(-6, 0, 0), leg=dict(foot=tuple(heel + toe * .045), toe=tuple(toe), sole=tuple(sole), pole=(-.1, -1, 0)), arm=dict(up=(12, -10), fore=(0, -1, 0), el=10, pron=80, curl=.2))
m('tibialis-raise', (-52, 8), tib, lambda K, st, u: K.box((0, .30, .95), (1.1, .06, 1.9), None, 1, .01, fit=False), th=-1)
for k in 'hack-squat pendulum-squat smith-squat front-squat goblet-squat belt-squat leg-press split-squat lunge step-up sissy-squat reverse-nordic nordic-curl rdl db-rdl deadlift sumo-deadlift trap-bar-deadlift rack-pull sl-rdl good-morning pull-through'.split(): M[k]['th'] = 0  # the bottom position is easier to recognise in a small picture
