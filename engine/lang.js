/* =====================================================================
   ¡A jugar! · idioma de la interfaz (ES / SV / EN), común a toda la web
   ---------------------------------------------------------------------
   · Solo se guarda cuando alguien pulsa el selector (clave «aJugar-lang»).
   · Sin elección guardada, cada página usa su idioma de siempre
     (el del grupo, el del enlace o el del navegador).
   · meaning(): idioma del SIGNIFICADO de las palabras. Con la interfaz en
     español sigue siendo sueco o inglés, para que haya algo que traducir.
   ===================================================================== */
window.AJLang = (function(){
  const KEY = "aJugar-lang", OK = ["es","sv","en"];
  const ok = l => OK.includes(l) ? l : null;
  const stored = () => { try{ return ok(localStorage.getItem(KEY)); }catch(e){ return null; } };
  const nav = () => ok((navigator.language||"").slice(0,2)) || "en";
  return {
    stored, nav,
    get: def => stored() || ok(def) || nav(),
    meaning: (l, def) => l !== "es" ? l : def === "en" ? "en" : "sv",
    set(l){ if(!ok(l)) return; try{ localStorage.setItem(KEY, l); }catch(e){} document.dispatchEvent(new CustomEvent("aj-lang", {detail:l})); },
    html: l => `<div class="fr-lang" role="group" aria-label="Idioma · Språk · Language">${OK.map(x=>`<button type="button" data-lang="${x}" aria-pressed="${x===l}" aria-label="${{es:"Español",sv:"Svenska",en:"English"}[x]}">${x.toUpperCase()}</button>`).join("")}</div>`,
    /* cb: qué hacer tras elegir (por defecto, recargar la página en el mismo sitio) */
    wire(root, cb){ (root||document).querySelectorAll(".fr-lang button").forEach(b => b.onclick = () => { this.set(b.dataset.lang); cb ? cb(b.dataset.lang) : location.reload(); }); }
  };
})();
