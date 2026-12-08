# VULKAN · la talla tiki del CARTEL: tótem alto de madera con corona de vetas y escudo, cejas en V, ojos rasgados que arden, nariz ancha,
# boca abierta con dos filas de dientes cuadrados, barba tallada, manos sobre la barriga y piernas cortas sobre peana. Mira a +z. Altura 1.
# Uso: python3 tiki_cartel.py <carpeta de salida>      (escribe tiki-cartel.glb con dos variantes: tikiA, tikiB)
import sys, math
import numpy as np
from tikis import smin, smax, caja, elip, ruido, malla
from isla import glb

SAL = sys.argv[1] if len(sys.argv) > 1 else '.'

def cartel(var):
    res = .0075; lo = np.array([-.30, -.02, -.26], np.float32); n = (np.array([.60, 1.06, .52])/res).astype(int)
    X = (lo[0]+np.arange(n[0], dtype=np.float32)*res)[:, None, None]+np.zeros(n, np.float32); Y = (lo[1]+np.arange(n[1], dtype=np.float32)*res)[None, :, None]+np.zeros(n, np.float32)
    Z = (lo[2]+np.arange(n[2], dtype=np.float32)*res)[None, None, :]+np.zeros(n, np.float32)
    AX = np.abs(X)
    # ── cabeza: columna de cantos redondos que se abre un poco en la corona
    a = .172+.020*np.clip((Y-.80)/.035, 0, 1)+.008*np.clip((Y-.84)/.16, 0, 1)+.005*np.sin(Y*9+var); zf = .150
    d = ((AX/a)**3+(np.abs(Z)/(a*.87))**3)**(1/3)*a-a; d = np.maximum(d, np.maximum(.295-Y, Y-1.0))
    # ── cuerpo: tronco más estrecho, brazos pegados, manos sobre la barriga, piernas y peana
    tor = caja(X, Y, Z, (0, .235, -.005), (.118, .075, .105), .02); d = smin(d, tor, .012)
    for sd in (-1, 1):
        d = smin(d, caja(X, Y, Z, (sd*.158, .225, -.005), (.026, .075, .085), .016), .008)                    # brazo
        d = smin(d, caja(X, Y, Z, (sd*.115, .205, .105), (.060, .026, .030), .012), .008)                     # antebrazo hacia el centro
        mano = caja(X, Y, Z, (sd*.052, .212, .128), (.034, .044, .026), .010)
        mano = smax(mano, -np.maximum(np.abs(((Y-.170) % .0225)-.01125)-.0032, -(Z-.140)), .003)              # nudillos: lamas horizontales
        d = smin(d, mano, .006)
        d = smin(d, caja(X, Y, Z, (sd*.082, .105, .0), (.058, .050, .105), .018), .008)                       # pierna
        d = smin(d, caja(X, Y, Z, (sd*.086, .030, .012), (.066, .024, .125), .008), .006)                     # pie / peana
    d = smax(d, -np.maximum(np.maximum(AX-.012, Y-.15), -(Z+.2)), .006)                                       # separación entre las piernas
    d = smax(d, -np.maximum(np.abs(Y-.118)-.004, -(Z-.085)), .003)                                            # rodillas: un surco
    # ── corona: vetas verticales y escudo central con su ranura
    vet = np.maximum(np.abs((((X+.3)+.004*np.sin(Y*30+var*2)) % .050)-.025)-.0042, .850-Y); vet = np.maximum(vet, -(((AX/a)**3+(np.abs(Z)/(a*.87))**3)**(1/3)-.925)*a)
    d = smax(d, -np.maximum(vet, AX-.36), .004)
    esc = np.maximum(np.maximum(AX-.046+np.clip(.875-Y, 0, 1)*.9, np.abs(Y-.925)-.085), np.abs(Z-(zf+.018))-.03); d = smin(d, esc-.004, .006)
    d = smax(d, -np.maximum(np.maximum(np.abs(np.sqrt((X/.024)**2+((Y-.935)/.052)**2)-1)*.024-.004, -(Z-(zf+.034))), 0*X-1+1), .003)
    d = smax(d, -np.maximum(np.maximum(AX-.004, np.abs(Y-.935)-.032), -(Z-(zf+.034))), .003)
    # ── dos fajas bajo la corona que bajan en V hacia el entrecejo
    for y0 in (.822, .792):
        d = smax(d, -np.maximum(np.abs(Y-(y0-np.clip(.07-AX, 0, 1)*.55))-.0045, -(np.sqrt((X/a)**2+(Z/(a*.87))**2)-.90)*a), .003)
    # ── cejas: dos vigas gruesas, bajas por dentro (ceño), con muescas
    for sd in (-1, 1):
        ang = .40*sd; xr = (X-sd*.090)*math.cos(ang)+(Y-.742)*math.sin(ang); yr = -(X-sd*.090)*math.sin(ang)+(Y-.742)*math.cos(ang)
        cej = np.maximum(np.maximum(np.abs(xr)-.088, np.abs(yr)-.026+.012*np.clip(xr*sd/.088, -1, 1)), np.abs(Z-(zf+.005))-.056)-.014
        cej = smax(cej, -np.maximum(np.maximum(np.abs(yr-.004)-.003, np.abs(xr)-.07), -(Z-(zf+.058))), .003); d = smin(d, cej, .012)
    # ── ojos rasgados: párpado en relieve y cuenca honda (dentro va la brasa, la pone el visor)
    for sd in (-1, 1):
        ang = .30*sd; ex, ey = sd*.086, .665; xr = (X-ex)*math.cos(ang)+(Y-ey)*math.sin(ang); yr = -(X-ex)*math.sin(ang)+(Y-ey)*math.cos(ang)
        q = np.sqrt((xr/.068)**2+(yr/.038)**2)
        d = smin(d, np.maximum(np.abs(q-1)*.036-.010, np.abs(Z-(zf+.004))-.030), .008)
        d = smax(d, -np.maximum((q-.80)*.036, -(Z-(zf-.030))), .005)
    # ── nariz: caballete desde el entrecejo y aletas anchas
    t = np.clip((.735-Y)/.175, 0, 1); nar = np.maximum(np.maximum(AX-(.022+t*.030), np.abs(Y-.648)-.090), Z-(zf+.030+t*.058)); nar = np.maximum(nar, -(Z-.08)); d = smin(d, nar-.006, .012)
    for sd in (-1, 1): d = smin(d, elip(X, Y, Z, (sd*.046, .575, zf+.040), (.036, .029, .044)), .012)
    # ── boca: abierta de lado a lado, comisuras caídas, labio grueso y dos filas de dientes cuadrados
    by = .462-AX*AX*1.6; bw, bh = .128, .066
    qb = ((AX/bw)**3.2+(np.abs(Y-by)/bh)**3.2)**(1/3.2)
    d = smin(d, np.maximum(np.abs(qb-1.07)*bh-.020, np.abs(Z-(zf+.006))-.040), .012)                          # labio
    d = smax(d, -np.maximum((qb-.93)*bh, -(Z-.060)), .006)                                                    # hueco
    die = np.maximum(np.abs(((X+.5+.0215) % .043)-.0215)-.0145, np.abs(np.abs(Y-by)-bh*.60)-bh*.36)
    die = np.maximum(np.maximum(die, np.abs(Z-(zf-.016))-.026), (qb-1.0)*bh); d = smin(d, die-.002, .002)
    # ── barba: mentón redondo con vetas en abanico
    men = elip(X, Y, Z, (0, .350, zf-.035), (.118, .060, .062)); d = smin(d, men, .014)
    abn = np.abs(((np.arctan2(X, .47-Y)*5.5+.5) % 1)-.5)/5.5*np.hypot(X, .47-Y)
    d = smax(d, -np.maximum(np.maximum(abn-.0045, np.abs(Y-.335)-.045), -(Z-(zf-.012))), .003)
    # ── grietas y golpes de azuela
    d = smax(d, -np.maximum(np.abs(X-.118-.01*np.sin(Y*23+var))-.0022, np.abs(Y-.55)-.16), .003) if var else smax(d, -np.maximum(np.abs(X+.125+.012*np.sin(Y*19))-.0022, np.abs(Y-.5)-.14), .003)
    d += ruido(d.shape, 11, .0016, 70+var)
    return malla(d, lo, res, 20000)

if __name__ == '__main__':
    tro = []
    for k in range(2):
        v, nn, ao, f = cartel(k); print('tiki cartel', k, len(v), len(f), v.min(0).round(3), v.max(0).round(3))
        tro.append(('tiki' + 'AB'[k], v, nn, np.stack([ao, ao, ao, ao], 1), np.zeros((len(v), 4)), f))
    nb = glb(tro, SAL+'/tiki-cartel.glb'); print('tiki-cartel.glb', round(nb/1e6, 2), 'MB')
