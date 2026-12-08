# Riggea el robot estático (a3D-robot) con el esqueleto común de 22 huesos (mixamorig) copiado de a3D-aldeano-rig.
# Huesos colocados en las articulaciones del robot (medidas en su vista frontal); pesos rígidos por pieza (es una máquina) con un poco de mezcla en las juntas.
import bpy,sys,math,mathutils
from mathutils import Vector as V
bpy.ops.wm.read_factory_settings(use_empty=True)
args=sys.argv[sys.argv.index('--')+1:]; OUT=args[0]
def imp(p):
    b=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=p); return [o for o in bpy.data.objects if o not in b]
ald=imp('/home/user/rig/aldeano.glb'); arm=[o for o in ald if o.type=='ARMATURE'][0]
for o in ald:
    if o.type=='MESH': bpy.data.objects.remove(o,do_unlink=True)
rob=[o for o in imp('/home/user/rig/robot.glb') if o.type=='MESH'][0]
# aplica la transformación del robot a la malla (coordenadas de mundo)
mw=rob.matrix_world.copy(); rob.data.transform(mw); rob.matrix_world=mathutils.Matrix.Identity(4); rob.parent=None
X,LX,LY=.128,.36,.0
J={'Hips':(0,0,-.44),'Spine':(0,0,-.33),'Spine1':(0,0,-.19),'Spine2':(0,0,-.05),'Neck':(0,0,.115),'Head':(0,0,.20),
 'LeftShoulder':(.11,0,.05),'LeftArm':(.355,0,.022),'LeftForeArm':(.585,0,.022),'LeftHand':(.715,0,.022),
 'RightShoulder':(-.11,0,.05),'RightArm':(-.355,0,.022),'RightForeArm':(-.585,0,.022),'RightHand':(-.715,0,.022),
 'LeftUpLeg':(X,0,-.50),'LeftLeg':(X,0,-.665),'LeftFoot':(X,0,-.835),'LeftToeBase':(X,-.12,-.925),
 'RightUpLeg':(-X,0,-.50),'RightLeg':(-X,0,-.665),'RightFoot':(-X,0,-.835),'RightToeBase':(-X,-.12,-.925)}
FIN={'Head':(0,0,.9),'LeftHand':(.83,0,.022),'RightHand':(-.83,0,.022),'LeftToeBase':(X,-.24,-.925),'RightToeBase':(-X,-.24,-.925)}
HIJO={'Hips':'Spine','Spine':'Spine1','Spine1':'Spine2','Spine2':'Neck','Neck':'Head','LeftShoulder':'LeftArm','LeftArm':'LeftForeArm','LeftForeArm':'LeftHand',
 'RightShoulder':'RightArm','RightArm':'RightForeArm','RightForeArm':'RightHand','LeftUpLeg':'LeftLeg','LeftLeg':'LeftFoot','LeftFoot':'LeftToeBase',
 'RightUpLeg':'RightLeg','RightLeg':'RightFoot','RightFoot':'RightToeBase'}
bpy.context.view_layer.objects.active=arm; bpy.ops.object.mode_set(mode='EDIT')
inv=arm.matrix_world.inverted(); eb=arm.data.edit_bones
for n,p in J.items():
    b=eb['mixamorig'+n]; roll=b.roll
    b.head=inv@V(p); t=FIN.get(n) or J[HIJO[n]]; b.tail=inv@V(t); b.roll=roll
for b in eb: b.use_connect=False
bpy.ops.object.mode_set(mode='OBJECT')
# pesos: segmento de hueso más cercano, con reglas por pieza
def seg(a,b,p):
    ab=b-a; t=max(0,min(1,(p-a).dot(ab)/max(1e-9,ab.dot(ab)))); return (a+ab*t-p).length
S={}
for n in J: a=V(J[n]); b=V(FIN.get(n) or J[HIJO[n]]); S[n]=(a,b)
grupos={n:rob.vertex_groups.new(name='mixamorig'+n) for n in J}
for v in rob.data.vertices:
    p=v.co; x,y,z=p
    if z>.13: c={'Head':1.0}
    elif z>.08 and abs(x)<.12: c={'Neck':1.0}
    elif -.62<z<-.15 and abs(x)>.235 and abs(x)<.5: c={'Hips':1.0}          # herramientas colgadas del cinturón
    elif abs(x)<.31 and z>-.47 and z<=.13:                                     # tronco: por alturas
        d=sorted(((seg(*S[n],p),n) for n in ('Hips','Spine','Spine1','Spine2')))
        c={d[0][1]:1.0}
    else:
        cand=[n for n in J if n not in ('Head','Neck')]
        if z<=-.47: cand=[n for n in cand if 'Leg' in n or 'Foot' in n or 'Toe' in n or n=='Hips']
        elif abs(x)>=.31: cand=[n for n in cand if 'Arm' in n or 'Hand' in n or 'Shoulder' in n]
        d=sorted(((seg(*S[n],p),n) for n in cand))
        c={d[0][1]:1.0}
        if len(d)>1 and d[1][0]-d[0][0]<.015:                                  # junta: mezcla suave
            w=.5+.5*(d[1][0]-d[0][0])/.015; c={d[0][1]:w,d[1][1]:1-w}
    for n,w in c.items(): grupos[n].add([v.index],w,'REPLACE')
rob.name='robot'; rob.data.name='robot'
rob.parent=arm; rob.matrix_parent_inverse=arm.matrix_world.inverted()
m=rob.modifiers.new('arm','ARMATURE'); m.object=arm
# prueba de pose opcional
if len(args)>1 and args[1]=='pose':
    bpy.context.view_layer.objects.active=arm; bpy.ops.object.mode_set(mode='POSE'); pb=arm.pose.bones
    pb['mixamorigLeftArm'].rotation_mode='XYZ'; pb['mixamorigLeftArm'].rotation_euler=(0,0,math.radians(-60))
    pb['mixamorigRightForeArm'].rotation_mode='XYZ'; pb['mixamorigRightForeArm'].rotation_euler=(math.radians(70),0,0)
    pb['mixamorigLeftUpLeg'].rotation_mode='XYZ'; pb['mixamorigLeftUpLeg'].rotation_euler=(math.radians(-40),0,0)
    pb['mixamorigHead'].rotation_mode='XYZ'; pb['mixamorigHead'].rotation_euler=(0,math.radians(30),0)
    bpy.ops.object.mode_set(mode='OBJECT'); bpy.ops.wm.save_as_mainfile(filepath=OUT); sys.exit(0)
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_skins=True,export_animations=False,export_yup=True,export_apply=False,use_selection=False)
print('OK',OUT)
