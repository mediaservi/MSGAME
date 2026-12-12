# VULKAN · la MÁSCARA TIKI del capó del buggy, según el cartel: placa de madera de rostro ovalado y estrecho, frente con uve tallada,
# banda de muescas sobre los ojos, cejas gruesas que bajan al entrecejo, ojos almendrados con párpado grueso, nariz ancha, boca con labio
# grueso y dientes, barbilla con triángulo y surcos en las mejillas. Mira a +z; espalda plana, cerrada y con marco tallado.
# Uso: python3 mascara_capo.py <carpeta de salida>      (escribe mascara-capo.glb, malla 'mascara'). No toca tiki_cartel.py.
import sys, math
import numpy as np
from tikis import smin, smax, caja, elip, ruido, malla
from isla import glb

SAL = sys.argv[1] if len(sys.argv) > 1 else '.'
CY, RX, RY = .56, .158, .318                     # centro y semiejes del óvalo de la placa
BY, BC, BW, BH, BE, TC, TH = .385, .8, .124, .080, 2.3, .70, .32   # boca: centro, caída de las comisuras, medio ancho, medio alto, exponente; dientes

def mascara():
    res = .0042; lo = np.array([-.20, .20, -.09], np.float32); n = (np.array([.40, .74, .30])/res).astype(int)
    X = (lo[0]+np.arange(n[0], dtype=np.float32)*res)[:, None, None]+np.zeros(n, np.float32); Y = (lo[1]+np.arange(n[1], dtype=np.float32)*res)[None, :, None]+np.zeros(n, np.float32)
    Z = (lo[2]+np.arange(n[2], dtype=np.float32)*res)[None, None, :]+np.zeros(n, np.float32)
    AX = np.abs(X)
    # ── placa: óvalo estrecho (más ancho arriba que en la barbilla), cara frontal ligeramente abombada, espalda plana
    wy = .160-.088*np.clip((.70-Y)/.43, 0, 1)**1.25                      # escudo: hombros anchos arriba y lados que bajan juntos al mentón
    ov = smax(AX-wy, np.abs(Y-CY)-RY, .085)
    rx = RX
    zf = .052+.022*np.clip(1-(X/RX)**2-((Y-CY)/RY)**2, 0, 1)            # cara frontal: abombada
    d = smax(ov, np.maximum(-.008-Z, Z-zf), .012)
    # ── marco tallado en la espalda: un surco que rodea la placa y una cruz central
    marco = np.maximum(np.abs(ov+.028)-.005, Z-(-.002))
    d = smax(d, -marco, .002)
    # ── frente: uve tallada (dos surcos que bajan al centro) y una banda de muescas sobre las cejas
    for sg in (1, -1):
        v = np.maximum(np.abs(Y-(.842-1.25*AX))-.0075, np.maximum(-sg*X, .80-Y)*0+(Y-.865))
        d = smax(d, -np.maximum(np.maximum(v, AX-.115), -(Z-(zf-.012))), .003)
    band = np.maximum(np.maximum(np.abs(Y-.728)-.017, AX-.118), np.maximum(Z-(zf+.018), .010-Z)); d = smin(d, band, .006)
    notch = np.maximum(np.abs(((X+.5) % .030)-.015)-.0065, np.maximum(np.abs(Y-.728)-.021, -(Z-(zf+.006)))); d = smax(d, -np.maximum(notch, AX-.112), .002)
    # ── cejas: dos vigas gruesas que bajan hacia el entrecejo
    for sd in (-1, 1):
        ang = .36*sd; xr = (X-sd*.076)*math.cos(ang)+(Y-.668)*math.sin(ang); yr = -(X-sd*.076)*math.sin(ang)+(Y-.668)*math.cos(ang)
        cej = np.maximum(np.maximum(np.abs(xr)-.074, np.abs(yr)-.024+.008*np.clip(xr*sd/.074, -1, 1)), np.abs(Z-(zf+.032))-.040)-.012
        d = smin(d, cej, .010)
    # ── ojos almendrados: cuenca honda y párpado grueso y liso alrededor
    for sd in (-1, 1):
        ang = .30*sd; ex, ey = sd*.070, .608; xr = (X-ex)*math.cos(ang)+(Y-ey)*math.sin(ang); yr = -(X-ex)*math.sin(ang)+(Y-ey)*math.cos(ang)
        yq = yr/(.034*(1-.40*np.clip(np.abs(xr)/.062, 0, 1)**2)); q = np.sqrt((xr/.062)**2+yq**2)
        d = smin(d, np.maximum(np.sqrt(np.maximum(np.abs(q-1.08)*.034, 0)**2+np.maximum(np.abs(Z-(zf+.006))-.012, 0)**2)-.0135, np.abs(xr)-.074), .008)   # párpado
        d = smax(d, -np.maximum((q-.92)*.034, -(Z-(zf-.034))), .004)                                                                                     # cuenca
    # ── nariz: caballete desde el entrecejo y aletas anchas
    t = np.clip((.66-Y)/.17, 0, 1); cab = np.sqrt((X/(.020+t*.024))**2+((Z-(zf-.006))/(.034+t*.066))**2)-1; cab = np.maximum(cab*.022, np.maximum(Y-.655, .47-Y)); d = smin(d, cab, .016)
    d = smin(d, elip(X, Y, Z, (0, .492, zf+.052), (.040, .034, .040)), .016)
    for sd in (-1, 1):
        d = smin(d, elip(X, Y, Z, (sd*.045, .480, zf+.030), (.028, .024, .032)), .012)
        d = smax(d, -elip(X, Y, Z, (sd*.026, .458, zf+.052), (.012, .009, .018)), .004)
    # ── boca: labio grueso y curvo, hueco y dos filas de dientes cuadrados
    by = BY-AX*AX*BC*1.6; qb = ((AX/BW)**BE+(np.abs(Y-by)/BH)**BE)**(1/BE)
    lab = np.sqrt(np.maximum(np.abs(qb-1.13)*BH, 0)**2+np.maximum(np.abs(Z-(zf+.012))-.016, 0)**2)-.020; d = smin(d, np.maximum(lab, AX-.150), .010)
    d = smax(d, -np.maximum((qb-.90)*BH, -(Z-.012)), .005)
    for fy in (1, -1):
        die = np.maximum(np.abs(((X+.5+.015) % .0330)-.0165)-.0128, np.abs((Y-by)-fy*BH*TC)-BH*TH)
        die = np.maximum(np.maximum(die, np.abs(Z-(zf+.010))-.020), (qb-1.02)*BH); d = smin(d, die-.002, .002)
    # ── barbilla: un triángulo tallado que apunta arriba, y surcos en las mejillas
    d = smax(d, -np.maximum(np.maximum(np.maximum(np.abs(Y-(.300+AX*1.15))-.0085, Y-.356), AX-.075), -(Z-(zf-.010))), .003)
    for sg in (-1, 1):
        for k, (cx, ln) in enumerate(((.112, .070),)):
            ang = -.42*sg; xr = (X-sg*cx)*math.cos(ang)+(Y-(.545-k*.030))*math.sin(ang); yr = -(X-sg*cx)*math.sin(ang)+(Y-(.545-k*.030))*math.cos(ang)
            d = smax(d, -np.maximum(np.maximum(np.abs(yr)-.0032, np.abs(xr)-ln*.5), -(Z-(zf-.004))), .0025)
    d += .0016*np.sin(X*240+7*np.sin(Y*13+X*9))*np.clip((Z-.020)/.01, 0, 1)*np.clip((zf-Z)/.012, 0, 1)*np.clip(-ov/.02, 0, 1)   # veta de la madera
    d += ruido(d.shape, 11, .00045, 80)
    return malla(d, lo, res, 40000)

if __name__ == '__main__':
    v, nn, ao, f = mascara()
    dy = v[:, 1]-(BY-v[:, 0]**2*BC*1.6); qv = ((np.abs(v[:, 0])/BW)**BE+(np.abs(dy)/BH)**BE)**(1/BE); den = qv < 1.0
    die = den & (np.abs(np.abs(dy)-TC*BH) < (TH+.03)*BH) & (v[:, 2] > .045); hue = np.abs(((v[:, 0]+.5+.015) % .0330)-.0165) > .0132
    ao = np.where(die & ~hue, np.maximum(ao, .95), np.where(die & hue, np.minimum(ao, .15), ao))      # dientes claros, juntas oscuras
    ao = np.where(den & ((v[:, 2] < .030) | (np.abs(dy) < (TC-TH-.02)*BH)), np.minimum(ao, .06), ao)   # fondo de la boca, negro
    print('mascara capo', len(v), len(f), v.min(0).round(3), v.max(0).round(3))
    nb = glb([('mascara', v, nn, np.stack([ao, ao, ao, ao], 1), np.zeros((len(v), 4)), f)], SAL+'/mascara-capo.glb'); print('mascara-capo.glb', round(nb/1e6, 2), 'MB')
