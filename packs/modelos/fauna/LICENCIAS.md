# Biblioteca común de fauna (v50.7)

Modelos de **Poly Pizza** (https://poly.pizza), bajados de su ficha y preparados para MSGAME con `fuentes/onride-wildwaters/fauna_hornea.py`: una pose (o varios fotogramas) de la animación,
color (y textura) horneado en color por vértice, morro hacia **+Z**, patas en **y = 0**, escala en metros reales (el eje largo del cuerpo mide lo que un animal de verdad; el fichero dice el alto en las medidas),
decimados a ≤ ~1 500 triángulos y sin esqueleto. Cada GLB trae una malla por fotograma: `<nombre>_0`, `<nombre>_1`…  Se cargan con `GLTFLoader`; el material lo pone el juego (color por vértice).
WILD WATERS los lleva dentro de `packs/onride/wildwaters/modelos/fauna.glb` (junto con las versiones ligeras `<nombre>L_N` de las especies de las laderas, ~250 triángulos, para los animales lejanos).

## Licencias y crédito (obligatorio en lo CC-BY)

- **CC0 1.0** (Quaternius): dominio público, sin obligación de crédito (se cita por cortesía).
- **CC-BY 3.0** (https://creativecommons.org/licenses/by/3.0/): **obliga a acreditar autor y licencia dentro del juego**. Texto sugerido para los créditos:
  `Modelos 3D: <autor> (Poly Pizza, CC-BY 3.0)`.
  Autores CC-BY usados: **jeremy, Google Data Arts Team, Poly by Google, elkiotbear, Tom VanAntwerp, cameron_**.
  Cadena lista para pegar: `Modelos 3D de fauna: jeremy, Google Data Arts Team, Poly by Google, elkiotbear, Tom VanAntwerp y cameron_ (Poly Pizza, CC-BY 3.0); Quaternius (CC0).`
- Poly by Google / Google Data Arts: modelos «de nodos» (sin esqueleto); sus clips se han horneado en fotogramas.
- Se descartaron: mono-ayakawa (cuerpo de bolas), mono-jeremy (parece un oso), mono-victorkarlsson (12 140 tri), mono-marioba y tortuga-marioba (personajes de dibujos), cocodrilo/caimán de Poly by Google (planos), tortuga-polygonalmind (en T).

| Archivo | Qué es | Autor | Página | Licencia | Mallas × tri | Peso | Medidas (ancho × largo × alto, m) |
|---|---|---|---|---|---|---|---|
| leon-jeremy.glb | León | jeremy | https://poly.pizza/m/cC_IFclYA4c | CC-BY 3.0 | 1 × 844 | 38 KB | 0.88 × 2.5 × 1.53 |
| tigre-jeremy.glb | Tigre | jeremy | https://poly.pizza/m/54KLm0HdFWy | CC-BY 3.0 | 1 × 928 | 47 KB | 0.63 × 2.8 × 1.83 |
| guepardo-jeremy.glb | Guepardo | jeremy | https://poly.pizza/m/ew0sr-amXFo | CC-BY 3.0 | 1 × 1106 | 51 KB | 0.37 × 2.0 × 1.39 |
| puma-googledata.glb | Puma (2 poses de carrera horneadas) | Google Data Arts Team | https://poly.pizza/m/MKOuVluVBe | CC-BY 3.0 | 2 × 992 | 199 KB | 0.44 × 1.9 × 0.96 |
| pantera-negra-googledata.glb | Pantera negra (2 poses de carrera horneadas) | Google Data Arts Team | https://poly.pizza/m/JcAlAQynld | CC-BY 3.0 | 2 × 992 | 199 KB | 0.44 × 1.9 × 0.96 |
| elefante-jeremy.glb | Elefante | jeremy | https://poly.pizza/m/9J-cG39KYFC | CC-BY 3.0 | 1 × 1170 | 95 KB | 3.84 × 5.6 × 4.07 |
| jirafa-elkiotbear.glb | Jirafa | elkiotbear | https://poly.pizza/m/gTFDiaGp8D | CC-BY 3.0 | 1 × 1499 | 121 KB | 1.28 × 3.26 × 5.2 |
| cebra-quaternius.glb | Cebra (2 poses: «Idle») | Quaternius | https://poly.pizza/m/iclPBR6SBZ | CC0 1.0 | 2 × 1000 | 102 KB | 0.67 × 2.4 × 1.86 |
| rinoceronte-vanantwerp.glb | Rinoceronte | Tom VanAntwerp | https://poly.pizza/m/9deYXdpoeTC | CC-BY 3.0 | 1 × 1025 | 45 KB | 1.41 × 3.8 × 1.87 |
| hipopotamo-jeremy.glb | Hipopótamo | jeremy | https://poly.pizza/m/6fQJsxfOGUP | CC-BY 3.0 | 1 × 1048 | 86 KB | 1.34 × 3.6 × 1.96 |
| ciervo-quaternius.glb | Ciervo (2 poses: «Idle») | Quaternius | https://poly.pizza/m/T6Cs7tmMHJ | CC0 1.0 | 2 × 1100 | 74 KB | 0.63 × 1.89 × 1.85 |
| alce-stag-quaternius.glb | Alce / ciervo rojo (2 poses: «Idle») | Quaternius | https://poly.pizza/m/tQdzbZ1Cmw | CC0 1.0 | 2 × 1299 | 81 KB | 1.57 × 3.01 × 3.45 |
| zorro-quaternius.glb | Zorro (2 poses: «Idle») | Quaternius | https://poly.pizza/m/Bc97C66HKi | CC0 1.0 | 2 × 800 | 48 KB | 0.19 × 1.0 × 0.47 |
| lobo-quaternius.glb | Lobo (2 poses: «Idle») | Quaternius | https://poly.pizza/m/P1gU3Qkr9r | CC0 1.0 | 2 × 900 | 57 KB | 0.3 × 1.5 × 0.75 |
| capuchino-polygoogle.glb | Mono capuchino sentado | Poly by Google | https://poly.pizza/m/29hG1_J1Uiq | CC-BY 3.0 | 1 × 1478 | 70 KB | 0.38 × 0.96 × 0.5 |
| mono-chimpance-polygoogle.glb | Chimpancé de pie | Poly by Google | https://poly.pizza/m/6m3diqGPysx | CC-BY 3.0 | 1 × 704 | 40 KB | 0.36 × 0.7 × 1.0 |
| orangutan-cameron.glb | Orangután | cameron_ | https://poly.pizza/m/kD8hdFa32e | CC-BY 3.0 | 1 × 1500 | 78 KB | 0.52 × 0.83 × 1.1 |
| cocodrilo-jeremy.glb | Cocodrilo | jeremy | https://poly.pizza/m/fnUp2MrGjmr | CC-BY 3.0 | 1 × 1328 | 125 KB | 2.01 × 3.6 × 0.53 |
| cocodrilo-alligator-googledata.glb | Caimán corriendo (4 fotogramas del clip «gator_runB») | Google Data Arts Team | https://poly.pizza/m/152velOiyX | CC-BY 3.0 | 4 × 1088 | 436 KB | 1.21 × 2.8 × 0.47 |
| tortuga-jeremy.glb | Tortuga | jeremy | https://poly.pizza/m/0Sylqo1dCfu | CC-BY 3.0 | 1 × 882 | 44 KB | 0.61 × 1.0 × 0.3 |
| serpiente-quaternius.glb | Cobra (6 fotogramas del clip «Snake_Walk») | Quaternius | https://poly.pizza/m/x9x0viZs8V | CC0 1.0 | 6 × 1618 | 293 KB | 1.22 × 2.2 × 2.17 |
