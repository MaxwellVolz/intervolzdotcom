"""Bakes the 3D models on /workshop/ from the print projects in ~/_art.

    ~/_art/logo_roller/.venv/bin/python -I scripts/bake-workshop.py            # everything
    ~/_art/logo_roller/.venv/bin/python -I scripts/bake-workshop.py onix       # one model

Runs by hand on the laptop that has ~/_art, never in the Vercel build. The output is committed:

    public/workshop/<slug>.bin     simplified mesh, quantised (layout below)
    public/workshop/<slug>.webp    thumbnail, transparent background
    content/workshop-models.json   part table: colours, offsets, exploded-view moves

The .bin is every part back to back: xyz as uint16 (value = lo + q * step, in mm, Z up, resting
on Z = 0), padded to 4 bytes, then triangle indices as uint16, padded to 4 bytes. Meshes are
simplified for looking at, not for printing: flat-sided parts with manifold3d, anything rounded or
finely detailed with Blender's decimator (Blender.app, run in the background).

To add a project: a recipe in RECIPES here, and its words in lib/workshop.ts.
"""
import base64, json, multiprocessing, os, pathlib, subprocess, sys, tempfile
import manifold3d as m3
import numpy as np
import trimesh
from PIL import Image

ART = pathlib.Path.home() / '_art'
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/workshop'
INDEX = ROOT / 'content/workshop-models.json'
BLENDER = '/Applications/Blender.app/Contents/MacOS/Blender'
TARGET = 11000          # triangles per model, unless DETAIL says otherwise
WELD = {'curb-club'}     # painted patches that must stay joined to their neighbours
DETAIL = {'onix': 16000, 'nesting-dudes': 14000, 'nesting-dudes-human': 18000, 'curb-club': 36000, 'rub-club': 30000, 'super-cable-clamp': 14000,
          'transamerica': 16000, 'coit-tower': 16000, 'muscatine-water-tower': 18000, 'fib-dot-plate': 16000, 'happy-hallowbings': 16000}
I4 = np.eye(4)[:3]


def payload(folder, page='preview.html'):
    s = (ART / folder / page).read_text()
    i = s.index('{', s.index('const DATA ='))
    return json.JSONDecoder().raw_decode(s[i:])[0]


def decode(m):
    raw = lambda k, t: np.frombuffer(base64.b64decode(m[k]), t)
    if 'q' in m:                                      # nesting_crews: uint16 with an origin and a step
        v = raw('v', np.uint16).reshape(-1, 3) * m['q'][3] + np.array(m['q'][:3])
        f = raw('f', np.uint16 if m['n'] < 65536 else np.uint32)
    else:
        v, f = raw('v', np.float32).reshape(-1, 3), raw('f', np.uint16 if m.get('w') == 16 else np.uint32)
    return v.astype(float), f.reshape(-1, 3).astype(np.int64)


def put(v, m):
    m = np.asarray(m, float)
    return v @ m[:3, :3].T + m[:3, 3]


def stl(folder, name, at=(0, 0, 0)):
    t = trimesh.load(ART / folder / f'{name}.stl')
    return np.asarray(t.vertices) + np.array(at, float), np.asarray(t.faces)


# A part is (vertices, faces, colour, exploded-view offset).
def from_payload(folder, colors, skip=(), only=None, refs=False, pose=None, explode=None):
    out = []
    for p in payload(folder)['parts']:
        k = p['key']
        if (only and k not in only) or k in skip or p.get('test') or (p.get('ref') and not refs):
            continue
        v, f = decode(p['mesh'])
        v = put(v, p['poses'][pose] if pose else p['asm'])
        ex = explode(k) if explode else p.get('explode') or (0, 0, 0)
        out.append((v, f, colors(k, p) if callable(colors) else colors, ex))
    return out


def ball(at, r, frame, flat=0.35):
    """A squashed ball lying on a face plane: eyes, pupils and the beads of a smile."""
    t = trimesh.creation.icosphere(subdivisions=2, radius=1)
    return np.asarray(t.vertices) * [r, r, r * flat] @ frame + at, np.asarray(t.faces)


def face(d, smile_only=False):
    """Two eyes and a smile on the bare patch a doll leaves for painting. Ours to draw: the prints are blank."""
    t, w, h = np.radians(d['tilt']), d['w'], d['h']
    x, n = np.array([1.0, 0, 0]), np.array([0, -np.cos(t), np.sin(t)])
    y = np.cross(n, x); fr = np.stack([x, y, n]); at = np.array(d['at'], float)
    k = min(h, w) / 2
    ink, white = [], []
    if not smile_only:
        for sx in (-1, 1):
            e = at + x * sx * w * 0.17 + y * k * 0.28
            white.append(ball(e, w * 0.105, fr)); ink.append(ball(e + n * w * 0.022 + x * w * 0.02, w * 0.055, fr))
    for a in np.linspace(-1.05, 1.05, 23):
        ink.append(ball(at + x * np.sin(a) * w * 0.2 + y * (k * 0.02 - np.cos(a) * k * 0.42), w * 0.022, fr, 0.9))
    join = lambda b: (np.concatenate([v for v, _ in b]), np.concatenate([f + i * len(b[0][0]) for i, (_, f) in enumerate(b)]))
    return [(*join(b), c) for b, c in ((ink, '#26221d'), (white, '#fdfaf0')) if b]


def lineup(folder, colors, painted=False, shades=()):
    """Nesting dolls side by side; the lids lift in the exploded view."""
    out = []
    for p in payload(folder)['parts']:
        lift = (0, 0, p['size'][2] * 0.55) if p['key'].endswith('_top') else (0, 0, 0)
        bits = [(*decode(q['mesh']), q['c']) for q in p['coat']] if painted else [(*decode(p['mesh']), colors[p['dude'] - 1])]
        if p.get('face'): bits += face(p['face'], p['dude'] in shades)
        out += [(put(v, p['asm']) + np.array(p['row']), f, c, lift) for v, f, c in bits]
    return out


def outfit():
    """One finished rubbing: three plates, head to toe, drawing side up."""
    out, y = [], 0
    for k, c in (('bottom_tutu', '#ff7eb6'), ('top_derby', '#fff3f7'), ('head_lion', '#ff7eb6')):
        v, f = stl('rub_club', f'rub_club_{k}')
        v = v - [(v[:, 0].min() + v[:, 0].max()) / 2, v[:, 1].min() - y, v[:, 2].min()]
        out.append((v, f, c, (0, 0, 0))); y = v[:, 1].max() + 1.5
    return out


def bings():
    d = payload('bings_cigarettes')
    v, f = decode(d['cap'])                           # stored upside down, as it was modelled
    return [(*decode(d['base']), '#7c5cff', (0, 0, 0)), (v * [1, -1, -1] + [0, 0, d['spec']['total_h']], f, '#a994ff', (0, 0, 42))]


def turned(parts, deg):
    c, s = np.cos(np.radians(deg)), np.sin(np.radians(deg)); r = np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
    return [(v @ r.T, f, col, tuple(r @ np.array(e, float))) for v, f, col, e in parts]


def surf():
    m = payload('pocket_break')['meshes']
    row = [('wave_0_foam', '#dff3f5'), ('wave_1_barrel', '#58b7c9'), ('wave_2_pocket', '#3c9fb8'), ('wave_3_shoulder', '#2b86a3')]
    out = [(*decode(m[k]), c, ((1.5 - i) * 34, 0, 0)) for i, (k, c) in enumerate(row)]
    return out


def posca():
    a, b = stl('posca_rack', 'posca_rack_module1_0-8-2-1'), stl('posca_rack', 'posca_rack_module2_15-0-0-0')
    gap = a[0][:, 0].max() - b[0][:, 0].min() + 8
    return [(*a, '#f4f1e8', (-20, 0, 0)), (b[0] + [gap, 0, 0], b[1], '#ffd23f', (20, 0, 0))]


BALI = {'holder': '#6fd3b2', 'latch': '#d8453a', 'trigger': '#6fd3b2', 'grip': '#2f2f35', 'spring': '#d8453a',
        'lighter': '#f4f4f0', 'hood': '#2c2c30', 'lever': '#d8453a', 'pin_left': '#d8453a', 'pin_right': '#d8453a'}
INKY = {'bezel': '#f0ede4', 'lid': '#ff8a5b', 'stand': '#ff8a5b', 'pcb': '#1f6b4a', 'glass': '#d9dcd2', 'parts': '#2a2a2e'}
DUDES = ['#ff8f7a', '#ffd166', '#7fd1ae', '#7db4f0', '#c4a1f0']
CLAY = ['#f3eee2', '#ffcf5c', '#ff9d76', '#8fd0c0', '#a9b6f5']
tower = lambda body, cap: lambda k, p: {'tower': body, 'cap': cap, 'roof': cap}.get(k, '#ffe9a8')

RECIPES = {
    'nesting-dudes': lambda: lineup('nesting_dudes', DUDES),
    'nesting-dudes-human': lambda: lineup('nesting_dudes_human', CLAY),
    'curb-club': lambda: lineup('nesting_crews/skate', None, painted=True, shades=(3, 4)),
    'onix': lambda: from_payload('onix', lambda k, p: '#a3a7b0' if 'head' in k else '#8e929b',
                                 skip={f'{b}_core' for b in ['head', 'tail', *(f'b{i:02}' for i in range(1, 10))]}),
    'pocket-break': surf,
    'rub-club': outfit,
    'logo-roller': lambda: [(*stl('logo_roller', 'logo_roller_all'), '#ff7a45', (0, 0, 0))],
    'dauber-roller': lambda: [(*stl('dauber_roller', 'dauber_roller_all'), '#b56be0', (0, 0, 0))],
    'pad-roller': lambda: [(*stl('pad_roller', 'pad_roller_all'), '#4f8df5', (0, 0, 0))],
    'matchbook-press': lambda: from_payload(
        'matchbook_press', lambda k, p: p['color'], skip={'stamp_line', 'shim'} | {f'ink_{a}_{i}' for a in ('tray', 'lid', 'felt') for i in (1, 2, 3)}),
    'super-cable-clamp': lambda: [(*stl('super_cable_clamp', 'super_cable_clamp_all'), '#c9b2f2', (0, 0, 0))],
    'posca-rack': posca,
    'inky-frame-case': lambda: from_payload('inky_frame_case', lambda k, p: INKY[k]),
    'fib-dot-plate': lambda: from_payload('fib_dot_plate', '#f2f2ee', only={'plate'}),
    'bings-cigarettes': bings,
    'balisong-lighter': lambda: from_payload('balisong_lighter', lambda k, p: BALI.get(k, '#d2ab55'), refs=True),
    'earring-case': lambda: turned(from_payload('earring_case', lambda k, p: '#e9dcc3' if k == 'page' else '#8c4f3d' if 'shell' in k else '#c8a15a',
                                         pose='open', explode=lambda k: {'page': (0, 0, 60)}.get(k, (0, 0, 0))), 65),
    'transamerica': lambda: from_payload('transamerica_ornament', tower('#f1efe6', '#ffb347'), refs=True),
    'coit-tower': lambda: from_payload('coit_tower_ornament', tower('#efe6d2', '#e07a5f'), refs=True),
    'muscatine-water-tower': lambda: from_payload('muscatine_iowa_watertower', tower('#e8eef2', '#5fa8d3'), refs=True),
    'happy-hallowbings': lambda: [(*stl('happy_hallowbings', 'happy_hallowbings_sign'), '#ff8c1a', (0, 0, 0))],
    'xolp-magnets': lambda: from_payload('xolpmagnets', lambda k, p: '#ff4d7e' if k == 'heart' else '#c9ccd3', skip={'stamp'}, refs=True,
                                         explode=lambda k: (0, 0, -14) if k == 'magnet' else (0, 0, 14)),
}


# ---------------------------------------------------------------- simplify

def tidy(v, f):
    """Drop repeated vertices, collapsed triangles and unused vertices."""
    v, inv = np.unique(np.round(v, 4), axis=0, return_inverse=True)
    f = inv.reshape(-1)[f]
    f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 2] != f[:, 0])]
    used, f = np.unique(f, return_inverse=True)
    return v[used], f.reshape(-1, 3)


def simplify(v, f, tol):
    v, f = tidy(v, f)
    m = m3.Manifold(m3.Mesh(v.astype(np.float32), f.astype(np.uint32)))
    if m.status() == m3.Error.NoError and not m.is_empty():
        o = m.simplify(tol).to_mesh()
        if len(o.tri_verts):
            return tidy(np.asarray(o.vert_properties)[:, :3].astype(float), np.asarray(o.tri_verts).astype(np.int64))
    return v, f                                       # an open painted patch: leave it for Blender


DECIMATE = """
import bpy, numpy as np, sys
src, dst, target = sys.argv[-3], sys.argv[-2], int(sys.argv[-1])
d = np.load(src); v, f, m = d['v'], d['f'], d['m']
me = bpy.data.meshes.new('m'); me.from_pydata(v.tolist(), [], f.tolist())
for i in range(int(m.max()) + 1): me.materials.append(bpy.data.materials.new(str(i)))
me.polygons.foreach_set('material_index', m)
ob = bpy.data.objects.new('o', me); bpy.context.scene.collection.objects.link(ob)
mod = ob.modifiers.new('d', 'DECIMATE'); mod.ratio = min(1, target / len(f)); mod.use_collapse_triangulate = True
e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles(); t = e.loop_triangles
V = np.empty(len(e.vertices) * 3); e.vertices.foreach_get('co', V)
F = np.empty(len(t) * 3, np.int32); t.foreach_get('vertices', F)
M = np.empty(len(t), np.int32); t.foreach_get('material_index', M)
np.savez(dst, v=V.reshape(-1, 3), f=F.reshape(-1, 3), m=M)
"""


def decimate(parts, target, weld):
    """Quadric collapse over the whole model at once, so detail goes where the shape needs it."""
    vs, fs, ms, n = [], [], [], 0
    for i, (v, f, _, _) in enumerate(parts):
        vs.append(v); fs.append(f + n); ms.append(np.full(len(f), i)); n += len(v)
    v, f, m = np.concatenate(vs), np.concatenate(fs), np.concatenate(ms)
    part = np.zeros(len(v)) if weld else np.concatenate([np.full(len(x), i) for i, x in enumerate(vs)])
    v, inv = np.unique(np.column_stack([np.round(v, 3), part]), axis=0, return_inverse=True)
    v = v[:, :3]
    f = inv.reshape(-1)[f]
    ok = (f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 2] != f[:, 0])
    with tempfile.TemporaryDirectory() as t:
        np.savez(f'{t}/in.npz', v=v, f=f[ok], m=m[ok]); pathlib.Path(f'{t}/d.py').write_text(DECIMATE)
        r = subprocess.run([BLENDER, '-b', '--factory-startup', '-t', '2', '--python-exit-code', '1', '--python', f'{t}/d.py', '--', f'{t}/in.npz', f'{t}/out.npz', str(target)],
                           capture_output=True, text=True)
        if r.returncode: sys.exit(r.stdout[-800:] + r.stderr[-800:])
        with np.load(f'{t}/out.npz') as d: v, f, m = d['v'], d['f'], d['m']
    return [(*tidy(v, f[m == i]), c, e) for i, (_, _, c, e) in enumerate(parts) if (m == i).any()]


def fit(parts, target, weld=False):
    """Under `target` triangles, losing as little shape as possible."""
    tol = 0.01
    while tol < 0.16:
        done = [(*simplify(v, f, tol), c, e) for v, f, c, e in parts]
        if sum(len(p[1]) for p in done) <= target:
            return [p for p in done if len(p[1])], f'tol {tol:.3f}'
        tol *= 1.6
    return decimate(parts, target, weld), 'blender'


# ---------------------------------------------------------------- thumbnail

def corner_normals(v, f, crease=38):
    """A normal per triangle corner, averaged over neighbours that meet at less than `crease` degrees."""
    n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    u = n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
    corner = f.reshape(-1); order = np.argsort(corner, kind='stable'); out = np.empty((len(corner), 3))
    for g in np.split(order, np.flatnonzero(np.diff(corner[order])) + 1):
        t = g // 3; near = u[t] @ u[t].T > np.cos(np.radians(crease))
        out[g] = near @ n[t]
    return (out / np.maximum(np.linalg.norm(out, axis=1, keepdims=True), 1e-12)).reshape(-1, 3, 3)


def thumbnail(parts, path, size=480, ss=2):
    """A small z-buffer renderer, so thumbnails need no browser. From the front right; flat things from higher up."""
    n = size * ss
    span = np.ptp(np.concatenate([p[0] for p in parts]), axis=0)
    az, el = np.radians((-78, 58) if span[2] < 0.2 * span[:2].max() else (-62, 22))
    fwd = -np.array([np.cos(el) * np.cos(az), np.cos(el) * np.sin(az), np.sin(el)])
    right = np.cross(fwd, [0, 0, 1]); right /= np.linalg.norm(right)
    up = np.cross(right, fwd)
    cam = np.stack([right, up, fwd])
    allv = np.concatenate([p[0] for p in parts]) @ cam.T
    lo, hi = allv[:, :2].min(0), allv[:, :2].max(0)
    k = n * 0.86 / (hi - lo).max(); mid = (lo + hi) / 2
    img = np.zeros((n, n, 4), np.float32); zb = np.full((n, n), np.inf)
    key, rim = np.array([-0.35, 0.75, -0.65]), np.array([0.9, 0.1, -0.2])
    key, rim = key / np.linalg.norm(key), rim / np.linalg.norm(rim)
    for v, f, c, _ in parts:
        rgb = np.array([int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)]) ** 2.2
        q = v @ cam.T
        x, y, z = (q[:, 0] - mid[0]) * k + n / 2, n / 2 - (q[:, 1] - mid[1]) * k, q[:, 2]
        nn = corner_normals(v, f) @ cam.T
        lum = 0.22 + 0.85 * np.clip(nn @ key, 0, 1) + 0.18 * np.clip(nn @ rim, 0, 1)
        front = np.cross(q[f[:, 1]] - q[f[:, 0]], q[f[:, 2]] - q[f[:, 0]])[:, 2] > 0      # this camera frame is left-handed
        for t, (i, j, l) in enumerate(f):
            x0, x1 = max(int(min(x[i], x[j], x[l])), 0), min(int(max(x[i], x[j], x[l])) + 2, n)
            y0, y1 = max(int(min(y[i], y[j], y[l])), 0), min(int(max(y[i], y[j], y[l])) + 2, n)
            det = (y[j] - y[l]) * (x[i] - x[l]) + (x[l] - x[j]) * (y[i] - y[l])
            if not front[t] or x0 >= x1 or y0 >= y1 or abs(det) < 1e-9: continue
            gx, gy = np.arange(x0, x1) + 0.5, (np.arange(y0, y1) + 0.5)[:, None]
            w0 = ((y[j] - y[l]) * (gx - x[l]) + (x[l] - x[j]) * (gy - y[l])) / det
            w1 = ((y[l] - y[i]) * (gx - x[l]) + (x[i] - x[l]) * (gy - y[l])) / det
            w2 = 1 - w0 - w1
            zz = w0 * z[i] + w1 * z[j] + w2 * z[l]
            hit = (w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6) & (zz < zb[y0:y1, x0:x1])
            zb[y0:y1, x0:x1][hit] = zz[hit]
            l3 = (w0 * lum[t, 0] + w1 * lum[t, 1] + w2 * lum[t, 2])[hit][:, None]
            img[y0:y1, x0:x1][hit] = np.concatenate([np.clip(rgb * l3, 0, 1), np.ones_like(l3)], 1)
    s = img.reshape(size, ss, size, ss, 4).mean((1, 3))
    s[..., :3] = (s[..., :3] / np.maximum(s[..., 3:], 1e-6)) ** (1 / 2.2)
    Image.fromarray((s * 255).round().astype(np.uint8), 'RGBA').save(path, quality=82, method=6)


# ---------------------------------------------------------------- write

def pad(b):
    return b + b'\0' * (-len(b) % 4)


def bake(slug):
    parts, how = fit(RECIPES[slug](), DETAIL.get(slug, TARGET), slug in WELD)
    allv = np.concatenate([p[0] for p in parts])
    lo, hi = allv.min(0), allv.max(0)
    shift = np.array([(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]])
    parts = [(v - shift, f, c, e) for v, f, c, e in parts]
    lo, hi = lo - shift, hi - shift
    step = float((hi - lo).max() / 65535)
    blob, table = b'', []
    for v, f, c, e in parts:
        assert len(v) < 65536, slug
        q = np.clip(np.round((v - lo) / step), 0, 65535).astype('<u2')
        row = {'color': c, 'v': len(blob), 'vn': len(v)}
        blob += pad(q.tobytes())
        row |= {'f': len(blob), 'fn': len(f)}
        blob += pad(f.astype('<u2').tobytes())
        if any(e): row['explode'] = [round(float(x), 1) for x in e]
        table.append(row)
    (OUT / f'{slug}.bin').write_bytes(blob)
    thumbnail(parts, OUT / f'{slug}.webp')
    tris = sum(len(p[1]) for p in parts)
    print(f'{slug:24} {len(parts):3} parts {tris:6} tris  {how:9}  {len(blob) // 1024:4} KB  '
          + ' x '.join(f'{x:.0f}' for x in hi - lo) + ' mm', flush=True)
    return {'size': [round(float(x), 1) for x in hi - lo], 'lo': [round(float(x), 5) for x in lo], 'step': step, 'parts': table}


if __name__ == '__main__':
    want = sys.argv[1:] or list(RECIPES)
    if bad := set(want) - set(RECIPES):
        sys.exit(f'unknown: {", ".join(sorted(bad))}. Known: {", ".join(RECIPES)}')
    OUT.mkdir(parents=True, exist_ok=True)
    index = json.loads(INDEX.read_text()) if INDEX.exists() else {}
    with multiprocessing.Pool(max(1, min(5, (os.cpu_count() or 2) // 2))) as pool:
        index |= dict(zip(want, pool.map(bake, want, chunksize=1)))
    INDEX.write_text(json.dumps({k: index[k] for k in RECIPES if k in index}, separators=(',', ':')) + '\n')
