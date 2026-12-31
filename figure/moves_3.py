# Biceps, triceps, forearms
from moves import *
M = {}
def m(id, cam, pose, eq=None, **k): M[id] = dict(cam=cam, pose=pose, eq=eq, **k)
DB = lambda K, st, u: dbs(K, st)
def onb(ang, y=.10, h=.44, **k): return merge(dict(pos=(0, y, h + .10), rot=(ang - 90, 0, 0), spine=(-5, 0, 0), neck=(12, 0, 0), leg=dict(foot=(-.24, y - .50, 0), toe=(-.3, -1, 0), pole=(-.35, -.6, 1)), arm=REST), k)
def incb(K, st, z1=1.50, w=.26): seatpad(K, st, fy=-.10); backpad(K, st, .97, z1, w=w)
SUP = dict(pron=8); NEU = dict(pron=88)
def curl(el, pl, a, b, fore=(-.1, -1, 0), **k): return F(el, pl, a, fore, **k), dict(el=b)
# curls
a, b = curl(10, 0, 8, 128, **SUP); m('toosa-curl', (-48, 14), AB(onb(30, arm=a), dict(arm=b)), lambda K, st, u: (incb(K, st), dbs(K, st)))
def hang_(ang): t = 90 - ang; return dict(up=(t, -90)) if t > 0 else {}
m('incline-curl', (-60, 12), AB(onb(52, arm=dict(up=(38, -84), fore=(-.1, -1, -.6), el=8, pron=8)), dict(arm=dict(el=125))), lambda K, st, u: (incb(K, st), dbs(K, st)))
a, b = curl(10, 10, 10, 128, **SUP); m('db-curl', (-26, 8), AB(stand(arm=a), dict(arm=b)), DB)
a, b = curl(10, 10, 10, 128, **NEU); m('hammer-curl', (-42, 8), AB(stand(arm=a), dict(arm=b)), DB)
m('cross-hammer', (-20, 8), AB(stand(armr=F(12, 20, 12, (.05, -1, 0), pron=88), arml=F(10, 10, 14, (.05, -1, 0), pron=88)), dict(armr=dict(fore=(.75, -1, 0), el=122))), DB)
m('zottman-curl', (-26, 8), lambda u: (mix(stand(arm=F(10, 10, 10, (-.1, -1, 0), pron=8)), merge(stand(), dict(arm=F(10, 10, 126, (-.1, -1, 0), pron=8))), u)), DB)
def zot(u):  # up underhand, turn at the top, down overhand: the strip holds the whole cycle
    b = 10 + 116 * np.sin(np.pi * u) ** 1.0; t = np.clip((u - .42) / .16, 0, 1); return stand(arm=F(10, 10, b, (-.1, -1, 0), pron=8 + 135 * t * t * (3 - 2 * t)))
M['zottman-curl'].update(pose=zot, cycle=4, th=6)
def two(x, th, z0=.80, z1=1.30, y0=-.16, y1=-.27, pole=(-.15, .5, -1)): return H(x, y0, z0, th, pole), H(x, y1, z1, th, pole)
def bbc(x, thumb, a, b, s=1, py=12): return lambda u: stand(rot=(-2 - 2 * u, 0, 0), arm=dict(up=(11, 12), fore=(.0, -1, 0), el=a + (b - a) * u, thumb=thumb))
def ez(K, st, u): f = (st['armr']['n'] + st['arml']['n']) / 2; K.ez(mid(st), X, -f, plates=((.13, .04), (.10, .04)))
m('bb-curl', (-26, 8), bbc(.2, UNDER, 10, 126), lambda K, st, u: K.bar(mid(st), X, L=1.6, plates=((.14, .05),), sleeve=.28, fit=.5))
m('reverse-curl', (-26, 8), bbc(.2, OVER, 10, 122), ez)
CL = V3(0, -.85, .12)
def lowcab(att): return lambda K, st, u: (att(K, st), K.tower(CL, (0, 1, 0), top=1.9))
m('cable-curl', (-48, 10), bbc(.2, UNDER, 14, 126), lowcab(lambda K, st: (K.cyl(mid(st) - X * .25, mid(st) + X * .25, .0145, 1), K.cable(mid(st), CL, fit=True))))
m('rope-hammer', (-48, 10), AB(stand(rot=(-3, 0, 0), arm=dict(up=(11, 12), fore=(.42, -1, 0), el=14, pron=80)), dict(arm=dict(el=122))), lowcab(lambda K, st: K.rope(st['armr']['grip'] + st['armr']['g'] * .02, st['arml']['grip'] + st['arml']['g'] * .02, CL)))
m('drag-curl', (-62, 8), lambda u: stand(rot=(-3, 0, 0), arm=H(.20, -.135 - .02 * u, .81 + .32 * u, UNDER, (-.1, 1, -.3))), lambda K, st, u: K.bar(mid(st), X, L=1.6, plates=((.14, .05),), sleeve=.28, fit=.5))
BC = V3(-.24, 1.0, .35)
m('bayesian-curl', (-96, 8), AB(stand(y=-.02, rot=(4, 0, 0), arml=ONHIP, armr=dict(up=(36, -86), fore=(-.05, -1, -.5), el=8, pron=6), legr=dict(foot=(-.12, .22, 0), toe=(-.2, -1, 0), pole=(-.2, -1, 0)), legl=dict(foot=(-.12, -.20, 0), toe=(-.2, -1, 0), pole=(-.2, -1, 0))), dict(armr=dict(up=(26, -80), el=128))), lambda K, st, u: (K.handle(st['armr']['grip'], st['armr']['g'], BC), K.tower(BC, (0, -1, 0))), fit=[(-.2, .8, .5)])
PRE = 50
def preach(K, st, sides, bar=None):
    seatpad(K, st, L=.32); a = [st['arm' + s] for s in sides]; e = np.mean([i['E'] for i in a], 0); u = nz(np.mean([i['u'] for i in a], 0) * [0, 1, 1]); n = nz(np.cross(X, u)); n = n if n[2] > 0 else -n; c = np.array([0, e[1], e[2]]) - u * .12 - n * .095; K.pad(c, .42, .56, .09, u, n); K.beam(c - n * .04, (0, c[1] - .02, .03), .07); K.beam((-.25, c[1] - .02, .03), (.25, c[1] - .02, .03), .06); K.beam((0, c[1], .03), (0, st['at']('pelvis', (0, 0, .86))[1], .03), .06)
PA_ = dict(up=(48, 78), fore=(-.12, -.6, 1), el=12)
m('preacher-curl', (-52, 14), AB(sit(.44, 12, arm=dict(PA_, thumb=UNDER)), dict(arm=dict(el=112))), lambda K, st, u: (preach(K, st, 'rl'), ez(K, st, u)))
def prm(K, st, u): preach(K, st, 'rl'); c = mid(st); K.cyl(c - X * .28, c + X * .28, .016, 5); e = (st['armr']['E'] + st['arml']['E']) / 2; [K.tube([c + X * q * .28, (q * .33, e[1], e[2])], .02, 1) for q in (-1, 1)]; [K.cyl((q * .31, e[1], e[2]), (q * .37, e[1], e[2]), .06, 0) for q in (-1, 1)]; [K.beam((q * .34, e[1], e[2]), (q * .34, e[1], .03), .05) for q in (-1, 1)]
m('preacher-machine', (-46, 14), AB(sit(.44, 12, arm=dict(PA_, thumb=UNDER)), dict(arm=dict(el=112))), prm)
def incl(K, st, z0=1.0, z1=1.36): chestpad(K, st, z0, z1, w=.24, post=(0, -.02, 0)); c = st['at']('chest', (0, -.2, 1.0)); K.beam((-.22, c[1] - .12, .025), (.22, c[1] - .12, .025), .05); K.beam((0, c[1] - .1, .03), (0, c[1] + .75, .03), .05)
m('spider-curl', (-62, 14), AB(pronebench(48, .26, .50, arm=dict(up=(46, 84), fore=(-.1, -1, .8), el=8, pron=8)), dict(arm=dict(el=128))), lambda K, st, u: (incl(K, st), dbs(K, st)))
m('concentration-curl', (-30, 12), AB(sit(.43, 40, y=.12, w=.30, reach=.40, spine=(18, 0, -6), neck=(-12, 0, 0), arml=dict(hand=(-.30, -.16, .60), rel=0, thumb=(.6, -.6, .3), pole=(-1, .3, .6), curl=.3), armr=dict(up=(52, 68), fore=(.35, -.9, .9), el=10, pron=8)), dict(armr=dict(el=126))), lambda K, st, u: (K.bench(-.10, .62, .43), K.db(st['armr']['grip'], st['armr']['g'], .06)))
# supination: sitting sideways on a bench, arm and forearm against the upright backrest, the pulley is behind it. The cable leaves at the little finger, so turning the palm up winds it across
SPX, SPY, SPT, SPP = -.245, -.06, 1.27, V3(-.77, -.30, .70)  # face, middle and top of the backrest, pulley
def supq(K, st, u):
    x, i = SPX - .035, st['armr']; g, a = i['grip'], i['g']; K.pad((x, SPY, (SPT + .47) / 2), SPT - .47, .28, .07, UP, X); K.pad((SPX + .23, SPY, .395), .46, .28, .07, X, UP)
    K.beam((x - .10, SPY, .03), (SPX + .62, SPY, .03), .06, side=Y); [K.beam((q, SPY - .21, .025), (q, SPY + .21, .025), .05) for q in (x - .10, SPX + .60)]; K.beam((SPX + .40, SPY, .36), (SPX + .40, SPY, .04), .06); K.beam((x - .055, SPY, 1.0), (x - .055, SPY, .04), .05)
    e = g - a * .085; K.cyl(g + a * .058, e, .0155, 5); K.ball(e, .014, 1); K.cable(e, SPP, fit=True); K.tower(SPP, (1, 0, 0), top=1.8)
m('cable-supination', (10, 11), AB(sit(.43, 0, y=-.02, w=.13, rot=(0, -3, 0), neck=(10, 0, -8), armr=dict(dir=(0, -.06, -1), up=(6, 0), fore=(0, -1, 0), world=1, el=90, pron=164), arml=dict(hand=(-SPX + .035, SPY - .12, 1.10), thumb=(0, 0, 1), pole=(-.4, -1, -.25), rel=0, open=True, curl=.8)), dict(armr=dict(pron=14))), supq, focus=('chest', (-.27, -.1, 1.19), 1.28))
# triceps
HC = V3(0, 1.0, 1.25)
def ropeto(p, face): return lambda K, st, u: (K.rope(st['armr']['grip'] - st['armr']['g'] * .03, st['arml']['grip'] - st['arml']['g'] * .03, p), K.tower(p, face))
SPL = dict(legr=dict(foot=(-.12, -.24, 0), toe=(-.2, -1, 0), pole=(-.2, -1, 0)), legl=dict(foot=(-.12, .26, 0), toe=(-.2, -1, 0), pole=(-.2, -1, 0)))
m('overhead-ext', (-118, 10), AB(stand(bend=.04, y=.02, rot=(16, 0, 0), arm=dict(up=(152, 72), fore=(.30, 1, .1), el=118, pron=88), **SPL), dict(arm=dict(up=(150, 74), el=14))), ropeto(HC, (0, -1, 0)), fit=[(0, .8, 1.25)])
def one(K, st, u): c = mid(st) + st['armr']['fw'] * .02; d = nz(st['armr']['f'] + st['arml']['f']); K.db(c, d, .075, .13, .09)
m('db-overhead-ext', (-128, 10), AB(sit(.43, -4, arm=dict(up=(158, 74), fore=(.42, 1, -.1), el=122, pron=62, curl=.6)), dict(arm=dict(up=(160, 76), el=18))), lambda K, st, u: (seatpad(K, st), backpad(K, st, .93, 1.24), one(K, st, u)))
KC = V3(-1.0, .80, 1.05)
m('katana-ext', (158, 12), AB(stand(bend=.03, arml=ONHIP, armr=dict(up=(112, 22), fore=(.55, .9, -.25), el=122, pron=80), **SPL), dict(armr=dict(up=(116, 20), el=12))), lambda K, st, u: (K.ball(st['armr']['grip'], .022, 1), K.cable(st['armr']['grip'], KC), K.tower(KC, (1, -.8, 0))), fit=[(-.9, .7, 1.1)])
m('jm-press', (-122, 20), AB(supine(.43, arm=H(.18, -.30, 1.47, OVER, (-.5, -1, -1.0), we=0)), dict(arm=H(.18, -.59, 1.34, OVER, (-.5, -.3, -1)))), lambda K, st, u: (K.bench(-.62, .72, .43), smith(K, mid(st), top=1.75, plates=((.17, .05),))))
CX = V3(-.75, -.55, 1.95)
def crossp(K, st, u): [(K.ball(st['arm' + s]['grip'], .022, 1), K.cable(st['arm' + s]['grip'], (q * .85, -.15, 1.85)), K.tower((q * .85, -.15, 1.85), (-q, 0, 0))) for s, q in (('r', 1), ('l', -1))]
m('crossbody-pushdown', (-14, 10), AB(stand(arm=dict(up=(26, 25), fore=(.95, -.6, 0), el=118, pron=70)), dict(arm=dict(el=10))), crossp, fit=[(-.6, -.15, 1.6), (.6, -.15, 1.6)])
PC = V3(0, -.62, 2.0)
def push(th, x, fore, **k): return lambda u: stand(bend=.03, y=.06, rot=(12, 0, 0), arm=dict(up=(20, 72), fore=fore, el=112 - 100 * u, thumb=th, **k))
m('pushdown', (-116, 10), push(OVER, .15, (.1, -1, 0)), lambda K, st, u: (K.cyl(mid(st) - X * .24, mid(st) + X * .24, .0145, 1), K.cable(mid(st), PC), K.tower(PC, (0, 1, 0))), fit=[(0, -.6, 1.75)])
m('rope-pushdown', (-116, 10), lambda u: stand(bend=.03, y=.06, rot=(12, 0, 0), arm=dict(up=(20, 70), fore=(.42 - .42 * u, -1, 0), el=112 - 100 * u, pron=88)), lambda K, st, u: (K.rope(st['armr']['grip'] - st['armr']['g'] * .03, st['arml']['grip'] - st['arml']['g'] * .03, PC), K.tower(PC, (0, 1, 0))), fit=[(0, -.6, 1.75)])
PS = V3(-.19, -.62, 2.0)
m('sa-pushdown', (-116, 10), AB(stand(bend=.03, y=.06, rot=(12, 0, 0), arml=ONHIP, armr=dict(up=(20, 80), fore=(.05, -1, 0), el=112, thumb=OVER)), dict(armr=dict(el=12))), lambda K, st, u: (K.handle(st['armr']['grip'], st['armr']['g'], PS), K.tower(PS, (0, 1, 0))), fit=[(-.2, -.6, 1.75)])
KB = V3(-.22, -.95, .75)
m('kickback-tri', (-100, 10), AB(hinge(62, .20, .80, arml=dict(hand=(-.16, -.32, .60), rel=0, thumb=(.7, .4, .4), pole=(-1, .6, .4), curl=.3), armr=dict(up=(10, -90), fore=(0, -1, -.1), el=92, pron=88)), dict(armr=dict(up=(16, -90), el=8))), lambda K, st, u: (K.handle(st['armr']['grip'], st['armr']['g'], KB), K.tower(KB, (0, 1, 0), top=1.7)), fit=[(-.2, -.8, .8)])
m('skullcrusher', (-118, 20), AB(supine(.43, arm=dict(up=(112, 80), fore=(.1, .4, 1), el=108, thumb=OVER)), dict(arm=dict(up=(104, 80), el=12))), lambda K, st, u: (K.bench(-.62, .72, .43), ez(K, st, u)))
m('pjr-pullover', (-112, 16), AB(supine(.43, arm=dict(up=(150, 78), fore=(.42, .6, .6), el=98, pron=62, curl=.6)), dict(arm=dict(up=(88, 78), el=16))), lambda K, st, u: (K.bench(-.62, .5, .43), one(K, st, u)))
def mdip(K, st, u): seatpad(K, st); backpad(K, st, .93, 1.42); lever(K, st, (-.30, .50, .85), a=Y, bend=(0, .16, 0))
m('machine-dip', (-48, 12), AB(sit(.43, 6, arm=H(.27, -.08, 1.10, FWDT, (-.35, 1, .2))), dict(arm=H(.27, -.09, .79, FWDT, (-.3, 1, 0)))), mdip)
# forearms
def onlap(pron): return lambda u: sit(.43, 28, y=.12, reach=.40, w=.16, spine=(14, 0, 0), neck=(-10, 0, 0), arm=dict(up=(24, 62), fore=(.02, -1, 0), el=66, pron=pron, wf=(-42 + 92 * u) * (1 if pron < 90 else -.85)))
m('wrist-curl', (-56, 18), onlap(8), lambda K, st, u: (K.bench(-.12, .62, .43), K.bar(mid(st), st['armr']['g'] * [1, 0, 0] if abs(st['armr']['g'][0]) > .2 else X, L=1.2, plates=((.11, .04),), sleeve=.2, fit=.45)))
m('wrist-ext', (-56, 18), onlap(166), lambda K, st, u: (K.bench(-.12, .62, .43), dbs(K, st, .045, L=.12, th=.06)))
m('behind-wrist-curl', (-140, 8), lambda u: stand(arm=dict(up=(13, -72), fore=(0, -1, 0), el=6, pron=78, wf=-20 + 72 * u)), lambda K, st, u: K.bar(mid(st), X, L=1.4, plates=((.14, .05),), sleeve=.24, fit=.5))
def walk(u):  # one full stride
    t = 2 * np.pi * u; s = np.sin(t); d = {}
    for q, sg in (('legr', 1), ('legl', -1)): y = .04 - .24 * s * sg; lift = max(0, np.cos(t) * sg) * .09; tilt = .35 * max(0, -s * sg); d[q] = dict(foot=(-.09, y, lift + tilt * .06), toe=(-.12, -1, -tilt), sole=(0, -tilt, 1), pole=(-.12, -1, 0))
    return stand(bend=.035 - .012 * np.cos(2 * t), y=.03, rot=(3, 0, 5 * s), spine=(0, 0, -9 * s), arm=dict(up=(9, 0), fore=(0, -1, 0), el=6, pron=80), **d)
m('farmers-walk', (-42, 8), walk, lambda K, st, u: dbs(K, st, .085, L=.15, th=.12), cycle=1.5, th=3)
BZ = 2.12
m('dead-hang', (-22, 6), lambda u: dict(pos=(0, .03, BZ - 1.09 - .012 * u), leg=dict(hip=(4 + 3 * u, 4, 5), knee=12, ankle=-30), arm=dict(hand=(-.22, 0, BZ), thumb=OVER, pole=(-1, -.1, -1), rel=0, sc=(4 + 5 * u, 0, 0))), lambda K, st, u: (K.cyl((-.75, 0, BZ), (.75, 0, BZ), .016, 1), [K.beam((x, 0, BZ), (x, .5, BZ), .05, fit=False) for x in (-.75, .75)]))
