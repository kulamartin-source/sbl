# Core, lower back, neck
from moves import *
M = {}
def m(id, cam, pose, eq=None, **k): M[id] = dict(cam=cam, pose=pose, eq=eq, **k)
MAT = lambda K, y0, y1, w=.62: K.box((0, (y0 + y1) / 2, -.008), (w, abs(y1 - y0), .025), None, 5, .008)
CH = lambda st: st['at']('chest', (0, 0, 1.38))
FL = [(0, -.9, 1.5)]
CT = V3(0, -.62, 1.95)
def ccr(u): L = 18 + 26 * u; return kneel(L, L + 14, 104, spine=(-4 + 66 * u, 0, 0), neck=(6 + 22 * u, 0, 0), arm=dict(hand=(-.10, -.10, 1.56), thumb=(.1, .3, -1), pole=(-1, -.5, -.6)))
m('cable-crunch', (-58, 12), ccr, lambda K, st, u: (MAT(K, -.40, .60), K.rope(st['armr']['grip'], st['arml']['grip'], CT), K.tower(CT, (0, 1, 0))), fit=[(0, -.55, 1.6)])
def mcr(u): return sit(.43, -8 + 6 * u, spine=(-4 + 58 * u, 0, 0), neck=(4 + 16 * u, 0, 0), arm=dict(hand=(-.20, -.25, 1.42), thumb=UPT, pole=(-1, -.1, -.9)))
def mcq(K, st, u): seatpad(K, st); backpad(K, st, .90, 1.16, b='pelvis'); chestpad(K, st, 1.20, 1.34, w=.34, post=None); [K.cyl(g - st['dir']('chest', Z) * .13, g + st['dir']('chest', Z) * .06, .016, 5) for g in grips(st)]; c = st['at']('chest', (0, -.20, 1.29)); [K.tube([c + X * q * .15, c + X * q * .30 + V3(0, -.02, 0), (q * .34, .02, .66)], .02, 1) for q in (-1, 1)]; [K.cyl((q * .31, .02, .66), (q * .37, .02, .66), .06, 0) for q in (-1, 1)]; [K.beam((q * .34, .02, .66), (q * .34, .02, .03), .05) for q in (-1, 1)]; i = (st['legr']['A'] + st['legl']['A']) / 2; K.roller(i + V3(0, -.075, .05), X, .40, .045)
m('machine-crunch', (-52, 12), mcr, mcq)
def dcr(u): return dict(pos=(0, -.12, .74), rot=(-108, 0, 0), spine=(-6 + 72 * u, 0, 0), neck=(14 + 14 * u, 0, 0), leg=dict(hip=(42, 7, 4), knee=78, ankle=10), arm=dict(hand=(-.10, -.20, 1.28), thumb=UPT, pole=(-1, -.2, -.8)))
def dcq(K, st, u):
    backpad(K, st, .80, 1.60, w=.28, b='pelvis', post=False); [K.beam(c, (0, c[1], .03), .06) for c in (st['at']('pelvis', (0, .19, 1.35)), st['at']('pelvis', (0, .19, .86)))]; i = (st['legr']['A'] + st['legl']['A']) / 2; k = (st['legr']['K'] + st['legl']['K']) / 2; K.roller(i + V3(0, -.07, .06), X, .42, .05); K.roller(k + V3(0, .02, -.10), X, .42, .05); K.beam(k + V3(0, .02, -.1), (0, k[1] + .02, .03), .06); K.beam(k + V3(0, .02, -.1), i + V3(0, -.07, .06), .05); K.disc(mid(st) + st['dir']('chest', -Y) * .0, st['dir']('chest', Y), .13, .04)
m('decline-crunch', (-76, 14), dcr, dcq)
BZ = 2.12
def hang(flex, knee, k0=6):
    def f(u): t = 34 * u; p = dict(rot=(-t - 2, 0, 0), spine=(t, 0, 0), neck=(4, 0, 0), leg=dict(hip=(4 + flex * u, 4, 4), knee=k0 + (knee - k0) * u, ankle=-28), arm=dict(hand=(-.22, 0, BZ), thumb=OVER, pole=(-1, -.1, -1), rel=0, sc=(6, 0, 0))); return plant(p, CH, (0, .02 + .05 * u, BZ - .555))
    return f
def barq(K, st, u): K.cyl((-.75, 0, BZ), (.75, 0, BZ), .016, 1); [K.beam((x, 0, BZ), (x, .5, BZ), .05, fit=False) for x in (-.75, .75)]
m('leg-raise', (-62, 8), hang(76, 8), barq)
def cap(u): t = 30 * u; p = dict(rot=(-t, 0, 0), spine=(t, 0, 0), leg=dict(hip=(6 + 74 * u, 4, 2), knee=14 + 86 * u, ankle=-20), arm=dict(up=(12, 20), fore=(0, -1, 0), el=90, pron=88)); return plant(p, CH, (0, 0, 1.62))
def capq(K, st, u):
    K.pad((0, .165, 1.46), .56, .30, .07, UP, -Y); K.beam((0, .24, 1.5), (0, .24, .03), .08); K.beam((0, .35, .03), (0, -.45, .03), .06)
    for s, q in (('r', -1), ('l', 1)): e, g = st['arm' + s]['E'], st['arm' + s]['grip']; c = (e + g) / 2 + V3(0, .02, -.075); K.pad(c, .34, .12, .06, Y, UP); K.beam(c + V3(0, .1, -.03), (0, .24, c[2] - .03), .05); K.cyl(g - Z * .07, g + Z * .07, .016, 5)
m('knee-raise', (-52, 10), cap, capq)
def rcr(u): t = 44 * u; p = dict(rot=(-90 - t, 0, 0), spine=(t, 0, 0), neck=(10, 0, 0), leg=dict(hip=(82 + 14 * u, 5, 2), knee=92 + 14 * u, ankle=-10), arm=dict(up=(18, -8), fore=(.2, -1, 0), el=6, pron=95, curl=.1)); return plant(p, CH, (0, .40, .135))
m('reverse-crunch', (-80, 12), rcr, lambda K, st, u: MAT(K, -.75, .80))
def abw(u):
    L, t = 58 + 27 * u, 50 * u; p = kneel(L, L - t, 90 - t, spine=(26 - 22 * u, 0, 0), neck=(-18, 0, 0)); p.pop('arm'); p['arm'] = REST; S = B0.solve(p)['armr']['S']; dz = S[2] - .10; dy = np.sqrt(max(.585 ** 2 - dz * dz - .08 ** 2, 0)); p['arm'] = dict(hand=(-.10, S[1] - dy, .10), thumb=OVER, pole=(-1, .4, .2), rel=0); return p
def abq(K, st, u): c = mid(st); K.cyl(c - X * .17, c + X * .17, .015, 5); K.disc(c, X, .10, .045); K.box((0, .15, -.008), (.5, .75, .025), None, 5, .008)
m('ab-wheel', (-78, 10), abw, abq)
def plk(u): s = np.radians(9.5 + 1.1 * u); f = V3(0, .98, .10); d = V3(0, -np.cos(s), np.sin(s)); return dict(pos=tuple(f + d * .80), rot=(90 - np.degrees(s), 0, 0), spine=(2 + 3 * u, 0, 0), neck=(-6, 0, 0), leg=dict(hip=(0, 4, 4), knee=0, ankle=10, toes=45), arm=dict(up=(82, 86), fore=(.25, 0, 1), el=94, pron=88, curl=.8))
m('plank', (-68, 10), plk, lambda K, st, u: MAT(K, -.95, 1.12), th=-1)
def spl(u): t = 1 - u; return plant(dict(rot=(0, 78 + 7 * t, 0), spine=(0, -24 * t, 0), neck=(0, -4 + 6 * t, 0), legr=dict(hip=(0, -5, 0), knee=2, ankle=8), legl=dict(hip=(4, -4, 0), knee=2, ankle=8), arml=dict(up=(78 + 17 * t, 14), fore=(0, -1, 0), el=90, pron=90, curl=.6), armr=ONHIP), lambda st: st['arml']['S'], (.50, 0, .335))
m('side-plank', (6, 12), spl, lambda K, st, u: K.box((-.10, -.12, -.008), (1.95, .82, .025), None, 5, .008), th=-1)
WC = V3(-1.05, -.15, 1.98)
def wch(u): return stand(w=.20, bend=.03 + .03 * u, y=.05, rot=(4 + 8 * u, 0, -14 + 30 * u), spine=(4 + 10 * u, 0, -32 + 66 * u), neck=(0, 0, 0), arm=dict(hand=(-.035, -.50 + .06 * u, 1.62 - .62 * u), thumb=(0, .3 - .3 * u, 1), pole=(-1, .2, -.6)))
m('woodchop', (-12, 10), wch, lambda K, st, u: (K.cyl(mid(st) - X * .06, mid(st) + X * .06, .016, 5), K.cable(mid(st), WC), K.tower(WC, (1, 0, 0))), fit=[(-.8, -.1, 1.75)])
PP = V3(-1.05, -.30, 1.25)
m('pallof-press', (-26, 14), AB(stand(w=.17, bend=.03, y=.05, arm=dict(hand=(-.035, -.19, 1.26), thumb=UPT, pole=(-1, .2, -.8))), dict(arm=dict(hand=(-.035, -.585, 1.28)))), lambda K, st, u: (K.cyl(mid(st) - Z * .06, mid(st) + Z * .06, .016, 5), K.cable(mid(st), PP), K.tower(PP, (1, 0, 0))), fit=[(-.8, -.3, 1.25)])
def sbd(u): a = -26 + 38 * u; return stand(w=.13, spine=(0, a, 0), neck=(0, a * .1, 0), arml=HEAD, armr=F(10 - a * .55, 5, 5, (0, -1, 0), pron=80))
m('side-bend', (-10, 8), sbd, lambda K, st, u: K.db(st['armr']['grip'], st['armr']['g'], .075))
def rtw(u): y = -44 + 88 * u; return dict(pos=(0, .10, .115), rot=(-40, 0, 0), spine=(24, 0, y), neck=(10, 0, 0), leg=dict(foot=(-.09, -.50, .10), toe=(-.1, -1, .55), sole=(0, .48, .88), pole=(-.12, -.5, 1)), arm=dict(hand=(-.105, -.36, 1.14), thumb=UPT, pole=(-1, .3, -.8)))
m('russian-twist', (-34, 16), rtw, lambda K, st, u: (MAT(K, -.72, .55), K.disc(mid(st), st['dir']('chest', Y), .115, .04)))
def jef(u):
    t = 1 - u; p = dict(pos=(0, .02 + .12 * t, .30 + .85 - .01 * t), rot=(46 * t, 0, 0), spine=(82 * t, 0, 0), neck=(26 * t, 0, 0), leg=dict(foot=(-.11, .04, .30), toe=(-.15, -1, 0), pole=(-.15, -1, 0)), arm=REST); S = B0.solve(p)['armr']['S']; p['arm'] = dict(hand=(-.20, min(S[1], -.105 - .02 * t), S[2] - .575), thumb=OVER, pole=(-1, .6, 0), rel=0); return p
m('spinal-ext', (-112, 8), jef, lambda K, st, u: (K.box((0, .06, .15), (.52, .44, .30), None, 0, .012), K.bar(mid(st), X, L=1.5, plates=((.11, .04),), sleeve=.24, fit=.5)))
def mbe(u): return sit(.46, 34 - 48 * u, y=.02, reach=.46, spine=(24 - 30 * u, 0, 0), neck=(-4, 0, 0), arm=CROSS)
def mbq(K, st, u):
    seatpad(K, st); c = st['at']('chest', (0, .185, 1.30)); K.roller(c, X, .40, .06); [K.tube([c + X * q * .22, c + X * q * .33, (q * .34, .04, .62)], .02, 1) for q in (-1, 1)]; [K.cyl((q * .31, .04, .62), (q * .37, .04, .62), .06, 0) for q in (-1, 1)]; [K.beam((q * .34, .04, .62), (q * .34, .04, .03), .05) for q in (-1, 1)]; f = (st['legr']['sole'] + st['legl']['sole']) / 2; K.box((0, f[1] - .04, .012), (.50, .34, .024), None, 0, .006); K.beam((0, f[1], .03), (0, .1, .03), .06)
m('machine-back-ext', (-122, 12), mbe, mbq)
def onhead(p, y, z, x=.10, thumb=(0, 0, 1)): st = B0.solve({**p, 'arm': REST}); q = st['at']('head', (-x, y, z)); p['arm'] = dict(hand=tuple(q), thumb=tuple(st['dir']('head', thumb)), pole=(-1, 0, .4), rel=0, curl=.3); return p
def ncu(u): return onhead(supine(.43, neck=(-26 + 68 * u, 0, 0)), -.165, 1.655)
m('neck-curl', (-112, 12), ncu, focus=('chest', (0, 0, 1.42), .95), eq=lambda K, st, u: (K.bench(-.62, .33, .43), K.disc(st['at']('head', (0, -.150, 1.655)), st['dir']('head', Y), .10, .035)))
def nex(u): return onhead(prone(.43, y=.22, legs=dict(hip=(-2, 6, 4), knee=2, ankle=35), neck=(46 - 74 * u, 0, 0)), .150, 1.64)
m('neck-ext', (-84, 30), nex, focus=('chest', (0, 0, 1.42), .95), eq=lambda K, st, u: (K.bench(-.24, 1.0, .43), K.disc(st['at']('head', (0, .135, 1.64)), st['dir']('head', Y), .10, .035)))
