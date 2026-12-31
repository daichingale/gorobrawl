"""blender -b -t 6 -P scripts/render-shinobi.py
montage /tmp/shinobi/??.png -background none -tile 8x4 -geometry 160x160+0+0 -quality 94 public/skies/shinobi.webp
"""
import sys, os
sys.path.insert(0,os.path.dirname(__file__))
from title_rig import b, m, V, s, ell, rod, joint, wrap
os.makedirs('/tmp/shinobi',exist_ok=True)
for n in range(32):
    u=n/31
    for o in list(s.objects):
        if o.type=='MESH':b.data.objects.remove(o,do_unlink=True)
    fall=max(0,1-u/.225)
    def ease(x):
        x=max(0,min(1,x))
        return x*x*(3-2*x)
    stand=ease((u-.30)/.27)
    seal=ease((u-.39)/.26)
    load=m.exp(-((u-.296)/.061)**2)
    h=V((-.08+.056*stand,0,.487+.23*fall-.134*load+.196*stand+.006*m.sin(10*u)))
    angle=.77+.28*load-.29*fall-.72*stand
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
        ankle=V(((-.48 if near else .307),side*.21,.075+(fall*.25 if near else .19*fall)))
        knee=joint(hip,ankle,(.85,side*.68,.13),.435)
        rod(hip,knee,.125,1)
        rod(hip,hip.lerp(knee,.73),.142,0)
        ell(knee,(.095,.088,.094),2)
        rod(knee,ankle,.078)
        wrap(knee,ankle,.078)
        rod(ankle-V((.047,0,.02)),ankle+V((.167,0,-.04-.102*fall)),.052,6,1.16)
        shoulder=neck-.115*up+V((0,side*.165,0))
        hand=V((.242-.52*fall,-.242,.05+.75*fall+.056*(1-load))) if near else h+V((-.343,.175,.08+.19*fall))
        # Keep the wrists clear of the chest before bringing the palms together.
        hand=hand.lerp(neck+V((.32,side*.039,-.036)),seal)
        hand.x+=.22*m.sin(m.pi*seal)
        elbow=joint(shoulder,hand,(-1+1.1*seal,side*(.35+.53*seal),.15-1.15*seal),.342)
        rod(shoulder,elbow,.084,1)
        ell(shoulder,(.103,.093,.103),0)
        rod(elbow,hand,.056)
        wrap(elbow,hand,.056)
        ell(hand,(.062,.044,.048),6)
        for j in range(4):
            base=hand+V((.026,j*.013-.022,0)).lerp(V((.037-.022*j,0,.02)),seal)
            tip=hand+V((.09,j*.017-.03,-.04)).lerp(V((.037-.022*j-.013,-side*.023,.176-.018*j if j<2 else .07)),seal)
            rod(base,tip,.016,1)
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
            p=neck+V((-f*(.84-j*.2),.08*j,f*(.095+.14*fall-.14*stand-.07*j)+.081*f*m.sin(13*f-18*u+j)))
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
