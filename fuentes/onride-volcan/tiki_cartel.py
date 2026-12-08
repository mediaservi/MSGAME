# VULKAN · la talla tiki del CARTEL: tótem alto de madera con corona de vetas y escudo, cejas en V, ojos rasgados que arden, nariz ancha,
# boca abierta con dos filas de dientes cuadrados, barba tallada, manos sobre la barriga y piernas cortas sobre peana. Mira a +z. Altura 1.
# Uso: python3 tiki_cartel.py <carpeta de salida>      (escribe tiki-cartel.glb con dos variantes: tikiA, tikiB)
import sys, math
import numpy as np
from tikis import smin, smax, caja, elip, ruido, malla
from isla import glb

SAL = sys.argv[1] if len(sys.argv) > 1 else '.'
BY, BC, BW, BH, BE, TC, TH = .436, .9, .138, .098, 2.3, .77, .19   # boca: centro, curva de las comisuras, medio ancho, medio alto, exponente; dientes: centro y media altura (en partes de BH)

def cartel(var):
    res = .006; lo = np.array([-.30, -.02, -.26], np.float32); n = (np.array([.60, 1.06, .60])/res).astype(int)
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
    vet = np.maximum(np.maximum(np.abs((((X+.3)+.004*np.sin(Y*30+var*2)) % .050)-.025)-.0042, .850-Y), Y-.972); vet = np.maximum(vet, -(((AX/a)**3+(np.abs(Z)/(a*.87))**3)**(1/3)-.95)*a)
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
        yq = yr/(.044*(1-.38*np.clip(np.abs(xr)/.078, 0, 1)**2)); q = np.sqrt((xr/.078)**2+yq**2)                   # almendra: se afila hacia las puntas
        d = smin(d, np.maximum(np.sqrt(np.maximum(np.abs(q-1)*.040, 0)**2+np.maximum(np.abs(Z-(zf+.006))-.018, 0)**2)-.011, np.abs(xr)-.090), .012)   # párpado redondo
        d = smax(d, -np.maximum((q-.84)*.040, -(Z-(zf-.030))), .006)
    # ── nariz: caballete desde el entrecejo y aletas anchas
    t = np.clip((.745-Y)/.19, 0, 1); cab = np.sqrt((X/(.026+t*.030))**2+((Z-(zf-.01))/(.05+t*.105))**2)-1; cab = np.maximum(cab*.03, np.maximum(Y-.745, .555-Y)); d = smin(d, cab, .022)   # caballete que crece hacia abajo
    d = smin(d, elip(X, Y, Z, (0, .596, zf+.082), (.056, .048, .060)), .024)                                  # punta: una bola grande
    for sd in (-1, 1):
        d = smin(d, elip(X, Y, Z, (sd*.060, .582, zf+.046), (.038, .034, .048)), .016)                        # aletas anchas
        d = smax(d, -elip(X, Y, Z, (sd*.034, .556, zf+.085), (.017, .013, .026)), .005)                       # orificios
    # ── boca: abierta de lado a lado, comisuras caídas, labio grueso y dos filas de dientes cuadrados
    by = BY-AX*AX*BC; bw, bh = BW, BH
    qb = ((AX/bw)**BE+(np.abs(Y-by)/bh)**BE)**(1/BE)
    lab = np.sqrt(np.maximum(np.abs(qb-1.10)*bh, 0)**2+np.maximum(np.abs(Z-(zf+.012))-.020, 0)**2)-.022; d = smin(d, np.maximum(lab, AX-.192), .016)   # labio: un rollo grueso y redondo
    d = smax(d, -np.maximum((qb-.92)*bh, -(Z-.030)), .008)                                                    # hueco
    for fy, hh in ((1, TH), (-1, TH)):                                                                      # fila de arriba y fila de abajo, separadas
        die = np.maximum(np.abs(((X+.5+.02) % .040)-.02)-.0142, np.abs((Y-by)-fy*bh*TC)-bh*hh)
        die = np.maximum(np.maximum(die, np.abs(Z-(zf+.006))-.026), (qb-1.02)*bh); d = smin(d, die-.003, .003)
    # ── barba: mentón redondo con vetas en abanico
    men = elip(X, Y, Z, (0, .284, zf+.014), (.110, .060, .078)); d = smin(d, men, .012)
    abn = np.abs(((np.arctan2(X, .50-Y)*6+.5) % 1)-.5)/6*np.hypot(X, .50-Y)
    d = smax(d, -np.maximum(np.maximum(abn-.004, np.abs(Y-.268)-.046), -(Z-(zf+.02))), .004)
    # ── grietas y golpes de azuela
    d = smax(d, -np.maximum(np.abs(X-.118-.01*np.sin(Y*23+var))-.0022, np.abs(Y-.55)-.16), .003) if var else smax(d, -np.maximum(np.abs(X+.125+.012*np.sin(Y*19))-.0022, np.abs(Y-.5)-.14), .003)
    d += ruido(d.shape, 11, .0009, 70+var)
    return malla(d, lo, res, 40000)

if __name__ == '__main__':
    tro = []
    for k in range(2):
        v, nn, ao, f = cartel(k)
        dy = v[:, 1]-(BY-v[:, 0]**2*BC); qv = ((np.abs(v[:, 0])/BW)**BE+(np.abs(dy)/BH)**BE)**(1/BE); den = qv < 1.0
        die = den & (np.abs(np.abs(dy)-TC*BH) < (TH+.03)*BH) & (v[:, 2] > .140); hue = np.abs(((v[:, 0]+.5+.02) % .040)-.02) > .0150
        ao = np.where(die & ~hue, np.maximum(ao, .95), np.where(die & hue, np.minimum(ao, .15), ao))          # dientes claros, juntas oscuras: se tienen que leer de lejos
        ao = np.where(den & ((v[:, 2] < .128) | (np.abs(dy) < (TC-TH-.02)*BH)), np.minimum(ao, .06), ao)      # el fondo de la boca, negro (la oclusión de corto alcance no llega)
        for sd in (-1, 1): ao = np.where(np.sqrt(((v[:, 0]-sd*.034)/.019)**2+((v[:, 1]-.556)/.016)**2) < 1, np.minimum(ao, .1), ao)   # orificios de la nariz
        print('tiki cartel', k, len(v), len(f), v.min(0).round(3), v.max(0).round(3))
        tro.append(('tiki' + 'AB'[k], v, nn, np.stack([ao, ao, ao, ao], 1), np.zeros((len(v), 4)), f))
    nb = glb(tro, SAL+'/tiki-cartel.glb'); print('tiki-cartel.glb', round(nb/1e6, 2), 'MB')
