"""blender -b -t 6 -P scripts/render-shinobi.py
montage /tmp/shinobi/??.png -background none -tile 8x4 -geometry 160x160+0+0 -quality 94 public/skies/shinobi.webp
"""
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
for pos,color,power,size in [((1,2,3),(1,.73,.63),1150,1.1),((-2,1,2),(.65,.63,1),470,2),((1,-3,3),(.88,.76,1),66,3)]:
    b.ops.object.light_add(type='AREA',location=pos)
    l=b.context.object
    l.data.energy=power
    l.data.color=color
    l.data.size=size
    aim(l,(0,0,.72))
mats=[]
for col in [(.013,.011,.023),(.027,.024,.043),(.045,.032,.041),(.14,.105,.088),(.18,.009,.024),(.24,.145,.09),(.01,.006,.01)]:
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
os.makedirs('/tmp/shinobi',exist_ok=True)
for n in range(32):
    u=n/31
    for o in list(s.objects):
        if o.type=='MESH':b.data.objects.remove(o,do_unlink=True)
    fall=max(0,1-u/.225)
    rise=max(0,(u-.77)/.23)
    air=fall+rise
    load=m.exp(-((u-.306)/.062)**2)+.85*m.exp(-((u-.735)/.051)**2)
    h=V((-.08+.13*rise,0,.487+.23*air-.134*load+.016*m.sin(10*u)))
    angle=.77+.28*load-.29*fall
    up=V((m.sin(angle),0,m.cos(angle)))
    back=V((-up.z,0,up.x))
    neck=h+.519*up
    rod(h-up*.07,neck,.146,1,1.24)
    for j in range(4):
        c=h+up*(.13+j*.078)
        rod(c-up*.073,c+up*.063,.158-j*.004,0,1.16)
    rod(h-.02*up,h+.158*up,.17,2,1.15)
    rod(h+.051*up,h+.092*up,.174,4,1.17)
    for side in [-1,1]:
        near=side<0
        hip=h+V((0,side*.109,0))
        ankle=V(((-.48-.18*rise if near else .307-.13*rise),side*.21,.075+(rise*.39+fall*.25 if near else .19*fall+.21*rise)))
        knee=joint(hip,ankle,(.85,side*.68,.13),.435)
        rod(hip,knee,.125,1)
        rod(hip,hip.lerp(knee,.73),.142,0)
        ell(knee,(.095,.088,.094),2)
        rod(knee,ankle,.078)
        wrap(knee,ankle,.078)
        rod(ankle-V((.047,0,.02)),ankle+V((.167,0,-.04-.102*air)),.052,6,1.16)
        shoulder=neck-.115*up+V((0,side*.165,0))
        hand=V((.242-.52*air,-.242,.05+.75*air+.056*(1-load))) if near else h+V((-.343,.175,.08+.19*fall))
        if not near:hand.x+=.9*rise
        elbow=joint(shoulder,hand,(-1,side*.35,.15),.342)
        rod(shoulder,elbow,.084,1)
        ell(shoulder,(.103,.093,.103),0)
        rod(elbow,hand,.056)
        wrap(elbow,hand,.056)
        ell(hand,(.062,.044,.048),6)
        for j in range(4):
            rod(hand+V((.026,j*.013-.022,0)),hand+V((.09,j*.017-.03,-.04)),.012,2)
    head=neck+V((.051,0,.102))
    ell(head,(.126,.117,.148),0)
    ell(head+V((.078,-.034,0)),(.058,.087,.06),5)
    ell(head+V((.095,-.051,-.041)),(.057,.085,.067),0)
    ell(head+V((.043,-.018,.053)),(.116,.122,.061),1)
    rod(head+V((.101,-.112,.006)),head+V((.135,-.071,0)),.008,6)
    ell(neck,(.143,.144,.077),4)
    for j in range(2):
        prev=neck
        for k in range(1,16):
            f=k/15
            p=neck+V((-f*(.84-j*.2),.08*j,f*(.095+.14*fall-.32*rise-.07*j)+.081*f*m.sin(13*f-18*u+j)))
            rod(prev,p,.05*(1-.76*f),4,.55)
            prev=p
    pivot=h+.146*back+.32*up
    axis=(up+.22*back+V((0,-.36,0))).normalized()
    rod(pivot-.78*axis,pivot+.31*axis,.038,6)
    rod(pivot+.29*axis,pivot+.57*axis,.022,2)
    rod(pivot+.294*axis,pivot+.32*axis,.063,3)
    for j in range(6):rod(pivot+(.33+j*.04)*axis,pivot+(.34+j*.04)*axis,.021,3)
    s.render.filepath='/tmp/shinobi/%02d.png'%n
    b.ops.render.render(write_still=True)
