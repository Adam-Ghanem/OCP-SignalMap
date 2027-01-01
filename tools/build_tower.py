"""blender -b -t 4 --python tools/build_tower.py
Build one unit-height, Y-up GLB. Each finish is a single instanced draw.
Dimensions below in metres for an illustrative 30 m mast.
"""
from pathlib import Path
from math import pi, cos, sin, radians
from collections import defaultdict

import bpy
from mathutils import Vector as V

bpy.ops.wm.read_factory_settings(use_empty=True)
up = V((0, 0, 1))
X = V((1, 0, 0))
Y = V((0, 1, 0))
steel, red, white, dark, panel, stone, beacon = range(7)
finishes = [
    ('lattice_zinc', (.41,.47,.51), .55,.42),
    ('aviation_red', (.68,.043,.013), .19,.46),
    ('lattice_ivory', (.83,.83,.77), .22,.42),
    ('equipment_graphite', (.045,.065,.075), .27,.64),
    ('panel_radome', (.93,.95,.94), .015,.49),
    ('concrete', (.38,.36,.32), 0,.92),
    ('glass_red', (1,.026,.002), .03,.24)
]
parts = defaultdict(lambda: ([], [], []))


def loft(mat, rings, smooth=False, cap=True):
    verts, faces, shading = parts[mat]
    start, n = len(verts), len(rings[0])
    for ring in rings:
        verts.extend(tuple(p / 30) for p in ring)
    for j in range(len(rings)-1):
        k = start+j*n
        for i in range(n):
            a, b = k+i, k+(i+1)%n
            faces.append((a,b,b+n,a+n))
            shading.append(smooth)
    if cap:
        faces.extend([tuple(reversed(range(start,start+n))),tuple(range(len(verts)-n,len(verts)))])
        shading.extend([False, False])


def shaft(mat, a, b, r, n=6, end=None, cap=True):
    a, b = V(a), V(b)
    axis = (b-a).normalized()
    u = axis.cross(X if abs(axis.z)>.9 else up).normalized()
    v = axis.cross(u)
    ring = [u*cos(i*2*pi/n)+v*sin(i*2*pi/n) for i in range(n)]
    loft(mat, [[a+d*r for d in ring],[b+d*(r if end is None else end) for d in ring]], n>=8,cap)


def block(mat, c, w, d, h, normal=Y, bevel=0):
    # local horizontal frame with positive winding
    u = normal.cross(up)
    a, b, r = w/2, d/2, bevel
    cross = [(-a,-b),(a,-b),(a,b),(-a,b)]
    if bevel:
        cross = [(-a+r,-b),(a-r,-b),(a,-b+r),(a,b-r),(a-r,b),(-a+r,b),(-a,b-r),(-a,-b+r)]
    loft(mat, [[V(c)+u*x+normal*y+up*z for x,y in cross] for z in (-h/2,h/2)])


def line(mat, points, radius, count=5):
    for a,b in zip(points,points[1:]):
        shaft(mat,a,b,radius,count,cap=False)


def width(z):
    return max(.49,1.82-z*.058)


corners = [V((x,y,0)) for x,y in ((1,1),(-1,1),(-1,-1),(1,-1))]
levels = [.55,3.9,7,9.8,12.4,14.65,16.75,18.55,20.2,21.65,23,24.3,25.5,26.7,27.9]
block(stone,(0,0,.075),4.8,4.8,.15,bevel=.14)
for i,corner in enumerate(corners):
    p = corner*width(.55)
    block(stone,p+up*.34,.81,.81,.53,bevel=.057)
    block(steel,p+up*.626,.55,.55,.075)
    for offset in corners:
        shaft(dark,p+offset*.19+up*.66,p+offset*.19+up*.74,.036)
    for j,(z,t) in enumerate(zip(levels,levels[1:])):
        paint = (red,white,red,white,red,white,red)[j//2]
        a,b = corner*width(z)+up*z, corner*width(t)+up*t
        v = corners[(i+1)%4]
        c,d = v*width(z)+up*z, v*width(t)+up*t
        shaft(paint,a,b,.107-z*.0017,8,.107-t*.0017,False)
        shaft(paint,b,d,.055,5,cap=False)
        shaft(paint,a,d,.040,5,cap=False)
        shaft(paint,b,c,.040,5,cap=False)
        if j%2:
            shaft(steel,b-up*.078,b+up*.078,.139-t*.0017,8)
    shaft(steel,corner*width(23)+up*23,corner*1.33+up*24.28,.061)

# Climbing rails, cage, rungs, vertical coax trunk and equipment cabinet
for side in (-1,1):
    shaft(steel,(side*.23,0,.15),(side*.23,0,27.8),.034)
for i in range(84):
    z = .38+.325*i
    shaft(steel,(-.23,0,z),(.23,0,z),.021,4,cap=False)
for i in range(14):
    z = 3.5+1.55*i
    line(steel,[V((.33*cos(a*pi/8),.68*sin(a*pi/8),z)) for a in range(9)],.023,4)
    shaft(steel,(-width(z),0,z),(width(z),0,z),.033,4)
for x in (-.36,-.30,.30,.36):
    shaft(dark,(x,-.14,.4),(x,-.14,27.6),.031)
block(white,(0,-1.55,1.015),1.53,.82,1.73,bevel=.05)
for x in [-.37,.37]:
    block(steel,(x,-1.97,1.02),.706,.04,1.62)
    for j in range(7):
        block(dark,(x,-2,.42+j*.06),.52,.03,.027)
    block(dark,(x+.25,-2,1.14),.054,.06,.19)
for angle in range(0,360,90):
    n = V((cos(radians(angle)),sin(radians(angle)),0))
    tangent = n.cross(up)
    block(steel,n*.91+up*24.28,2.77,.98,.12,n)
    block(red,n*1.40+up*24.32,2.84,.048,.19,n)
    for z in (24.9,25.44):
        shaft(steel,n*1.4-tangent*1.4+up*z,n*1.4+tangent*1.4+up*z,.032)
    for x in (-1.4,0):
        shaft(steel,n*1.4+tangent*x+up*24.3,n*1.4+tangent*x+up*25.44,.036)

# Tri-sector crown, dual composite radomes, clamps, finned radios and jumpers
for angle in (15,135,255):
    n = V((cos(radians(angle)),sin(radians(angle)),0))
    tangent = n.cross(up)
    for z in (25.98,27.72):
        shaft(steel,n*1.34-tangent*1.04+up*z,n*1.34+tangent*1.04+up*z,.057)
        for s in (-1,1):
            shaft(steel,up*z,n*1.34+tangent*s*.84+up*z,.055)
    for s in (-1,1):
        root = tangent*s*.71+n*1.34
        shaft(steel,root+up*25.5,root+up*28.25,.057,8)
        for z in (25.98,27.72):
            block(steel,root+n*.16+up*z,.21,.52,.13,n)
        c = root+n*.46+up*26.94
        block(steel,c-n*.118,.46,.071,2.49,n,.03)
        block(panel,c,.51,.245,2.5,n,.074)
        for z in (-1.23,1.23):
            block(white,c+up*z,.516,.26,.053,n,.068)
        block(steel,c+n*.124-up*1.01,.116,.013,.052,n)
        radio = root-n*.23+up*26.9
        block(white,radio,.42,.24,.88,n,.04)
        for j in range(6):
            block(steel,radio+tangent*(j-2.5)*.061-n*.14,.027,.078,.76,n)
        for dx in (-.105,.105):
            start=c+tangent*dx-up*1.25
            shaft(steel,start,start-up*.098,.041)
            line(dark,[start+up*z-n*d for d,z in ((0,-.07),(0,-.28),(.09,-.42),(.32,-.47),(.53,-.37),(.69,.77))],.023)


# Shrouded microwave links with a stepped back, gasket and protective rim.
for angle,z,r in ((-75,21.65,.88),(54,19.9,.68),(-171,17.7,.59)):
    n = V((cos(radians(angle)),sin(radians(angle)),0))
    c = up*z+n*(width(z)+1.12)
    # Bolt the cantilever into two horizontal rails across the nearest face.
    face=max((X,Y,-X,-Y), key=lambda axis:axis.dot(n))
    tangent=face.cross(up)
    for dz in (-.53,.53):
        radius=width(z+dz)
        pivot=face*radius+up*(z+dz)
        shaft(steel,pivot-tangent*radius,pivot+tangent*radius,.052,6)
        joint=c-n*.62+up*dz
        for sign in (-1,1):
            shaft(steel,pivot+tangent*radius*sign,joint,.042)
        shaft(dark,joint-up*.055,joint+up*.055,.085,8)
    shaft(steel,c-n*.65,c,.099,8)
    shaft(steel,c-n*.62-up*.67,c-n*.62+up*.67,.064,8)
    for a,b,start,end,mat in [(-.51,-.21,.23,.9,steel),(-.21,.17,1,1,white),
                              (.17,.21,1.028,1.028,dark),(.21,.27,1.02,1.02,steel),
                              (.265,.31,.972,.91,panel)]:
        shaft(mat,c+n*a,c+n*b,r*start,24,r*end)
    for j in range(8):
        a=j*pi/4
        d=(up*sin(a)+n.cross(up)*cos(a))*r
        shaft(steel,c+d*.25-n*.51,c+d*.95-n*.2,.03)

for a,b,r,mat in ((27.88,28.06,.64,red),(28,29.6,.08,steel),(29,29.12,.2,dark),
                  (29.12,29.44,.166,beacon),(29.44,29.51,.183,dark),(29.5,30,.036,steel)):
    shaft(mat,up*a,up*b,r,12)
for corner in corners:
    shaft(steel,corner*.49+up*27.9,up*28.62,.045)

for k,(name,color,metal,rough) in enumerate(finishes):
    vertices, faces, smooth = parts[k]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],faces)
    mesh.polygons.foreach_set("use_smooth",smooth)
    mesh.update()
    obj = bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    material = bpy.data.materials.new(name)
    if not material.use_nodes:
        material.use_nodes = True
    bsdf = material.node_tree.nodes.get('Principled BSDF').inputs
    bsdf['Base Color'].default_value = (*color,1)
    bsdf['Metallic'].default_value = metal
    bsdf['Roughness'].default_value = rough
    if k == beacon:
        bsdf['Emission Color'].default_value = (1,.012,.003,1)
        bsdf['Emission Strength'].default_value = .95
    mesh.materials.append(material)

target = Path(__file__).resolve().parents[1] / 'assets' / 'radio-tower-v17.glb'
bpy.ops.export_scene.gltf(filepath=str(target),export_format='GLB',export_yup=True,
                          export_texcoords=False,export_animations=False,export_cameras=False)
