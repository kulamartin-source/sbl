# Shoulders and chest
from moves import *
M = {}
def m(id, cam, pose, eq=None, **k): M[id] = dict(cam=cam, pose=pose, eq=eq, **k)
DB = lambda K, st, u: dbs(K, st)
# traps and lateral raises
m('shrug', (155, 10), AB(stand(arm=dict(up=(9, -10), fore=(0, -1, 0), el=6, pron=75, sc=(-3, 2, 0))), dict(arm=dict(sc=(24, -2, 4)))), lambda K, st, u: dbs(K, st, .08, L=.15, th=.11))
LC = V3(-.95, .12, .12)
def twolow(K, st, u, y=.12, z=.12, x=1.0): [(K.handle(st['arm' + s]['grip'], st['arm' + s]['g'], (q * x, y, z)), K.tower((q * x, y, z), (-q, 0, 0))) for s, q in (('r', -1), ('l', 1))]
m('cable-shrug', (160, 10), AB(stand(arm=F(34, -5, 6, sc=(-3, 0, 0), pron=70)), dict(arm=dict(sc=(24, -4, 6)))), twolow, fit=[(-.8, .1, .3), (.8, .1, .3)])
m('upright-row', (24, 10), AB(stand(arm=H(.24, -.13, .80, OVER, (-1, .1, -.3))), dict(arm=H(.27, -.14, 1.26, OVER, (-1, .05, .35)))), lambda K, st, u: K.bar(mid(st), X, L=1.5, plates=((.12, .04),), sleeve=.26, fit=.5))
def incl(K, st, z0=.95, z1=1.40): chestpad(K, st, z0, z1, w=.24, post=(0, -.1, 0)); c = st['at']('chest', (0, -.2, 1.0)); K.beam((-.22, c[1] - .12, .025), (.22, c[1] - .12, .025), .05); K.beam((0, c[1] - .1, .03), (0, c[1] + .75, .03), .05)
m('y-raise', (152, 26), AB(pronebench(42, arm=F(88, 82, 8, (1, 0, 0), thumb=(0, 0, 1))), dict(arm=F(150, 28, 6, (1, 0, 0), thumb=(.3, .9, .2)))), lambda K, st, u: (incl(K, st), dbs(K, st, .042, L=.12, th=.06)))
LP = V3(.75, -.05, .45)
def lat1(K, st, u): K.handle(st['armr']['grip'], st['armr']['g'], LP); K.tower(LP, (-1, 0, 0))
m('cable-lateral', (-22, 8), AB(stand(arml=ONHIP, armr=F(10, 70, 12, (0, -1, 0), pron=80)), dict(armr=F(88, 22, 12, (0, -1, 0), pron=80))), lat1, fit=[(.55, 0, .5)])
m('db-lateral', (18, 8), AB(stand(arm=F(12, 25, 14, (0, -1, 0), pron=75)), dict(arm=F(88, 20, 16, (0, -1, .15), pron=75))), DB)
def latm(K, st, u):
    seatpad(K, st); backpad(K, st)
    for s, q in (('r', -1), ('l', 1)): i = st['arm' + s]; K.roller(i['E'] - i['u'] * .03 + np.cross(i['u'], Y) * (.095 * (1 if np.cross(i['u'], Y)[2] * 0 + np.dot(np.cross(i['u'], Y), V3(q, 0, .4)) > 0 else -1)), nz(i['f'] * [0, 1, 1]), .16, .045); p = i['S'] + V3(0, .16, .02); K.cyl(p - Y * .04, p + Y * .04, .045, 0); K.tube([p, i['E'] + V3(q * .05, .16, 0), i['E'] + V3(q * .05, .02, 0)], .018, 1)
m('machine-lateral', (30, 10), AB(sit(.43, -4, arm=F(16, 10, 88, (.1, -1, 0), pron=80, curl=.7)), dict(arm=F(88, 12, 88, (.1, -1, 0), pron=80, curl=.7))), latm)
def sidebench(K, st, u): R = st['G']['chest'][0]; c = st['at']('chest', (.20, .0, 1.18)); K.pad(c + R @ X * .035, .85, .3, .07, R @ UP, R @ -X); b = st['at']('pelvis', (.05, 0, .80)); K.pad((b[0] - .02, b[1], b[2] - .10), .34, .3, .07, X, UP); K.beam(c + V3(.05, 0, -.05), (c[0] + .12, 0, .03), .06); K.beam((b[0], 0, b[2] - .12), (b[0], 0, .03), .06); K.beam((b[0] - .15, 0, .03), (c[0] + .3, 0, .03), .06); K.db(st['armr']['grip'], st['armr']['g'], .055)
m('incline-lateral', (-22, 24), AB(dict(pos=(-.10, .0, .60), rot=(0, 42, 0), neck=(0, -14, 0), legr=dict(foot=(-.52, -.05, 0), toe=(-.4, -1, 0), pole=(-.6, -1, .3)), legl=dict(foot=(.02, -.40, 0), toe=(-.1, -1, 0), pole=(-.2, -1, .5)), arml=dict(up=(40, 80), fore=(1, -.3, 0), el=60, pron=60, curl=.4), armr=F(4, 40, 10, (0, -1, 0), pron=75)), dict(armr=F(92, 5, 10, (0, -1, 0), pron=75))), sidebench)
def lu(K, st, u): [K.plate(st['arm' + s]['grip'] + st['arm' + s]['fw'] * .06, st['arm' + s]['n'], .10, .03) for s in 'rl']
m('lu-raise', (22, 8), AB(stand(arm=F(12, 25, 10, (0, -1, 0), pron=75, curl=.7)), dict(arm=F(168, 25, 8, (0, -1, 0), pron=20, curl=.7))), lu)
# overhead presses
def upb(K, st, u, d=1): seatpad(K, st); backpad(K, st, .93, 1.42)
SP0, SP1 = H(.32, -.04, 1.53, OVER, (-1, -.2, -1)), H(.24, -.01, 2.05, OVER, (-1, -.2, .2))
def spm(K, st, u): upb(K, st, u); lever(K, st, (-.42, .42, 1.18), a=X, bend=(-.06, .12, 0))
m('shoulder-press', (28, 10), AB(sit(.43, -8, arm=SP0), dict(arm=SP1)), spm)
m('db-shoulder-press', (28, 10), AB(sit(.43, -10, arm=H(.34, .00, 1.53, OVER, (-1, -.2, -1))), dict(arm=H(.20, .01, 2.05, OVER, (-1, -.2, .2)))), lambda K, st, u: (upb(K, st, u), dbs(K, st, .068)))
m('arnold-press', (28, 10), AB(sit(.43, -10, arm=H(.13, -.22, 1.44, UNDER, (-.5, -1, -1))), dict(arm=H(.20, .01, 1.98, OVER, (-1, -.2, .2)))), lambda K, st, u: (upb(K, st, u), dbs(K, st, .06)))
M['arnold-press']['pose'] = A3(sit(.43, -10, arm=H(.13, -.22, 1.44, UNDER, (-.5, -1, -1))), dict(arm=H(.30, -.06, 1.66, (.35, 1, 0), (-1, -.4, -1))), dict(arm=H(.20, .01, 1.98, OVER, (-1, -.2, .2))))
TP0, TP1 = H(.45, .02, 1.765, OVER, (-1, 0, -.3)), H(.24, .01, 2.06, OVER, (-1, 0, .1))  # only above shoulder height, elbows straight out to the sides
m('shoulder-press-top', (28, 10), AB(sit(.43, -4, arm=TP0), dict(arm=TP1)), spm)
m('db-shoulder-press-top', (28, 10), AB(sit(.43, -6, arm=TP0), dict(arm=merge(TP1, dict(hand=(-.20, .01, 2.06))))), lambda K, st, u: (upb(K, st, u), dbs(K, st, .068)))
m('ohp', (28, 10), AB(stand(w=.15, rot=(-4, 0, 0), arm=H(.24, -.135, 1.44, OVER, (-.5, -.7, -1))), dict(rot=(0, 0, 0), arm=H(.24, .01, 1.99, OVER, (-1, -.2, .2)))), lambda K, st, u: K.bar(mid(st), X, plates=((.17, .05),)))
m('front-raise', (44, 8), AB(stand(arm=F(12, 85, 8, (.4, -1, 0), pron=140)), dict(arm=F(86, 82, 8, (.4, 0, 1), pron=140))), DB)
FRP = V3(-.23, -.27, 1.0)  # waist high pulley right under the elbow: the cable meets the level upper arm at a right angle, at the top 70 % of the load is left
def frt(u): return stand(armr=arc(90 + 60 * u, 105 - 25 * u, pl=84, inw=.25, pron=60, curl=.4), arml=ONHIP)
m('front-raise-top', (72, 10), frt, lambda K, st, u: (armcuff(K, st, FRP, side=True), K.tower(FRP, (0, 1, 0), top=1.85, back=.2)), fit=[(-.23, -.5, 1.5)])
# rear delts and cuff
RD = V3(1.0, -.30, 1.45)
def cross(K, st, u):
    for s, q in (('r', 1), ('l', -1)): g = st['arm' + s]['grip']; K.ball(g, .02, 1); K.cable(g, RD * [q, 1, 1], fit=False); K.tower(RD * [q, 1, 1], (-q, 0, 0))
m('cable-rear-delt', (160, 10), AB(stand(arm=F(84, 112, 12, (.3, 0, -1), pron=60)), dict(arm=F(84, -6, 12, (.3, 0, -1), pron=60, sc=(0, -4, 0)))), cross, fit=[(-.75, -.2, 1.4), (.75, -.2, 1.4)])
def rpd(K, st, u): seatpad(K, st); chestpad(K, st, 1.06, 1.44, post=(0, -.12, 0)); [(K.cyl(st['arm' + s]['grip'] - Z * .07, st['arm' + s]['grip'] + Z * .07, .016, 5), K.tube([st['arm' + s]['grip'] + Z * .07, st['arm' + s]['grip'] + Z * .30, (st['arm' + s]['S'][0], st['arm' + s]['S'][1], 1.66)], .02, 1)) for s in 'rl']; K.beam((-.24, .03, 1.68), (.24, .03, 1.68), .06); K.beam((0, .0, 1.68), (0, -.42, 1.68), .06); K.beam((0, -.42, 1.70), (0, -.42, .03), .07)
m('reverse-pec-deck', (152, 18), AB(sit(.43, 3, arm=F(86, 88, 12, (-1, 0, 0), thumb=UPT)), dict(arm=F(86, -8, 12, (0, 0, 1), thumb=UPT, sc=(0, -4, 0)))), rpd)
m('db-rear-fly', (150, 20), AB(hinge(68, .22, .78, arm=F(84, 88, 14, (-.6, 0, -1), thumb=(0, 0, 1))), dict(arm=F(84, -6, 14, (0, -1, 0), thumb=(.3, 0, 1)))), lambda K, st, u: dbs(K, st, .048))
FPu = V3(0, -1.05, 1.62)
def fp(K, st, u): a, b = grips(st); K.rope(a + st['armr']['g'] * -.05, b + st['arml']['g'] * -.05, FPu); K.tower(FPu, (0, 1, 0))
m('face-pull', (145, 12), AB(stand(w=.16, y=.10, arm=H(.06, -.53, 1.45, (0, .2, 1), (-1, .1, -.2))), dict(arm=H(.27, -.03, 1.58, BACKT, (-1, .3, -.15), sc=(0, -8, 0)))), fp, fit=[(0, -.8, 1.6)])
def rotc(p, face): return lambda K, st, u: (K.handle(st['armr']['grip'], st['armr']['g'], p), K.tower(p, face), K.cyl(st['armr']['E'] + V3(.055, 0, -.0), st['armr']['E'] + V3(.055, 0, .10), .022, 2))
ER, IR = V3(.95, -.22, 1.08), V3(-1.05, -.22, 1.08)
m('ext-rotation', (165, 14), AB(stand(armr=dict(up=(14, 0), fore=(.85, -.6, 0), el=88, thumb=UPT, rel=0), arml=ONHIP), dict(armr=dict(fore=(-.9, -.45, 0)))), rotc(ER, (-1, 0, 0)), fit=[(.7, -.2, 1.1)])
m('int-rotation', (-14, 12), AB(stand(armr=dict(up=(14, 0), fore=(-.9, -.45, 0), el=88, thumb=UPT), arml=ONHIP), dict(armr=dict(fore=(.85, -.6, 0)))), rotc(IR, (1, 0, 0)), fit=[(-.8, -.2, 1.1)])
# presses
def onb(ang, y=.10, h=.44, **k): return merge(dict(pos=(0, y, h + .10), rot=(ang - 90, 0, 0), spine=(-5, 0, 0), neck=(12, 0, 0), leg=dict(foot=(-.24, y - .50, 0), toe=(-.3, -1, 0), pole=(-.35, -.6, 1)), arm=REST), k)
def incb(K, st, z1=1.50): seatpad(K, st, fy=-.10); backpad(K, st, .97, z1, w=.28)
IP0, IP1 = H(.40, -.13, 1.345, OVER, (-1, .5, -.75)), H(.40, -.52, 1.50, OVER, (-1, .1, -.6))
rack = lambda K, st: None
m('incline-bb', (-138, 22), AB(onb(32, arm=IP0), dict(arm=IP1)), lambda K, st, u: (incb(K, st), K.bar(mid(st), X)))
m('incline-smith', (-138, 22), AB(onb(32, arm=H(.40, -.13, 1.345, OVER, (-1, .5, -.75))), dict(arm=H(.40, -.43, 1.57, OVER, (-1, .1, -.6)))), lambda K, st, u: (incb(K, st), smith(K, mid(st), top=1.75)))
m('tnf-press', (-52, 20), AB(onb(38, arm=H(.20, -.16, 1.27, UNDER, (-.12, .4, -1))), dict(arm=H(.20, -.42, 1.62, UNDER, (-.12, -.1, -1)))), lambda K, st, u: (incb(K, st), smith(K, mid(st), top=1.75)))
def mpress(piv, z0=.95, bend=None): return lambda K, st, u: (seatpad(K, st), backpad(K, st, z0), lever(K, st, piv, a=X, bend=bend))
m('incline-machine', (-38, 14), AB(sit(.43, -28, y=.05, arm=H(.33, -.12, 1.33, OVER, (-1, .4, -.8))), dict(arm=H(.27, -.50, 1.58, OVER, (-1, .1, -.6)))), mpress((-.45, .55, .95), bend=(-.10, .05, 0)))
m('chest-press', (-38, 14), AB(sit(.43, -8, arm=H(.34, -.12, 1.27, OVER, (-1, .5, -.8))), dict(arm=H(.27, -.56, 1.30, OVER, (-1, .1, -.6)))), mpress((-.44, -.05, 1.62), bend=(-.09, 0, 0)))
m('incline-db', (-138, 22), AB(onb(32, arm=H(.42, -.12, 1.36, OVER, (-1, .5, -.75))), dict(arm=H(.17, -.52, 1.50, OVER, (-1, .1, -.6)))), lambda K, st, u: (incb(K, st), dbs(K, st, .07)))
m('incline-fly', (-138, 22), AB(onb(32, arm=F(82, 2, 28, (0, -1, .1), thumb=(0, .35, 1))), dict(arm=F(96, 84, 16, (1, 0, 0), thumb=(0, .2, 1)))), lambda K, st, u: (incb(K, st), dbs(K, st, .055)))
def fb(plates=((.2, .05), (.2, .05))): return lambda K, st, u: (K.bench(-.62, .72, .43), K.bar(mid(st), X, plates=plates))
m('bench-press', (-128, 24), AB(supine(.43, arm=H(.40, -.13, 1.27, OVER, (-1, .5, -.75))), dict(arm=H(.40, -.555, 1.34, OVER, (-1, .1, -.6)))), fb())
m('db-bench', (-128, 24), AB(supine(.43, arm=H(.42, -.11, 1.29, OVER, (-1, .5, -.75))), dict(arm=H(.17, -.58, 1.36, OVER, (-1, .1, -.6)))), lambda K, st, u: (K.bench(-.62, .72, .43), dbs(K, st, .075)))
m('db-fly', (-128, 24), AB(supine(.43, arm=F(80, 0, 28, (0, -1, .1), thumb=(0, .1, 1))), dict(arm=F(88, 84, 16, (1, 0, 0), thumb=(0, .1, 1)))), lambda K, st, u: (K.bench(-.62, .72, .43), dbs(K, st, .055)))
m('close-bench', (-128, 24), AB(supine(.43, arm=H(.20, -.14, 1.22, OVER, (-.35, .6, -1))), dict(arm=H(.20, -.59, 1.33, OVER, (-.6, .2, -1)))), fb())
def decb(K, st, u): backpad(K, st, .80, 1.62, w=.28, post=False); c = st['at']('chest', (0, .19, 1.30)); K.beam(c, (0, c[1], .03), .06); c = st['at']('pelvis', (0, .19, .86)); K.beam(c, (0, c[1], .03), .06); i = (st['legr']['A'] + st['legl']['A']) / 2; K.roller(i + V3(0, -.07, .06), X, .42, .05); k = (st['legr']['K'] + st['legl']['K']) / 2; K.roller(k + V3(0, .02, -.10), X, .42, .05); K.beam(k + V3(0, .02, -.1), (0, k[1] + .02, .03), .06); K.beam(k + V3(0, .02, -.1), i + V3(0, -.07, .06), .05); K.bar(mid(st), X)
m('decline-press', (-124, 22), AB(dict(pos=(0, -.12, .74), rot=(-106, 0, 0), spine=(-5, 0, 0), neck=(12, 0, 0), leg=dict(hip=(42, 7, 4), knee=78, ankle=10), arm=H(.40, -.13, 1.21, OVER, (-1, .5, -.8))), dict(arm=H(.40, -.56, 1.25, OVER, (-1, .1, -.6)))), decb)
def pd(K, st, u): seatpad(K, st); backpad(K, st, .95, 1.55); [(K.cyl(st['arm' + s]['grip'] - Z * .07, st['arm' + s]['grip'] + Z * .07, .016, 5), K.tube([st['arm' + s]['grip'] + Z * .07, st['arm' + s]['grip'] + Z * .36, (st['arm' + s]['S'][0], st['arm' + s]['S'][1], 1.72)], .02, 1)) for s in 'rl']; K.beam((-.26, .06, 1.74), (.26, .06, 1.74), .06); K.beam((0, .06, 1.74), (0, .34, 1.74), .06); K.beam((0, .34, 1.76), (0, .34, .03), .07)
m('pec-deck', (-26, 14), AB(sit(.43, -3, arm=F(82, -4, 24, (0, -1, 0), thumb=UPT)), dict(arm=F(82, 94, 18, (1, 0, 0), thumb=UPT))), pd)
def fly(z, y=.10): return lambda K, st, u: [(K.handle(st['arm' + s]['grip'], st['arm' + s]['g'], (q * 1.1, y, z)), K.tower((q * 1.1, y, z), (-q, 0, 0))) for s, q in (('r', -1), ('l', 1))]
SPL = dict(legr=dict(foot=(-.12, -.18, 0), toe=(-.2, -1, 0), pole=(-.2, -1, 0)), legl=dict(foot=(-.12, .32, .0), toe=(-.2, -1, 0), pole=(-.2, -1, 0)))
def flyp(a, b, lean=12): return AB(stand(bend=.03, y=.06, rot=(lean, 0, 0), arm=a, **SPL), dict(arm=b))
FT = [(-.85, .1, 1.1), (.85, .1, 1.1)]
m('cable-fly', (-24, 12), flyp(F(80, 4, 26, (0, -1, 0), thumb=UPT), F(80, 96, 16, (1, 0, 0), thumb=UPT)), fly(1.32), fit=FT)
m('low-high-fly', (-24, 12), flyp(F(34, 0, 22, (0, -1, 0), thumb=(-.6, -.6, .3)), F(98, 98, 18, (1, 0, .2), thumb=(-1, 0, .2)), 6), fly(.25), fit=[(-.85, .1, .5), (.85, .1, .5)])
m('high-low-fly', (-24, -10), flyp(F(104, 0, 26, (0, -1, -.2), thumb=(.3, -.4, 1)), F(42, 100, 14, (1, -.2, 0), thumb=(1, -.6, .3)), 18), fly(1.95), fit=[(-.85, .1, 1.7), (.85, .1, 1.7)])
PA = V3(-1.1, .25, 1.35)
m('press-around', (-14, 12), AB(stand(bend=.03, y=.06, rot=(8, 0, 0), spine=(0, 0, -6), arml=ONHIP, armr=H(.46, -.10, 1.27, UPT, (-1, .5, -.6)), **SPL), dict(spine=(0, 0, 8), armr=H(-.20, -.50, 1.28, UPT, (-1, -.1, -.4)))), lambda K, st, u: (K.handle(st['armr']['grip'], st['armr']['g'], PA), K.tower(PA, (1, 0, 0))), fit=[(-.85, .1, 1.3)])
DZ = 1.10
def dipb(K, st, u): [(K.cyl((x, -.35, DZ), (x, .40, DZ), .02, 1), K.beam((x, .38, DZ), (x, .38, .03), .06), K.beam((x, -.30, .03), (x, .60, .03), .06)) for x in (-.29, .29)]; K.beam((-.29, .38, DZ - .3), (.29, .38, DZ - .3), .06)
m('dips', (-40, 10), AB(dict(pos=(0, .14, .70), rot=(24, 0, 0), neck=(-14, 0, 0), leg=dict(hip=(8, 4, 5), knee=80, ankle=-30), arm=dict(hand=(-.29, .0, DZ + .02), thumb=FWDT, pole=(-.45, 1, .2), rel=0)), dict(pos=(0, .10, 1.10), rot=(12, 0, 0), arm=dict(pole=(-.3, 1, 0)))), dipb)
def push(u, x=.33, z0=.17, dz=.30):
    s = np.radians(6 + 15 * u); f = V3(0, .98, .10); d = V3(0, -np.cos(s), np.sin(s)); return dict(pos=tuple(f + d * .80), rot=(90 - np.degrees(s), 0, 0), spine=(-2, 0, 0), neck=(-10, 0, 0), leg=dict(hip=(0, 4, 4), knee=0, ankle=10, toes=45), arm=dict(hand=(-x, -.32, .02), thumb=(1, -.25, 0), pole=(-1, .7, .3), rel=0, curl=.04, we=-80))
m('push-up', (-48, 5), lambda u: push(u), None)
def scap(u): p = push(1, .20); p['arm'].update(sc=(0, -16 + 34 * u, 0), pole=(-.6, 1, 0)); y, z = p['pos'][1:]; p['pos'] = (0, y, z - .02 + .035 * u); p['spine'] = (-6 + 14 * u, 0, 0); return p
m('serratus-press', (-112, 0), scap, None, focus=('chest', (0, -.05, 1.22), 1.25))
