/* =====================================================================
   EL ÁRBOL DE FRESCA · Navidad 2026
   Capa encima de la portada. Se activa/desactiva en arbol/config.js.
   - En Firebase solo se guardan dos números por regalo: frase y envoltorio.
   - El límite por dispositivo se guarda solo en este navegador
     (clave nueva «aJugar-arbol2026»; no toca ninguna clave existente).
   - Vista previa sin Firebase: ?arbol=demo  ·  ?arbol=abierto
   ===================================================================== */
const C = window.ARBOL;
const root = document.documentElement;
const KEY = "aJugar-arbol2026";
const DENTRO = "aJugar-arbol-dentro";
const params = new URLSearchParams(location.search);
const DEMO = params.get("arbol");            // "demo" | "abierto" | null
const R = C.recursos;
const NENV = R.envoltorios.length;

/* ---------- textos de la interfaz ---------- */
const T = {
  es: {
        juegos: "Juegos navideños",
        reto: n => n >= 100 ? "¡Reto conseguido! Ya hay 100 regalos bajo el árbol." : `Reto de la clase: si llegamos a 100 regalos, ¡Fresca lo celebra en el árbol! Faltan ${100 - n}.`,
        fiesta: "¡Lo hemos conseguido! ¡100 regalos! ¡Gracias a todos!",
        regalos: n => n === 1 ? "1 regalo bajo el árbol" : `${n} regalos bajo el árbol`,
        seAbren: "Se abren el 14 de enero", abiertos: "¡Ya están abiertos! Pulsa un regalo para leer su frase.",
        dejar: "Dejar un regalo", entrar: "Entrar a practicar", volver: "Volver al árbol",
        paso1: "1 · Elige una frase", paso2: "2 · Elige un envoltorio", poner: "Dejar bajo el árbol",
        atras: "Atrás", cerrar: "Cerrar", siguiente: "Siguiente",
        gracias: "¡Gracias! Tu regalo ya está bajo el árbol.", quedan: k => k === 1 ? "Puedes dejar 1 regalo más." : `Puedes dejar ${k} regalos más.`,
        limite: "Ya has dejado tus 3 regalos. ¡Gracias!", lleno: "¡El árbol está lleno! Ya no caben más regalos.",
        error: "No se ha podido dejar el regalo. Inténtalo otra vez.", offline: "Ahora no se pueden ver los regalos. Puedes entrar a practicar.",
        privado: "Sin nombres: solo se guardan la frase y el envoltorio.", regalo: "Regalo", envoltorio: "Envoltorio",
        idioma: "Idioma", enviando: "Un momento…" },
  sv: {
        juegos: "Julspel",
        reto: n => n >= 100 ? "Utmaningen klar! Nu ligger 100 julklappar under granen." : `Klassens utmaning: om vi når 100 julklappar firar Fresca vid granen! ${100 - n} kvar.`,
        fiesta: "Vi klarade det! 100 julklappar! Tack allihop!",
        regalos: n => n === 1 ? "1 julklapp under granen" : `${n} julklappar under granen`,
        seAbren: "De öppnas den 14 januari", abiertos: "Nu är de öppna! Tryck på en julklapp för att läsa frasen.",
        dejar: "Lämna en julklapp", entrar: "Gå in och öva", volver: "Tillbaka till granen",
        paso1: "1 · Välj en fras", paso2: "2 · Välj ett paketpapper", poner: "Lägg under granen",
        atras: "Tillbaka", cerrar: "Stäng", siguiente: "Nästa",
        gracias: "Tack! Din julklapp ligger under granen.", quedan: k => k === 1 ? "Du kan lämna 1 till." : `Du kan lämna ${k} till.`,
        limite: "Du har redan lämnat dina 3 julklappar. Tack!", lleno: "Granen är full! Det får inte plats fler julklappar.",
        error: "Det gick inte att lämna julklappen. Försök igen.", offline: "Just nu går det inte att se julklapparna. Du kan gå in och öva.",
        privado: "Inga namn: bara frasen och paketpappret sparas.", regalo: "Julklapp", envoltorio: "Paketpapper",
        idioma: "Språk", enviando: "Ett ögonblick…" },
  en: {
        juegos: "Christmas games",
        reto: n => n >= 100 ? "Challenge complete! There are 100 presents under the tree." : `Class challenge: if we reach 100 presents, Fresca will celebrate at the tree! ${100 - n} to go.`,
        fiesta: "We did it! 100 presents! Thank you, everyone!",
        regalos: n => n === 1 ? "1 present under the tree" : `${n} presents under the tree`,
        seAbren: "They open on 14 January", abiertos: "They're open! Tap a present to read its phrase.",
        dejar: "Leave a present", entrar: "Go and practise", volver: "Back to the tree",
        paso1: "1 · Choose a phrase", paso2: "2 · Choose the wrapping", poner: "Put it under the tree",
        atras: "Back", cerrar: "Close", siguiente: "Next",
        gracias: "Thank you! Your present is under the tree.", quedan: k => k === 1 ? "You can leave 1 more." : `You can leave ${k} more.`,
        limite: "You've already left your 3 presents. Thank you!", lleno: "The tree is full! There's no room for more presents.",
        error: "The present couldn't be left. Please try again.", offline: "The presents can't be shown right now. You can still go and practise.",
        privado: "No names: only the phrase and the wrapping are saved.", regalo: "Present", envoltorio: "Wrapping",
        idioma: "Language", enviando: "Just a moment…" }
};

/* ---------- estado local (solo este navegador) ---------- */
function load(){ try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }
function save(){ try { localStorage.setItem(KEY, JSON.stringify(local)); } catch {} }
const local = load();
local.enviados = local.enviados || 0;
/* Idioma común a toda la web (clave de engine/lang.js). Se lee directamente: este módulo puede arrancar antes que lang.js */
let comun = null; try { comun = localStorage.getItem("aJugar-lang"); } catch {}
if (!T[comun]) { comun = null; if (T[local.lang]) try { localStorage.setItem("aJugar-lang", local.lang); } catch {} }
let lang = comun || local.lang || ((navigator.language || "").startsWith("sv") ? "sv" : (navigator.language || "").startsWith("es") ? "es" : "en");
if (params.get("ui") && T[params.get("ui")]) lang = params.get("ui");
const t = k => T[lang][k];

/* ---------- estado del árbol ---------- */
let fb = null;                 // módulo Firebase (carga diferida)
let envs = [];                 // envoltorio de cada regalo, por orden
let frasesAbiertas = null;     // frase de cada regalo (solo tras la apertura)
let conectado = !!DEMO;
let nuevoIdx = -1;
const ahora = () => fb ? fb.now() : Date.now();
const abierto = () => DEMO === "abierto" || ahora() >= C.apertura;

/* ---------- utilidades ---------- */
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
// Recurso de Ara, o hueco marcado con el nombre de lo que falta
function img(src, falta, cls = ""){
  return src ? `<img class="${cls}" src="${esc(src)}" alt="" draggable="false">`
             : `<span class="arb-hueco ${cls}"><span>Falta: ${esc(falta)}</span></span>`;
}
function envImg(e, abiertoYa){
  const r = R.envoltorios[e - 1] || {};
  const src = abiertoYa ? (r.abierto || r.cerrado) : r.cerrado;
  return src ? `<img src="${esc(src)}" alt="" draggable="false">`
             : `<span class="arb-hueco arb-hueco--env"><span>${e}${abiertoYa ? "<small>abierto</small>" : ""}</span></span>`;
}
const traduccion = f => lang === "es" ? "" : (f[lang] || "");

/* ---------- maquetación de la escena ---------- */
let scene, pile, counter, note, btnDejar, dlg;

function build(){
  const layer = h("section", "arb", "");
  layer.setAttribute("aria-label", "El árbol de Fresca");
  layer.innerHTML = `
    <div class="arb-top">
      <div class="arb-lang" role="group" aria-label="${t("idioma")}">
        ${["es","sv","en"].map(l => `<button type="button" data-l="${l}" aria-pressed="${l === lang}">${l.toUpperCase()}</button>`).join("")}
      </div>
    </div>
    <div class="arb-scene">
      <picture class="arb-bg">${R.fondoEscritorio || R.fondoMovil
        ? `${R.fondoMovil ? `<source media="(max-width:559px)" srcset="${esc(R.fondoMovil)}">` : ""}<img src="${esc(R.fondoEscritorio || R.fondoMovil)}" alt="">`
        : `<span class="arb-hueco arb-hueco--bg"><span>Falta: fondo de la escena (escritorio 1920×1080 · móvil 1080×1920)</span></span>`}</picture>
      ${R.titulo ? `<div class="arb-titulo"><img src="${esc(R.titulo)}" alt=""></div>` : ""}<h1 class="arb-sr">El árbol de Fresca</h1>
      <div class="arb-tree">${img(R.arbol, "árbol")}<div class="arb-star"><div class="arb-star__in">${img(R.estrella, "estrella")}</div></div></div>
      <div class="arb-fresca">${img(R.fresca, "Fresca navideña")}</div>
      ${(R.amigos || []).map((a, i) => `<div class="arb-amigo arb-amigo--${i + 1}"><img src="${esc(a)}" alt="" draggable="false"></div>`).join("")}
      ${R.arbusto ? `<div class="arb-arbusto"><img src="${esc(R.arbusto)}" alt="" draggable="false"></div>` : ""}
      ${R.cartelApertura ? `<div class="arb-cartel"><img src="${esc(R.cartelApertura)}" alt=""></div>` : ""}
      <div class="arb-pile" aria-hidden="true"></div>
    </div>
    <div class="arb-panel fr-panel">
      <p class="arb-counter" aria-live="polite"></p>
      <p class="arb-note fr-muted"></p>
      <div class="arb-reto" hidden>
        <p class="arb-reto__txt"></p>
        <div class="arb-reto__barra" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div>
      </div>
      <div class="arb-fiesta" hidden><img src="img/fresca/personajes/fresca_celebra.webp" alt=""><p></p></div>
      <div class="arb-actions">
        <button type="button" class="fr-btn fr-btn--main arb-dejar"></button>
        <a class="fr-btn arb-juegos" href="navidad/"></a>
        <button type="button" class="fr-btn arb-entrar"></button>
      </div>
    </div>
    <p class="arb-credit fr-muted"><b>Fresca</b> es un diseño original de <b>Elliot</b>. ¡Gracias, Elliot!</p>
    <dialog class="arb-dlg fr-panel"></dialog>`;
  document.body.insertBefore(layer, document.body.firstChild);
  scene = layer.querySelector(".arb-scene");
  pile = layer.querySelector(".arb-pile");
  counter = layer.querySelector(".arb-counter");
  note = layer.querySelector(".arb-note");
  btnDejar = layer.querySelector(".arb-dejar");
  dlg = layer.querySelector(".arb-dlg");
  layer.querySelector(".arb-entrar").onclick = entrar;
  btnDejar.onclick = abrirFormulario;
  layer.querySelectorAll(".arb-lang button").forEach(b => b.onclick = () => {
    lang = b.dataset.l; local.lang = lang; save(); try { localStorage.setItem("aJugar-lang", lang); } catch {} if (window.AJLang) AJLang.set(lang);
    layer.querySelectorAll(".arb-lang button").forEach(x => x.setAttribute("aria-pressed", x === b));
    layer.querySelector(".arb-lang").setAttribute("aria-label", t("idioma"));
    paint();
    if (dlg.open && dlg.dataset.view) VIEWS[dlg.dataset.view]();
  });
  return layer;
}

/* Posiciones fijas de la pila, sobre la plataforma del fondo (elipse).
   Filas de delante hacia atrás; las de detrás quedan detrás del árbol. */
const MOVIL = matchMedia("(max-width:559px)");
function spots(){
  const m = MOVIL.matches;
  const E = m ? { cy: 81.5, ry: 5.2, rx: 42, paso: 11.3, filas: [85.5, 83.5, 81.5, 79.5, 77.5], base: 82 }
              : { cy: 79.5, ry: 10, rx: 32, paso: 6.3, filas: [87, 84, 81, 78, 75], base: 80 };
  const out = [];
  E.filas.forEach((y, r) => {
    const d = (y - E.cy) / E.ry, hw = E.rx * Math.sqrt(Math.max(0, 1 - d * d)) - E.paso / 2;
    const cap = Math.max(1, Math.floor((2 * hw) / E.paso) + 1);
    for (let k = 0; k < cap; k++){
      const x = cap === 1 ? 50 : 50 - hw + (2 * hw * k) / (cap - 1) + ((k * 37 + r * 13) % 5 - 2) * .2;
      out.push({ x, y, r, detras: y < E.base, rot: ((k * 53 + r * 29) % 9) - 4 });
    }
  });
  return out;
}
MOVIL.addEventListener && MOVIL.addEventListener("change", () => pile && paintPile());

function paintPile(){
  const isOpen = abierto();
  const n = envs.length, SPOTS = spots();
  const visibles = Math.min(n, SPOTS.length);
  pile.innerHTML = "";
  pile.setAttribute("aria-hidden", isOpen ? "false" : "true");
  for (let i = 0; i < visibles; i++){
    const s = SPOTS[i], e = envs[i];
    const g = h(isOpen ? "button" : "span", "arb-gift" + (i === nuevoIdx ? " nuevo" : ""));
    g.style.cssText = `--x:${s.x}%;--y:${s.y}%;--rot:${s.rot}deg;z-index:${s.detras ? 1 : 20 - s.r}`;
    g.innerHTML = envImg(e, isOpen);
    if (isOpen){
      g.type = "button";
      g.setAttribute("aria-label", `${t("regalo")} ${i + 1}`);
      g.onclick = () => leer(i);
    }
    pile.appendChild(g);
  }
  nuevoIdx = -1;
}

function paint(){
  const n = envs.length;
  document.querySelector(".arb-entrar").textContent = t("entrar");
  document.querySelector(".arb-juegos").textContent = t("juegos");
  const RETO = 100, reto = document.querySelector(".arb-reto"), fiesta = document.querySelector(".arb-fiesta");
  reto.hidden = !conectado;
  if (conectado){
    reto.querySelector(".arb-reto__txt").textContent = t("reto")(n);
    const bar = reto.querySelector(".arb-reto__barra");
    bar.setAttribute("aria-valuenow", Math.min(n, RETO));
    bar.querySelector("i").style.width = Math.min(100, n / RETO * 100) + "%";
  }
  fiesta.hidden = !(conectado && n >= RETO);
  fiesta.querySelector("p").textContent = t("fiesta");
  scene.classList.toggle("fiesta", conectado && n >= RETO);
  btnDejar.textContent = t("dejar");
  if (!conectado){
    counter.textContent = t("seAbren");
    note.textContent = fb === false ? t("offline") : "";
  } else if (abierto()){
    counter.textContent = t("regalos")(n);
    note.textContent = t("abiertos");
  } else {
    counter.innerHTML = `<b>${esc(t("regalos")(n))}</b> · ${esc(t("seAbren"))}`;
    note.textContent = local.enviados >= C.maxPorDispositivo ? t("limite")
                     : n >= C.topeTotal ? t("lleno") : t("privado");
  }
  const puede = conectado && !abierto() && local.enviados < C.maxPorDispositivo && n < C.topeTotal;
  btnDejar.hidden = abierto();
  btnDejar.disabled = !puede;
  paintPile();
}

/* ---------- diálogo: dejar un regalo (2 pasos) ---------- */
let elegida = 0, envElegido = 0;
const VIEWS = {
  paso1(){
    dlg.dataset.view = "paso1";
    dlg.innerHTML = `
      <div class="arb-dlg__head"><h2>${t("paso1")}</h2><button type="button" class="fr-btn fr-btn--back arb-x">${t("cerrar")}</button></div>
      <div class="arb-frases" role="radiogroup" aria-label="${t("paso1")}">
        ${C.frases.map((f, i) => f ? `
          <button type="button" role="radio" class="arb-frase" data-i="${i + 1}" aria-checked="${elegida === i + 1}">
            <span class="fr-es">${esc(f.es)}</span>${traduccion(f) ? `<small class="fr-tr">${esc(traduccion(f))}</small>` : ""}
          </button>` : "").join("")}
      </div>
      <div class="arb-dlg__foot"><button type="button" class="fr-btn fr-btn--main arb-next" ${elegida ? "" : "disabled"}>${t("siguiente")}</button></div>`;
    dlg.querySelectorAll(".arb-frase").forEach(b => b.onclick = () => {
      elegida = +b.dataset.i;
      dlg.querySelectorAll(".arb-frase").forEach(x => x.setAttribute("aria-checked", x === b));
      dlg.querySelector(".arb-next").disabled = false;
    });
    dlg.querySelector(".arb-next").onclick = VIEWS.paso2;
    dlg.querySelector(".arb-x").onclick = cerrar;
  },
  paso2(){
    dlg.dataset.view = "paso2";
    const f = C.frases[elegida - 1];
    dlg.innerHTML = `
      <div class="arb-dlg__head"><h2>${t("paso2")}</h2><button type="button" class="fr-btn fr-btn--back arb-x">${t("cerrar")}</button></div>
      <p class="arb-elegida"><span class="fr-es">${esc(f.es)}</span></p>
      <div class="arb-envs" role="radiogroup" aria-label="${t("paso2")}">
        ${R.envoltorios.map((_, i) => `
          <button type="button" role="radio" class="arb-env" data-e="${i + 1}" aria-checked="${envElegido === i + 1}" aria-label="${t("envoltorio")} ${i + 1}">${envImg(i + 1, false)}</button>`).join("")}
      </div>
      <p class="arb-msg" aria-live="assertive"></p>
      <div class="arb-dlg__foot">
        <button type="button" class="fr-btn arb-back">${t("atras")}</button>
        <button type="button" class="fr-btn fr-btn--main arb-send" ${envElegido ? "" : "disabled"}>${t("poner")}</button>
      </div>`;
    dlg.querySelectorAll(".arb-env").forEach(b => b.onclick = () => {
      envElegido = +b.dataset.e;
      dlg.querySelectorAll(".arb-env").forEach(x => x.setAttribute("aria-checked", x === b));
      dlg.querySelector(".arb-send").disabled = false;
    });
    dlg.querySelector(".arb-back").onclick = VIEWS.paso1;
    dlg.querySelector(".arb-x").onclick = cerrar;
    dlg.querySelector(".arb-send").onclick = enviar;
  },
  gracias(){
    dlg.dataset.view = "gracias";
    const k = C.maxPorDispositivo - local.enviados;
    dlg.innerHTML = `
      <div class="arb-gracias">
        ${R.gracias ? `<img src="${esc(R.gracias)}" alt="">` : ""}
        <h2>${t("gracias")}</h2>
        <p>${k > 0 ? t("quedan")(k) : t("limite")}</p>
      </div>
      <div class="arb-dlg__foot"><button type="button" class="fr-btn fr-btn--main arb-x">${t("cerrar")}</button></div>`;
    dlg.querySelector(".arb-x").onclick = cerrar;
  }
};

function abrirFormulario(){
  elegida = 0; envElegido = 0;
  VIEWS.paso1();
  dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
}
function cerrar(){ delete dlg.dataset.view; dlg.close ? dlg.close() : dlg.removeAttribute("open"); }

async function enviar(){
  const btn = dlg.querySelector(".arb-send"), msg = dlg.querySelector(".arb-msg");
  if (local.enviados >= C.maxPorDispositivo || abierto()) return;
  btn.disabled = true; btn.textContent = t("enviando"); msg.textContent = "";
  const f = elegida, e = envElegido;
  try {
    let idx;
    if (DEMO){ idx = envs.length; envs.push(e); await new Promise(r => setTimeout(r, 400)); }
    else idx = await guardar(f, e);
    local.enviados++; save();
    nuevoIdx = idx;
    if (DEMO) paint();          // en modo real, onValue repinta la pila
    VIEWS.gracias();
  } catch (err){
    msg.textContent = err && err.message === "lleno" ? t("lleno") : t("error");
    btn.disabled = false; btn.textContent = t("poner");
  }
}

// Escritura atómica: n+1 y, con el mismo índice, el envoltorio y la frase.
// Si otro alumno ha escrito a la vez, las reglas lo rechazan y se reintenta.
async function guardar(f, e){
  await fb.login();
  for (let intento = 0; intento < 6; intento++){
    const n = (await fb.get(fb.R(C.ruta + "/n"))).val() || 0;
    if (n >= C.topeTotal) throw new Error("lleno");
    try {
      await fb.update(fb.R(C.ruta), { n: n + 1, ["e/" + n]: e, ["f/" + n]: f });
      return n;
    } catch { await new Promise(r => setTimeout(r, 250 + Math.random() * 500)); }
  }
  throw new Error("ocupado");
}

/* ---------- diálogo: leer un regalo (desde el 14 de enero) ---------- */
function leer(i){
  const num = frasesAbiertas && frasesAbiertas[i];
  const f = num && C.frases[num - 1];
  delete dlg.dataset.view;
  dlg.innerHTML = `
    <div class="arb-leer">
      <div class="arb-leer__env">${envImg(envs[i], true)}</div>
      ${f ? `<p class="arb-leer__es">${esc(f.es)}</p>${traduccion(f) ? `<p class="fr-tr arb-leer__tr">${esc(traduccion(f))}</p>` : ""}` : `<p>…</p>`}
    </div>
    <div class="arb-dlg__foot"><button type="button" class="fr-btn fr-btn--main arb-x">${t("cerrar")}</button></div>`;
  dlg.querySelector(".arb-x").onclick = cerrar;
  dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
}

/* ---------- entrar a la portada normal / volver al árbol ---------- */
function entrar(){
  try { sessionStorage.setItem(DENTRO, "1"); } catch {}
  root.classList.remove("arbol-on");
  window.scrollTo(0, 0);
  ponerVolver();
}
function ponerVolver(){
  if (document.querySelector(".arb-volver")) return;
  const main = document.querySelector("main.fr-wrap");
  if (!main) return;
  const b = h("button", "fr-btn arb-volver", esc(t("volver")));
  b.type = "button";
  b.onclick = () => {
    try { sessionStorage.removeItem(DENTRO); } catch {}
    if (!document.querySelector(".arb")) start(); else { root.classList.add("arbol-on"); paint(); }
    window.scrollTo(0, 0);
  };
  main.insertBefore(b, main.firstChild);
}

/* ---------- datos ---------- */
const lista = v => Array.isArray(v) ? v : v ? Object.keys(v).sort((a, b) => a - b).map(k => v[k]) : [];

async function conectar(){
  if (DEMO){
    const n = +params.get("n") || 23;
    envs = Array.from({ length: n }, (_, i) => (i * 5 + 3) % NENV + 1);
    frasesAbiertas = envs.map((_, i) => (i * 7 + 2) % C.frases.length + 1);
    return paint();
  }
  try { fb = await import("../live/fb.js"); }
  catch { fb = false; return paint(); }
  fb.onValue(fb.R(C.ruta + "/e"), s => {
    envs = lista(s.val()).filter(x => x);
    conectado = true; paint();
    if (abierto() && !frasesAbiertas) cargarFrases();
  }, () => { conectado = false; paint(); });
}
async function cargarFrases(){
  try { frasesAbiertas = lista((await fb.get(fb.R(C.ruta + "/f"))).val()); } catch { frasesAbiertas = []; }
}

/* ---------- arranque ---------- */
function start(){
  build();
  paint();
  root.classList.add("arbol-listo");
  root.classList.add("arbol-on");
  conectar();
}
if (root.classList.contains("arbol-on")) start();
else if (root.classList.contains("arbol")) ponerVolver();
