"""Bakes the 3D models on /workshop/ from the print projects in ~/_art.

    ~/_art/logo_roller/.venv/bin/python -I scripts/bake-workshop.py            # everything
    ~/_art/logo_roller/.venv/bin/python -I scripts/bake-workshop.py coit-tower # one model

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
CREWS = ('curb-club', 'the-block', 'boom-bap', 'blacktop', 'homegirls')
WELD = set(CREWS)     # painted patches that must stay joined to their neighbours
DETAIL = {'nesting-dudes': 14000, 'nesting-dudes-human': 18000, 'rub-club': 30000, 'super-cable-clamp': 14000, 'posca-rack-v': TARGET, 'posca-rack': 26000, 'posca-knuckles-v1': 26000, 'posca-knuckles': 48000,
          **dict.fromkeys(CREWS, 36000), 'boom-bap': 60000, 'transamerica': 16000, 'coit-tower': 16000, 'muscatine-water-tower': 18000, 'fib-dot-plate': 16000, 'bings-sign-case': TARGET, 'bings-sign': 24000, 'happy-hallowbings': 16000}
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
class Bought(str):
    """The colour of something that came from a shop, not off the printer: a lighter, a light, a magnet."""


def from_payload(folder, colors, skip=(), only=None, refs=False, pose=None, explode=None, page='preview.html'):
    out = []
    for p in payload(folder, page)['parts']:
        k = p['key']
        if (only and k not in only) or k in skip or p.get('test') or (p.get('ref') and not refs):
            continue
        v, f = decode(p['mesh'])
        v = put(v, p['poses'][pose] if pose else p['asm'])
        ex = explode(k) if explode else p.get('explode') or (0, 0, 0)
        c = colors(k, p) if callable(colors) else colors
        out.append((v, f, Bought(c) if p.get('ref') or p.get('ghost') else c, ex))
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


def outfit(pack, a, b):
    """One finished rubbing: three plates, head to toe, drawing side up."""
    out, y = [], 0
    rows = payload('rub_club')['mix']
    for row, c in zip(rows[::-1], (a, b, a)):
        v, f = stl('rub_club', f"rub_club_{next(p['key'] for p in row if p['pack'] == pack)}")
        v = v - [(v[:, 0].min() + v[:, 0].max()) / 2, v[:, 1].min() - y, v[:, 2].min()]
        out.append((v, f, c, (0, 0, 0))); y = v[:, 1].max() + 1.5
    return out


def row(*parts, gap=8):
    """Separate pieces side by side on the bed."""
    out, x = [], 0
    for (v, f), c in parts:
        v = v - [v[:, 0].min() - x, (v[:, 1].min() + v[:, 1].max()) / 2, v[:, 2].min()]
        out.append((v, f, c, (0, 0, 0))); x = v[:, 0].max() + gap
    return out


def bings(folder='.', body='#7c5cff', lid='#a994ff'):
    d = payload(f'bings_cigarettes/{folder}')
    v, f = decode(d['cap'])                           # stored upside down, as it was modelled
    return [(*decode(d['base']), body, (0, 0, 0)), (v * [1, -1, -1] + [0, 0, d['spec']['total_h']], f, lid, (0, 0, 42))]


def clamshell(folder, tray, cover, degrees=0):
    """The two-shell cases, the lid swung open about its own hinge line."""
    d = payload(f'bings_cigarettes/{folder}'); s = d['spec']
    v, f = decode(d['cover'])
    if degrees:
        t = np.radians(-degrees); at = np.array([0, s['y_a'], s['z_a']])
        v = (v - at) @ np.array([[1, 0, 0], [0, np.cos(t), -np.sin(t)], [0, np.sin(t), np.cos(t)]]).T + at
    return [(*decode(d['tray']), tray, (0, 0, 0)), (v, f, cover, (0, 0, 0) if degrees else (0, 0, 40))]


def bali(folder, page, handle, body):
    c = BALI | {'holder': body, 'trigger': body, 'magnet_left': '#c9ccd3', 'magnet_right': '#c9ccd3'}
    return from_payload(f'balisong_lighter/{folder}', lambda k, p: c.get(k, handle), refs=True, page=page)


def turned(parts, deg):
    c, s = np.cos(np.radians(deg)), np.sin(np.radians(deg)); r = np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
    return [(v @ r.T, f, col, tuple(r @ np.array(e, float))) for v, f, col, e in parts]


def surf():
    m = payload('pocket_break')['meshes']
    row = [('wave_0_foam', '#dff3f5'), ('wave_1_barrel', '#58b7c9'), ('wave_2_pocket', '#3c9fb8'), ('wave_3_shoulder', '#2b86a3')]
    out = [(*decode(m[k]), c, ((1.5 - i) * 34, 0, 0)) for i, (k, c) in enumerate(row)]
    return out


def posca():
    return row((stl('posca_rack', 'posca_rack_module1_0-8-2-1'), '#f4f1e8'), (stl('posca_rack', 'posca_rack_module2_15-0-0-0'), '#ffd23f'))


def posca_rail():
    """The wall rail with a clip and a pen in each place, lying on its back: the bed stands in for the wall."""
    s = (ART / 'posca_rack/rail/index.html').read_text(); i = s.index('{', s.index('const DATA='))
    d = json.JSONDecoder().raw_decode(s[i:])[0]; t = np.radians(d['tilt'])
    lean = np.array([[1, 0, 0], [0, np.cos(t), -np.sin(t)], [0, np.sin(t), np.cos(t)]])
    def part(name, x):
        v, f = decode(d['parts'][name])
        return (v[:, [0, 2, 1]] + [x, 0, -d['wall']]) @ lean.T, f[:, ::-1]
    def turn(r0, y0, y1, r1, x, z):                    # a cylinder along the pen, its far end softened
        m = trimesh.creation.revolve([(0, y0), (r0, y0), (r1, y1 - 1.5), (r1 - 1.5, y1), (0, y1)], sections=40)
        v = np.asarray(m.vertices)
        return (np.column_stack([v[:, 0], v[:, 2], -v[:, 1]]) + [x, 0, z]) @ lean.T, np.asarray(m.faces)
    out, x = [(*part('rail_200', 0), '#f4f1e8', (0, 0, 0))], 2.5
    inks = ['#e4002b', '#ffd400', '#0077d9', '#ff7a00', '#00a651', '#e6007e', '#00b5c8', '#5b2d9e']
    for k, ink in zip(['17K', '8K', '5M', '5M', '5M', '3M', '3M', '3M'], inks):
        c = d['parts'][f'clip_{k}']; at = x + c['pitch'] / 2; x += c['pitch']
        cap = c['l'] * 0.36; z = c['y'] - d['wall']; up = lambda h: tuple(lean @ [0, 0, h])
        out.append((*part(f'clip_{k}', at), '#ffd23f', up(26)))
        out.append((*turn(c['b'] / 2, d['H'] - c['l'] + cap, d['H'], c['b'] / 2, at, z), Bought('#1f1e23'), up(62)))
        out.append((*turn(c['c'] / 2, d['H'], d['H'] + cap, c['c'] / 2, at, z), Bought(ink), up(62)))
    return out


def knuckles(folder='.', folded=False):
    parts = [p for p in payload(f'posca_knuckles/{folder}')['parts'] if not p.get('fit') and not (folded and p.get('ref'))]
    return [(put(v, p['fold' if folded else 'asm']), f, Bought(p['color']) if p.get('ref') else p['color'],
             (0, 0, 0) if folded else p.get('explode') or (0, 0, 0)) for p in parts for v, f in [decode(p['mesh'])]]


def surfer():
    m = payload('pocket_break')['meshes']
    return row((decode(m['rider']), '#ffb38a'), (decode(m['board']), '#ffe066'))


one = lambda folder, name, color: lambda: [(*stl(folder, name), color, (0, 0, 0))]
crew = lambda name, shades=(): lambda: lineup(f'nesting_crews/{name}', None, painted=True, shades=shades)
kit = lambda name, color: one('3d/utilities/stl', name, color)
BALI = {'holder': '#6fd3b2', 'latch': '#d8453a', 'trigger': '#6fd3b2', 'grip': '#2f2f35', 'spring': '#d8453a',
        'lighter': '#f4f4f0', 'hood': '#2c2c30', 'lever': '#d8453a', 'pin_left': '#d8453a', 'pin_right': '#d8453a'}
INKY = {'bezel': '#f0ede4', 'lid': '#ff8a5b', 'stand': '#ff8a5b', 'pcb': '#1f6b4a', 'glass': '#d9dcd2', 'parts': '#2a2a2e'}
DUDES = ['#ff8f7a', '#ffd166', '#7fd1ae', '#7db4f0', '#c4a1f0']
CLAY = ['#f3eee2', '#ffcf5c', '#ff9d76', '#8fd0c0', '#a9b6f5']
LED = '#ffe9a8'         # the colour that marks the bought light; the page switches it on
# How far up from the lens the plastic glows, mm, and where the windows are if there are any.
LIGHTS = {'coit-tower': (34, 114), 'transamerica': (46, None), 'muscatine-water-tower': (26, None)}
sign = lambda folder: from_payload(folder, lambda k, p: {'headband': '#4a4a55', 'magnets': '#c9ccd3'}.get(k, p['color']),
                                   skip={'fit_black', 'fit_yellow', 'fit_coil'}, refs=True)
tower = lambda body, cap: lambda k, p: {'tower': body, 'cap': cap, 'roof': cap}.get(k, LED)

def tack():
    """The ghost on the bed, and the pin it goes on stood on its head beside it, so nothing starts in mid-air."""
    tint = {'ghost': '#f4f2ea', 'pin': '#cfe3ee', 'needle': '#a9afb8', 'paint': '#1b1a1c'}
    ps = {p['key']: p for p in payload('ghost_tack')['parts'] if p['key'] in tint}
    mesh = {k: decode(p['mesh']) for k, p in ps.items()}
    # the paint is a 0.06 mm skin, less than simplify() is allowed to move things: sweep it forward into a 0.4 mm slab
    v, f = mesh['paint']
    skin = m3.Manifold(m3.Mesh(vert_properties=v.astype(np.float32), tri_verts=f.astype(np.uint32)))
    slab = m3.Manifold.batch_boolean([skin.translate((0, -0.04 * i, 0)) for i in range(9)], m3.OpType.Add).to_mesh()
    mesh['paint'] = np.asarray(slab.vert_properties)[:, :3].astype(float), np.asarray(slab.tri_verts).astype(np.int64)
    top = mesh['pin'][0][:, 2].max()
    flip = lambda v: v * (1, -1, -1) + (24, 0, top)
    return [(flip(v) if k in ('pin', 'needle') else v, f, Bought(tint[k]) if k != 'ghost' else tint[k], (0, 0, 0))
            for k, (v, f) in mesh.items()]


RECIPES = {
    'nesting-dudes': lambda: lineup('nesting_dudes', DUDES),
    'nesting-dudes-human': lambda: lineup('nesting_dudes_human', CLAY),
    'nesting-dudes-human-v3': lambda: lineup('nesting_dudes_human/v3', CLAY),
    'nesting-dudes-human-v2': lambda: lineup('nesting_dudes_human/v2', CLAY),
    'nesting-dudes-human-v1': lambda: lineup('nesting_dudes_human/v1', CLAY),
    'curb-club': crew('skate', shades=(3, 4)),
    'the-block': crew('block'),
    'boom-bap': crew('boombap'),
    'blacktop': crew('hoops'),
    'homegirls': crew('homegirls'),
    'pocket-break': surf,
    'pocket-break-surfer': surfer,
    'rub-club': lambda: outfit('set', '#ff7eb6', '#fff3f7'),
    'rub-club-spooky': lambda: outfit('spooky', '#9b7bff', '#ffb347'),
    'rub-club-sea': lambda: outfit('sea', '#5fc9d8', '#fff3f7'),
    'rub-club-road': lambda: outfit('road', '#ffd23f', '#ff8f7a'),
    'rub-club-city': lambda: outfit('city', '#ff7a5c', '#ffe9c9'),
    'rub-club-frame': lambda: row((stl('rub_club', 'rub_club_tray'), '#ff7eb6'), (stl('rub_club', 'rub_club_lid'), '#fff3f7')),
    'matchbook-press': lambda: from_payload(
        'matchbook_press', lambda k, p: p['color'], skip={'stamp_line', 'shim'} | {f'ink_{a}_{i}' for a in ('tray', 'lid', 'felt') for i in (1, 2, 3)}),
    'super-cable-clamp': lambda: [(*stl('super_cable_clamp', 'super_cable_clamp_all'), '#c9b2f2', (0, 0, 0))],
    'super-cable-clamp-v1': lambda: turned(one('super_cable_clamp/v1', 'super_cable_clamp', '#c9b2f2')(), -90),
    'posca-rack': posca_rail,
    'posca-rack-v2': posca,
    'posca-rack-v1': lambda: turned(one('posca_rack/v1', 'posca_rack_rack', '#ffd23f')(), 180),
    'posca-knuckles': knuckles,
    'posca-knuckles-folded': lambda: turned(knuckles(folded=True), 180),
    'posca-knuckles-v1': lambda: knuckles('v1_fixed'),
    'inky-frame-case': lambda: from_payload('inky_frame_case', lambda k, p: INKY[k]),
    'fib-dot-plate': lambda: from_payload('fib_dot_plate', '#f2f2ee', only={'plate'}),
    'bings-cigarettes': bings,
    'bings-cigarettes-v7': lambda: bings('v7_collar', '#4f8df5', '#8fb8ff'),
    'bings-cigarettes-v6': lambda: bings('v6_ramp', '#2fa98c', '#7fd8c0'),
    'bings-cigarettes-v5': lambda: bings('v5_hardlock', '#c8463c', '#ee8a7f'),
    'bings-cigarettes-v4': lambda: bings('v4_hem', '#e08a2e', '#ffc27a'),
    'bings-cigarettes-v3': lambda: bings('v3_ridge', '#c9b037', '#f1de7f'),
    'bings-cigarettes-v1': lambda: bings('v1_telescoping', '#5a5d68', '#9a9daa'),
    'bings-lounge-case': lambda: clamshell('lounge_case', '#2f6f5e', '#d2ab55', degrees=115),
    'bings-sign-case': lambda: clamshell('sign_case', '#3b2a52', '#ff8c1a'),
    'balisong-lighter': lambda: bali('.', 'preview.html', '#d2ab55', '#6fd3b2'),
    'balisong-lighter-mini': lambda: bali('.', 'preview_mini.html', '#d2ab55', '#6fd3b2'),
    'balisong-lighter-v1': lambda: bali('v1', 'preview.html', '#b98a5a', '#5fb4f0'),
    'balisong-lighter-v1-mini': lambda: bali('v1', 'preview_mini.html', '#b98a5a', '#5fb4f0'),
    'balisong-sfog': lambda: bali('sfog', 'preview.html', '#ff7a2f', '#34343d'),
    'balisong-sfog-v2': lambda: bali('sfog/v2', 'preview.html', '#f1e9d8', '#ff7a2f'),
    'balisong-sfog-v1': lambda: bali('sfog/v1', 'preview.html', '#c8463c', '#d2ab55'),
    'earring-case': lambda: turned(from_payload('earring_case', lambda k, p: '#e9dcc3' if k == 'page' else '#8c4f3d' if 'shell' in k else '#c8a15a',
                                         pose='open', explode=lambda k: {'page': (0, 0, 60)}.get(k, (0, 0, 0))), 65),
    'transamerica': lambda: from_payload('transamerica_ornament', tower('#f1efe6', '#ffb347'), refs=True),
    'transamerica-v1': lambda: from_payload('transamerica_ornament/v1', tower('#e3ddcd', '#8c8f98')),
    'coit-tower': lambda: from_payload('coit_tower_ornament', tower('#efe6d2', '#e07a5f'), refs=True),
    'muscatine-water-tower': lambda: from_payload('muscatine_iowa_watertower', tower('#e8eef2', '#5fa8d3'), refs=True),
    'bings-sign': lambda: sign('bings_sign/headband'),
    'bings-sign-magnet': lambda: sign('bings_sign'),
    'happy-hallowbings': lambda: [(*stl('happy_hallowbings', 'happy_hallowbings_sign'), '#ff8c1a', (0, 0, 0))],
    'xolp-magnets': lambda: from_payload('xolpmagnets', lambda k, p: '#ff4d7e' if k == 'heart' else '#c9ccd3', skip={'stamp'}, refs=True,
                                         explode=lambda k: (0, 0, -14) if k == 'magnet' else (0, 0, 14)),
    'xolp-stamp': lambda: from_payload('xolpmagnets', '#c4a1f0', only={'stamp'}),
    'ghost-tack': tack,
    'parts-kit': kit('hinge_pip', '#34d399'),
    'parts-kit-living-hinge': kit('hinge_living', '#5fb4f0'),
    'parts-kit-pin-hinge': kit('hinge_pin', '#ffd166'),
    'parts-kit-snap-hook': kit('snap_hook', '#ff7a45'),
    'parts-kit-dovetail': kit('dovetail', '#c4a1f0'),
    'parts-kit-bayonet': kit('bayonet', '#ff7eb6'),
    'parts-kit-thread': kit('thread', '#d6a24a'),
    'parts-kit-fasteners': kit('fasteners', '#9aa3b2'),
    'parts-kit-coupon': kit('calibration', '#efe9da'),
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
    parts, how = fit(RECIPES[slug](), next((n for k, n in DETAIL.items() if slug.startswith(k)), TARGET), slug in WELD)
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
        row = {'color': str(c), 'v': len(blob), 'vn': len(v)}
        blob += pad(q.tobytes())
        row |= {'f': len(blob), 'fn': len(f)}
        blob += pad(f.astype('<u2').tobytes())
        if any(e): row['explode'] = [round(float(x), 1) for x in e]
        if isinstance(c, Bought): row['bought'] = True
        if slug in LIGHTS and c == LED:
            row['led'] = True; lens = float(v[:, 2].max()) - 5
        table.append(row)
    (OUT / f'{slug}.bin').write_bytes(blob)
    thumbnail(parts, OUT / f'{slug}.webp')
    tris = sum(len(p[1]) for p in parts)
    print(f'{slug:24} {len(parts):3} parts {tris:6} tris  {how:9}  {len(blob) // 1024:4} KB  '
          + ' x '.join(f'{x:.0f}' for x in hi - lo) + ' mm', flush=True)
    out = {'size': [round(float(x), 1) for x in hi - lo], 'lo': [round(float(x), 5) for x in lo], 'step': step, 'parts': table}
    printed = max(float(v[:, 2].max()) for v, _, c, _ in parts if not isinstance(c, Bought))
    if printed < hi[2] - 0.1: out['printed'] = round(printed, 1)
    if slug in LIGHTS:
        reach, windows = LIGHTS[slug]
        out['light'] = {'lens': round(lens, 1), 'reach': reach} | ({'windows': windows} if windows else {})
    return out


if __name__ == '__main__':
    want = sys.argv[1:] or list(RECIPES)
    if bad := set(want) - set(RECIPES):
        sys.exit(f'unknown: {", ".join(sorted(bad))}. Known: {", ".join(RECIPES)}')
    OUT.mkdir(parents=True, exist_ok=True)
    index = json.loads(INDEX.read_text()) if INDEX.exists() else {}
    with multiprocessing.Pool(max(1, min(5, (os.cpu_count() or 2) // 2))) as pool:
        index |= dict(zip(want, pool.map(bake, want, chunksize=1)))
    INDEX.write_text(json.dumps({k: index[k] for k in RECIPES if k in index}, separators=(',', ':')) + '\n')
