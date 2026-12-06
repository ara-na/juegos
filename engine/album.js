/* =====================================================================
   FRESCA · reparto de pegatinas (compartido por grupos y Studion)
   ---------------------------------------------------------------------
   · Cada STARS_PER_DROP estrellas sale UNA pegatina («sobre»).
   · Sale de la colección principal (álbum) salvo con probabilidad
     COLLECTION_CHANCE, en que sale una de las colecciones especiales
     (Latina, Navidad, Frases…). Siempre una que el alumno no tenga.
   · Lo que el alumno tiene se guarda (state.alb, state.colOwn):
     ya no se calcula a partir de las estrellas.
   · Migración (dic 2026): se conserva lo que tenía con el sistema
     anterior: como máximo 30 del álbum (el antiguo tenía 30) y las de
     colección que ya había conseguido.
   ===================================================================== */
window.FrescaAlbum = function(cfg){
  const STARS_PER_DROP = 15, COLLECTION_CHANCE = 0.2, OLD_PER = 10, OLD_MAX = 30;
  const {state, save, album, cols} = cfg;
  const rnd = a => a[Math.floor(Math.random()*a.length)];
  if(!state.colOwn) state.colOwn = {};
  if(!Array.isArray(state.alb)){
    const had = Math.min(OLD_MAX, album.length, Math.floor(state.stars/OLD_PER));
    state.alb = [...Array(had).keys()];
    (cols()||[]).forEach(c=>{ const base = state.col && state.col[c.id];
      const n = base===undefined ? 0 : Math.max(0, Math.min(c.items.length, Math.floor((state.stars-base)/OLD_PER)));
      state.colOwn[c.id] = [...Array(n).keys()]; });
    state.dropAt = (Math.floor(state.stars/STARS_PER_DROP)+1)*STARS_PER_DROP;
    save();
  }
  if(!state.dropAt) state.dropAt = (Math.floor(state.stars/STARS_PER_DROP)+1)*STARS_PER_DROP;
  const fresh = [];
  const ownCol = (c,i) => (state.colOwn[c.id]||[]).includes(i);
  const missAlbum = () => album.map((_,i)=>i).filter(i=>!state.alb.includes(i));
  const missCol = () => (cols()||[]).flatMap(c=>c.items.map((_,i)=>[c,i]).filter(([c,i])=>!ownCol(c,i)));
  function drop(){
    const A = missAlbum(), Cc = missCol();
    if(!A.length && !Cc.length) return null;
    if(Cc.length && (!A.length || Math.random() < COLLECTION_CHANCE)){
      const [c,i] = rnd(Cc); (state.colOwn[c.id] = state.colOwn[c.id]||[]).push(i);
      const d = {type:"col", c, i}; fresh.push(d); return d; }
    const i = rnd(A); state.alb.push(i); const d = {type:"album", i}; fresh.push(d); return d;
  }
  return {
    PER: STARS_PER_DROP,
    /* llamar después de sumar estrellas; devuelve true si ha salido alguna pegatina */
    afterStars(){ let got = false; while(state.stars >= state.dropAt){ state.dropAt += STARS_PER_DROP; if(drop()) got = true; } if(got) save(); return got; },
    toNext: () => state.dropAt - state.stars,
    hasAlbum: i => state.alb.includes(i),
    albumCount: () => state.alb.length,
    ownCol, colCount: c => (state.colOwn[c.id]||[]).length,
    colComplete: () => (cols()||[]).some(c=>c.items.every((_,i)=>ownCol(c,i))),
    sectionsComplete: groups => { let n = 0, s = 0; (groups||[]).forEach(([g,len])=>{ if([...Array(len).keys()].every(k=>state.alb.includes(s+k))) n++; s += len; }); return n; },
    takeFresh: () => fresh.splice(0)
  };
};
