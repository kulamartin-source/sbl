# Simple gym equipment as meshes. Materials: 0 dark steel, 1 light steel, 2 pad, 3 plate, 4 cable, 5 rubber
import numpy as np
from rig import nz, frame, ax, V3, UP
N = 18
class Kit:
    def __init__(s): s.v, s.f, s.m, s.n, s.keep = [], [], [], 0, []
    def add(s, v, f, m, fit=True):
        v = np.asarray(v, float); s.v.append(v); s.f += [tuple(int(i) + s.n for i in q) for q in f]; s.m += [m] * len(f); s.n += len(v)
        if fit: s.keep.append(v)
    def cyl(s, a, b, r, m=1, r2=None, n=N, fit=True, bevel=None):
        a, b = np.asarray(a, float), np.asarray(b, float); d = b - a; L = np.linalg.norm(d)
        if L < 1e-6: return
        F = frame(d, V3(.31, .52, .79)); r2 = r if r2 is None else r2; bv = min(r * .25, L * .2, .006) if bevel is None else bevel; t = np.linspace(0, 2 * np.pi, n, endpoint=False); c = np.outer(np.cos(t), F[:, 1]) + np.outer(np.sin(t), F[:, 2]); e = d / L
        rings = [(a, r - bv), (a + e * bv, r), (b - e * bv, r2), (b, r2 - bv)]; v = np.concatenate([p + c * q for p, q in rings]); f = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(3) for i in range(n)] + [tuple(range(n))[::-1], tuple(range(3 * n, 4 * n))]
        s.add(v, f, m, fit)
    def tube(s, pts, r, m=1, fit=True):
        pts = [np.asarray(p, float) for p in pts]
        for a, b in zip(pts, pts[1:]): s.cyl(a, b, r, m, fit=fit, bevel=0)
        for p in pts[1:-1]: s.ball(p, r, m, fit)
    def ball(s, c, r, m=1, fit=True):
        a, b = 10, 7; v = [(np.cos(t) * np.sin(p), np.sin(t) * np.sin(p), np.cos(p)) for p in np.linspace(.001, np.pi - .001, b) for t in np.linspace(0, 2 * np.pi, a, endpoint=False)]
        s.add(np.asarray(c) + np.array(v) * r, [(k * a + i, (k + 1) * a + i, (k + 1) * a + (i + 1) % a, k * a + (i + 1) % a) for k in range(b - 1) for i in range(a)], m, fit)
    def box(s, c, size, R=None, m=2, bevel=.012, fit=True):  # rounded box
        ctr = np.asarray(c, float)
        R = np.eye(3) if R is None else np.asarray(R); h = np.asarray(size, float) / 2; b = min(bevel, h.min() * .9); v, f = [], []
        g = {}
        for sx in (-1, 1):
            for sy in (-1, 1):
                for sz in (-1, 1):
                    for k in range(3): q = h - b; q[k] = h[k]; g[(sx, sy, sz, k)] = len(v); v.append(q * [sx, sy, sz])
        P = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
        def key(k, t, a, c): o = [0, 0, 0]; o[k] = t; o[(k + 1) % 3] = a; o[(k + 2) % 3] = c; return tuple(o)
        for k in range(3):
            for t in (-1, 1): q = [g[(*key(k, t, a, c), k)] for a, c in P]; f.append(q if t > 0 else q[::-1])
            for a, c in P: k1, k2 = (k + 1) % 3, (k + 2) % 3; q = [g[(*key(k, t, a, c), kk)] for t, kk in ((-1, k1), (1, k1), (1, k2), (-1, k2))]; f.append(q if a * c > 0 else q[::-1])
        for sx in (-1, 1):
            for sy in (-1, 1):
                for sz in (-1, 1): q = [g[(sx, sy, sz, k)] for k in range(3)]; f.append(q if sx * sy * sz > 0 else q[::-1])
        s.add(ctr + np.array(v) @ R.T, f, m, fit)
    def disc(s, c, a, r, th, m=3, hole=False, fit=True): a = nz(a); s.cyl(c - a * th / 2, c + a * th / 2, r, m, n=36, fit=fit, bevel=min(.006, th * .3)); s.cyl(c - a * (th / 2 + .003), c + a * (th / 2 + .003), r * .32, 0, n=24, fit=fit)
    # --- free weights
    def bar(s, c, a, L=1.9, r=.0145, plates=((.2, .05),), sleeve=.36, fit=.62):
        c = np.asarray(c, float); a = nz(a); s.cyl(c - a * L / 2, c + a * L / 2, r, 1, fit=False)
        for q in (-1, 1):
            i = c + a * q * (L / 2 - sleeve); s.cyl(i, i + a * q * .025, .034, 1, fit=False); s.cyl(i, c + a * q * L / 2, .025, 1, fit=False); x = .03
            for rr, th in plates: s.disc(i + a * q * (x + th / 2), a, rr, th, 3, fit=False); x += th + .004
        s.keep.append(np.array([c - a * fit, c + a * fit]))
    def ez(s, c, a, d, plates=((.13, .04),)):  # d: the direction the bends go
        c = np.asarray(c, float); a, d = nz(a), nz(d); p = [(-.42, 0), (-.27, 0), (-.2, .028), (-.115, -.012), (-.05, .02), (.05, .02), (.115, -.012), (.2, .028), (.27, 0), (.42, 0)]; s.tube([c + a * x + d * y for x, y in p], .0135, 1)
        for q in (-1, 1): s.cyl(c + a * q * .4, c + a * q * .6, .024, 1); [s.disc(c + a * q * (.43 + i * .05), a, r, t) for i, (r, t) in enumerate(plates)]
    def db(s, c, a, r=.062, L=.135, th=.085): c = np.asarray(c, float); a = nz(a); s.cyl(c - a * L / 2, c + a * L / 2, .0145, 1); [s.cyl(c + a * q * L / 2, c + a * q * (L / 2 + th), r, 3, n=8, bevel=.008) for q in (-1, 1)]
    def plate(s, c, a, r=.2, th=.045): s.disc(np.asarray(c, float), a, r, th)
    # --- cables
    def cable(s, a, b, r=.0035, fit=False): s.cyl(a, b, r, 4, n=8, fit=fit, bevel=0)
    def handle(s, c, a, to, d=.12): c, to = np.asarray(c, float), np.asarray(to, float); a = nz(a); t = c + nz(to - c) * d; s.cyl(c - a * .062, c + a * .062, .0155, 5); [s.tube([c + a * q * .062, t], .004, 4) for q in (-1, 1)]; s.ball(t, .012, 1); s.cable(t, to); return t
    def rope(s, a, b, to): m = (np.asarray(a) + b) / 2 + nz(np.asarray(to, float) - (np.asarray(a) + b) / 2) * .16; [s.tube([m, p], .013, 5) for p in (a, b)]; s.ball(m, .02, 1); s.cable(m, to); return m
    def tower(s, p, face, top=2.15, foot=0, w=.09, back=.12):  # a cable column behind the pulley at p; face points to the lifter
        p = np.asarray(p, float); fc = nz(np.asarray(face, float) * [1, 1, 0]); c = p - fc * back; R = np.c_[fc, np.cross(UP, fc), UP]
        s.box([c[0], c[1], (top + foot) / 2], (w, w, top - foot), R, 0, .01, fit=False); s.box([c[0], c[1], .02], (.5, .34, .04), R, 0, .01, fit=False); s.cyl(p - np.cross(UP, fc) * .012, p + np.cross(UP, fc) * .012, .042, 1, n=24, fit=False); s.box(p - fc * back / 2, (back, .03, .05), R, 0, .006, fit=False)
    def beam(s, a, b, w=.06, m=0, fit=True, side=(1, 0, 0)):
        a, b = np.asarray(a, float), np.asarray(b, float); d = b - a; s.box((a + b) / 2, (np.linalg.norm(d), w, w), frame(d, np.asarray(side, float) + 1e-4), m, .008, fit)
    # --- pads; dir is the long direction, up the pad normal
    def pad(s, c, L, w, t, dir, up, m=2, bev=.02, fit=True): d = nz(dir); u = nz(np.asarray(up, float) - d * np.dot(up, d)); s.box(c, (L, w, t), np.c_[d, np.cross(u, d), u], m, bev, fit)
    def roller(s, c, a, w=.4, r=.055, fit=True): a = nz(a); c = np.asarray(c, float); s.cyl(c - a * w / 2, c + a * w / 2, r, 2, n=22, bevel=.012, fit=fit); s.cyl(c - a * (w / 2 + .03), c + a * (w / 2 + .03), .014, 1, fit=fit)
    def bench(s, y0, y1, h, w=.28, x=0): s.pad((x, (y0 + y1) / 2, h - .035), abs(y1 - y0), w, .07, (0, 1, 0), UP); s.beam((x, y0 + .1, h - .1), (x, y1 - .1, h - .1), .05); [(s.beam((x, y, h - .1), (x, y, .03), .05), s.beam((x - .22, y, .025), (x + .22, y, .025), .05)) for y in (y0 + .16, y1 - .16)]
    def seat(s, y, h, w=.3, L=.36, x=0, leg=True): s.pad((x, y, h - .035), L, w, .07, (0, 1, 0), UP); leg and (s.beam((x, y, h - .07), (x, y, .03), .06), s.beam((x - .22, y, .025), (x + .22, y, .025), .05))
    def back(s, base, ang, L=.8, w=.28, t=.07): d = V3(0, np.cos(np.radians(ang)), np.sin(np.radians(ang))); n = V3(0, -np.sin(np.radians(ang)), np.cos(np.radians(ang))); c = np.asarray(base, float) + d * L / 2 - n * t / 2; s.pad(c, L, w, t, d, n); return d, n
