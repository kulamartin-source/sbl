# Helpers for writing exercises. A pose is a dict, AB(a, b) glides from a to a + b, arms and hands are given for the right side
# and mirrored. Hand targets are in chest space: as if the figure stood upright (shoulder at -.17, .03, 1.38), unless rel=0.
import numpy as np
from rig import nz, ax, V3, UP, frame
X, Y, Z = V3(1, 0, 0), V3(0, 1, 0), V3(0, 0, 1)
OVER, UNDER, UPT, BACKT, FWDT = (1, 0, 0), (-1, 0, 0), (0, 0, 1), (0, 1, 0), (0, -1, 0)  # where the thumb points
def mix(a, b, u):
    if isinstance(a, dict) or isinstance(b, dict): a, b = a or {}, b or {}; return {k: mix(a.get(k), b.get(k), u) for k in {**a, **b}}
    if b is None: return a
    if a is None: return b
    if isinstance(a, (str, bool)): return a
    if isinstance(a, (tuple, list)): return tuple(mix(x, y, u) for x, y in zip(a, b))
    return a + (b - a) * u
def merge(a, b): return {k: merge(a[k], b[k]) if k in a and k in b and isinstance(a[k], dict) and isinstance(b[k], dict) else b.get(k, a.get(k)) for k in {**a, **b}}
def AB(a, b): b = merge(a, b); return lambda u: mix(a, b, u)
def A3(a, b, c): b = merge(a, b); c = merge(b, c); return lambda u: mix(a, b, u * 2) if u < .5 else mix(b, c, u * 2 - 1)
def mid(st): return (st['armr']['grip'] + st['arml']['grip']) / 2
def grips(st): return st['armr']['grip'], st['arml']['grip']
def H(x, y, z, thumb=OVER, pole=(-1, 0, -1), **k): return dict(hand=(-x, y, z), thumb=thumb, pole=pole, **k)
def F(el, pl, bend=8, fore=(0, -1, 0), **k): return dict(up=(el, pl), fore=fore, el=bend, **k)
def arc(e, bend, pl=86, inw=.45, **k):  # upper arm e degrees from the side, in front of the body; the elbow bends the way it really can, also overhead
    r = np.radians(e); return F(e, pl, bend, tuple(X * inw + V3(0, -np.cos(r), np.sin(r))), **k)
HIP = .861
REST = dict(up=(9, 15), fore=(.15, -1, 0), el=10, pron=62, curl=.5)
ONHIP = dict(up=(38, -25), fore=(.75, -.55, 0), el=98, pron=95, curl=.4, wf=-10)
CROSS = dict(hand=(.09, -.155, 1.30), thumb=(.1, -.1, 1), pole=(-.7, -.5, -1), curl=.15)
HEAD = dict(hand=(-.10, .09, 1.58), thumb=(.2, .1, -1), pole=(-1, -.25, .3), curl=.2)
def stand(w=.12, toe=.25, bend=.012, y=.02, **k): return merge(dict(pos=(0, y, HIP - bend), leg=dict(foot=(-w, .04, 0), toe=(-toe, -1, 0), pole=(-toe, -1, 0)), arm=REST), k)
def hinge(lean, y=.2, h=.80, w=.13, spine=-4, **k): return merge(stand(w=w), merge(dict(pos=(0, y, h), rot=(lean, 0, 0), spine=(spine, 0, 0), neck=(-lean * .45, 0, 0)), k))
def supine(h, feet=(-.24, -.66, 0), y=-.22, **k): return merge(dict(pos=(0, y, h + .118), rot=(-90, 0, 0), spine=(-6, 0, 0), neck=(14, 0, 0), leg=dict(foot=feet, toe=(-.3, -1, 0), pole=(-.35, -.6, 1)), arm=REST), k)
def sit(h=.42, lean=0, y=0, w=.15, reach=.44, **k):  # lean > 0 forward
    return merge(dict(pos=(0, y, h + .09), rot=(lean, 0, 0), leg=dict(foot=(-w, y - reach, 0), toe=(-.2, -1, 0), pole=(-.12, -.6, 1)), arm=REST), k)
def prone(h, y=.1, legs=dict(hip=(0, 5, 5), knee=0, ankle=35), **k): return merge(dict(pos=(0, y, h + .125), rot=(90, 0, 0), neck=(-12, 0, 0), leg=legs, arm=REST), k)
def pronebench(ang, y=.22, h=.42, **k):  # chest on an incline bench, ang from the floor
    return merge(dict(pos=(0, y, h + .13), rot=(90 - ang, 0, 0), neck=(-14, 0, 0), leg=dict(foot=(-.20, y + .36, .0), toe=(-.2, -1, 0), pole=(-.3, -1, -.2)), arm=REST), k)
# --- equipment tied to the body
def backpad(K, st, z0=.95, z1=1.52, y=.128, w=.3, b='chest', post=True):
    R = st['G'][b][0]; c = st['at'](b, (0, y + .035, (z0 + z1) / 2)); K.pad(c, z1 - z0, w, .07, R @ UP, R @ V3(0, -1, 0))
    if post: q = st['at'](b, (0, y + .08, z0 + .18)); K.beam(q, (0, q[1] + .02, .03), .06)
def chestpad(K, st, z0=1.05, z1=1.36, y=-.142, w=.26, post=(0, -.35, 0), b='chest'):
    R = st['G'][b][0]; c = st['at'](b, (0, y - .035, (z0 + z1) / 2)); K.pad(c, z1 - z0, w, .07, R @ UP, R @ V3(0, 1, 0))
    if post is not None: q = st['at'](b, (0, y - .07, (z0 + z1) / 2)); e = np.array([0, q[1] + post[1], post[2] or .03]); K.beam(q, e, .06)
def seatpad(K, st, L=.36, w=.32, drop=.09, fy=-.05, leg=True): c = st['at']('pelvis', (0, .005, HIP)); K.seat(c[1] + fy, c[2] - drop, w, L, leg=leg)
def dbs(K, st, r=.062, sides='rl', **k): [K.db(st['arm' + s]['grip'], st['arm' + s]['g'], r, **k) for s in sides]
def cuff(K, p, d, to, r=.054, w=.06, side=False):  # side: the ring stays on the side of the limb, so the cable does not run through the joint
    d = nz(d); K.cyl(p - d * w / 2, p + d * w / 2, r, 5); to = np.asarray(to, float); e = to - p; q = p + nz(e - d * np.dot(e, d) * side) * (r + .01); K.ball(q, .012, 1); K.cable(q, to)
def armcuff(K, st, to, s='r', **k): i = st['arm' + s]; cuff(K, i['E'] - i['u'] * .06, i['u'], to, **k)
def anklecuff(K, st, to, s='r'): i = st['leg' + s]; cuff(K, i['A'] - i['f'] * .06, i['f'], to, .05)
def smith(K, c, w=.62, top=2.1, plates=((.2, .05),)): K.bar(c, X, L=1.7, plates=plates, sleeve=.2, fit=.5); [(K.cyl((x, c[1], .02), (x, c[1], top), .018, 1, fit=False), K.box((x, c[1], c[2]), (.06, .07, .11), None, 0, .01, fit=False), K.beam((x, c[1] - .3, .03), (x, c[1] + .3, .03), .05, fit=False)) for x in (-w, w)]
def lever(K, st, pivot, sides='rl', a=None, w=.05, L=.12, bend=None):  # machine arms from the grips to a pivot (given for the right side)
    for s in sides:
        i = st['arm' + s]; g = i['grip']; ax_ = i['g'] if a is None else np.asarray(a, float); K.cyl(g - ax_ * L / 2, g + ax_ * L / 2, .016, 5); m = np.array([1 if s == 'r' else -1, 1, 1]); p = np.asarray(pivot, float) * m; o = g + ax_ * L / 2 * (-1 if a is None else 1); q = [o] + ([o + np.asarray(bend, float) * m] if bend else []) + [p]; K.tube(q, .02, 1); K.cyl(p - X * .03, p + X * .03, .045, 0)
def stackbox(K, p, h=1.5, w=.34, d=.2): K.box((p[0], p[1], h / 2), (w, d, h), None, 0, .015, fit=False); K.box((p[0], p[1] - d / 2 - .01, h * .4), (w * .6, .03, h * .5), None, 1, .004, fit=False)
# --- placing the body so that a joint lands on a given point
import os, rig
B0 = rig.Body(os.path.join(os.path.dirname(os.path.abspath(rig.__file__)), 'work'), light=True)
def plant(p, get, at):  # get(st) -> point on the body, at -> where it should be
    p = dict(p); p.setdefault('pos', PEL_); st = B0.solve(p); p['pos'] = tuple(np.asarray(p['pos'], float) + np.asarray(at, float) - get(st)); return p
PEL_ = (0, .005, HIP)
def tiptoe(ball, p, out=.12):  # foot pitched about its ball, p > 0 lifts the heel
    c, s = np.cos(np.radians(p)), np.sin(np.radians(p)); t = nz(V3(-out, -1, 0)); toe = t * c + V3(0, 0, -s); sole = V3(0, 0, c) + t * s; return dict(foot=tuple(np.asarray(ball, float) - toe * .125), toe=tuple(toe), sole=tuple(sole), toes=max(p, 0))
def kneel(lean, hipflex, knee, at=(0, 0, .055), **k):  # knees on the floor, shins back
    p = merge(dict(rot=(lean, 0, 0), leg=dict(hip=(hipflex, 5, 0), knee=knee, ankle=-55), arm=REST), k); return plant(p, lambda st: (st['legr']['K'] + st['legl']['K']) / 2, at)
