"""blender -b -t 6 -P scripts/render-visitors.py
montage /tmp/visitors/???.png -background none -tile 16x6 -geometry 96x96+0+0 -quality 90 public/skies/visitors.webp
"""
import sys, os
sys.path.insert(0,os.path.dirname(__file__))
from title_rig import b, m, V, s, ell, rod, joint, mats, meshes, geo
from math import cos, sin, tau
os.makedirs('/tmp/visitors',exist_ok=True)
s.camera.location.z+=.37
s.camera.data.ortho_scale=2.64
s.render.resolution_x=s.render.resolution_y=160
for color in [(.16,.14,.12),(.066,.045,.069),(.075,.086,.119),(.19,.128,.068)]:
    mat=b.data.materials.new('woven')
    mat.diffuse_color=(*color,1)
    mats.append(mat)
    shape=geo.copy()
    shape.materials.append(mat)
    meshes.append(shape)
def fabric(rows,mat,phase=0):
    # Cross sections of the garment, with a fluted hem.
    pts,faces=[],[]
    for j,(x,y,z,rx,ry) in enumerate(rows):
        for k in range(32):
            a=tau*k/32
            f=1+.055*sin(a*8+phase)
            pts.append((x+rx*cos(a)*f,y+ry*sin(a)*f,z))
            if j:
                i=32*j+k
                v=32*j+(k+1)%32
                faces.append((i-32,v-32,v,i))
    mesh=b.data.meshes.new('folds')
    mesh.from_pydata(pts,[],faces)
    mesh.materials.append(mats[mat])
    s.collection.objects.link(b.data.objects.new('mantle',mesh))
for row,role in enumerate(['ronin','parasol','hunter','mage','guard','pilgrim']):
    for n in range(16):
        for o in list(s.objects):
            if o.type=='MESH':
                mesh=o.data
                b.data.objects.remove(o,do_unlink=True)
                if not mesh.users and mesh.name.startswith('folds'):b.data.meshes.remove(mesh)
        phase=n*tau/16
        stride=cos(phase)
        z=.852-.048*stride**2
        top=z+.59
        cloth=[1,8,2,9,0,2][row]
        leaned=.128 if row==2 else .06
        for side in [-1,1]:
            hip=V((0,.107*side,z))
            ankle=V((stride*side*.303,.115*side,.09+.158*max(0,-side*sin(phase))))
            knee=joint(hip,ankle,(1,.09*side,0),.408)
            rod(hip,knee,.118,cloth)
            rod(knee,ankle,.079,0)
            rod(ankle-V((.078,0,.015)),ankle+V((.164,0,-.04)),.066,6)
            shoulder=V((leaned,.18*side,top-.114))
            hand=V((.08-.242*stride*side,.238*side,top-.652+.045*stride**2))
            if side==-1 and row:
                hand=V((.41+.055*stride,-.209,top-.32+.025*sin(phase)))
                if row==1:hand.x-=.19
                if row in (2,3,4):
                    foot=V((hand.x-.18*stride,hand.y,.025+.19*max(0,sin(phase))))
                    end=hand+(hand-foot)*[0,0,.36,.66,.72][row]
                    rod(foot.lerp(end,.075),foot.lerp(end,.925),.032,2)
                    if row==3:
                        ell(end,(.091,.078,.126),3)
                        for d in [-1,1]:rod(end+V((0,0,-.142)),end+V((d*.125,0,.136)),.027,3)
                    if row==4:ell(end,(.05,.048,.202),3)
                if row==5:
                    ell(hand+V((0,0,-.22)),(.108,.084,.132),3)
                    rod(hand,hand-V((0,0,.12)),.018,2)
            elbow=joint(shoulder,hand,(-1,side*.35,-.63),.323)
            rod(shoulder,elbow,.106,cloth)
            rod(elbow,hand,.082,cloth)
            ell(hand,(.055,.049,.069),2)
        hem=[.35,.105,.53,.10,.49,.18][row]
        fabric([(-.104+.04*sin(phase),0,hem,.403,.277),(0,0,z,.213,.189),(leaned,0,top-.12,.2,.272),(leaned,0,top,.112,.13)],cloth,phase)
        ell((0,0,z+.103),(.222,.204,.066),2)
        ell((leaned+.018,0,top+.108),(.136,.131,.182),0)
        if row in (0,3):
            ell((leaned,0,top+.18),(.411,.38,.039),2)
            fabric([(leaned,0,top+.18,.41,.38),(-.01,0,top+.345,.135,.132),(-.185 if row==3 else -.01,0,top+(.755 if row==3 else .415),.006,.006)],2 if row==0 else 9)
        if row==0:
            rod((-.855,-.28,z-.146),(.341,-.28,z+.2),.035,6)
            rod((.192,-.28,z+.062),(.135,-.28,z+.258),.021,3)
        if row==1:
            rod((.276,-.21,top-.34),(-.11,-.21,top+.67),.024,2)
            fabric([(-.12,-.21,top+.39,.811,.77),(-.12,-.21,top+.57,.461,.44),(-.12,-.21,top+.669,.018,.018)],8)
            ell((-.068,0,top+.295),(.085,.086,.085),6)
        if row==2:
            ell((-.23,0,top-.21),(.229,.24,.324),2)
            for k in range(29):
                a=tau*k/29
                ell((.045+.24*cos(a),.263*sin(a),top-.047+.035*sin(7*a)),(.099,.081,.104+.04*cos(9*a)),3)
        if row in (4,5):
            ell((leaned,0,top+.168),(.175,.159,.192),3 if row==4 else 1)
            if row==4:ell((-.085,0,top+.34),(.231,.052,.073),2)
        s.render.filepath='/tmp/visitors/%03d.png'%(row*16+n)
        b.ops.render.render(write_still=True)
