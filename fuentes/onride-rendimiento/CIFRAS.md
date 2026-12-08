# OnRide · cifras de rendimiento por viaje (08-12-2026)

Presupuesto para Meta Quest 3 (un ojo, por fotograma): **150 llamadas de dibujo** y **500 k triángulos**. En las gafas cada ojo vuelve a dibujar, así que el coste real es casi el doble.

Medido sobre main v47.3 + los arreglos comunes (v47.4) con Playwright y swiftshader, 1280×720, en pantalla: se salta el reloj del viaje cada 4 s, se dejan pasar 4 fotogramas y se lee `renderer.info`. Cada viaje puede verlo en directo con `onride.html?rend=1` (marcador abajo a la derecha) o con `ORREND.informe()` en la consola.

**Lo común a todos (estación viva, v46.1)**: unas 120 mallas sin compartir geometría (≈ 120 llamadas) y 132 k triángulos, 8 con esqueleto. Explica casi todos los picos de los primeros y últimos 15 s. Se arregla en `onride-estacion.js` (es común), no en cada viaje.

| Viaje | Llamadas (mediana / pico) | Tramos > 150 | Triángulos (mediana / pico) | Tramos > 500 k | Peores segundos |
|---|---|---|---|---|---|
| VULKAN | 126 / 324 | 41 % | 795 k / 1209 k | 100 % | llamadas 194, 198, 202 s · triángulos 14, 18, 198 s |
| MADMINE | 90 / 237 | 11 % | 500 k / 714 k | 50 % | llamadas 126, 138, 142 s · triángulos 2, 138, 142 s |
| WILD WATERS | 255 / 579 | 88 % | 556 k / 1015 k | 66 % | llamadas 218, 222, 226 s · triángulos 218, 222, 226 s |
| CYBERTRIP | 83 / 218 | 8 % | 389 k / 516 k | 10 % | llamadas 182, 186, 190 s · triángulos 154, 190, 194 s |
| MEVI SKY | 235 / 403 | 96 % | 539 k / 745 k | 71 % | llamadas 186, 190, 194 s · triángulos 10, 190, 194 s |
| HOLIDAY WORLD | 123 / 379 | 36 % | 424 k / 887 k | 31 % | llamadas 38, 246, 282 s · triángulos 214, 218, 222 s |

### VULKAN (205 s)

2 s: 199 · 989 k · 6 s: 187 · 1027 k · 10 s: 200 · 1051 k · 14 s: 227 · 1209 k · 18 s: 222 · 1185 k · 22 s: 217 · 1090 k · 26 s: 197 · 1009 k · 30 s: 192 · 993 k · 34 s: 166 · 920 k · 38 s: 162 · 922 k · 42 s: 165 · 935 k · 46 s: 155 · 888 k · 50 s: 147 · 846 k · 54 s: 165 · 865 k · 58 s: 160 · 866 k · 62 s: 148 · 845 k · 66 s: 132 · 789 k · 70 s: 109 · 725 k · 74 s: 109 · 744 k · 78 s: 91 · 781 k · 82 s: 89 · 767 k · 86 s: 82 · 721 k · 90 s: 75 · 679 k · 94 s: 79 · 680 k · 98 s: 80 · 710 k · 102 s: 80 · 725 k · 106 s: 78 · 697 k · 110 s: 77 · 614 k · 114 s: 75 · 673 k · 118 s: 71 · 655 k · 122 s: 70 · 627 k · 126 s: 69 · 628 k · 130 s: 72 · 640 k · 134 s: 69 · 629 k · 138 s: 67 · 597 k · 142 s: 66 · 593 k · 146 s: 216 · 1014 k · 150 s: 218 · 1029 k · 154 s: 203 · 1020 k · 158 s: 165 · 900 k · 162 s: 149 · 861 k · 166 s: 119 · 767 k · 170 s: 85 · 614 k · 174 s: 78 · 591 k · 178 s: 102 · 632 k · 182 s: 126 · 792 k · 186 s: 112 · 795 k · 190 s: 116 · 808 k · 194 s: 322 · 1066 k · 198 s: 324 · 1096 k · 202 s: 298 · 999 k

### MADMINE (146 s)

2 s: 160 · 673 k · 6 s: 106 · 625 k · 10 s: 99 · 611 k · 14 s: 99 · 611 k · 18 s: 121 · 635 k · 22 s: 121 · 635 k · 26 s: 135 · 638 k · 30 s: 118 · 602 k · 34 s: 92 · 406 k · 38 s: 114 · 497 k · 42 s: 114 · 459 k · 46 s: 87 · 411 k · 50 s: 95 · 431 k · 54 s: 60 · 353 k · 58 s: 61 · 320 k · 62 s: 42 · 238 k · 66 s: 61 · 336 k · 70 s: 71 · 397 k · 74 s: 74 · 455 k · 78 s: 83 · 529 k · 82 s: 64 · 419 k · 86 s: 62 · 436 k · 90 s: 85 · 485 k · 94 s: 95 · 530 k · 98 s: 82 · 415 k · 102 s: 85 · 478 k · 106 s: 71 · 489 k · 110 s: 80 · 500 k · 114 s: 90 · 545 k · 118 s: 84 · 533 k · 122 s: 83 · 528 k · 126 s: 189 · 532 k · 130 s: 92 · 555 k · 134 s: 75 · 470 k · 138 s: 237 · 714 k · 142 s: 224 · 703 k

### WILD WATERS (232 s)

2 s: 367 · 853 k · 6 s: 356 · 839 k · 10 s: 315 · 833 k · 14 s: 310 · 811 k · 18 s: 290 · 747 k · 22 s: 284 · 748 k · 26 s: 264 · 713 k · 30 s: 274 · 617 k · 34 s: 275 · 642 k · 38 s: 254 · 593 k · 42 s: 250 · 561 k · 46 s: 232 · 552 k · 50 s: 252 · 524 k · 54 s: 199 · 458 k · 58 s: 194 · 492 k · 62 s: 170 · 452 k · 66 s: 183 · 459 k · 70 s: 178 · 463 k · 74 s: 173 · 464 k · 78 s: 198 · 479 k · 82 s: 173 · 472 k · 86 s: 162 · 448 k · 90 s: 167 · 456 k · 94 s: 225 · 536 k · 98 s: 262 · 587 k · 102 s: 308 · 706 k · 106 s: 327 · 728 k · 110 s: 332 · 717 k · 114 s: 312 · 632 k · 118 s: 305 · 581 k · 122 s: 293 · 529 k · 126 s: 441 · 867 k · 130 s: 255 · 501 k · 134 s: 259 · 522 k · 138 s: 252 · 516 k · 142 s: 287 · 557 k · 146 s: 251 · 551 k · 150 s: 223 · 489 k · 154 s: 202 · 486 k · 158 s: 222 · 556 k · 162 s: 256 · 635 k · 166 s: 271 · 683 k · 170 s: 289 · 697 k · 174 s: 275 · 670 k · 178 s: 189 · 505 k · 182 s: 167 · 444 k · 186 s: 89 · 238 k · 190 s: 84 · 237 k · 194 s: 78 · 232 k · 198 s: 76 · 232 k · 202 s: 70 · 274 k · 206 s: 52 · 258 k · 210 s: 104 · 430 k · 214 s: 312 · 728 k · 218 s: 546 · 986 k · 222 s: 579 · 1015 k · 226 s: 506 · 935 k · 230 s: 385 · 851 k

### CYBERTRIP (197 s)

2 s: 146 · 513 k · 6 s: 113 · 496 k · 10 s: 97 · 496 k · 14 s: 97 · 490 k · 18 s: 72 · 472 k · 22 s: 62 · 361 k · 26 s: 62 · 361 k · 30 s: 64 · 366 k · 34 s: 90 · 406 k · 38 s: 125 · 413 k · 42 s: 129 · 473 k · 46 s: 133 · 487 k · 50 s: 132 · 472 k · 54 s: 104 · 364 k · 58 s: 107 · 376 k · 62 s: 102 · 398 k · 66 s: 83 · 433 k · 70 s: 78 · 394 k · 74 s: 99 · 392 k · 78 s: 78 · 382 k · 82 s: 93 · 454 k · 86 s: 103 · 441 k · 90 s: 104 · 438 k · 94 s: 101 · 411 k · 98 s: 100 · 405 k · 102 s: 99 · 389 k · 106 s: 76 · 342 k · 110 s: 75 · 336 k · 114 s: 64 · 325 k · 118 s: 69 · 366 k · 122 s: 35 · 171 k · 126 s: 34 · 171 k · 130 s: 67 · 352 k · 134 s: 66 · 361 k · 138 s: 70 · 371 k · 142 s: 76 · 368 k · 146 s: 66 · 360 k · 150 s: 69 · 357 k · 154 s: 110 · 516 k · 158 s: 79 · 371 k · 162 s: 62 · 324 k · 166 s: 62 · 315 k · 170 s: 62 · 323 k · 174 s: 66 · 327 k · 178 s: 75 · 343 k · 182 s: 211 · 492 k · 186 s: 218 · 508 k · 190 s: 212 · 513 k · 194 s: 154 · 513 k

### MEVI SKY (198 s)

2 s: 294 · 728 k · 6 s: 273 · 727 k · 10 s: 245 · 732 k · 14 s: 243 · 724 k · 18 s: 211 · 598 k · 22 s: 201 · 570 k · 26 s: 211 · 540 k · 30 s: 193 · 516 k · 34 s: 192 · 587 k · 38 s: 236 · 607 k · 42 s: 227 · 636 k · 46 s: 215 · 529 k · 50 s: 230 · 539 k · 54 s: 138 · 506 k · 58 s: 150 · 546 k · 62 s: 163 · 562 k · 66 s: 159 · 550 k · 70 s: 155 · 504 k · 74 s: 214 · 505 k · 78 s: 260 · 565 k · 82 s: 236 · 548 k · 86 s: 253 · 477 k · 90 s: 270 · 497 k · 94 s: 289 · 539 k · 98 s: 269 · 501 k · 102 s: 258 · 479 k · 106 s: 239 · 435 k · 110 s: 232 · 411 k · 114 s: 235 · 422 k · 118 s: 301 · 435 k · 122 s: 270 · 450 k · 126 s: 219 · 441 k · 130 s: 213 · 447 k · 134 s: 193 · 439 k · 138 s: 172 · 421 k · 142 s: 167 · 409 k · 146 s: 166 · 402 k · 150 s: 167 · 502 k · 154 s: 181 · 505 k · 158 s: 185 · 525 k · 162 s: 244 · 576 k · 166 s: 272 · 589 k · 170 s: 334 · 614 k · 174 s: 253 · 558 k · 178 s: 262 · 577 k · 182 s: 263 · 590 k · 186 s: 380 · 725 k · 190 s: 378 · 733 k · 194 s: 403 · 745 k

### HOLIDAY WORLD (299 s)

2 s: 248 · 576 k · 6 s: 243 · 584 k · 10 s: 173 · 549 k · 14 s: 131 · 451 k · 18 s: 123 · 463 k · 22 s: 124 · 456 k · 26 s: 95 · 384 k · 30 s: 105 · 384 k · 34 s: 119 · 371 k · 38 s: 348 · 800 k · 42 s: 172 · 681 k · 46 s: 164 · 688 k · 50 s: 144 · 656 k · 54 s: 73 · 407 k · 58 s: 105 · 423 k · 62 s: 72 · 383 k · 66 s: 62 · 365 k · 70 s: 53 · 345 k · 74 s: 151 · 457 k · 78 s: 147 · 441 k · 82 s: 77 · 361 k · 86 s: 34 · 111 k · 90 s: 40 · 187 k · 94 s: 194 · 236 k · 98 s: 172 · 240 k · 102 s: 129 · 217 k · 106 s: 93 · 216 k · 110 s: 64 · 200 k · 114 s: 45 · 186 k · 118 s: 40 · 178 k · 122 s: 51 · 179 k · 126 s: 32 · 168 k · 130 s: 29 · 167 k · 134 s: 127 · 451 k · 138 s: 125 · 455 k · 142 s: 216 · 446 k · 146 s: 68 · 347 k · 150 s: 84 · 343 k · 154 s: 125 · 557 k · 158 s: 122 · 556 k · 162 s: 50 · 491 k · 166 s: 31 · 274 k · 170 s: 79 · 310 k · 174 s: 67 · 301 k · 178 s: 67 · 301 k · 182 s: 129 · 684 k · 186 s: 123 · 676 k · 190 s: 107 · 661 k · 194 s: 75 · 463 k · 198 s: 53 · 444 k · 202 s: 43 · 446 k · 206 s: 37 · 428 k · 210 s: 43 · 423 k · 214 s: 155 · 818 k · 218 s: 162 · 844 k · 222 s: 166 · 887 k · 226 s: 156 · 504 k · 230 s: 94 · 419 k · 234 s: 48 · 343 k · 238 s: 40 · 314 k · 242 s: 221 · 418 k · 246 s: 379 · 642 k · 250 s: 335 · 660 k · 254 s: 270 · 426 k · 258 s: 266 · 424 k · 262 s: 161 · 393 k · 266 s: 161 · 416 k · 270 s: 237 · 407 k · 274 s: 90 · 335 k · 278 s: 67 · 265 k · 282 s: 346 · 680 k · 286 s: 331 · 632 k · 290 s: 310 · 601 k · 294 s: 267 · 576 k · 298 s: 248 · 576 k

## Qué usar (borradores/onride-rendimiento.js, `ORREND`)
- `ORREND.instancia(grupo, {min: 4})`: junta en InstancedMesh las mallas estáticas que comparten geometría y material. Solo sirve si comparten geometría: crea la geometría una vez y reutilízala.
- `ORREND.recorte(raiz, cam, {max: 250})` y su `tic()` en cada fotograma: oculta lo que queda lejos.
- `ORREND.zona(obj, sA, sB, metro)`: interiores (grutas, club, mina) visibles solo en su tramo.
- `ORREND.lod(cerca, lejos, dist)`.
- El KTX2Loader ya es único para todo OnRide (no hace falta tocar nada).
