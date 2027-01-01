"""Builds and photographs the StamConnect table with Blender's Cycles renderer.
   python3 scene.py <pass> <pixels across the full frame> <samples>
   Passes: preview, floor, light (the floor with nothing on it), chairs, chairmask, table, detail, objects, objectmask. build.sh runs them all."""
import bpy, bmesh, json, math, random, sys
from mathutils import Vector, Matrix
PASS, WIDTH, SPP = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
OUT, LAND = "/tmp/scene/out/", "/tmp/scene/land.json"
random.seed(7)
TOP = .74            # height of the tabletop
SEATS = dict(organisations=-90, events=-45, resources=0, services=45, invitation=90, people=135, families=180, peers=225)

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
groups = {k: bpy.data.collections.new(k) for k in ("floor", "table", "chairs", "objects")}
for c in groups.values(): S.collection.children.link(c)

def srgb(h):
    v = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v] + [1]

def material(name, colour, rough=.6, kind="plain", scale=1.0, sheen=0, spec=.4, vary=.12, bump=.15):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    b.inputs["Roughness"].default_value = rough
    b.inputs["Specular IOR Level"].default_value = spec
    b.inputs["Sheen Weight"].default_value = sheen
    b.inputs["Sheen Roughness"].default_value = .4
    c = srgb(colour)
    co = n.new("ShaderNodeTexCoord")
    def noise(s, detail=6, r=.6):
        t = n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = s; t.inputs["Detail"].default_value = detail; t.inputs["Roughness"].default_value = r
        l.new(co.outputs["Object"], t.inputs["Vector"]); return t.outputs["Fac"]
    def maths(op, a, b_=None, v=None):
        t = n.new("ShaderNodeMath"); t.operation = op; l.new(a, t.inputs[0])
        if b_ is not None: l.new(b_, t.inputs[1])
        if v is not None: t.inputs[1].default_value = v
        return t.outputs[0]
    broad = noise({"cloth": 9, "boucle": 60, "stone": 1.6, "lino": 5}.get(kind, 8) * scale)
    ramp = n.new("ShaderNodeValToRGB"); l.new(broad, ramp.inputs[0])
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = .3, .72
    ramp.color_ramp.elements[0].color = [x * (1 - vary) for x in c[:3]] + [1]
    ramp.color_ramp.elements[1].color = [min(1, x * (1 + vary * .7)) for x in c[:3]] + [1]
    colour_out, height = ramp.outputs[0], broad
    if kind == "cloth":
        waves = []
        for axis in "XY":
            w = n.new("ShaderNodeTexWave"); w.bands_direction = axis; w.inputs["Scale"].default_value = 95 * scale
            w.inputs["Distortion"].default_value = 1.2; w.inputs["Detail"].default_value = 1; w.inputs["Detail Scale"].default_value = 4
            l.new(co.outputs["Object"], w.inputs["Vector"]); waves.append(w.outputs["Fac"])
        weave = maths("MULTIPLY", waves[0], waves[1])
        height = maths("ADD", weave, maths("MULTIPLY", noise(420, 2), v=.6))
        mix = n.new("ShaderNodeMixRGB"); mix.blend_type = "MULTIPLY"; mix.inputs[0].default_value = .5
        r2 = n.new("ShaderNodeValToRGB"); l.new(height, r2.inputs[0]); r2.color_ramp.elements[0].color = (.5, .5, .5, 1)
        l.new(colour_out, mix.inputs[1]); l.new(r2.outputs[0], mix.inputs[2]); colour_out = mix.outputs[0]
    if kind == "boucle":
        v = n.new("ShaderNodeTexVoronoi"); v.inputs["Scale"].default_value = 130 * scale; l.new(co.outputs["Object"], v.inputs["Vector"])
        height = maths("SUBTRACT", noise(160, 3), v.outputs["Distance"])
    if kind in ("stone", "lino"):
        height = maths("ADD", maths("MULTIPLY", noise(7, 8, .65), v=.7), maths("MULTIPLY", noise(260, 3), v=.16))
    l.new(colour_out, b.inputs["Base Color"])
    bp = n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump
    bp.inputs["Distance"].default_value = {"cloth": .0025, "boucle": .007, "stone": .003, "lino": .0006}.get(kind, .001)
    l.new(height, bp.inputs["Height"]); l.new(bp.outputs[0], b.inputs["Normal"])
    return m

def put(name, verts, faces, mat, group, matrix=Matrix(), smooth=True, sub=0, bevel=0):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); groups[group].objects.link(o); me.materials.append(mat); o.matrix_world = matrix
    if bevel:
        b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = 4; b.limit_method = "ANGLE"
    if sub: o.modifiers.new("s", "SUBSURF").render_levels = sub
    for p in me.polygons: p.use_smooth = smooth
    return o

def loft(rings, closed=True, caps=True):
    k = len(rings[0]); v = [p for r in rings for p in r]; f = []
    for i in range(len(rings) - 1):
        for j in range(k if closed else k - 1):
            a, b = i * k + j, i * k + (j + 1) % k
            f.append((a, b, b + k, a + k))
    if caps: f += [tuple(range(k))[::-1], tuple((len(rings) - 1) * k + j for j in range(k))]
    return v, f

def sell(w, d, e, a, k=1):       # a soft-cornered square, the plan of most seats
    c, s = math.cos(a), math.sin(a)
    return k * w * math.copysign(abs(c) ** (2 / e), c), k * d * math.copysign(abs(s) ** (2 / e), s)

def cushion(w, d, e, z, h, mat, M, group="chairs", dome=.014, taper=0):
    N = 72; rings = []
    prof = [(.9, 0), (.975, .12), (1, .42), (.985, .74), (.94, .93), (.86, 1), (.66, 1.0), (.36, 1.0), (.06, 1.0)]
    for k, t in prof:
        r = []
        for i in range(N):
            x, y = sell(w, d, e, 2 * math.pi * i / N, k); x *= 1 + taper * y / d
            r.append((x, y, z + h * t + dome * max(0, 1 - k ** 2) * 1.4 - (.006 if k < .5 else 0)))
        rings.append(r)
    v, f = loft(rings); put("seat", v, f, mat, group, M, sub=1)
    # a stitched seam just inside the edge
    seam = [Vector((*[c * 1.0 for c in sell(w, d, e, 2 * math.pi * i / 96, .955)], z + h * .9)) for i in range(96)]
    for p in seam: p.x *= 1 + taper * p.y / d
    tube(seam, .0032, mat, M, group, True)

def tube(points, r, mat, M, group="chairs", closed=False, flat=1.0, n=10):
    P = [Vector(p) for p in points]; rings = []
    for i, p in enumerate(P):
        a = P[i - 1] if (i or closed) else p; b = P[(i + 1) % len(P)] if (i < len(P) - 1 or closed) else p
        t = (b - a).normalized(); up = Vector((0, 0, 1)) if abs(t.z) < .95 else Vector((1, 0, 0))
        s = t.cross(up).normalized(); u = s.cross(t)
        rings.append([tuple(p + s * r * math.cos(q) + u * r * flat * math.sin(q)) for q in [2 * math.pi * j / n for j in range(n)]])
    if closed: rings.append(rings[0])
    v, f = loft(rings, caps=not closed); return put("tube", v, f, mat, group, M, sub=1)

def back(w, d, e, spread, z0, z1, thick, lean, mat, M, soft=.5, drop=0, group="chairs"):
    """An upholstered or moulded back that wraps the rear of the seat. spread is in degrees each side."""
    N = 46; rings = []
    for i in range(N + 1):
        t = i / N * 2 - 1; a = math.radians(90 + spread * t)
        x, y = sell(w, d, e, a); ln = math.hypot(x, y); nx, ny = x / ln, y / ln
        end = 1 - max(0, (abs(t) - .9) / .1) ** 2 * .55
        top = z1 - drop * abs(t) ** 2.2; th = thick * end; sect = []
        K = 20
        for j in range(K):
            q = 2 * math.pi * j / K; c, s = math.cos(q), math.sin(q)
            u = math.copysign(abs(c) ** soft, c) * th / 2; v = math.copysign(abs(s) ** soft, s)
            h = (v + 1) / 2; out = u + lean * h * (1 - .3 * abs(t))
            sect.append((x + nx * out, y + ny * out, z0 + (top - z0) * h))
        rings.append(sect)
    v, f = loft(rings); put("back", v, f, mat, group, M, sub=1)

def legs(w, d, z, mat, M, r=.012, splay=.03, k=.82):
    for sx in (-1, 1):
        for sy in (-1, 1): tube([(sx * w * k, sy * d * k, z), (sx * (w * k + splay), sy * (d * k + splay), .005)], r, mat, M)

def box(w, d, h, z, mat, M, group="objects", bevel=.002, x=0, y=0, r=0):
    R = M @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(r), 4, "Z")
    v = [(sx * w / 2, sy * d / 2, sz * h) for sz in (0, 1) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    return put("box", v, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], mat, group, R, smooth=True, bevel=bevel)

def turned(profile, mat, M, group="objects", n=72):
    v, f = loft([[(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for i in range(n)] for r, z in profile])
    return put("turned", v, f, mat, group, M, sub=1)

# ---------------------------------------------------------------- colours
ivory, cream, sage, deep, navy, clay, gold, sand, ink = "#ece5d6", "#dfd6c3", "#8fa08f", "#2f5145", "#1c2b40", "#a27462", "#c9ab72", "#c4b399", "#171d26"
cloth = {k: material("cloth-" + k, c, .9, "cloth", sheen=.25, vary=.1, bump=.6) for k, c in dict(ivory=ivory, sage="#869a88", deep=deep, navy=navy, clay=clay, sand=sand, mist="#a9b4b3").items()}
boucle = material("boucle", "#d2bd92", .95, "boucle", sheen=.35, vary=.16, bump=.9)
metal = material("legs", "#23262a", .45)
ash = material("ash", "#cdbb9d", .55, vary=.07)
paper = material("paper", "#f3eee2", .8, vary=.03)
cards = {k: material("card-" + k, c, .62, vary=.04) for k, c in dict(navy=navy, sage="#9fb0a0", clay=clay, gold=gold, deep=deep, cream=cream, line="#b9b2a3", ink=ink).items()}
china = material("china", "#eee8dc", .28, spec=.5, vary=.03); glaze = material("glaze", "#5f7a70", .3, spec=.5, vary=.08); glaze2 = material("glaze2", "#a86f55", .32, spec=.5, vary=.08)
coffee = material("coffee", "#2a170d", .12, spec=.5, vary=.2); tea = material("tea", "#7a4518", .1, spec=.5, vary=.1)

# ---------------------------------------------------------------- the room and the table
floor = material("floor", "#efeadc", .78, "stone", vary=.045, bump=.16)
put("floor", [(-14, -14, 0), (14, -14, 0), (14, 14, 0), (-14, 14, 0)], [(0, 1, 2, 3)], floor, "floor")
sea = material("sea", "#62796c", .58, "lino", vary=.07, bump=.25, spec=.35)
turned([(.02, TOP - .032), (.93, TOP - .032), (.975, TOP - .026), (.998, TOP - .012), (1, TOP - .006), (.997, TOP - .0015), (.99, TOP), (.9, TOP), (.02, TOP)], sea, Matrix(), "table", 256)
turned([(.42, 0), (.42, .015), (.1, .03), (.07, .1), (.07, .6), (.16, TOP - .032)], metal, Matrix(), "table")
stone = material("land", "#f0e6d0", .72, "stone", scale=4, vary=.09, bump=.5)
cu = bpy.data.curves.new("land", "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"; cu.extrude = .0042
for ring in json.load(open(LAND)):
    s = cu.splines.new("POLY"); pts = ring[:-1] if ring[0] == ring[-1] else ring; s.points.add(len(pts) - 1)
    for p, (x, y) in zip(s.points, pts): p.co = (x, -y, 0, 1)
    s.use_cyclic_u = True
cu.materials.append(stone); lo = bpy.data.objects.new("land", cu); lo.location.z = TOP; groups["table"].objects.link(lo)

# ---------------------------------------------------------------- seats. In a seat's own space the table is towards -y.
def at(key, r, turn=0, side=0, z=0):
    a = -math.radians(SEATS[key])
    return Matrix.Rotation(a - math.pi / 2, 4, "Z") @ Matrix.Translation((side, r, z)) @ Matrix.Rotation(math.radians(turn), 4, "Z")

M = at("organisations", 1.17, 3);  c = cloth["navy"]     # a tub chair
cushion(.235, .235, 2.9, .4, .075, c, M); back(.262, .262, 2.8, 104, .36, .79, .05, .035, c, M, drop=.16); legs(.22, .22, .4, metal, M)
M = at("events", 1.16, -5); c = cloth["sand"]            # a slim shell
cushion(.225, .22, 2.5, .43, .045, c, M, taper=-.08); back(.225, .235, 2.5, 50, .5, .83, .026, .06, ash, M, soft=.6, drop=.05); legs(.21, .2, .43, ash, M, .014)
M = at("resources", 1.18, 4); c = cloth["sage"]          # an armchair with a deep cushion
cushion(.24, .235, 3.4, .39, .09, c, M, dome=.02); back(.285, .27, 3.2, 112, .3, .76, .075, .02, c, M, drop=.1); legs(.23, .23, .39, metal, M)
M = at("services", 1.16, -4); c = cloth["ivory"]         # a round seat with a bent rail
cushion(.225, .225, 2.1, .43, .05, c, M)
rail = [Vector((.25 * math.cos(math.radians(a)), .25 * math.sin(math.radians(a)) + .02, .76 - .1 * abs((a - 90) / 105) ** 3)) for a in range(-8, 189, 4)]
tube(rail, .017, metal, M, flat=1.0)
for a in (20, 55, 90, 125, 160):
    q = math.radians(a); tube([(.205 * math.cos(q), .205 * math.sin(q), .44), (.25 * math.cos(q), .25 * math.sin(q) + .02, .755)], .0075, metal, M)
legs(.19, .19, .43, metal, M)
M = at("invitation", 1.36, -15); c = boucle              # the empty seat, drawn back and waiting
cushion(.24, .235, 2.7, .41, .075, c, M, dome=.018); back(.262, .262, 2.7, 82, .4, .82, .052, .05, c, M, drop=.12); legs(.22, .22, .41, ash, M, .014)
M = at("people", 1.15, 6); c = cloth["clay"]             # a wide, low back
cushion(.23, .225, 2.7, .42, .06, c, M); back(.245, .245, 2.6, 66, .46, .8, .042, .045, c, M, drop=.03); legs(.21, .21, .42, metal, M)
M = at("families", 1.17, 2, -.14); c = cloth["deep"]     # a parent's chair with a small one beside it
cushion(.225, .222, 2.8, .42, .06, c, M); back(.24, .24, 2.8, 60, .46, .81, .04, .05, c, M, drop=.03); legs(.21, .21, .42, ash, M, .014)
M = at("families", 1.13, -8, .285); c = cloth["mist"]
cushion(.15, .15, 2.4, .5, .04, c, M, dome=.008); back(.16, .16, 2.4, 56, .54, .76, .026, .03, ash, M, drop=.02); legs(.14, .14, .5, ash, M, .011, .045)
M = at("peers", 1.14, 14, -.235); c = cloth["mist"]      # two seats turned towards each other
cushion(.19, .19, 2.2, .44, .06, c, M); back(.2, .2, 2.2, 48, .48, .76, .034, .035, c, M, drop=.02); legs(.17, .17, .44, metal, M)
M = at("peers", 1.14, -14, .235); c = cloth["navy"]
cushion(.19, .19, 2.2, .44, .06, c, M); back(.2, .2, 2.2, 48, .48, .76, .034, .035, c, M, drop=.02); legs(.17, .17, .44, metal, M)

# ---------------------------------------------------------------- what each seat brings to the table
def mug(M, mat, drink, r=.04, h=.085, saucer=False):
    if saucer: turned([(.02, 0), (.05, .002), (.078, .012), (.08, .014), (.05, .006), (.02, .005)], mat, M)
    M = M @ Matrix.Translation((0, 0, .006 if saucer else 0))
    turned([(.01, 0), (r * .86, 0), (r * .97, .006), (r, h * .5), (r, h), (r * .95, h + .001), (r * .9, h - .002), (r * .9, h * .78)], mat, M)
    turned([(.001, h * .76), (r * .88, h * .76), (r * .91, h * .8), (r * .88, h * .805), (.001, h * .805)], drink, M)
    tube([(r * .95, 0, h * .8), (r * 1.45, 0, h * .78), (r * 1.68, 0, h * .55), (r * 1.45, 0, h * .3), (r * .95, 0, h * .24)], .0055, mat, M, "objects")
def book(M, mat, w=.15, d=.21, h=.022, r=0, x=0, y=0, z=0):
    box(w - .006, d - .008, h - .005, z + .0025, paper, M, x=x + .002, y=y, r=r, bevel=.001)
    box(w, d, .0025, z, mat, M, x=x, y=y, r=r, bevel=.001); box(w, d, .0028, z + h - .0026, mat, M, x=x, y=y, r=r, bevel=.0012)
def pen(M, mat, x, y, r, z=0, l=.14, t=.0042):
    a = math.radians(r); tube([(x + math.cos(a) * l * k, y + math.sin(a) * l * k, z + t) for k in (-.5, -.2, .2, .44)], t, mat, M, "objects"); tube([(x + math.cos(a) * l * k, y + math.sin(a) * l * k, z + t) for k in (.44, .5)], t * .5, cards["gold"], M, "objects")

M = at("organisations", .8, -4, .02, TOP + .0042)
for i, (k, r) in enumerate((("cream", 3), ("deep", -4), ("sage", 2))): box(.17, .235, .004, i * .0042, cards[k], M, r=r, bevel=.0012)
box(.075, .018, .0006, .0127, cards["cream"], M, x=-.02, y=-.06, r=2, bevel=0); pen(M, cards["navy"], .135, .0, 82)
M = at("events", .8, 5, 0, TOP + .0042)
box(.2, .165, .006, 0, paper, M, bevel=.001); box(.2, .03, .0016, .006, cards["clay"], M, y=-.0675 + .135, bevel=.0005)
for i in range(7):
    for j in range(4):
        hot = (i, j) in ((4, 1), (1, 2)); box(.012 if hot else .007, .012 if hot else .007, .0005, .0062, cards["gold" if hot else "line"], M, x=-.078 + i * .026, y=.035 - j * .028, bevel=0)
for i, k in enumerate(("sage", "cream", "gold")): box(.052, .125, .0009, i * .001, cards[k], M, x=-.165 + i * .006, y=-.01, r=16 - i * 11, bevel=0)
M = at("resources", .79, -6, 0, TOP + .0042)
for s in (-1, 1):                                        # an open guide
    rows = [[(s * (.003 + .135 * t), y, .004 + .016 * math.sin(min(1, t * 2.6) * math.pi / 2) * (1 - .62 * t)) for t in [i / 16 for i in range(17)]] for y in (-.1, .1)]
    v, f = loft([rows[0], rows[1]], closed=False, caps=False); put("page", v, f, paper, "objects", M)
    for k in range(9):
        y = .068 - k * .0155; w = .088 if k not in (3, 8) else .05
        if s == -1 and k < 4: continue
        v, f = loft([[(s * (.03 + w * t), y + q, .0046 + .016 * math.sin(min(1, (.027 + w * t) / .135 * 2.6) * math.pi / 2) * (1 - .62 * (.027 + w * t) / .135)) for t in [i / 8 for i in range(9)]] for q in (0, .0028)], closed=False, caps=False)
        put("line", v, f, cards["line"], "objects", M)
v, f = loft([[(-(.03 + .088 * t), y, .0046 + .016 * math.sin(min(1, (.027 + .088 * t) / .135 * 2.6) * math.pi / 2) * (1 - .62 * (.027 + .088 * t) / .135)) for t in [i / 8 for i in range(9)]] for y in (.018, .07)], closed=False, caps=False); put("plate", v, f, cards["sage"], "objects", M)
box(.28, .208, .003, 0, cards["navy"], M, bevel=.001); book(M, cards["gold"], .1, .15, .015, 12, .225, .0)
M = at("services", .8, 8, 0, TOP + .0042)                # a headset and a note
band = [(.082 * math.cos(math.radians(a)), .095 * math.sin(math.radians(a)), .016) for a in range(0, 181, 9)]
tube(band, .0065, cards["ink"], M, "objects", flat=1.5)
for s in (-1, 1): turned([(.005, 0), (.03, 0), (.035, .008), (.035, .02), (.03, .028), (.018, .024), (.004, .022)], cards["ink"], M @ Matrix.Translation((s * .082, -.008, 0)))
tube([(-.085, -.03, .012), (-.07, -.075, .01), (-.025, -.095, .01)], .0032, cards["ink"], M, "objects"); turned([(.001, 0), (.008, .002), (.008, .012), (.001, .014)], cards["ink"], M @ Matrix.Translation((-.02, -.096, .002)))
box(.1, .14, .003, 0, paper, M, x=.19, y=-.005, r=-9, bevel=.0008); pen(M, cards["clay"], .2, .0, 62, .003, .12)
M = at("people", .79, -5, 0, TOP + .0042)
book(M, cards["navy"], .14, .2, .014, 5, -.03); box(.006, .2, .0008, .0142, cards["gold"], M, x=.02, y=.004, r=5, bevel=0); pen(M, ash, -.045, -.01, 50, .0145, .16, .0036); mug(M @ Matrix.Translation((.13, .03, 0)) @ Matrix.Rotation(.7, 4, "Z"), glaze, coffee)
M = at("families", .8, 4, 0, TOP + .0042)
book(M, cards["clay"], .17, .17, .016, -8, -.09); turned([(.001, 0), (.036, 0), (.036, .0006), (.001, .0006)], cards["cream"], M @ Matrix.Translation((-.09, 0, .0162)))
for x, y, r, k in ((.07, .03, 12, "gold"), (.118, .035, -20, "sage"), (.088, -.022, 35, "deep"), (.15, -.03, 5, "cream")): box(.036, .036, .036, 0, cards[k], M, x=x, y=y, r=r, bevel=.004)
box(.034, .034, .034, .036, cards["clay"], M, x=.095, y=.03, r=-4, bevel=.004)
M = at("peers", .8, 0, 0, TOP + .0042)
mug(M @ Matrix.Translation((-.1, .01, 0)) @ Matrix.Rotation(2.4, 4, "Z"), china, tea, .038, .06, True); mug(M @ Matrix.Translation((.1, .01, 0)) @ Matrix.Rotation(.5, 4, "Z"), glaze2, coffee, .038, .06, True)
M = at("invitation", .84, 3, 0, TOP + .0042)             # a blank place card
v = [(-.06, -.03, 0), (.06, -.03, 0), (.06, 0, .05), (-.06, 0, .05), (.06, .03, 0), (-.06, .03, 0)]
o = put("placecard", v, [(0, 1, 2, 3), (3, 2, 4, 5)], paper, "objects", M, smooth=False); so = o.modifiers.new("t", "SOLIDIFY"); so.thickness = .0012

# ---------------------------------------------------------------- light and camera
def lamp(kind, loc, power, size, colour, target=(0, 0, .4)):
    d = bpy.data.lights.new("l", kind); d.energy = power; d.color = colour
    if kind == "AREA": d.size = size
    else: d.angle = size
    o = bpy.data.objects.new("l", d); o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); S.collection.objects.link(o); return o
lamp("SUN", (-5, 4.2, 5.6), 2.5, math.radians(9), (1, .94, .85))
# a tall window off to the upper left, out of frame: two panes, so the light falls in broad soft shapes
sun = Vector((-5, 4.2, 5.6)).normalized()
frame = (sun * 4.6).to_track_quat("Z", "Y").to_matrix().to_4x4(); frame.translation = Vector((0, 0, .7)) + sun * 4.6
blind = material("blind", "#8a8a84")
for w, h, x, y in ((6, 9, -5.0, 0), (6, 9, 4.9, 0), (4, 4, 0, 4.1), (4, 4, 0, -4.0), (.16, 5, .55, 0)):
    o = box(w, h, .02, 0, blind, frame, "floor", 0, x, y); o.visible_camera = False; o.name = "blind"
lamp("AREA", (-5, 4, 5), 190, 3.5, (1, .95, .88))
W = bpy.data.worlds.new("w"); S.world = W; W.use_nodes = True; W.node_tree.nodes["Background"].inputs[0].default_value = (.95, .97, 1, 1); W.node_tree.nodes["Background"].inputs[1].default_value = .5
cam = bpy.data.cameras.new("c"); co = bpy.data.objects.new("c", cam); S.collection.objects.link(co); co.location = (0, 0, 9); S.camera = co
FRAME = 8.0; cam.angle = 2 * math.atan(FRAME / 2 / 9); cam.sensor_fit = "HORIZONTAL"
H = 5.0                                                  # the frame is 8 m by 5 m of floor
crop = dict(floor=(8, 5), light=(8, 5), preview=(8, 5), chairs=(4.1, 4.1), chairmask=(4.1, 4.1), detail=(1.34, .84)).get(PASS, (2.3, 2.3))
S.render.resolution_x = WIDTH; S.render.resolution_y = int(WIDTH * H / FRAME); S.render.resolution_percentage = 100
if crop != (8, 5):
    S.render.use_border = S.render.use_crop_to_border = True
    S.render.border_min_x, S.render.border_max_x = .5 - crop[0] / FRAME / 2, .5 + crop[0] / FRAME / 2
    S.render.border_min_y, S.render.border_max_y = .5 - crop[1] / H / 2, .5 + crop[1] / H / 2

hide = dict(floor=("chairs", "objects"), light=("table", "chairs", "objects"), table=("objects",), detail=("objects",)).get(PASS, ())
unseen = dict(floor=("table",), chairs=("table", "objects"), chairmask=("floor", "table", "objects"), table=("floor", "chairs"), detail=("floor", "chairs"), objects=("floor", "chairs"), objectmask=("floor", "table", "chairs")).get(PASS, ())
for k, g in groups.items():
    g.hide_render = k in hide
    for o in g.objects: o.visible_camera = k not in unseen and not o.name.startswith("blind")
S.render.engine = "CYCLES"; C = S.cycles; C.samples = SPP; C.use_adaptive_sampling = True; C.adaptive_threshold = .012; C.max_bounces = 6; C.diffuse_bounces = 4
C.use_denoising = "mask" not in PASS; C.denoiser = "OPENIMAGEDENOISE"; C.sample_clamp_indirect = 4
S.render.film_transparent = PASS not in ("floor", "light", "preview", "chairs")
S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"; S.view_settings.exposure = .38
S.render.image_settings.file_format = "PNG"; S.render.image_settings.color_mode = "RGBA"; S.render.image_settings.color_depth = "16"; S.render.filepath = OUT + PASS + ".png"
bpy.ops.render.render(write_still=True)
