# Builds the 3D models and bakes their light into the textures. Scenes: layers (hero), silver, saas, unify, stream.
# blender -b --factory-startup -P blender/models.py -- <output folder> <Anton as .ttf> <scene>
# Blender's y axis points away from the viewer. In the browser that is -z.
import bpy, math, sys
out, FONT, SCENE = sys.argv[sys.argv.index("--")+1:][:3]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = 160
sc.render.threads_mode = "FIXED"; sc.render.threads = 4

def lin(h): 
    c = [int(h[i:i+2],16)/255 for i in (0,2,4)]
    return [x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c] + [1]
def mat(n, h, rough=.6):
    m = bpy.data.materials.new(n); m.use_nodes = True
    b = next(x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = lin(h); b.inputs["Roughness"].default_value = rough
    return m
BASE, DARK, PAPER, CLAY = mat("base","5a5149"), mat("dark","38322d"), mat("paper","f3ede1"), mat("clay","d9825f")

def finish(o, m, bevel):
    o.data.materials.append(m)
    b = o.modifiers.new("b","BEVEL"); b.width = bevel; b.segments = 2; b.limit_method = "ANGLE"
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.modifier_apply(modifier="b")
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40)); o.select_set(False)
    return o
def box(x, y, w, d, h, m, z=0.09, bevel=.03):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z+h/2)); o = bpy.context.object
    o.scale = (w, d, h); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o, m, min(bevel, h*.45))
def cyl(x, y, r, h, m, z=0.09, bevel=.025):
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=r, depth=h, location=(x, y, z+h/2))
    return finish(bpy.context.object, m, bevel)
def slab(): return box(0, 0, 3.4, 2.4, .18, BASE, z=-.09, bevel=.07)

def interface():   # a small web page: header, menu, cards, one button
    p = [slab(), box(0,.92,3.0,.22,.05,DARK), box(-1.33,.92,.1,.1,.09,CLAY), box(1.2,.92,.42,.1,.08,PAPER)]
    p += [box(-1.12,-.17,.76,1.7,.05,DARK)] + [box(-1.12,.44-.27*i,.5,.08,.08,PAPER) for i in range(4)]
    p += [box(.42,.33,2.1,.7,.08,PAPER)] + [box(-.29+.71*i,-.47,.64,.62,.07,DARK) for i in range(3)]
    p += [box(-.37+.71*i,-.32,.36,.07,.1,PAPER) for i in range(3)] + [box(1.08,-.92,.72,.16,.12,CLAY,bevel=.05)]
    return p
def api():         # one service in the middle, wired to its neighbours
    p = [slab(), box(0,0,.95,.95,.26,DARK,bevel=.06), box(0,0,.5,.5,.32,CLAY,bevel=.05)]
    for x, y in [(-1.25,.75),(1.25,.75),(-1.25,-.75),(1.25,-.75)]:
        s = 1 if x > 0 else -1; t = 1 if y > 0 else -1
        p += [box(x,y,.52,.42,.16,PAPER,bevel=.04), box(s*.65,y,.72,.05,.04,PAPER), box(s*.3,t*.6,.05,.34,.04,PAPER)]
    return p
def database():    # three stores, each a stack of discs
    p = [slab()]
    for x, n in [(-1.05,2),(0,3),(1.05,2)]:
        for i in range(n):
            p.append(cyl(x,0,.4,.17,CLAY if (x == 0 and i == n-1) else PAPER,z=.11+.21*i))
            if i: p.append(cyl(x,0,.34,.08,DARK,z=.07+.21*i,bevel=.005))
        p.append(cyl(x,0,.47,.05,DARK,z=.08,bevel=.01))
    p += [box(0,-.85,2.9,.07,.05,DARK), box(0,.85,2.9,.07,.05,DARK)]
    return p


def text(t, x, y, size, m, z):
    c = bpy.data.curves.new(t, "FONT"); c.body = t; c.size = size; c.extrude = .012; c.resolution_u = 3
    c.align_x = c.align_y = "CENTER"; c.font = bpy.data.fonts.load(FONT, check_existing=True)
    o = bpy.data.objects.new(t, c); sc.collection.objects.link(o); o.location = (x, y, z+.012)
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.convert(target="MESH"); o = bpy.context.object; o.data.materials.clear(); o.data.materials.append(m)
    o.select_set(False); return o

# Silver ERP: stock on the left, the ledger page on the right
def counter():
    p = [box(0,0,4.3,2.7,.18,BASE,z=-.09,bevel=.07), box(-.85,0,2.3,2.4,.06,DARK), box(1.28,0,1.5,2.4,.08,PAPER)]
    p += [box(x,y,1.0,1.0,.04,BASE,z=.13) for x in (-1.4,-.3) for y in (.42,-.64)]
    return p + [text("STOCK",-.85,1.05,.2,PAPER,.15), text("LEDGER",1.28,.98,.24,DARK,.17), box(1.28,.79,1.2,.02,.012,CLAY,z=.17,bevel=.003)]
QR = ["1110101","1010011","1110110","0001001","1110110","1010101","1110011"]
def tag():
    p = [box(0,0,.42,.42,.03,PAPER,z=0,bevel=.012)]
    return p + [box((c-3)*.05,(3-r)*.05,.05,.05,.012,DARK,z=.026,bevel=.001) for r, row in enumerate(QR) for c, v in enumerate(row) if v == "1"]

# SaaS platform: 54 tenants on one base, and one connector that is used three times
def platform():
    p = [box(0,0,3.9,1.6,.18,BASE,z=-.09,bevel=.07)]
    for i in range(54):
        c, r = i % 9, i // 9
        p.append(box((c-4)*.405,(r-2.5)*.235,.3,.15,.07+.035*((i*7) % 5),CLAY if i in (12,31,43) else DARK if i % 4 == 0 else PAPER,bevel=.02))
    return p
def connector(name): 
    return lambda: [box(0,0,1.2,.95,.18,BASE,z=-.09,bevel=.06), box(0,-.12,1.04,.4,.06,DARK), text(name,0,-.12,.21,PAPER,.15), cyl(-.4,.28,.1,.05,DARK), box(.12,.28,.7,.05,.04,DARK)]

# UnifyPay: one app, one hub with two sockets, two gateways that plug in
def app():
    p = [box(0,0,1.15,1.6,.2,BASE,z=-.11,bevel=.06), box(0,.55,.95,.2,.06,DARK), box(-.36,.55,.08,.08,.09,CLAY)]
    return p + [box(0,.1,.95,.46,.08,PAPER), box(0,-.45,.95,.36,.06,DARK), text("YOUR APP",0,-.45,.2,PAPER,.15)]
def hub():
    p = [box(0,0,1.1,2.5,.42,DARK,z=-.21,bevel=.08), box(0,.62,.8,.1,.05,CLAY,z=.21), box(0,-.62,.8,.1,.05,CLAY,z=.21), text("UNIFYPAY",0,0,.27,PAPER,.21)]
    return p + [box(.52,y,.09,.5,.24,PAPER,z=-.12) for y in (.62,-.62)]
def gateway(name):
    return lambda: [box(0,0,1.25,.95,.34,BASE,z=-.17,bevel=.07), box(0,0,1.05,.42,.05,DARK,z=.17), text(name,0,0,.24,PAPER,.22)] + [box(-.74,y,.28,.09,.09,CLAY,z=-.045,bevel=.02) for y in (.14,-.14)]

# AI document search: one LLM, and two lanes to the phone
def lanes():
    p = [box(0,0,5,3.1,.18,BASE,z=-.09,bevel=.07)] + [box(.42,y,3.95,1.38,.05,DARK) for y in (.74,-.74)]
    return p + [text("EARLIER",.6,.25,.2,PAPER,.14), text("NOW",.6,-1.23,.2,CLAY,.14)]
def llm(): return [box(0,0,.8,2.8,.34,BASE,z=0,bevel=.07), box(0,0,.6,2.55,.04,CLAY,z=.34,bevel=.015), text("LLM",0,0,.34,DARK,.38)]
def server(): return [box(0,0,.95,1.1,.2,BASE,z=0,bevel=.05), box(0,-.36,.8,.24,.04,DARK,z=.2,bevel=.015), text("SERVER",0,-.36,.17,PAPER,.24), box(0,.14,.8,.58,.03,DARK,z=.2,bevel=.01)]
def phone(): return [box(0,0,.86,1.32,.12,PAPER,z=0,bevel=.05), box(0,0,.76,1.2,.02,DARK,z=.12,bevel=.008), box(0,.53,.2,.04,.02,PAPER,z=.135,bevel=.005)]

SCENES = dict(
    stream=[("lanes",lanes),("llm",llm),("server",server),("phone",phone)],
    layers=[("interface",interface),("api",api),("database",database)],
    silver=[("counter",counter),("tag",tag)],
    saas=[("platform",platform),("freshsales",connector("FRESHSALES")),("quickbooks",connector("QUICKBOOKS")),("inventory",connector("INVENTORY"))],
    unify=[("app",app),("hub",hub),("stripe",gateway("STRIPE")),("razorpay",gateway("RAZORPAY"))])
SIZE = dict(lanes=1024, interface=1024, api=1024, database=1024, counter=1024, platform=1024, tag=256)

def area(loc, size, power, col):
    d = bpy.data.lights.new("a","AREA"); d.size = size; d.energy = power; d.color = col
    o = bpy.data.objects.new("a", d); o.location = loc; sc.collection.objects.link(o)
    from mathutils import Vector
    o.rotation_euler = (-Vector(loc)).to_track_quat("-Z","Y").to_euler()
area((-3,-3,5), 3, 330, (1,.93,.85)); area((4,2,3), 2.5, 110, (1,.72,.55)); area((-1,5,2.5), 3, 90, (.85,.9,1))
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
bg = next(x for x in w.node_tree.nodes if x.type == "BACKGROUND"); bg.inputs[0].default_value = (1,.95,.9,1); bg.inputs[1].default_value = .16

made = []
for name, f in SCENES[SCENE]:
    bpy.ops.object.select_all(action="DESELECT")
    parts = f()
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join()
    o = bpy.context.object; o.name = o.data.name = name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.004); bpy.ops.object.mode_set(mode="OBJECT")
    for m in made: m.hide_render = True
    img = bpy.data.images.new(name, SIZE.get(name, 512), SIZE.get(name, 512))
    for s in o.material_slots:
        nt = s.material.node_tree; n = nt.nodes.new("ShaderNodeTexImage"); n.image = img; nt.nodes.active = n
    bpy.ops.object.bake(type="COMBINED", margin=6)
    img.filepath_raw = f"{out}/{name}.png"; img.file_format = "PNG"; img.save()
    made.append(o); print("baked", name, len(o.data.polygons))
for o in made:
    m = bpy.data.materials.new(o.name+"_baked"); m.use_nodes = True; nt = m.node_tree
    b = next(x for x in nt.nodes if x.type == "BSDF_PRINCIPLED"); t = nt.nodes.new("ShaderNodeTexImage")
    t.image = bpy.data.images[o.name]; nt.links.new(t.outputs[0], b.inputs["Base Color"])
    o.data.materials.clear(); o.data.materials.append(m); o.hide_render = False
if SCENE == "silver":
    # The jewellery is shiny, so it gets a matcap (a picture of a silver ball) instead of baked light.
    import numpy as np
    n = 256; y, x = np.mgrid[-1:1:n*1j, -1:1:n*1j]; r = np.sqrt(x*x+y*y); k = np.minimum(1, .995/np.maximum(r, 1e-6)); x, y = x*k, y*k
    z = np.sqrt(np.maximum(0, 1-x*x-y*y)); rx, ry, rz = 2*z*x, 2*z*y, 2*z*z-1   # what each point of the ball reflects
    step = lambda a, b, v: (lambda t: t*t*(3-2*t))(np.clip((v-a)/(b-a), 0, 1))
    v = .16+.3*step(-1, -.1, ry)-.22*step(-.12, .05, ry)+.62*step(.05, .5, ry)   # floor, dark horizon, bright sky
    v += .45*step(.8, .96, rx*-.55+ry*.6+rz*.58)+.25*step(.88, .97, rx*.85+ry*.1+rz*.5)
    img = bpy.data.images.new("matcap", n, n); v = np.clip(v, 0, 1)
    img.pixels = np.stack([v, v*.985, v*.96, np.ones_like(v)], -1).ravel().tolist()
    img.filepath_raw = f"{out}/silver-matcap.png"; img.file_format = "PNG"; img.save()
    def ring(name, extras):
        bpy.ops.object.select_all(action="DESELECT"); parts = extras()
        for o in parts: o.select_set(True)
        bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join(); o = bpy.context.object
        bpy.ops.object.shade_smooth(); bpy.ops.object.transform_apply(); o.name = name; o.data.materials.clear(); made.append(o)
    def torus(R, r, z=0):
        bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=48, minor_segments=10, location=(0,0,z)); return bpy.context.object
    def bead(a, R, r, z=0):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=9, ring_count=6, radius=r, location=(R*math.cos(a),R*math.sin(a),z)); return bpy.context.object
    ring("anklet", lambda: [torus(.27,.035)] + [bead(i*math.tau/16,.335,.042) for i in range(16)])
    ring("bangle", lambda: [torus(.29,.03,-.04), torus(.29,.03,.04)] + [bead(i*math.tau/22,.3,.034) for i in range(22)])
bpy.ops.object.select_all(action="DESELECT")
for o in made: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=f"{out}/{SCENE}.glb", export_format="GLB", use_selection=True, export_image_format="WEBP", export_image_quality=75, export_normals=SCENE == "silver")
