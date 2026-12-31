"""Shared lighting, camera and articulated geometry for distant title characters."""
import bpy as b, math as m, os
from mathutils import Vector as V
s=b.context.scene
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=6
s.cycles.max_bounces=1
s.cycles.use_denoising=False
s.render.resolution_x=s.render.resolution_y=240
s.render.resolution_percentage=100
s.render.film_transparent=True
s.world=b.data.worlds.new('Night')
s.world.color=(.13,.095,.15)
b.ops.object.camera_add(location=(1.6,-6,1.04))
s.camera=b.context.object
s.camera.data.type='ORTHO'
s.camera.data.ortho_scale=2.44
def aim(o,p):
    o.rotation_euler=(V(p)-o.location).to_track_quat('-Z','Y').to_euler()
aim(s.camera,(0,0,.77))
for pos,color,power,size in [((1,2,3),(.81,.85,1),610,1.1),((-2,1,2),(.65,.63,1),230,2),((1,-3,3),(.88,.76,1),26,3)]:
    b.ops.object.light_add(type='AREA',location=pos)
    l=b.context.object
    l.data.energy=power
    l.data.color=color
    l.data.size=size
    aim(l,(0,0,.72))
mats=[]
for col in [(.013,.011,.023),(.027,.024,.043),(.045,.032,.041),(.14,.105,.088),(.009,.01,.017),(.069,.056,.061),(.01,.006,.01)]:
    a=b.data.materials.new('cloth')
    a.diffuse_color=(*col,1)
    a.roughness=.75 if len(mats)!=3 else .34
    mats.append(a)
b.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12)
geo=b.context.object.data
for f in geo.polygons:f.use_smooth=True
meshes=[]
for a in mats:
    g=geo.copy()
    g.materials.append(a)
    meshes.append(g)
b.data.objects.remove(b.context.object,do_unlink=True)
def ell(c,scale,i=0):
    o=b.data.objects.new('detail',meshes[i])
    s.collection.objects.link(o)
    o.location=c
    o.scale=scale
    return o
def rod(a,d,r,i=0,k=1):
    a,d=V(a),V(d)
    o=ell((a+d)*.5,(r,k*r,(d-a).length*.59),i)
    o.rotation_euler=(d-a).to_track_quat('Z','Y').to_euler()
def joint(a,d,pole,r):
    axis=(d-a).normalized()
    bend=V(pole)-axis.dot(V(pole))*axis
    return (a+d)*.5+bend.normalized()*m.sqrt(max(0,r*r-(d-a).length_squared/4))
def wrap(a,d,r):
    for j in range(5):
        q=.32+j*.115
        rod(a.lerp(d,q),a.lerp(d,q+.09),r*(1-q*.32),1+j%2)
