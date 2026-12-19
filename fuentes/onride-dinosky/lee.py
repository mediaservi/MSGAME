import json,os,numpy as np
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def lee(f):
    d=json.load(open(f)); base=os.path.dirname(f)
    bufs=[np.fromfile(os.path.join(base,b['uri']),dtype=np.uint8) for b in d['buffers']]
    def acc(i):
        a=d['accessors'][i]; bv=d['bufferViews'][a['bufferView']]; dt=np.dtype(CT[a['componentType']]); n=NC[a['type']]
        off=bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride',0)
        if st and st!=dt.itemsize*n:
            raw=bufs[bv['buffer']][off:off+st*a['count']].reshape(a['count'],st)[:,:dt.itemsize*n].copy()
            return raw.view(dt).reshape(a['count'],n)
        return bufs[bv['buffer']][off:off+dt.itemsize*n*a['count']].view(dt).reshape(a['count'],n)
    out=[]
    for ni,nd in enumerate(d['nodes']):
        if 'mesh' not in nd: continue
        for p in d['meshes'][nd['mesh']]['primitives']:
            A=p['attributes']
            out.append(dict(mat=d['materials'][p['material']]['name'],node=nd,pos=acc(A['POSITION']).astype(np.float32),nor=acc(A['NORMAL']).astype(np.float32),uv=acc(A['TEXCOORD_0']).astype(np.float32),idx=acc(p['indices']).astype(np.int64).reshape(-1,3)))
    return d,out
