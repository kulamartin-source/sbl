# Lats and rows
from moves import *
M = {}
def m(id, cam, pose, eq=None, **k): M[id] = dict(cam=cam, pose=pose, eq=eq, **k)
TOP = V3(0, -.24, 1.90)
pd = sit(.43, -10, arm=dict(sc=(0, 0, 0)))
def pdeq(bar):
    def f(K, st, u):
        seatpad(K, st); K.roller((0, -.27, .665), X, .5, .055); K.beam((0, -.3, .62), (0, -.62, .30), .05); K.beam((0, -.62, .03), (0, -.62, 1.98), .08); K.beam((0, -.66, 1.98), (0, -.16, 1.98), .07); K.cyl((-.015, -.24, 1.91), (.015, -.24, 1.91), .05, 1); bar(K, st)
    return f
def longbar(K, st, w=.56):
    c = mid(st); K.tube([c + V3(-w, 0, -.05), c + V3(-w + .14, 0, 0), c + V3(w - .14, 0, 0), c + V3(w, 0, -.05)], .0145, 1); K.ball(c + V3(0, 0, .03), .02, 1); K.cable(c, TOP, fit=True)
def shortbar(K, st): c = mid(st); K.cyl(c - X * .33, c + X * .33, .0145, 1); K.ball(c + V3(0, 0, .03), .02, 1); K.cable(c, TOP, fit=True)
def vbar(K, c, st, to, t=None):
    a, b = grips(st); g = st['armr']['g']; ap = c + nz(np.asarray(to, float) - c) * .10
    for p in (a, b): K.cyl(p - g * .055, p + g * .055, .0155, 5); K.tube([p - g * .055, ap], .009, 1); K.tube([p + g * .055, ap], .009, 1)
    K.ball(ap, .018, 1); K.cable(ap, to, fit=True)
m('lat-pulldown', (155, 14), AB(merge(pd, dict(arm=dict(hand=(-.43, -.20, 1.56), thumb=OVER, pole=(-.6, -.15, -1), rel=0))), dict(rot=(-16, 0, 0), spine=(-6, 0, 0), arm=dict(hand=(-.43, -.12, 1.10), pole=(-.5, .15, -1), sc=(0, -4, 0)))), pdeq(longbar))
m('close-pulldown', (140, 14), AB(merge(pd, dict(arm=dict(hand=(-.055, -.24, 1.57), thumb=BACKT, pole=(-.5, -.5, -1), rel=0))), dict(rot=(-18, 0, 0), spine=(-6, 0, 0), arm=dict(hand=(-.055, -.13, 1.10), pole=(-.45, .1, -1)))), pdeq(lambda K, st: vbar(K, mid(st), st, TOP)))
m('underhand-pulldown', (140, 14), AB(merge(pd, dict(arm=dict(hand=(-.19, -.20, 1.58), thumb=UNDER, pole=(-.2, -.6, -1), rel=0))), dict(rot=(-16, 0, 0), spine=(-6, 0, 0), arm=dict(hand=(-.19, -.12, 1.08), pole=(-.15, .1, -1)))), pdeq(shortbar))
FP = V3(-.95, .0, 2.05)
m('keenan-frontal', (172, 10), AB(sit(.43, 0, spine=(0, 6, 0), armr=F(128, 8, 75, (.4, -.6, 0), pron=60, curl=.3), arml=ONHIP), dict(spine=(0, -8, 0), armr=F(14, -10, 75, (.4, -1, 0), pron=60, curl=.3))), lambda K, st, u: (K.bench(-.42, .36, .43), armcuff(K, st, FP), K.tower(FP, (1, 0, 0))), fit=[(-.8, 0, 1.75)])
SP = V3(-.12, -1.0, 1.95)
m('keenan-sagittal', (-112, 10), AB(sit(.43, 14, armr=F(128, 80, 70, (0, 0, 1), pron=60, curl=.3), arml=dict(up=(24, 70), fore=(.2, -1, 0), el=50, pron=80, curl=.2)), dict(rot=(4, 0, 0), spine=(-6, 0, 0), armr=F(28, -78, 70, (0, -1, -.4), pron=60, curl=.3))), lambda K, st, u: (K.bench(-.36, .42, .43), armcuff(K, st, SP), K.tower(SP, (0, 1, 0))), fit=[(-.1, -.8, 1.7)])
ONKNEE = dict(up=(24, 70), fore=(.2, -1, 0), el=50, pron=80, curl=.2)
def onecable(P, face): return lambda K, st, u: (K.bench(-.36, .42, .43), K.handle(st['armr']['grip'], st['armr']['g'], P), K.tower(P, face))
m('sa-pulldown', (172, 10), AB(sit(.43, 0, spine=(0, 6, 0), armr=dict(hand=(-.585, -.03, 1.535), thumb=BACKT, pole=(-.3, -.3, -1), rel=0), arml=ONHIP), dict(spine=(0, -8, 0), armr=dict(hand=(-.37, -.03, 1.00), pole=(-.05, .1, -1)))), onecable(FP, (1, 0, 0)), fit=[(-.8, 0, 1.75)])
SQ = V3(-.17, -1.0, 1.95)
m('sa-pulldown-sagittal', (-112, 10), AB(sit(.43, 14, armr=dict(hand=(-.17, -.60, 1.46), thumb=(0, .7, .7), pole=(-.1, .1, -1), rel=0), arml=ONKNEE), dict(rot=(2, 0, 0), spine=(-4, 0, 0), armr=dict(hand=(-.19, -.17, .90), thumb=(0, .45, .9), pole=(-.05, .6, -1)))), onecable(SQ, (0, 1, 0)), fit=[(-.1, -.8, 1.7)])
BZ = 2.12
def pullup(h, w=.75, extra=None):
    def f(K, st, u): K.cyl((-w, 0, BZ), (w, 0, BZ), .016, 1); [K.beam((x, 0, BZ), (x, .5, BZ), .05, fit=False) for x in (-w, w)]; extra and extra(K, st)
    return f
def hang(x, thumb, p0, p1, y1=.17, z1=1.55, **k):
    return AB(dict(pos=(0, .03, BZ - 1.09), rot=(0, 0, 0), neck=(-8, 0, 0), leg=dict(hip=(8, 4, 5), knee=55, ankle=-30), arm=dict(hand=(-x, 0, BZ), thumb=thumb, pole=p0, rel=0, sc=(4, 0, 0))), merge(dict(pos=(0, y1, z1), rot=(-14, 0, 0), spine=(-6, 0, 0), leg=dict(hip=(4, 4, 5), knee=65), arm=dict(pole=p1, sc=(-2, -4, 0))), k))
m('pull-up', (160, 6), hang(.38, OVER, (-1, -.1, -1), (-.8, .15, -1)), pullup(0))
m('chin-up', (150, 6), hang(.18, UNDER, (-.2, -.6, -1), (-.2, .05, -1), .20), pullup(0))
def par(K, st): [K.cyl((g[0], -.16, BZ), (g[0], .16, BZ), .016, 5) for g in grips(st)]; K.cyl((-.75, .16, BZ), (.75, .16, BZ), .016, 1)
m('neutral-pull-up', (145, 6), hang(.16, BACKT, (-.4, -.5, -1), (-.4, .1, -1), .20), pullup(0, extra=par))
PR = V3(0, -1.05, 2.0)
m('lat-prayer', (108, 8), AB(hinge(42, .16, .82, spine=6, arm=F(152, 88, 14, (.4, 0, -1), thumb=OVER)), dict(rot=(28, 0, 0), spine=(-4, 0, 0), arm=F(22, 80, 10, (.4, -1, 0), thumb=OVER))), lambda K, st, u: (K.cyl(mid(st) - X * .3, mid(st) + X * .3, .0145, 1), K.cable(mid(st), PR), K.tower(PR, (0, 1, 0))), fit=[(0, -.85, 1.6)])
def povr(K, st, u):
    seatpad(K, st); backpad(K, st); s = st['armr']['S'];
    for x in (-.36, .36): c = V3(x, s[1], s[2]); g = V3(x, mid(st)[1], mid(st)[2]); K.cyl(c - X * .03, c + X * .03, .055, 0); K.tube([c, g], .022, 1); K.beam(c + V3(0, .02, 0), (x, .34, .03), .06)
    K.cyl(mid(st) - X * .36, mid(st) + X * .36, .016, 5)
m('pullover-machine', (112, 10), AB(sit(.43, -6, arm=F(158, 88, 34, (.2, 0, -1), thumb=OVER)), dict(spine=(6, 0, 0), arm=F(26, 82, 40, (.2, -1, 0), thumb=OVER))), povr)
m('db-pullover', (112, 14), AB(supine(.43, arm=dict(up=(166, 80), fore=(.45, .1, 1), el=30, pron=62, curl=.6), spine=(-10, 0, 0)), dict(spine=(-4, 0, 0), arm=dict(up=(88, 80), el=22))), lambda K, st, u: (K.bench(-.62, .5, .43), K.db(mid(st) + st['armr']['fw'] * .02, nz(st['armr']['f'] + st['arml']['f']), .075, .13, .09)))
# rows
W0, W1 = H(.30, -.44, 1.01, OVER, (-1, .4, -.35)), H(.47, -.17, 1.28, OVER, (-1, .6, -.3), sc=(0, -8, 0))
N0, N1 = H(.17, -.44, .98, UPT, (-.5, .3, -1)), H(.21, -.12, 1.13, UPT, (-.2, .8, -1), sc=(0, -8, 0))
def incl(K, st, z0=.95, z1=1.40): chestpad(K, st, z0, z1, w=.27, post=(0, -.1, 0)); c = st['at']('chest', (0, -.2, 1.0)); K.beam((-.22, c[1] - .12, .025), (.22, c[1] - .12, .025), .05); K.beam((0, c[1] - .1, .03), (0, c[1] + .75, .03), .05)
m('chest-row', (150, 34), AB(pronebench(42, arm=W0), dict(arm=W1)), lambda K, st, u: (incl(K, st), dbs(K, st)))
m('chest-row-narrow', (150, 34), AB(pronebench(42, arm=N0), dict(arm=N1)), lambda K, st, u: (incl(K, st), dbs(K, st)))
def sealb(K, st, u): h = .98; K.pad((0, -.10, h - .035), 1.25, .26, .07, Y, UP); [(K.beam((0, y, h - .07), (0, y, .03), .06), K.beam((-.25, y, .025), (.25, y, .025), .05)) for y in (.35, -.05)]; K.bar(mid(st), X, plates=((.15, .04),))
m('seal-row', (140, 24), AB(prone(.98, .22, arm=H(.36, -.57, 1.26, OVER, (-1, .4, -.6))), dict(arm=H(.38, -.21, 1.22, OVER, (-1, .8, -.5), sc=(0, -8, 0)))), sealb)
def mrow(piv): return lambda K, st, u: (seatpad(K, st), chestpad(K, st, 1.10, 1.42, post=(0, -.12, 0)), lever(K, st, piv, a=(0, 0, -1)))
m('machine-row', (140, 18), AB(sit(.43, 4, arm=H(.18, -.55, 1.28, UPT, (-.5, .3, -1))), dict(arm=H(.21, -.12, 1.14, UPT, (-.2, .8, -1), sc=(0, -8, 0)))), mrow((-.24, -.62, .30)))
m('low-row', (128, 16), AB(sit(.43, 4, arm=H(.18, -.50, 1.05, UPT, (-.4, .4, -1))), dict(arm=H(.21, .02, .98, UPT, (-.2, 1, -.4), sc=(0, -8, 0)))), mrow((-.24, -.66, 1.35)))
m('high-row', (140, 12), AB(sit(.43, 6, arm=H(.20, -.40, 1.76, (.3, .7, .5), (-.6, -.3, -1))), dict(arm=H(.25, -.10, 1.24, (.3, .3, .8), (-.35, .5, -1), sc=(0, -8, 0)))), lambda K, st, u: (seatpad(K, st), chestpad(K, st, 1.05, 1.34, post=(0, -.12, 0)), lever(K, st, (-.26, -.75, 1.55), a=nz(V3(0, .7, .5)))))
CR = V3(0, -1.05, .72)
def crow(b):
    def f(K, st, u): K.pad((0, .36, .30), .62, .3, .07, Y, UP); K.beam((0, .36, .27), (0, .36, .03), .06); K.beam((0, .6, .03), (0, -.62, .03), .06); K.pad((0, -.445, .28), .34, .5, .03, nz(V3(0, -.35, 1)), nz(V3(0, 1, .35)), 0, .008); K.beam((0, -1.12, .03), (0, -1.12, .85), .08, fit=False); b(K, st)
    return f
CRL = dict(foot=(-.14, -.39, .20), toe=(-.12, -.35, 1), sole=(0, 1, .35), pole=(-.35, -.1, 1))
def cr(a, b, l0=12, l1=-6): return AB(dict(pos=(0, .34, .425), rot=(l0, 0, 0), spine=(14, 0, 0), leg=CRL, arm=a), dict(rot=(l1, 0, 0), spine=(-4, 0, 0), arm=b))
m('cable-row', (135, 18), cr(H(.05, -.56, 1.26, UPT, (-.6, .2, -1)), H(.05, -.17, 1.10, UPT, (-.45, .8, -1), sc=(0, -8, 0))), crow(lambda K, st: vbar(K, mid(st), st, CR)))
m('cable-row-wide', (145, 24), cr(H(.42, -.48, 1.28, OVER, (-1, .4, -.4)), H(.44, -.16, 1.24, OVER, (-1, .6, -.35), sc=(0, -8, 0))), crow(lambda K, st: (K.cyl(mid(st) - X * .54, mid(st) + X * .54, .0145, 1), K.cable(mid(st), CR, fit=True))))
RP = V3(-.17, -1.15, .88)
m('sa-cable-row', (-118, 12), AB(sit(.43, 16, armr=H(.17, -.60, 1.24, UPT, (-.05, .2, -1)), arml=ONKNEE), dict(rot=(0, 0, 0), spine=(-4, 0, 0), armr=H(.18, -.05, 1.06, UPT, (-.03, .9, -1), sc=(0, -8, 0)))), onecable(RP, (0, 1, 0)), fit=[(-.17, -1.24, .95)])
def hrow(lean, a, b, **k): return AB(hinge(lean, .22, .80, arm=merge(a, {}), **k), dict(arm=b))
m('bb-row', (128, 16), hrow(56, H(.33, -.56, 1.17, OVER, (-1, .5, -.6)), H(.34, -.17, 1.10, OVER, (-.8, .9, -.6), sc=(0, -8, 0))), lambda K, st, u: K.bar(mid(st), X))
m('bb-row-under', (128, 16), hrow(50, H(.20, -.56, 1.14, UNDER, (-.2, .6, -1)), H(.20, -.17, 1.04, UNDER, (-.1, 1, -.7), sc=(0, -8, 0))), lambda K, st, u: K.bar(mid(st), X))
m('db-row-bent', (128, 16), hrow(56, H(.18, -.47, 1.05, UPT, (-.4, .5, -1)), H(.22, -.12, 1.08, UPT, (-.2, 1, -.6), sc=(0, -8, 0))), lambda K, st, u: dbs(K, st))
def tbar(K, st, u):
    c = mid(st) + V3(0, 0, .02); p = V3(0, 1.0, .05); d = nz(c - p); K.cyl(p, c + d * .55, .0145, 1); K.cyl(c + d * .22, c + d * .58, .025, 1); [K.disc(c + d * x, d, .17, .05) for x in (.27, .33)]; K.box(p, (.12, .12, .06), None, 0); a, b = grips(st); [K.cyl(q - st['armr']['g'] * .06, q + st['armr']['g'] * .06, .0155, 5) for q in (a, b)]
m('t-bar-row', (125, 18), AB(hinge(50, .24, .80, w=.17, arm=H(.055, -.56, 1.15, UPT, (-.6, .4, -1))), dict(arm=H(.055, -.20, 1.06, UPT, (-.5, .9, -.8), sc=(0, -8, 0)))), tbar)
def tbarw(K, st, u): chestpad(K, st, 1.0, 1.36, post=(0, .05, 0)); c = mid(st); K.cyl(c - X * .5, c + X * .5, .0145, 1); p = V3(0, .85, .12); d = nz(c - p); K.cyl(p, c + d * .4, .02, 1); K.disc(c + d * .3, d, .18, .06); K.beam((0, .9, .03), (0, -.75, .03), .06); K.beam((0, .85, .03), (0, .85, .14), .06)
m('t-bar-wide', (145, 28), AB(pronebench(44, .26, .46, arm=H(.36, -.53, 1.28, OVER, (-1, .4, -.35))), dict(arm=H(.38, -.22, 1.26, OVER, (-1, .7, -.3), sc=(0, -8, 0)))), tbarw)
def dbrow(K, st, u): K.bench(-.55, .55, .43, x=.12); K.db(st['armr']['grip'], st['armr']['g'], .075, .14, .1)
m('db-row', (-128, 16), AB(dict(pos=(-.02, .34, .86), rot=(74, 0, 0), spine=(-4, 0, 6), neck=(-22, 0, 0), legl=dict(hip=(72, 2, 0), knee=88, ankle=50), legr=dict(foot=(-.26, .42, 0), toe=(-.2, -1, 0), pole=(-.3, -1, 0)), arml=dict(hand=(-.13, -.27, .445), rel=0, thumb=(.8, -.5, 0), pole=(-.5, .4, 0), curl=.05, we=-75), armr=H(.17, -.57, 1.26, UPT, (-.4, .4, -1))), dict(spine=(-4, 0, -6), armr=H(.21, -.06, 1.08, UPT, (-.2, 1, -.6), sc=(0, -8, 0)))), dbrow)
def meadow(K, st, u): c = st['armr']['grip']; d = nz(V3(.0, .0, 0) + st['armr']['g'] * -1); p = V3(-1.15, -.45, .05); d = nz(p - c); K.cyl(c - d * .06, p, .0145, 1); K.disc(c + d * .16, d, .15, .05); K.disc(c + d * .22, d, .15, .05); K.box(p, (.12, .12, .06), None, 0)
m('meadows-row', (150, 16), AB(hinge(60, .16, .80, spine=2, legr=dict(foot=(-.14, .36, 0), toe=(-.2, -1, 0), pole=(-.2, -1, 0)), legl=dict(foot=(-.14, -.22, 0), toe=(-.2, -1, 0), pole=(-.2, -1, 0)), arml=dict(hand=(-.15, -.30, .62), rel=0, thumb=(.7, .4, .4), pole=(-1, .6, .4), curl=.3), armr=H(.30, -.54, 1.22, OVER, (-.8, .4, -.7))), dict(spine=(-4, 0, -6), armr=H(.36, -.12, 1.12, OVER, (-.7, 1, -.5), sc=(0, -8, 0)))), meadow)
def inv(u):
    t = -58 - 0 * u; th = np.radians(26 + 17 * u); d = V3(0, np.cos(th), np.sin(th)); f = V3(0, -.95, .07); return dict(pos=tuple(f + d * .80 + V3(0, 0, .02)), rot=(-90 + np.degrees(th), 0, 0), spine=(-3, 0, 0), neck=(16, 0, 0), leg=dict(hip=(-2, 3, 5), knee=2, ankle=8), arm=dict(hand=(-.40, .29, 1.02), thumb=OVER, pole=(-1, .3 - .3 * u, -1), rel=0, sc=(0, 6 - 12 * u, 0)))
m('inverted-row', (118, 14), inv, lambda K, st, u: smith(K, V3(0, .29, 1.02), top=1.5, plates=()))
m('rear-delt-row', (150, 32), AB(pronebench(35, .24, arm=H(.28, -.48, 1.06, OVER, (-1, .3, 0))), dict(arm=H(.55, -.20, 1.37, OVER, (-1, .5, .05), sc=(0, -6, 0)))), lambda K, st, u: (incl(K, st), dbs(K, st, .052)))
m('kelso-shrug', (150, 34), AB(pronebench(42, spine=(6, 0, 0), arm=H(.22, -.46, .97, UPT, (-.5, .3, -1), sc=(0, 10, 0))), dict(spine=(-4, 0, 0), arm=H(.24, -.35, .99, UPT, (-.5, .3, -1), sc=(0, -26, 0)))), lambda K, st, u: (incl(K, st), dbs(K, st, .07)))
for k in 'lat-pulldown close-pulldown underhand-pulldown sa-pulldown sa-pulldown-sagittal pull-up chin-up neutral-pull-up keenan-frontal keenan-sagittal lat-prayer pullover-machine'.split(): M[k]['th'] = 0
