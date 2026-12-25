# The rig: weights, joint maths and skinning, numpy only. Units metres, the figure faces -Y, Z is up, its right side is -X.
import numpy as np, json, os
V3 = lambda *a: np.array(a, float)
UP, FWD = V3(0, 0, 1), V3(0, -1, 0)
def nz(v): v = np.asarray(v, float); n = np.linalg.norm(v); return v / n if n > 1e-9 else v
def ax(a, deg):
    a = nz(a); t = np.radians(deg); K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); return np.eye(3) + np.sin(t) * K + (1 - np.cos(t)) * K @ K
def frame(x, y):  # orthonormal, first column x, second as close to y as possible
    x = nz(x); y = nz(np.asarray(y, float) - x * np.dot(x, y)); return np.c_[x, y, np.cross(x, y)]
def between(a, b):
    a, b = nz(a), nz(b); c = np.cross(a, b); s = np.linalg.norm(c); d = np.dot(a, b)
    if s < 1e-7: return np.eye(3) if d > 0 else ax(np.cross(a, V3(1, 0, 0) if abs(a[0]) < .8 else V3(0, 1, 0)), 180)
    return ax(c, np.degrees(np.arctan2(s, d)))
def twist(R, a):  # splits R = swing * twist about a, returns degrees
    q = quat(R); return np.degrees(2 * np.arctan2(np.dot(q[1:], a), q[0]) + np.pi) % 360 - 180
def quat(R):
    t = np.trace(R)
    if t > 0: s = np.sqrt(t + 1) * 2; return np.array([s / 4, (R[2, 1] - R[1, 2]) / s, (R[0, 2] - R[2, 0]) / s, (R[1, 0] - R[0, 1]) / s])
    i = int(np.argmax(np.diag(R))); j, k = (i + 1) % 3, (i + 2) % 3; s = np.sqrt(max(1 + R[i, i] - R[j, j] - R[k, k], 1e-12)) * 2; q = np.zeros(4); q[0] = (R[k, j] - R[j, k]) / s; q[i + 1] = s / 4; q[j + 1] = (R[j, i] + R[i, j]) / s; q[k + 1] = (R[k, i] + R[i, k]) / s; return q

MID = ['pelvis', 'sp1', 'sp2', 'chest', 'neck', 'head']
FING = [f'f{i}{j}' for i in range(5) for j in range(3)]
SIDE = ['clav', 'scap', 'humA', 'humB', 'tw0', 'tw1', 'tw2', 'tw3', 'hand'] + FING + ['thighA', 'thighB', 'shank', 'foot', 'toes']
BONES = MID + [b + s for s in ('_r', '_l') for b in SIDE]
IX = {b: i for i, b in enumerate(BONES)}
MIR = np.diag([-1., 1, 1])

class Body:
    def __init__(s, W, light=False):
        s.joints(W)
        if light: return
        d = np.load(W + '/figure.npz'); s.v = d['v'].astype('f4'); s.f = d['f']; s.kind = d['kind']; s.reg = d['reg']; s.obj = d['obj']; s.names = json.loads(str(d['names'])); s.regs = json.loads(str(d['regs']))
        if not os.path.exists(W + '/rig.npz') or os.path.getmtime(W + '/rig.npz') < max(os.path.getmtime(W + '/figure.npz'), os.path.getmtime(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'weights.py'))):
            import weights; weights.weights(W)
        r = np.load(W + '/rig.npz'); s.top, s.w = r['top'], r['w']

    def joints(s, W):
        J = s.J = {k: np.array(x) for k, x in json.loads(str(np.load(W + '/bones.npz')['joints'])).items()}
        s.uL, s.fL = np.linalg.norm(J['fore'] - J['hum']), np.linalg.norm(J['hand'] - J['fore']); s.tL, s.sL = np.linalg.norm(J['shank'] - J['thigh']), np.linalg.norm(J['foot'] - J['shank'])
        s.u0, s.f0 = nz(J['fore'] - J['hum']), nz(J['hand'] - J['fore']); s.h0 = V3(-1, 0, 0); s.t0, s.s0 = nz(J['shank'] - J['thigh']), nz(J['foot'] - J['shank']); s.k0 = V3(1, 0, 0)
        g = nz(J['f10'] - J['f40']); m = (J['f10'] + J['f20'] + J['f30'] + J['f40']) / 4; fw = nz((m - J['hand']) - g * np.dot(m - J['hand'], g)); n = np.cross(g, fw); n = n if np.dot(n, FWD) > 0 else -n
        s.g0, s.fw0, s.n0 = g, fw, n; s.grip0 = m + n * .030 + fw * .004 - g * .002; s.H0 = np.c_[g, fw, n]
        s.sole0 = V3(J['foot'][0], J['foot'][1], 0)
    # --- one arm, always solved as a right arm; the left one is mirrored outside
    def arm(s, G, a):
        J = s.J; Rc, tc = G['chest']; out = {}; info = {}
        P = lambda b, x: G2[b][0] @ x + G2[b][1]; G2 = dict(G)
        def shoulder(u):
            l = Rc.T @ u; el = np.degrees(np.arccos(np.clip(-l[2], -1, 1))); se = np.sin(np.radians(el)); fw = -l[1]; ot = -l[0]; e = a.get('sc', (0, 0, 0))
            up = np.clip((el - 30) * .38, 0, 55) + e[2]; ce = np.clip((el - 25) * .13, 0, 18) + e[0]; pr = np.clip(16 * fw + 10 * max(-ot, 0), -14, 22) + e[1]
            Rcl = ax(V3(0, 0, 1), pr) @ ax(V3(0, 1, 0), ce); G2['clav'] = (Rc @ Rcl, tc + Rc @ (J['clav'] - Rcl @ J['clav']))
            Rs = ax(V3(0, 0, 1), pr * .9) @ ax(V3(0, 1, 0), up) @ ax(V3(1, 0, 0), np.clip(-(el - 60) * .12, -12, 0)); p = P('clav', J['scap']); R = Rc @ Rs; G2['scap'] = (R, p - R @ J['scap']); return P('scap', J['hum'])
        if 'hand' in a:  # inverse: the grip centre and the thumb direction are given
            C = np.asarray(a['hand'], float); b = nz(a['thumb']); pole = np.asarray(a['pole'], float);
            if a.get('rel', 1): C, b, pole = P('chest', C), Rc @ b, Rc @ pole  # given as if the chest stood upright
            S = P('chest', J['hum']) ; f = nz(C - S)
            Rh = None
            for it in range(14):
                fw = f - b * np.dot(f, b); fw = nz(fw) if np.linalg.norm(fw) > .15 else nz(np.cross(b, np.cross(f, b)) + 1e-6)
                if a.get('we'): fw = ax(b, a['we']) @ fw
                Rn = np.c_[b, fw, np.cross(b, fw) * np.sign(np.dot(np.cross(s.g0, s.fw0), s.n0))] @ s.H0.T; Rh = Rn
                T = C - Rh @ (s.grip0 - J['hand']); D = T - S; L = np.linalg.norm(D); mx = (s.uL + s.fL) * .999
                if L > mx: info['over'] = L - mx; D = D * mx / L; L = mx; T = S + D
                else: info.pop('over', None)
                L = max(L, abs(s.uL - s.fL) * 1.02 + .02); dn = nz(D); c = np.clip((s.uL ** 2 + L ** 2 - s.fL ** 2) / (2 * s.uL * L), -1, 1); pp = nz(pole - dn * np.dot(pole, dn))
                E = S + dn * s.uL * c + pp * s.uL * np.sqrt(1 - c * c); u = nz(E - S); f = nz(T - E); S = shoulder(u)
            h = np.cross(u, f); h = nz(h) if np.linalg.norm(h) > .06 else nz(np.cross(u, -pp))
        else:  # forward: upper arm direction in the chest frame, elbow bend, rotation of the upper arm
            el, pl = a['up']; e, p = np.radians(el), np.radians(pl); loc = V3(-np.sin(e) * np.cos(p), -np.sin(e) * np.sin(p), -np.cos(e))
            if 'dir' in a: loc = nz(Rc.T @ nz(a['dir']))
            u = Rc @ loc; S = shoulder(u); fd = np.asarray(a['fore'], float); fd = Rc @ fd if not a.get('world') else fd  # where the forearm would point at 90 degrees
            fp = nz(fd - u * np.dot(fd, u)); h = nz(np.cross(u, fp)); k = np.radians(a.get('el', 0)); f = u * np.cos(k) + fp * np.sin(k); E = S + u * s.uL; T = E + f * s.fL
            if 'thumb' in a:
                b = nz(np.asarray(a['thumb'], float)); b = b if a.get('world') else Rc @ b; fw = f - b * np.dot(f, b); fw = nz(fw) if np.linalg.norm(fw) > .1 else nz(np.cross(b, np.cross(f, b)) + 1e-6)
                if a.get('we'): fw = ax(b, a['we']) @ fw
                Rh = np.c_[b, fw, np.cross(b, fw) * np.sign(np.dot(np.cross(s.g0, s.fw0), s.n0))] @ s.H0.T
            else: Rh = None
        Rhu = frame(u, h) @ frame(s.u0, s.h0).T; Rf = frame(f, h) @ frame(s.f0, s.h0).T
        Rs = G2['scap'][0]; loc = Rs.T @ Rhu; tw = twist(loc, s.u0); sw = loc @ ax(s.u0, -tw); 
        for nm, k in (('humA', .3), ('humB', 1)): R = Rs @ sw @ ax(s.u0, tw * k); G2[nm] = (R, S - R @ J['hum'])
        if Rh is None: Rh = Rf @ ax(s.f0, -a.get('pron', 0)) @ ax(s.h0, a.get('wf', 0))
        q = Rf.T @ Rh; tw = twist(q, s.f0); info['pron'] = -tw; info['wrist'] = np.degrees(np.arccos(np.clip(np.dot(Rh @ s.fw0, f), -1, 1)))
        for j in range(4): R = Rf @ ax(s.f0, tw * j / 3); G2[f'tw{j}'] = (R, E - R @ J['fore'])
        G2['hand'] = (Rh, T - Rh @ J['hand']); s.fingers(G2, a.get('curl', 1), a.get('open', 0))
        info.update(S=S, E=E, W=T, grip=Rh @ (s.grip0 - J['hand']) + T, g=Rh @ s.g0, n=Rh @ s.n0, fw=Rh @ s.fw0, u=u, f=f, flex=np.degrees(np.arccos(np.clip(np.dot(u, f), -1, 1))))
        return {k: G2[k] for k in ['clav', 'scap', 'humA', 'humB', 'tw0', 'tw1', 'tw2', 'tw3', 'hand'] + FING}, info
    def fingers(s, G, c, thick):
        J = s.J
        for i in range(5):
            p = 'hand'
            for j in range(3):
                b = f'f{i}{j}'; R, t = G[p]; d = nz(J[f'f{i}{j+1}'] - J[b])
                if i: a = nz(np.cross(d, s.n0)); an = ((74, 88, 48), (46, 60, 34))[thick][j] * c - (0, 8, 5)[j] * (1 - c) * 0; L = ax(a, an)
                else: L = (ax(s.fw0, -42 * c) @ ax(s.g0, 14 * c) if j == 0 else ax(nz(np.cross(d, ax(s.fw0, -35) @ (s.n0 * .55 - s.g0 * .85))), (0, 34, 42)[j] * c))
                R2 = R @ L; G[b] = (R2, R @ J[b] + t - R2 @ J[b]); p = b
    # --- one leg
    def leg(s, G, a):
        J = s.J; Rp, tp = G['pelvis']; H = Rp @ J['thigh'] + tp; info = {}
        if 'foot' in a:  # sole point under the ankle, toe direction, sole normal
            C = np.asarray(a['foot'], float); td = nz(a.get('toe', (-.25, -1, 0))); un = np.asarray(a.get('sole', (0, 0, 1)), float); Rf = frame(un, td) @ frame(UP, V3(-.12, -1, 0)).T
            A = C + Rf @ (J['foot'] - s.sole0); pole = np.asarray(a.get('pole', td), float); D = A - H; L = np.linalg.norm(D); mx = (s.tL + s.sL) * .9995
            if L > mx: info['over'] = L - mx; D = D * mx / L; L = mx; A = H + D
            L = max(L, .12); dn = nz(D); c = np.clip((s.tL ** 2 + L ** 2 - s.sL ** 2) / (2 * s.tL * L), -1, 1); pp = nz(pole - dn * np.dot(pole, dn)); K = H + dn * s.tL * c + pp * s.tL * np.sqrt(1 - c * c); u = nz(K - H); f = nz(A - K)
            h = np.cross(u, f); h = nz(h) if np.linalg.norm(h) > .05 else nz(np.cross(u, -pp))
        else:
            fl, ab, ro = a['hip']; x = V3(0, 0, -1); u = ax(V3(-1, 0, 0), fl) @ (ax(V3(0, 1, 0), ab) @ x); h = ax(V3(-1, 0, 0), fl) @ ax(V3(0, 1, 0), ab) @ ax(x, ro) @ V3(1, 0, 0); u, h = Rp @ u, Rp @ h
            k = a.get('knee', 0); f = ax(h, k) @ u; K = H + u * s.tL; A = K + f * s.sL; Rs = frame(f, h) @ frame(s.s0, s.k0).T; Rf = Rs @ ax(V3(1, 0, 0), a.get('ankle', 0))
            if 'sole' in a: Rf = frame(a['sole'], a['toe']) @ frame(UP, V3(-.12, -1, 0)).T
        Rt = frame(u, h) @ frame(s.t0, s.k0).T; Rs = frame(f, h) @ frame(s.s0, s.k0).T; loc = Rp.T @ Rt; tw = twist(loc, s.t0); sw = loc @ ax(s.t0, -tw); G2 = {}
        for nm, k in (('thighA', .3), ('thighB', 1)): R = Rp @ sw @ ax(s.t0, tw * k); G2[nm] = (R, H - R @ J['thigh'])
        G2['shank'] = (Rs, K - Rs @ J['shank']); G2['foot'] = (Rf, A - Rf @ J['foot']); Rt = Rf @ ax(V3(1, 0, 0), -a.get('toes', 0)); G2['toes'] = (Rt, Rf @ J['toes'] + G2['foot'][1] - Rt @ J['toes'])
        info.update(H=H, K=K, A=A, u=u, f=f, sole=Rf @ s.sole0 + G2['foot'][1], ball=Rf @ (V3(-.09, -.085, 0)) + G2['foot'][1], up=Rf @ UP, toe=Rf @ V3(-.12, -.99, 0), flex=np.degrees(np.arccos(np.clip(np.dot(u, f), -1, 1)))); return G2, info
    def solve(s, p):
        J = s.J; G = {}; r = p.get('rot', (0, 0, 0)); R = ax(UP, r[2]) @ ax(V3(0, 1, 0), r[1]) @ ax(V3(1, 0, 0), r[0]); pos = np.asarray(p.get('pos', J['pelvis']), float); G['pelvis'] = (R, pos - R @ J['pelvis'])
        sp = p.get('spine', (0, 0, 0)); par = 'pelvis'
        for b, k in (('sp1', .35), ('sp2', .35), ('chest', .30)):
            L = ax(UP, sp[2] * k) @ ax(V3(0, 1, 0), sp[1] * k) @ ax(V3(1, 0, 0), sp[0] * k); Rp, tp = G[par]; R = Rp @ L; G[b] = (R, Rp @ J[b] + tp - R @ J[b]); par = b
        nk = p.get('neck', (0, 0, 0))
        for b, k in (('neck', .5), ('head', .5)):
            L = ax(UP, nk[2] * k) @ ax(V3(0, 1, 0), nk[1] * k) @ ax(V3(1, 0, 0), nk[0] * k); Rp, tp = G[par]; R = Rp @ L; G[b] = (R, Rp @ J[b] + tp - R @ J[b]); par = b
        if 'look' in p:  # turn the head towards a world direction, softly
            pass
        st = {'G': G}; M = MIR
        for side in 'rl':
            Gm = G if side == 'r' else {k: (M @ R @ M, M @ t) for k, (R, t) in G.items()}
            for part, fn in (('arm', s.arm), ('leg', s.leg)):
                a = p.get(part + side, p.get(part));
                if part + side in p and part in p: a = {**p[part], **p[part + side]}
                g, i = fn(Gm, a)
                for k, (R, t) in g.items(): G[k + '_' + side] = (R, t) if side == 'r' else (M @ R @ M, M @ t)
                st[part + side] = i if side == 'r' else {k: (M @ x if isinstance(x, np.ndarray) else x) for k, x in i.items()}
        st['at'] = lambda b, x: G[b][0] @ np.asarray(x, float) + G[b][1]; st['dir'] = lambda b, x: G[b][0] @ np.asarray(x, float); return st
    def skin(s, G):
        Q = np.zeros((len(BONES), 8), 'f4')
        for b, i in IX.items():
            R, t = G[b]; q = quat(R); q = q / np.linalg.norm(q); w, v = q[0], q[1:]; Q[i, :4] = q; Q[i, 4] = -.5 * np.dot(t, v); Q[i, 5:] = .5 * (w * t + np.cross(t, v))
        q = Q[s.top]; sg = np.sign((q[:, :, :4] * q[:, :1, :4]).sum(-1)); sg[sg == 0] = 1; d = ((s.w * sg)[:, :, None] * q).sum(1); n = np.linalg.norm(d[:, :4], axis=1, keepdims=True); d /= n; w, u, dw, du = d[:, :1], d[:, 1:4], d[:, 4:5], d[:, 5:]
        x = s.v; c = np.cross(u, x) + w * x; return x + 2 * np.cross(u, c) + 2 * (w * du - dw * u + np.cross(u, du))
