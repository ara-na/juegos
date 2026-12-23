/* =====================================================================
   JUEGOS NAVIDEÑOS (Navidad 2026) · utilidades comunes
   Se enlazan desde la portada del árbol (arbol/). Con el árbol apagado
   (activo:false) o pasado el último día (hasta), estas páginas
   vuelven a la portada normal. Sin estrellas ni guardado de progreso:
   solo se recuerda el idioma (misma clave que el árbol).
   ===================================================================== */
(function(){
  const A = window.ARBOL || {};
  const demo = /[?&]arbol=/.test(location.search);
  if (!A.activo || (A.hasta && Date.now() >= A.hasta && !demo)) { location.replace("../"); return; }

  /* Las rutas de arbol/config.js parten de la raíz de la web: aquí estamos un nivel por debajo */
  const J = A.juegos = Object.assign({}, A.juegos);
  for (const k in J) if (J[k] && !/^(\.\.\/|https?:|\/)/.test(J[k])) J[k] = "../" + J[k];

  const KEY = "aJugar-arbol2026";
  let st = {}; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  const q = new URLSearchParams(location.search).get("ui");
  const nav = (navigator.language || "").slice(0, 2);
  let comun = null; try { comun = localStorage.getItem("aJugar-lang"); } catch {}   // idioma común a toda la web
  if (!["es","sv","en"].includes(comun)) comun = null;
  let lang = ["es","sv","en"].includes(q) ? q : comun || st.lang || (nav === "sv" ? "sv" : nav === "es" ? "es" : "en");
  const subs = [];

  const N = window.NAV = {
    get lang(){ return lang; },
    /* t({es,sv,en}) → texto en el idioma de la interfaz */
    t: o => (o && (o[lang] ?? o.es)) || "",
    /* traducción pequeña bajo el español (vacía si la interfaz está en español) */
    tr: o => lang === "es" ? "" : (o[lang] || ""),
    onLang: f => subs.push(f),
    shuffle: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    esc: s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;"),
    /* recurso de Ara o hueco marcado */
    img: (src, falta, cls = "") => src ? `<img class="${cls}" src="${src}" alt="" draggable="false">`
      : `<span class="nv-hueco ${cls}"><span>Falta: ${falta}</span></span>`,
    reduce: matchMedia("(prefers-reduced-motion: reduce)").matches
  };

  /* Cabecera: volver al árbol + selector ES/SV/EN */
  const VOLVER = { es: "Volver al árbol", sv: "Tillbaka till granen", en: "Back to the tree" };
  const MENU = { es: "Juegos navideños", sv: "Julspel", en: "Christmas games" };
  N.header = (enMenu) => {
    const h = document.createElement("header");
    h.className = "nv-top";
    const back = enMenu ? "../" : "./";
    h.innerHTML = `
      <a class="fr-btn fr-btn--back nv-back" href="${back}"><img class="ui" src="../img/fresca/ui/volver.webp" alt=""><span></span></a>
      <div class="nv-lang" role="group">${["es","sv","en"].map(l => `<button type="button" data-l="${l}" aria-pressed="${l === lang}">${l.toUpperCase()}</button>`).join("")}</div>`;
    const paint = () => { h.querySelector(".nv-back span").textContent = N.t(enMenu ? VOLVER : MENU); };
    paint(); subs.push(paint);
    h.querySelectorAll(".nv-lang button").forEach(b => b.onclick = () => {
      lang = b.dataset.l; st.lang = lang;
      try { localStorage.setItem(KEY, JSON.stringify(st)); localStorage.setItem("aJugar-lang", lang); } catch {}
      h.querySelectorAll(".nv-lang button").forEach(x => x.setAttribute("aria-pressed", x === b));
      document.documentElement.lang = lang;
      subs.forEach(f => f());
    });
    document.body.prepend(h);
  };
})();
