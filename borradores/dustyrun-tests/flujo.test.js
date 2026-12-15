/* Prueba de flujo en navegador (necesita Playwright y un servidor en :8123: python3 -m http.server 8123 desde la raíz del repo).
   Simula un mando: A empieza, Start pausa/reanuda, y comprueba que el HUD no se solapa en 360x740. Sale con código 1 si falla. */
let chromium;
try { ({ chromium } = require("playwright")); } catch (e) { console.log("Playwright no instalado: prueba omitida"); process.exit(0); }
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  let fallos = 0;
  const ok = (c, t) => { console.log((c ? "OK     " : "FALLA  ") + t); if (!c) fallos++; };
  const p = await b.newPage({ viewport: { width: 360, height: 740 }, hasTouch: true });
  p.on("pageerror", (e) => { console.log("ERR", e.message); fallos++; });
  await p.addInitScript(() => {
    window.__b = {};
    navigator.getGamepads = () => [{ connected: true, axes: [0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: !!window.__b[i], value: window.__b[i] ? 1 : 0 })) }];
  });
  await p.goto("http://localhost:8123/borradores/dustyrun.html");
  await p.waitForTimeout(6000);
  const f = () => p.evaluate(() => window.DUSTY.S.fase + "|" + window.DUSTY.S.pausa);
  const pulsa = async (i) => { await p.evaluate((i) => (window.__b[i] = 1), i); await p.waitForTimeout(400); await p.evaluate((i) => (window.__b[i] = 0), i); await p.waitForTimeout(400); };
  ok((await f()).startsWith("menu"), "arranca en el menú");
  await pulsa(0);
  for (let i = 0; i < 40 && !(await f()).startsWith("carrera"); i++) await p.waitForTimeout(500);
  ok((await f()).startsWith("carrera"), "A en el menú lanza el rally");
  await pulsa(9);
  ok((await f()) === "carrera|true", "Start pausa");
  await pulsa(12);
  ok(await p.evaluate(() => !!document.activeElement.closest("#pausa")), "la cruceta no saca el foco del diálogo de pausa");
  await pulsa(9);
  ok((await f()) === "carrera|false", "Start reanuda");
  const sol = await p.evaluate(() => {
    const q = [...document.querySelectorAll(".tit,#bPausa,#hPos,#hRetos,.caja,#mapa,.nit,.vel")].filter((e) => e.offsetParent);
    const r = q.map((e) => [e.id || e.className, e.getBoundingClientRect()]), o = [];
    for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) { const a = r[i][1], c = r[j][1]; if (a.left < c.right - 2 && c.left < a.right - 2 && a.top < c.bottom - 2 && c.top < a.bottom - 2) o.push(r[i][0] + "×" + r[j][0]); }
    return o;
  });
  ok(sol.length === 0, "HUD sin solapes en 360x740" + (sol.length ? " " + sol : ""));
  await b.close();
  console.log(fallos ? "\nHay fallos" : "\nTodo correcto");
  process.exit(fallos ? 1 : 0);
})();
