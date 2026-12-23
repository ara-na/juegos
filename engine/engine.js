/* ¡A jugar! – shared game engine
   A group page defines:  window.GROUP = {id, name, lang:"en"|"sv", units:[unitIds], current:unitId}
   and loads unit files (units/*.js) that call UNIT(id, {...}) before this script.

   Unit format:
   UNIT("es-mi-familia", {
     icon:"👨‍👩‍👧", title:"Mi familia", sub:{en:"…", sv:"…"},
     topics:{ key:{icon:"👪", name:{en:"Family", sv:"Familj"}, items:[ ["la madre","👩"], ["hola", M("Hello","Hej")], ["diez",{n:10}] ]} },
     sentences:[ ["Tengo un hermano .", "👦"] ],                 // words separated by spaces, punctuation as its own word
     gaps:[ ["Tengo ___ hermana.", ["un","una"], "una", "👧", M("I have a sister.","Jag har en syster.")] ],
     qa:[ ["¿Tienes hermanos?", "Sí, tengo una hermana."] ]
   });
*/
window.UNITS = window.UNITS || {};

(function(){
const G = window.GROUP;
/* L: idioma de la interfaz (selector, engine/lang.js) · ML: idioma del significado de las palabras (sv/en) */
const AJ = window.AJLang || {get:d=>d||"en", meaning:l=>l, html:()=>"", wire(){}};
const L = AJ.get(G.lang), ML = AJ.meaning(L, G.lang);
document.documentElement.lang = L;
const X3 = (es, sv, en) => ({es, sv, en})[L];
const T2 = ({
  es:{ links:"Copiar enlace", linksTitle:"Enlaces para la clase", linksNote:"Pega un enlace en Classroom o Haldor: los alumnos abren este tema o juego.",
       thisTopic:"Menú del tema", copy:"Copiar", copied:"¡Copiado!", close:"Cerrar",
       move:"Cambiar de ordenador", moveTitle:"Llévate tu progreso",
       moveSave:"1. En este ordenador: guarda tu progreso", moveSaveNote:"Copia el código y guárdalo en un sitio seguro (un correo para ti, un documento) o descarga el archivo.",
       moveCopy:"Copiar código", moveFile:"Descargar archivo",
       moveLoad:"2. En el ordenador nuevo: carga tu progreso", moveLoadNote:"Pega aquí el código o elige el archivo. Vas a cambiar el progreso de este ordenador por el nuevo.",
       moveBtn:"Cargar progreso", movePick:"Elegir archivo", moveOk:"¡Listo! Tu progreso está aquí.", moveBad:"Ese código no funciona. Cópialo otra vez, entero.",
       moveAsk:"Vas a cambiar el progreso guardado en este ordenador. ¿Quieres continuar?" },
  en:{ links:"Copiar enlace · Copy link", linksTitle:"Links for the class", linksNote:"Paste a link in Classroom or Haldor: students open exactly this topic or game.",
       thisTopic:"Menú del tema · Topic menu", copy:"Copiar · Copy", copied:"¡Copiado! · Copied!", close:"Cerrar · Close",
       move:"Cambiar de ordenador · Change computer", moveTitle:"Take your progress with you",
       moveSave:"1. On this computer: save your progress", moveSaveNote:"Copy the code and keep it somewhere safe (an e-mail to yourself, a document), or download the file.",
       moveCopy:"Copiar código · Copy code", moveFile:"Descargar archivo · Download file",
       moveLoad:"2. On the new computer: load your progress", moveLoadNote:"Paste the code here or choose the file. The progress on this computer will be replaced.",
       moveBtn:"Cargar progreso · Load progress", movePick:"Elegir archivo · Choose file", moveOk:"¡Listo! Your progress is loaded.", moveBad:"That code does not work. Copy it again, all of it.",
       moveAsk:"This replaces the progress saved on this computer. Continue?" },
  sv:{ links:"Copiar enlace · Kopiera länk", linksTitle:"Länkar till klassen", linksNote:"Klistra in en länk i Haldor eller Classroom: eleverna öppnar precis det här området eller spelet.",
       thisTopic:"Menú del tema · Områdets meny", copy:"Copiar · Kopiera", copied:"¡Copiado! · Kopierat!", close:"Cerrar · Stäng",
       move:"Cambiar de ordenador · Byta dator", moveTitle:"Ta med dig dina framsteg",
       moveSave:"1. På den här datorn: spara dina framsteg", moveSaveNote:"Kopiera koden och spara den på ett säkert ställe (ett mejl till dig själv, ett dokument), eller ladda ner filen.",
       moveCopy:"Copiar código · Kopiera kod", moveFile:"Descargar archivo · Ladda ner fil",
       moveLoad:"2. På den nya datorn: läs in dina framsteg", moveLoadNote:"Klistra in koden här eller välj filen. Framstegen på den här datorn ersätts.",
       moveBtn:"Cargar progreso · Läs in", movePick:"Elegir archivo · Välj fil", moveOk:"¡Listo! Dina framsteg är inlästa.", moveBad:"Koden fungerar inte. Kopiera den igen, hela.",
       moveAsk:"Det här ersätter framstegen på den här datorn. Fortsätta?" }
})[L];
const S = {
  es:{ practice:"Practica español", chooseUnit:"Elige un tema", now:"AHORA", units:"Temas", back:"Menú",
       chooseTopic:"1. Elige un apartado", chooseGame:"2. Elige un juego",
       topicNote:"El apartado se usa en los cinco primeros juegos. Los demás mezclan todo el tema.",
       stickers:"Mis pegatinas", toNext:n=>`${n} ${UI("star","⭐")} para la próxima pegatina`, meaning:ML==="sv"?"SVENSKA":"ENGLISH", gloss:ML==="sv"?"SV:":"EN:",
       help:"Ayuda", showWord:"Ver la palabra", tryAgain:"¡Otra vez!", listenAgain:"¡Escucha otra vez!",
       youGot:n=>`Has ganado ${n}`, newSticker:"¡Nueva pegatina!", again:"Otra vez", menu:"Menú",
       album:"Mi álbum", seeAlbum:"Abrir mi álbum", title:"Tu título", ach:"Logros", rare:"Pegatinas raras", gold:"Pegatinas de oro", legend:"Legendarias", common:"Pegatinas normales",
       goldHow:"Juega sin errores en un tema para ganar su medalla de oro.", soon:"Muy pronto", newAch:"¡Nuevo logro!", newGold:"¡Nueva medalla de oro!",
       showTeacher:"Completa el álbum y enséñaselo a tu profe", colNew:"Pegatinas nuevas", colFrom:"desde el", colHow:"Especiales: a veces salen en lugar de una pegatina normal", colNum:"pegatinas", next:"próximo título:", maxTitle:"¡El título más alto!",
       escape:"Escape room: presente, ser/estar/tener/ir, futuro, perfecto, gerundio", hello:"¡Hola! Soy %N, y Fresca es mi amiga. ¡Elige un tema!", pick:"¡Vamos! Elige un apartado y un juego.",
       footer:"Sin cuentas ni datos personales. Tus estrellas se guardan solo en este ordenador.",
       g:{ match:["Empareja","Une la palabra con su significado","Haz clic en un significado y luego en la palabra en español"],
           choose:["¿Qué es?","Elige la palabra correcta","Elige la palabra correcta en español"],
           listen:["Escucha","Escucha y elige el significado","Escucha y haz clic en el significado correcto"],
           spell:["Deletrea","Escribe la palabra letra a letra","Haz clic en las letras en orden (atención a á é í ó ú ñ)"],
           memory:["Memoria","Busca las parejas","Busca la palabra en español y su significado"],
           sentence:["Haz una frase","Pon las palabras en orden","Haz clic en las palabras en el orden correcto"],
           gap:["Completa","Elige la palabra que falta","Elige la palabra que completa la frase"],
           qa:["Pregunta y respuesta","Busca la respuesta correcta","Lee (o escucha) la pregunta y elige la mejor respuesta"],
           read:["Lee y responde","Lee un texto corto y responde","Lee el texto y elige la respuesta correcta"] }, trBtn:"Traducción", where:"¿Dónde está la respuesta?" },
  en:{ practice:"Spanish practice", chooseUnit:"Choose a unit", now:"NOW", units:"Units", back:"Menu",
       chooseTopic:"1. Choose a topic", chooseGame:"2. Choose a game",
       topicNote:"The topic is used in the first five games. The last three mix the whole unit.",
       stickers:"My stickers", toNext:n=>`${n} ${UI("star","⭐")} to the next sticker`, meaning:"ENGLISH", gloss:"EN:",
       help:"Help", showWord:"Show the word", tryAgain:"¡Otra vez! Try again", listenAgain:"¡Escucha otra vez! Listen again",
       youGot:n=>`You got ${n}`, newSticker:"¡Nueva pegatina! New sticker!", again:"Otra vez", menu:"Menu",
       album:"My album", seeAlbum:"Open my album", title:"Your title", ach:"Achievements", rare:"Rare stickers", gold:"Gold stickers", legend:"Legendary", common:"Common stickers",
       goldHow:"Play a perfect game (no mistakes) in a unit to get its gold sticker.", soon:"Coming soon", newAch:"New achievement!", newGold:"New gold sticker!",
       showTeacher:"Complete the album and show it to your teacher", colNew:"New stickers", colFrom:"from", colHow:"special: they can turn up instead of a normal sticker", colNum:"stickers", next:"next title at", maxTitle:"Top title!",
       escape:"Escape room: present, ser/estar/tener/ir, future, perfect, gerund", hello:"¡Hola! I'm %N, Fresca's friend. Choose a unit!", pick:"¡Vamos! Pick a topic and a game.",
       footer:"No accounts, no personal data. Your stars are saved only on this computer.",
       g:{ match:["Match it","Pair the Spanish word with its meaning","Click a meaning, then the Spanish word"],
           choose:["¿Qué es?","Choose the right Spanish word","Choose the right Spanish word"],
           listen:["Escucha","Listen and click the meaning","Listen and click the right meaning"],
           spell:["Spell it","Write the word letter by letter","Click the letters in the right order (watch the accents: á é í ó ú ñ)"],
           memory:["Memory","Find the pairs","Find the Spanish word and its meaning"],
           sentence:["Make a sentence","Put the words in order","Click the words in the right order"],
           gap:["Fill the gap","Choose the missing word","Choose the word that completes the sentence"],
           qa:["Question & answer","Find the right answer","Read (or listen to) the question and choose the best answer"],
           read:["Lee y responde","Read a short text and answer","Read the text and choose the answer – shows where it is"] }, trBtn:"Translation", where:"Where is the answer?" },
  sv:{ practice:"Spanska", chooseUnit:"Välj ett tema", now:"NU", units:"Teman", back:"Meny",
       chooseTopic:"1. Välj ett område", chooseGame:"2. Välj ett spel",
       topicNote:"Området används i de fem första spelen. De tre sista blandar hela temat.",
       stickers:"Mina klistermärken", toNext:n=>`${n} ${UI("star","⭐")} till nästa klistermärke`, meaning:"SVENSKA", gloss:"SV:",
       help:"Hjälp", showWord:"Visa ordet", tryAgain:"¡Otra vez! Försök igen", listenAgain:"¡Escucha otra vez! Lyssna igen",
       youGot:n=>`Du fick ${n}`, newSticker:"¡Nueva pegatina! Nytt klistermärke!", again:"Otra vez", menu:"Meny",
       album:"Mitt album", seeAlbum:"Öppna mitt album", title:"Din titel", ach:"Prestationer", rare:"Sällsynta klistermärken", gold:"Guldklistermärken", legend:"Legendariska", common:"Vanliga klistermärken",
       goldHow:"Spela en perfekt omgång (inga fel) i ett tema för att få dess guldklistermärke.", soon:"Kommer snart", newAch:"Ny prestation!", newGold:"Nytt guldklistermärke!",
       showTeacher:"Fyll albumet och visa det för din lärare", colNew:"Nya klistermärken", colFrom:"från", colHow:"special: de kan dyka upp istället för ett vanligt klistermärke", colNum:"klistermärken", next:"nästa titel vid", maxTitle:"Högsta titeln!",
       escape:"Escape room: presens, ser/estar/tener/ir, futurum, perfekt, gerundium", hello:"¡Hola! Jag heter %N och är Frescas kompis. Välj ett tema!", pick:"¡Vamos! Välj ett område och ett spel.",
       footer:"Inga konton, inga personuppgifter. Dina stjärnor sparas bara på den här datorn.",
       g:{ match:["Para ihop","Para ihop det spanska ordet med betydelsen","Klicka på en betydelse och sedan på det spanska ordet"],
           choose:["¿Qué es?","Välj rätt spanskt ord","Välj rätt spanskt ord"],
           listen:["Escucha","Lyssna och klicka på betydelsen","Lyssna och klicka på rätt betydelse"],
           spell:["Stava","Skriv ordet bokstav för bokstav","Klicka på bokstäverna i rätt ordning (tänk på accenterna: á é í ó ú ñ)"],
           memory:["Memory","Hitta paren","Hitta det spanska ordet och betydelsen"],
           sentence:["Bygg en mening","Sätt orden i rätt ordning","Klicka på orden i rätt ordning"],
           gap:["Fyll i luckan","Välj ordet som saknas","Välj ordet som fattas i meningen"],
           qa:["Fråga & svar","Hitta rätt svar","Läs (eller lyssna på) frågan och välj det bästa svaret"],
           read:["Lee y responde","Läs en kort text och svara","Läs texten och välj svaret – visar var det står"] }, trBtn:"Översättning", where:"Var står svaret?" }
}[L];

/* graphic resources come from engine/assets.js (FRESCA_ASSETS); emoji values are provisional placeholders */
const FA = window.FRESCA_ASSETS || {};
const STICKERS = FA.album || ["🌮","🪅","🦜","🌵","🎸","💃","⚽","🦙","🌶️","🏖️","🐂","🥘","🎺","🌞","🦩","🍉","🏆","👑","🚀","🌈","🐬","🦄","🎧","🛹","💎","🐢","🌋","🍦","🎮","🛸"];
/* art(v): an image path (…webp/png/svg) renders as <img>, anything else (provisional emoji) as text */
const art = (v, cls="art") => /\.(webp|png|svg|jpg)$/i.test(v||"") ? `<img class="${cls}" src="${(G.base || "../") + "img/" + v}" alt="">` : (v||"");
const PER = 10;
const IMG = (G.base || "../") + "img/";
/* iconos de interfaz: FA.ui (si falta uno, se usa el emoji) */
const UI = (k, emo, cls="ui") => (FA.ui && FA.ui[k]) ? `<img class="${cls}" src="${IMG + FA.ui[k]}" alt="${emo}">` : emo;
/* pez sorpresa (dirección artística) para canvas y DOM */
const FISH_IMG = new Image(); FISH_IMG.src = IMG + (FA.fish || "");
const fishHTML = () => FA.fish ? `<img class="fishimg" src="${IMG + FA.fish}" alt="🐟">` : "🐟";
const drawFish = (ctx, x, y, s) => { if(FISH_IMG.complete && FISH_IMG.naturalWidth){ const w = s*1.25, h = w*FISH_IMG.naturalHeight/FISH_IMG.naturalWidth; ctx.drawImage(FISH_IMG, x-w/2, y-h/2, w, h); } else { ctx.font = `${Math.round(s*.85)}px system-ui`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("🐟", x, y); } };
/* visual tokens live in engine/tokens.css; canvas code reads them here */
const TKC = {}, TK = n => TKC[n] || (TKC[n] = getComputedStyle(document.documentElement).getPropertyValue(n).trim());
const PJ = {fresca:"Fresca",arandano:"Arándano",banana:"Banana",coco:"Coco",durian:"Durián",manzana:"Manzana",pera:"Pera",pina:"Piña"};
const MASC = PJ[G.mascot] ? G.mascot : "fresca";
const guide = (cls="fresca") => `<img class="${cls}" src="${IMG}pj/${MASC}.webp" alt="${PJ[MASC]}">`;
const POPS = ["vamos","planazo","quefuerte","todobien"];
const PRAISE = ["¡Muy bien!","¡Genial!","¡Perfecto!","¡Fenomenal!","¡Bravo!","¡Excelente!","¡Fantástico!"];
const KEY = "aJugar-" + G.id;

let state = {stars:0, topics:{}, ach:{}, gold:{}, played:{}, days:[], games:0, spellOk:0};
try{ const s = JSON.parse(localStorage.getItem(KEY)||"null"); if(s) state = Object.assign(state, s); }catch(e){}
["ach","gold","played"].forEach(k=>{ if(!state[k]) state[k]={}; }); if(!state.days) state.days=[]; state.games=state.games||0; state.spellOk=state.spellOk||0;
const save = () => { try{ localStorage.setItem(KEY, JSON.stringify(state)); }catch(e){} };
/* logros Explorador / Sin rendirse: qué modalidades se han probado y qué juego se falló por última vez */
let curGame = null;
const markMode = m => { if(!state.modes) state.modes = []; if(!state.modes.includes(m)){ state.modes.push(m); save(); } };

const app = document.getElementById("app");
const rnd = a => a[Math.floor(Math.random()*a.length)];
const shuffle = a => { a=[...a]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
const esc = s => String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");
/* Fase 2: los emojis son recurso de juego; en títulos, etiquetas y botones se quitan */
const noEmo = t => String(t).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{FE0F}\u{200D}]/gu,"").replace(/\s{2,}/g," ").trim();
const tr = v => (v && typeof v === "object") ? (v[L] || v[ML] || v.en) : v;

let U = null;          // current unit
const items = () => U.topics[state.topics[U.id] || Object.keys(U.topics)[0]].items;

function picHTML(p, size){
  if(typeof p === "string") return p;
  if(p.c) { const z=size||110; return `<span style="display:inline-block;width:${z}px;height:${z}px;border-radius:50%;background:${p.c};border:4px solid #d9d4c8"></span>`; }
  if(p.n !== undefined) return `<span class="num" style="font-size:${size||110}px">${p.n}</span>`;
  if(p.t) return `<span class="en" style="font-size:${size?Math.round(size*.5):44}px"><small>${S.meaning}</small>${esc(tr(p.t))}</span>`;
}

/* speech */
let voice = null;
function pickVoice(){ try{ const v = speechSynthesis.getVoices(); voice = v.find(x=>/es[-_]ES/i.test(x.lang)) || v.find(x=>/^es/i.test(x.lang)) || null; }catch(e){} }
try{ pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }catch(e){}
const canSpeak = (()=>{ try{ return "speechSynthesis" in window; }catch(e){ return false; } })();
function say(text){ try{ speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/ ([.?!])/g,"$1").replace("…","")); u.lang="es-ES"; u.rate=.8; if(voice) u.voice=voice; speechSynthesis.speak(u); }catch(e){} }
var addStar = function(){ const b = Math.floor(state.stars/PER); state.stars++; save(); const el=document.getElementById("starCount"); if(el) el.textContent=state.stars; const a = Math.floor(state.stars/PER); return a > b && a <= STICKERS.length; };
/* ---------- colecciones nuevas (engine/colecciones.js) ---------- */
const hoy = () => { const d=new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
const COLS = () => (window.COLECCIONES||[]).filter(c=>c.desde<=hoy());
const SOON = () => (window.COLECCIONES||[]).filter(c=>c.desde>hoy());
if(!state.col) state.col={};
COLS().forEach(c=>{ if(state.col[c.id]===undefined){ state.col[c.id]=state.stars; save(); } });
const colN = c => Math.max(0, Math.min(c.items.length, Math.floor((state.stars - (state.col[c.id]??state.stars))/PER)));
const isNewCol = c => (Date.now()-new Date(c.desde+"T00:00:00").getTime()) < 14*864e5;
const colImg = (c,i) => `${IMG}pegatinas/${c.carpeta}/${c.items[i][0]}.webp`;
const colGloss = it => ML==="sv"?it[2]:it[3];
let colFresh = [];
const _addStar = addStar;
/* reparto de pegatinas: engine/album.js (una cada ALB.PER estrellas; a veces de colección) */
const ALB = window.FrescaAlbum({state, save, album:STICKERS, cols:COLS});
addStar = function(){ _addStar(); return ALB.afterStars(); };
const starsHTML = () => `<div class="stars">${UI("star","⭐")} <span id="starCount">${state.stars}</span></div>`;

/* ---------- album: achievements, rare, gold, legendary ---------- */
const escapeSave = () => { try{ return JSON.parse(localStorage.getItem("aJugar-verbos")||"{}"); }catch(e){ return {}; } };
const groupUnits = () => G.units.filter(id=>window.UNITS[id]);
const ACH = [
  {id:"primera", ico:"🎮", rare:"hola",     n:{es:"¡Primer juego!",en:"First game!",sv:"Första spelet!"},          d:{es:"Termina un juego",en:"Finish a game",sv:"Spela klart ett spel"}, ok:()=>state.games>=1},
  {id:"perfecto",ico:"💯", rare:"todobien", n:{es:"¡Perfecto!",en:"Perfect!",sv:"Perfekt!"},                   d:{es:"Un juego sin errores",en:"A game with no mistakes",sv:"Ett spel utan fel"}, ok:()=>Object.keys(state.gold).length>=1},
  {id:"cien",    ico:"⭐", rare:"vamos",    n:{es:"100 estrellas",en:"100 stars",sv:"100 stjärnor"},              d:{es:"Consigue 100 estrellas",en:"Collect 100 stars",sv:"Samla 100 stjärnor"}, ok:()=>state.stars>=100},
  {id:"deletreo",ico:"🔤", rare:"planazo",  n:{es:"As del deletreo",en:"Spelling ace",sv:"Stavningsproffs"},        d:{es:"Deletrea 10 palabras bien a la primera",en:"Spell 10 words right first time",sv:"Stava 10 ord rätt på första försöket"}, ok:()=>state.spellOk>=10},
  {id:"detective",ico:"🔐",rare:"quefuerte",n:{es:"Detective de verbos",en:"Verb detective",sv:"Verbdetektiv"},         d:{es:"Escapa de las 5 salas de verbos",en:"Escape from the 5 verb rooms",sv:"Rym från de 5 verbrummen"}, ok:()=>{const e=escapeSave(); return ["presente","irregulares","futuro","perfecto","gerundio"].every(k=>e[k]);}},
  {id:"poliglota",ico:"🌍",rare:"chao",     n:{es:"Trotamundos",en:"Globetrotter",sv:"Världsresenär"},          d:{es:"Juega en todos los temas",en:"Play every unit",sv:"Spela alla teman"}, ok:()=>groupUnits().every(u=>state.played[u])},
  {id:"racha",   ico:"🔥", n:{es:"En racha",en:"On fire",sv:"Het som eld"},                                  d:{es:"Juega 5 días diferentes",en:"Play on 5 different days",sv:"Spela 5 olika dagar"}, ok:()=>state.days.length>=5},
  {id:"llave",   ico:"🗝️", n:{es:"Llave maestra",en:"Master key",sv:"Huvudnyckel"},                               d:{es:"Escapa de la sala secreta",en:"Escape from the secret room",sv:"Rym från det hemliga rummet"}, ok:()=>!!escapeSave().secreto},
  {id:"oro",     ico:"🥇", n:{es:"Álbum de oro",en:"Golden album",sv:"Guldalbum"},                               d:{es:"Consigue todas las medallas de oro",en:"Get every gold sticker",sv:"Få alla guldklistermärken"}, ok:()=>groupUnits().every(u=>state.gold[u])},
  {id:"explorador",ico:"🧭", n:{es:"Explorador/a",en:"Explorer",sv:"Upptäckare"},                       d:{es:"Prueba 6 juegos diferentes",en:"Try 6 different kinds of games",sv:"Testa 6 olika sorters spel"}, ok:()=>(state.modes||[]).length>=6},
  {id:"coleccionista",ico:"📒", n:{es:"Coleccionista",en:"Collector",sv:"Samlare"},                       d:{es:"Consigue 30 pegatinas para tu álbum",en:"Collect 30 stickers for your album",sv:"Samla 30 klistermärken till albumet"}, ok:()=>ALB.albumCount()>=30},
  {id:"music",   ico:"🎧", n:{es:"Estrella de la música",en:"Music star",sv:"Musikstjärna"},                      d:{es:"Mira una canción en «Mira y piensa»",en:"Watch and think about a song in «Mira y piensa»",sv:"Titta och tänk på en låt i «Mira y piensa»"}, ok:()=>{ try{ return Object.keys((JSON.parse(localStorage.getItem("aJugar-watch-es")||"{}").log)||{}).length>0; }catch(e){ return false; } }},
  {id:"sinrendirse",ico:"💪", n:{es:"Sin rendirse",en:"Never give up",sv:"Ge aldrig upp"},                d:{es:"Falla, juega otra vez y hazlo perfecto",en:"Try again and get a perfect game after a mistake",sv:"Försök igen och gör ett perfekt spel efter ett misstag"}, ok:()=>!!state.comeback},
];
ACH.forEach(a=>{ if(FA.achievements && FA.achievements[a.id]) a.ico = FA.achievements[a.id]; });
const RARES = ACH.filter(a=>a.rare);
const LEGEND = {primera:"manzana", perfecto:"pera", cien:"banana", deletreo:"arandano", detective:"durian", poliglota:"pina", racha:"coco", oro:"fresca"};
const TITLES = [[0,"Aprendiz"],[50,"Explorador/a"],[150,"Experto/a"],[300,"Maestro/a del español"]];
const isPro=()=>{ try{ return !!localStorage.getItem("aJugar-pro"); }catch(e){ return false; } };
/* puerta secreta: 5 clics en la mascota de la portada */
let proClicks=0, proTimer=null;
function proDoor(){ const f=app.querySelector(".fresca-row .fresca"); if(!f) return; f.style.cursor="pointer";
  f.onclick=()=>{ proClicks++; f.animate([{transform:"rotate(0)"},{transform:"rotate(-12deg)"},{transform:"rotate(0)"}],{duration:250}); clearTimeout(proTimer); proTimer=setTimeout(()=>proClicks=0,2500); if(proClicks>=5) location.href="../pro/?lang="+L; }; }
try{ console.log("%c¿Hacker? 🕵️","font:bold 20px monospace;color:#39ff88;background:#141414;padding:4px 8px","\nHay una puerta secreta en esta página. Busca a la mascota y haz clic cinco veces.\n(Det finns en hemlig dörr. Klicka fem gånger på maskoten.)"); }catch(e){}
function titleInfo(){ let t=TITLES[0], nx=null; TITLES.forEach((x,i)=>{ if(state.stars>=x[0]){ t=x; nx=TITLES[i+1]||null; } }); return {name: state.ach.oro ? "Leyenda" : (isPro()? "🕶️ PRO · "+t[1] : t[1]), next: nx}; }
/* doradas legendarias: premian constancia, superación y coleccionar (no tiempo ni suerte) */
const DOR = [
  {id:"d_record",   k:"record",    n:{es:"Rompe récords",en:"Record breaker",sv:"Rekordslagare"}, d:{es:"Supera 5 veces tu récord en Arcade",en:"Beat your own Arcade record 5 times",sv:"Slå ditt eget Arcade-rekord 5 gånger"}, ok:()=>((state.arc||{}).beats||0)>=5},
  {id:"d_fiel",     k:"fiel",      n:{es:"Fiel a Fresca",en:"Loyal to Fresca",sv:"Trogen Fresca"}, d:{es:"Juega 15 días diferentes",en:"Play on 15 different days",sv:"Spela 15 olika dagar"}, ok:()=>state.days.length>=15},
  {id:"d_500",      k:"estrellas", n:{es:"500 estrellas",en:"500 stars",sv:"500 stjärnor"}, d:{es:"Consigue 500 estrellas",en:"Collect 500 stars",sv:"Samla 500 stjärnor"}, ok:()=>state.stars>=500},
  {id:"d_seccion",  k:"seccion",   n:{es:"Sección completa",en:"Section complete",sv:"Hel sektion"}, d:{es:"Completa 3 secciones del álbum",en:"Complete 3 sections of the album",sv:"Fyll 3 sektioner i albumet"}, ok:()=>ALB.sectionsComplete(FA.albumGroups)>=3},
  {id:"d_coleccion",k:"coleccion", n:{es:"Colección completa",en:"Full collection",sv:"Hel samling"}, d:{es:"Completa una colección especial",en:"Complete a whole special collection",sv:"Fyll en hel specialsamling"}, ok:()=>ALB.colComplete()},
  {id:"d_album",    k:"album",     n:{es:"Álbum completo",en:"Album complete",sv:"Fullt album"}, d:{es:"Consigue todas las pegatinas del álbum",en:"Collect every sticker in the album",sv:"Samla alla klistermärken i albumet"}, ok:()=>ALB.albumCount()>=STICKERS.length}
];
DOR.forEach(a=>{ a.ico = (FA.doradas||{})[a.k] || "🏅"; });
function checkAch(){ const fresh=[]; ACH.concat(DOR).forEach(a=>{ if(!state.ach[a.id] && a.ok()){ state.ach[a.id]=new Date().toISOString().slice(0,10); fresh.push(a); } }); if(fresh.length) save(); return fresh; }
/* medalla dorada de tema (dirección artística): nombre del tema escrito en la cinta */
/* tarjeta legendaria: marco de la dirección artística + personaje + nombre en la cartela */
function legendCardHTML(src, name, on, label){ const lf = (window.FRESCA_ASSETS||{}).legendFrame, base = ((window.GROUP&&GROUP.base)||"../")+"img/", pos = r => `left:${r.left}%;top:${r.top}%;right:${r.right}%;bottom:${r.bottom}%`;
  return `<div class="legcard ${on?"on":""}"><div class="legframe"><img class="lf" src="${base+lf.src}" alt=""><span class="lw" style="${pos(lf.win)}"><img src="${src}" alt=""></span><b class="lp" style="${pos(lf.plate)}">${on?name:"???"}</b></div><span class="ll">${label}</span></div>`; }
function goldMedalHTML(name, on, z){ const gm = (window.FRESCA_ASSETS||{}).goldMedal; const n = String(name||"").replace(/&/g,"&amp;").replace(/</g,"&lt;");
  const fs = Math.max(9, Math.min(z*.11, z*.72/(Math.max(4, n.length)*.55)));
  return `<span class="goldmed ${on?"on":""}" style="width:${z}px" title="${n}"><img src="${(window.GROUP&&GROUP.base)||"../"}img/${gm.src}" alt=""><b style="top:${gm.band.top}%;height:${gm.band.height}%;left:${gm.band.left}%;right:${gm.band.right}%;font-size:${fs.toFixed(1)}px">${n}</b></span>`; }
function goldBadge(u, on, big){ if(FA.goldMedal) return goldMedalHTML(u.title, on, big?130:100); const z = big?78:58; return `<span class="goldst ${on?"on":""}" style="width:${z}px;height:${z}px;font-size:${Math.round(z*.5)}px" title="${esc(u.title)}">${on?u.icon:"?"}</span>`; }
function albumSummary(){
  const ti=titleInfo(), unlocked=ALB.albumCount(), us=groupUnits();
  const nRare=RARES.filter(a=>state.ach[a.id]).length, nGold=us.filter(u=>state.gold[u]).length;
  return `<div class="panel albumsum"><div><p class="label">${S.album}</p><div class="ttl">${ti.name}</div>
     <div class="counts"><span>⭐ ${unlocked}/${STICKERS.length}</span><span>✨ ${nRare}/${RARES.length}</span><span>🥇 ${nGold}/${us.length}</span><span>👑 ${Object.keys(LEGEND).filter(k=>state.ach[k]).length}/8</span>${COLS().map(c=>`<span>${c.ico} ${ALB.colCount(c)}/${c.items.length}</span>`).join("")}</div>
     ${COLS().some(isNewCol)||SOON().length?`<div class="colnews">✨ ${S.colNew}: ${COLS().filter(isNewCol).map(c=>`<b>${c.ico} ${esc(tr(c.nombre)||c.nombre.es)}</b>`).join(" · ")}${SOON().map(c=>` · ${c.ico} ${esc(tr(c.nombre)||c.nombre.es)} ${S.colFrom} ${c.desde.slice(8)}/${c.desde.slice(5,7)}`).join("")}</div>`:""}</div>
     <button class="next" id="toAlbum">${S.seeAlbum}</button></div>`;
}
function album(){ document.body.classList.remove("arc");
  if(G.fase2) return albumFr();
  checkAch();
  const ti=titleInfo(), unlocked=ALB.albumCount(), us=groupUnits();
  app.innerHTML = `
  <div class="topbar"><button class="back" id="toUnits">${S.units}</button><div style="flex:1"></div>${starsHTML()}</div>
  <header><h1 class="outline"><span class="w2">${S.album.replace("📒 ","")}</span><span class="sub">📒 ${esc(G.name)}</span></h1></header>
  <div class="panel titlebox">${guide()}<div><span class="sub">${S.title}</span><div class="ttl">${ti.name}</div>
    <span class="sub">${ti.next?`${S.next} ${ti.next[0]} ⭐ → ${ti.next[1]}`:S.maxTitle}</span></div></div>
  ${isPro()?`<div class="panel" style="background:#141414;color:#39ff88;text-align:center"><p class="label" style="color:#39ff88">🕶️ ${X3("Pegatina secreta","Hemligt klistermärke","Secret sticker")}</p>${FA.pro ? `<img class="proimg" src="${IMG + FA.pro}" alt="PRO">` : `<div class="probadge"><img src="${IMG}pj/fresca_icon.webp" alt=""><b>PRO</b></div>`}<p style="font-weight:800">${X3("¡Has encontrado la puerta secreta!","Du hittade den hemliga dörren!","You found the secret door!")}</p></div>`:""}
  ${COLS().map(c=>{ const n=ALB.colCount(c); return `<div class="panel"><p class="label">${c.ico} ${esc(c.nombre.es)}${isNewCol(c)?' <span class="newtag">NEW</span>':''} <span class="sub">${n}/${c.items.length} · ${S.colHow}</span></p>
    <div class="colgrid">${c.items.map((it,i)=>ALB.ownCol(c,i)?`<button class="colst on" data-say="${esc(it[1])}"><img src="${colImg(c,i)}" alt="${esc(it[1])}" loading="lazy"><b>${esc(it[1])}</b><span>${esc(colGloss(it))}</span></button>`:`<div class="colst"><img src="${colImg(c,i)}" alt="" loading="lazy"><b>?</b></div>`).join("")}</div></div>`; }).join("")}
  ${SOON().map(c=>`<div class="panel" style="text-align:center"><p class="label">${c.ico} ${esc(c.nombre.es)}</p><p style="font-weight:900;font-size:20px">${UI("lock","🔒")} ${S.colFrom} ${c.desde.slice(8)}/${c.desde.slice(5,7)} · ${c.items.length} ${S.colNum}</p></div>`).join("")}
  <div class="panel"><p class="label">${S.ach}</p><div class="achs">${ACH.map(a=>`<div class="achv ${state.ach[a.id]?"on":""}"><span class="ai">${art(a.ico)}</span><b>${a.n[L]}</b><span>${a.d[L]}</span>${a.rare?`<i>✨</i>`:""}</div>`).join("")}</div></div>
  <div class="panel"><p class="label">${S.rare}</p><div class="rares">${RARES.map(a=>`<div class="rarest ${state.ach[a.id]?"on":""}"><img src="${IMG}${a.rare}.webp" alt=""><span>${state.ach[a.id]?"":art(a.ico)+" "+a.n[L]}</span></div>`).join("")}</div></div>
  <div class="panel"><p class="label">${S.gold}</p><p class="note" style="margin-top:0">${S.goldHow}</p><div class="golds">${us.map(id=>`<div class="goldcell">${goldBadge(UNITS[id], state.gold[id], true)}</div>`).join("")}</div></div>
  <div class="panel"><p class="label">${S.legend}</p><div class="legends">${Object.entries(LEGEND).map(([aid,pj])=>{const a=ACH.find(x=>x.id===aid), on=!!state.ach[aid];
     return FA.legendFrame ? legendCardHTML(`${IMG}pj/${pj}.webp`, PJ[pj], on, `${art(a.ico)} ${a.n[L]}`) : `<div class="legst ${on?"on":""}"><img src="${IMG}pj/${pj}_card.webp" alt="${PJ[pj]}"><b>${on?PJ[pj]:"???"}</b><span>${art(a.ico)} ${a.n[L]}</span></div>`;}).join("")}</div>
    <p class="shelfg" style="margin-top:16px">${X3("Doradas","Gyllene","Golden")} <span>${DOR.filter(a=>state.ach[a.id]).length}/${DOR.length}</span></p>
    <div class="legends">${DOR.map(a=>{ const on=!!state.ach[a.id]; return `<div class="legst dor ${on?"on":""}">${art(a.ico,"dorimg")}<b>${a.n[L]}</b><span>${a.d[L]}</span></div>`; }).join("")}</div></div>
  <div class="panel"><p class="label">${S.common} <span class="sub">${S.toNext(ALB.toNext())}</span></p>
    <div class="shelfgrid">${((FA.albumGroups)||[["",STICKERS.length]]).reduce((acc,[g,len])=>{ const start = acc.n, part = STICKERS.slice(start, start+len), got = part.filter((_,k)=>ALB.hasAlbum(start+k)).length; acc.n += len;
      acc.html += `<div class="shelfsec ${got===part.length?"full":""}">${g?`<p class="shelfg">${esc(g)} <span>${got}/${part.length}</span></p>`:""}<div class="shelf">${part.map((s,k)=>`<span class="${ALB.hasAlbum(start+k)?'':'locked'}">${art(s)}</span>`).join("")}</div></div>`; return acc; }, {n:0, html:""}).html}</div></div>
  <footer>${S.showTeacher}</footer>`;
  document.getElementById("toUnits").onclick = ()=>{ location.hash = ""; };
  app.querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>say(b.dataset.say));
}

/* pegatinas diseñadas por alumnos (concurso) — sin nombres de alumnos */
const CLASS_STK = {
  title:{ es:"Pegatinas de la clase", sv:"Klassens klistermärken · Pegatinas de la clase", en:"Class stickers · Pegatinas de la clase" },
  note:{ es:"Diseñadas por alumnos en el concurso", sv:"Ritade av elever i tävlingen · Diseñadas por alumnos en el concurso", en:"Designed by students in the contest · Diseñadas por alumnos en el concurso" },
  cta:{ es:"¿Y tú? Dibuja tu pegatina y dásela a tu profe. ¡Las ganadoras salen aquí!", sv:"¿Y tú? Rita ditt eget klistermärke och ge det till din lärare. Vinnarna kommer med här!", en:"¿Y tú? Draw your own sticker and give it to your teacher. The winners go here!" },
  items:[["chili","El Chili","Un chili con bigote y sombrero"],["rambutan","El Rambután","Un rambután sonriente"],["reloj","El Reloj","Un reloj con cara"],
         ["chaopescao","¡Chao pescao!","Una serpiente que se come un pez y dice ¡Chao pescao!"],["patoso","¡Qué patoso!","Un gato mareado con una piel de plátano en la cabeza"],["baloncesto","Baloncesto","Una canasta y un balón con cara que celebran"]]
};
function albumFr(){ document.body.classList.add("fr");
  checkAch();
  const ti=titleInfo(), us=groupUnits(), up=FA.ui||{};
  const plainT = t => String(t).replace(/^[^\p{L}¡¿]+\s*/u,"");
  const block = (title, have, tot, body, extra="") => `<section class="fr-block"><div class="fr-block__head"><h3 class="fr-block__title">${title}</h3>${tot!=null?`<span class="fr-block__count">${have}/${tot}</span>`:""}</div>${extra}${body}</section>`;
  const cell = (img, on, name, desc, cls="") => `<div class="fr-achv ${cls} ${on?"":"is-locked"}">${img}<b>${name}</b>${desc?`<small>${desc}</small>`:""}</div>`;
  const nAlb = ALB.albumCount(), nCol = COLS().reduce((a,c)=>a+ALB.colCount(c),0), tCol = COLS().reduce((a,c)=>a+c.items.length,0);
  const nGold = us.filter(u=>state.gold[u]).length, nAch = ACH.filter(a=>state.ach[a.id]).length, nRare = RARES.filter(a=>state.ach[a.id]).length;
  const nDor = DOR.filter(a=>state.ach[a.id]).length, nLeg = Object.keys(LEGEND).filter(k=>state.ach[k]).length;
  const T = L==="es" ? {alb:"Álbum", col:"Colecciones", med:"Medallas de oro", ach:"Logros", rare:"Raras", dor:"Doradas", leg:"Legendarias"} : L==="sv" ? {alb:"Album", col:"Samlingar", med:"Guldmedaljer", ach:"Prestationer", rare:"Sällsynta", dor:"Gyllene", leg:"Legendariska"} : {alb:"Album", col:"Collections", med:"Gold medals", ach:"Achievements", rare:"Rare", dor:"Golden", leg:"Legendary"};
  let k = 0;
  app.innerHTML = `
  <div class="fr-top">${backBtn("toUnits", S.units)}${AJ.html(L)}${frStars()}</div>
  <h1 class="fr-rotulo" style="margin-bottom:var(--sp-4)">${esc(plainT(S.album))}</h1>
  <div class="fr-panel">
    <div class="fr-albumhead">
      <img src="${IMG}pj/${MASC}.webp" alt="${PJ[MASC]}">
      <div><span class="fr-muted">${S.title}</span><h2 class="fr-rotulo" style="font-size:36px">${esc(ti.name)}</h2>
        <span class="fr-muted">${ti.next?`${S.next} ${ti.next[0]} ${UI("star","⭐")} → ${esc(ti.next[1])}`:S.maxTitle}</span>
        <div class="fr-counters">${[[T.alb,nAlb,STICKERS.length],[T.col,nCol,tCol],[T.med,nGold,us.length],[T.ach,nAch,ACH.length],[T.rare,nRare,RARES.length],[T.dor,nDor,DOR.length],[T.leg,nLeg,Object.keys(LEGEND).length]].map(([t,h,a])=>`<span class="fr-counter">${t} ${h}/${a}</span>`).join("")}</div></div>
    </div>
    ${isPro()?`<section class="fr-block"><div class="fr-term fr-term--album"><div class="fr-term__head"><div><h2>&gt; ${X3("PEGATINA SECRETA","HEMLIGT KLISTERMÄRKE","SECRET STICKER")}_</h2><p class="dim">// ${X3("¡Has encontrado la puerta secreta!","Du hittade den hemliga dörren!","You found the secret door!")}</p></div>${FA.pro?`<img class="fr-term__badge" src="${IMG+FA.pro}" alt="PRO">`:""}</div></div></section>`:""}
    ${COLS().map(c=>{ const n=ALB.colCount(c); return block(`${esc(c.nombre.es)}${isNewCol(c)?` <span class="fr-tag fr-tag--inline">${X3("NUEVO","NY","NEW")}</span>`:""}`, n, c.items.length,
      `<div class="fr-shelf fr-shelf--col">${c.items.map((it,i)=>ALB.ownCol(c,i)?`<button class="fr-colst" data-say="${esc(it[1])}"><img src="${colImg(c,i)}" alt="${esc(it[1])}" loading="lazy"><b>${esc(it[1])}</b><small>${esc(colGloss(it))}</small></button>`:`<span class="fr-colst is-locked"><img src="${colImg(c,i)}" alt="" loading="lazy"></span>`).join("")}</div>`,
      `<p class="fr-muted fr-block__note">${S.colHow}</p>`); }).join("")}
    ${SOON().map(c=>block(`${esc(c.nombre.es)}`, null, null, `<p class="fr-soon">${UI("lock","🔒")} ${S.colFrom} ${c.desde.slice(8)}/${c.desde.slice(5,7)} · ${c.items.length} ${S.colNum}</p>`)).join("")}
    ${block(T.ach, nAch, ACH.length, `<div class="fr-shelf fr-shelf--medals">${ACH.map(a=>cell(art(a.ico), state.ach[a.id], a.n[L], a.d[L])).join("")}</div>`)}
    ${block(T.rare, nRare, RARES.length, `<div class="fr-shelf fr-shelf--medals">${RARES.map(a=>cell(`<img src="${IMG}${a.rare}.webp" alt="">`, state.ach[a.id], state.ach[a.id]?"":a.n[L], "")).join("")}</div>`)}
    ${block(T.med, nGold, us.length, `<div class="fr-shelf fr-shelf--medals fr-shelf--golds">${us.map(id=>`<div class="fr-goldcell">${goldBadge(UNITS[id], state.gold[id], true)}</div>`).join("")}</div>`, `<p class="fr-muted fr-block__note">${S.goldHow}</p>`)}
    ${block(T.leg, nLeg, Object.keys(LEGEND).length, `<div class="legends fr-legends">${Object.entries(LEGEND).map(([aid,pj])=>{ const a=ACH.find(x=>x.id===aid), on=!!state.ach[aid];
       return FA.legendFrame ? legendCardHTML(`${IMG}pj/${pj}.webp`, PJ[pj], on, a.n[L]) : `<div class="legst ${on?"on":""}"><img src="${IMG}pj/${pj}_card.webp" alt="${PJ[pj]}"><b>${on?PJ[pj]:"???"}</b><span>${a.n[L]}</span></div>`; }).join("")}</div>`)}
    ${block(T.dor, nDor, DOR.length, `<div class="fr-shelf fr-shelf--medals">${DOR.map(a=>cell(art(a.ico), state.ach[a.id], a.n[L], a.d[L], "fr-achv--dor")).join("")}</div>`)}
    ${block(T.alb, nAlb, STICKERS.length, ((FA.albumGroups)||[["",STICKERS.length]]).map(([g,len])=>{ const start=k, part=STICKERS.slice(start,start+len), got=part.filter((_,j)=>ALB.hasAlbum(start+j)).length; k+=len;
       return `${g?`<p class="fr-sectitle">${esc(g)} · ${got}/${part.length}</p>`:""}<div class="fr-shelf">${part.map((st,j)=>`<span class="${ALB.hasAlbum(start+j)?"":"is-locked"}">${art(st)}</span>`).join("")}</div>`; }).join(""), `<p class="fr-muted fr-block__note">${S.toNext(ALB.toNext()).replace("⭐", UI("star","⭐"))}</p>`)}
    ${block(CLASS_STK.title[L], null, null, `<p class="fr-muted fr-block__note" style="margin-top:0">${CLASS_STK.note[L]}</p><div class="fr-class-stk">${CLASS_STK.items.map(([f,n,alt])=>`<figure><img src="${IMG}concurso/${f}.webp" alt="${esc(alt)}" loading="lazy"><figcaption>${esc(n)}</figcaption></figure>`).join("")}</div><p class="fr-block__note" style="font-weight:800">${CLASS_STK.cta[L]}</p>`)}
  </div>
  <p class="fr-muted" style="margin-top:var(--sp-5);text-align:center">${S.showTeacher}</p>`;
  document.getElementById("toUnits").onclick = ()=>{ location.hash = ""; };
  app.querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>say(b.dataset.say));
}

/* ---------- group home: list of units ---------- */
function home(){ document.body.classList.remove("arc"); if(G.fase2) return homeFr();
  U = null; if(location.hash) history.replaceState(null,"",location.pathname);
  const unlocked = ALB.albumCount();
  const units = G.units.filter(id=>window.UNITS[id]);
  app.innerHTML = `
  <a class="home" href="../index.html">🏠 ¡A jugar!</a>
  <header><h1 class="outline"><span class="w1">¡Juega</span> <span class="w2">en</span> <span class="w3">español!</span><span class="sub">${esc(G.name)} · ${S.practice}</span></h1>${starsHTML()}</header>
  <div class="fresca-row">${guide()}<div class="bubble">${S.hello.replace("%N",PJ[MASC])}</div></div>
  <div class="panel"><p class="label">${S.chooseUnit}</p>
    <div class="units">${units.map(id=>{const u=window.UNITS[id]; return `<button class="unitcard ${id===G.current?'now':''}" data-u="${id}">${id===G.current?`<i class="badge">${S.now}</i>`:""}<span class="ico">${u.icon}${state.gold[id]?` <i class="goldmini">🥇</i>`:""}</span>${G.labels&&G.labels[id]?`<i class="kap">${esc(G.labels[id])}</i>`:""}<b>${esc(u.title)}</b><span>${esc(tr(u.sub))}</span></button>`;}).join("")}</div>
  </div>
  <a class="unitcard arcadecard" href="#arcade"><span class="ico">🕹️</span><b>Arcade</b><span>${L==="sv"?"Snabba spel med ordförrådet · 🐍 Ormen · 🔨 Mullvadsjakten · 🌧️ Ordregnet · 🪜 Ordstegen · 🍓 Comecocos · 🧱 Bloques":"Fast games with the vocabulary · 🐍 The snake · 🔨 Whack-a-mole · 🌧️ Word rain · 🪜 Word ladder · 🍓 Comecocos"}</span><i class="badge">NEW</i></a>
  <a class="unitcard" href="../verbos/?lang=${L}" style="background:var(--purple);color:#fff;text-decoration:none;margin-bottom:18px;display:flex"><span class="ico">🔐</span><b>¡Escapa de los verbos!</b><span style="color:#fff">${S.escape}</span></a>
  <a class="unitcard" href="../watch/?lang=es&ui=${L}&edad=${/Åk ?[67]\b|MYP ?1/.test(G.name)?"jr":"sr"}" style="background:var(--pink);color:#fff;text-decoration:none;margin-bottom:18px;display:flex"><span class="ico">🎬</span><b>Mira y piensa</b><span style="color:#fff">${X3("Vídeos cortos en español con preguntas","Korta videor på spanska med frågor","Short videos in Spanish with questions")}</span></a>
  ${albumSummary()}
  <footer>✏️ Fresca: diseño original de Elliot · ${S.footer}</footer>`;
  app.querySelectorAll(".unitcard[data-u]").forEach(b=>b.onclick=()=>{ location.hash = b.dataset.u; });
  document.getElementById("toAlbum").onclick = ()=>{ location.hash = "album"; };
  proDoor();
}

/* ---------- FASE 2: portada de grupo con el sistema Fresca (components.css). Activa con GROUP.fase2 ---------- */
/* código de tema a partir de la etiqueta del grupo: KAP 2B → K2b · UNIT 1 → U1 · proyectos → P */
/* etiqueta del tema en el idioma elegido (el código K/U/P sale siempre de la etiqueta original) */
const LAB = {"VERBVERKSTAD":["TALLER DE VERBOS","VERBVERKSTAD","VERB WORKSHOP"], "VERB WORKSHOP":["TALLER DE VERBOS","VERBVERKSTAD","VERB WORKSHOP"], "FRITID":["TIEMPO LIBRE","FRITID","FREE TIME"],
  "RECEPT":["RECETAS","RECEPT","RECIPES"], "REVIEW":["REPASO","REPETITION","REVIEW"]};
const labTxt = l => String(l||"").split(" · ").map(p=>LAB[p] ? X3(...LAB[p]) : p.replace(/^KAP\b/, X3("CAP.","KAP","CH.")).replace(/^UNIT\b/, X3("UNIDAD","UNIT","UNIT")).replace(/^PROJEKT v\./, X3("PROYECTO sem. ","PROJEKT v.","PROJECT wk "))).join(" · ");
function themeCode(label){ const l = String(label||"").toUpperCase();
  if(/EXTRA/.test(l)) return "P";
  const m = l.match(/^(KAP|UNIT)\s*(\d)\s*([A-C])?(?:\s*[–-]\s*\d?([A-C]))?/);
  if(m) return (m[1]==="KAP"?"K":"U") + m[2] + (m[3]||"").toLowerCase() + (m[4]?"–"+m[4].toLowerCase():"");
  return "P"; }
function homeFr(){
  document.body.classList.add("fr");
  U = null; if(location.hash) history.replaceState(null,"",location.pathname);
  const units = G.units.filter(id=>window.UNITS[id]), ti = titleInfo(), sec = FA.sections || {}, up = (FA.ui||{});
  const lab = id => G.labels && G.labels[id] ? G.labels[id] : "";
  const ico = (k, emo) => sec[k] ? `<img src="${IMG+sec[k]}" alt="">` : emo;
  const nCol = COLS().reduce((a,c)=>a+ALB.colCount(c),0), tCol = COLS().reduce((a,c)=>a+c.items.length,0);
  app.innerHTML = `
  <div class="fr-top">
    <a class="fr-btn fr-btn--back" href="../index.html">${up.back?`<img class="ui" src="${IMG+up.back}" alt="">`:"←"} ¡A jugar!</a>
    ${AJ.html(L)}
    <span class="fr-stars">${UI("star","⭐")}<span id="starCount">${state.stars}</span></span>
  </div>
  <div class="fr-header fresca-row">
    <img class="fr-header__guide fresca" src="${IMG}pj/${MASC}.webp" alt="${PJ[MASC]}">
    <div>
      <h1 class="fr-rotulo">¡Juega en español!</h1>
      <p class="fr-header__sub">${esc(G.name)} · ${S.practice}</p>
      <div class="fr-bubble" style="margin-top:12px">${S.hello.replace("%N",PJ[MASC])}</div>
    </div>
  </div>
  <div class="fr-panel">
    <h2 class="fr-h2">${S.chooseUnit}</h2>
    <div class="fr-grid">${units.map(id=>{ const u = window.UNITS[id], now = id===G.current;
      return `<button class="fr-card ${now?"fr-card--now":""}" data-u="${id}">${now?`<span class="fr-tag">${S.now}</span>`:""}<span class="fr-code">${themeCode(lab(id))}</span>${lab(id)?`<span class="fr-card__kicker">${esc(labTxt(lab(id)))}</span>`:""}<span class="fr-card__title">${esc(u.title)}${state.gold[id]?` <img class="ui" src="${IMG}fresca/recompensas/medalla_oro.webp" alt="🥇">`:""}</span><span class="fr-card__sub">${esc(tr(u.sub))}</span></button>`; }).join("")}</div>
  </div>
  <div class="fr-grid" style="grid-template-columns:1fr;margin-top:var(--sp-4)">
    <a class="fr-card fr-card--wide fr-card--arcade" href="#arcade">
      <span class="fr-arcstrip">${["snake","topos","rain","lad","pac","bloques"].map(g=>`<img src="${IMG}arcade/${g}.webp" alt="">`).join("")}</span>
      <span><span class="fr-card__title">Arcade</span><br><span class="fr-card__sub">${X3("Juegos rápidos con tu vocabulario · 6 juegos","Snabba spel med ordförrådet · 6 spel","Fast games with the vocabulary · 6 games")}</span></span>
    </a>
    <a class="fr-card fr-card--wide" href="../verbos/?lang=${L}"><span class="fr-card__ico">${ico("escape","🔐")}</span><span><span class="fr-card__title">¡Escapa de los verbos!</span><br><span class="fr-card__sub">${S.escape}</span></span></a>
    <a class="fr-card fr-card--wide" href="../watch/?lang=es&ui=${L}&edad=${/Åk ?[67]\b|MYP ?1/.test(G.name)?"jr":"sr"}"><span class="fr-card__ico">${ico("mira","🎬")}</span><span><span class="fr-card__title">Mira y piensa</span><br><span class="fr-card__sub">${X3("Vídeos cortos en español con preguntas","Korta videor på spanska med frågor","Short videos in Spanish with questions")}</span></span></a>
    <div class="fr-card fr-card--wide" id="toAlbum" role="button" tabindex="0"><span class="fr-card__ico">${ico("album","📒")}</span><span><span class="fr-card__title">${S.album}</span><br><span class="fr-card__sub">${esc(ti.name)} · ${ALB.albumCount()}/${STICKERS.length} · ${COLS().length?`${X3("colecciones","samlingar","collections")} ${nCol}/${tCol}`:""}</span>${COLS().some(isNewCol)?`<br><span class="fr-card__kicker">${S.colNew}: ${COLS().filter(isNewCol).map(c=>esc(tr(c.nombre)||c.nombre.es)).join(" · ")}</span>`:""}</span><span class="fr-btn fr-btn--main fr-card__cta">${S.seeAlbum.replace(/\s*\S*$/u, m=>/[a-zåäö]/i.test(m)?m:"")}</span></div>
  </div>
  <p style="margin-top:var(--sp-5);text-align:center"><a class="fr-btn" href="#mover">${T2.move}</a></p>
  <p class="fr-muted" style="margin-top:var(--sp-4);text-align:center">Fresca: diseño original de Elliot · ${S.footer}</p>`;
  app.querySelectorAll("[data-u]").forEach(b=>b.onclick=()=>{ location.hash = b.dataset.u; });
  const ta = document.getElementById("toAlbum"); ta.onclick = ()=>{ location.hash = "album"; }; ta.onkeydown = e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); ta.onclick(); } };
  proDoor();
}

/* ---------- unit menu ---------- */
const ACTS = [
  {id:"match", ico:"🧩", col:"var(--blue)"}, {id:"choose", ico:"🤔", col:"var(--terra)"},
  {id:"listen", ico:"👂", col:"var(--lime)"}, {id:"spell", ico:"🔤", col:"var(--pink)"},
  {id:"memory", ico:"🃏", col:"var(--purple)"}, {id:"sentence", ico:"🧱", col:"var(--green)", need:"sentences"},
  {id:"gap", ico:"✍️", col:"var(--orange)", need:"gaps"}, {id:"qa", ico:"💬", col:"var(--red)", need:"qa", min:3},
  {id:"read", ico:"📖", col:"var(--cyan)", need:"readings"}
];
function unitMenu(){ document.body.classList.remove("arc"); if(G.fase2) return unitMenuFr();
  const cur = state.topics[U.id] || Object.keys(U.topics)[0];
  const acts = ACTS.filter(a=>!a.need || (U[a.need] && U[a.need].length >= (a.min||1)));
  app.innerHTML = `
  <div class="topbar"><button class="back" id="toUnits">${S.units}</button><div style="flex:1"></div>${starsHTML()}</div>
  <header><h1 class="outline"><span class="w1">${esc(U.title)}</span><span class="sub">${U.icon} ${esc(G.name)} · ${esc(tr(U.sub))}</span></h1></header>
  <div class="fresca-row">${guide()}<div class="bubble">${S.pick}</div></div>
  <div class="panel"><p class="label">${S.chooseTopic}</p>
    <div class="topics">${Object.entries(U.topics).map(([k,v])=>`<button class="topic ${k===cur?'on':''}" data-t="${k}">${v.icon} ${esc(tr(v.name))}</button>`).join("")}</div>
    <p class="note">${S.topicNote}</p></div>
  <div class="panel"><p class="label">${S.chooseGame}</p>
    <div class="grid">${acts.map(a=>`<button class="act" style="background:${a.col}" data-a="${a.id}"><span class="ico">${art(a.ico)}</span><span>${S.g[a.id][0]}<span class="sub">${S.g[a.id][1]}</span></span></button>`).join("")}</div></div>`;
  document.getElementById("toUnits").onclick = ()=>{ location.hash = ""; };
  app.querySelectorAll(".topic").forEach(b=>b.onclick=()=>{ state.topics[U.id]=b.dataset.t; save(); unitMenu(); });
  app.querySelectorAll(".act").forEach(b=>b.onclick=()=>GAMES[b.dataset.a]());
}

function backBtn(id, label){ const up = FA.ui||{}; return `<button class="fr-btn fr-btn--back" id="${id}">${up.back?`<img class="ui" src="${IMG+up.back}" alt="">`:"←"} ${esc(String(label).replace(/^[^\wÅÄÖåäö¡¿]+\s*/u,""))}</button>`; }
const frStars = () => `<span class="fr-stars">${UI("star","⭐")}<span id="starCount">${state.stars}</span></span>`;
function unitMenuFr(){ document.body.classList.add("fr");
  if(location.hash !== "#"+U.id) history.replaceState(null,"","#"+U.id);
  const cur = state.topics[U.id] || Object.keys(U.topics)[0];
  const acts = ACTS.filter(a=>!a.need || (U[a.need] && U[a.need].length >= (a.min||1)));
  const gt = FA.gameTypes || {}, lab = G.labels && G.labels[U.id] ? G.labels[U.id] : "";
  app.innerHTML = `
  <div class="fr-top">${backBtn("toUnits", S.units)}${AJ.html(L)}${frStars()}</div>
  <div class="fr-header fresca-row">
    <img class="fr-header__guide fresca" src="${IMG}pj/${MASC}.webp" alt="${PJ[MASC]}">
    <div>
      <span class="fr-code">${themeCode(lab)}</span>${lab?` <span class="fr-card__kicker">${esc(labTxt(lab))}</span>`:""}
      <h1 class="fr-rotulo fr-rotulo--unit">${esc(U.title)}${state.gold[U.id]?` <img class="ui" src="${IMG}fresca/recompensas/medalla_oro.webp" alt="🥇">`:""}</h1>
      <p class="fr-header__sub">${esc(G.name)} · ${esc(tr(U.sub))}</p>
      <div class="fr-bubble" style="margin-top:12px">${S.pick}</div>
    </div>
  </div>
  <div class="fr-panel"><h2 class="fr-h2">${S.chooseTopic}</h2>
    <div class="fr-chips">${Object.entries(U.topics).map(([k,v])=>`<button class="topic fr-chip" aria-pressed="${k===cur}" data-t="${k}">${esc(noEmo(tr(v.name)))}</button>`).join("")}</div>
    <p class="fr-muted" style="margin:var(--sp-3) 0 0">${S.topicNote}</p>
    <button class="fr-btn" id="copyLinks" style="margin-top:var(--sp-3)">${T2.links}</button>
    <div id="linksBox" hidden></div></div>
  <div class="fr-panel" style="margin-top:var(--sp-4)"><h2 class="fr-h2">${S.chooseGame}</h2>
    <div class="fr-grid fr-grid--acts">${acts.map(a=>`<button class="act fr-card fr-act" data-a="${a.id}"><span class="fr-act__ico">${gt[a.id]?`<img src="${IMG+gt[a.id]}" alt="">`:`<span class="fr-prov" title="provisional">${a.ico}</span>`}</span><span class="fr-card__title">${S.g[a.id][0]}</span><span class="fr-card__sub">${S.g[a.id][1]}</span></button>`).join("")}</div></div>`;
  document.getElementById("toUnits").onclick = ()=>{ location.hash = ""; };
  app.querySelectorAll(".topic").forEach(b=>b.onclick=()=>{ state.topics[U.id]=b.dataset.t; save(); unitMenu(); });
  app.querySelectorAll(".act").forEach(b=>b.onclick=()=>{ fromMenu = true; location.hash = U.id+"/"+cur+"/"+b.dataset.a; });
  document.getElementById("copyLinks").onclick = ()=>linksBox(cur, acts);
  proDoor();
}

/* ---------- links for the class (#unit/topic/game) ---------- */
let fromMenu = false;
function toMenu(){ if(fromMenu){ fromMenu = false; history.back(); } else unitMenu(); }
function pageURL(h){ return location.origin + location.pathname + "#" + h; }
function copyText(txt, btn){
  const ok = ()=>{ const o = btn.textContent; btn.textContent = T2.copied; setTimeout(()=>btn.textContent = o, 1600); };
  if(navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok, ()=>{ prompt("", txt); });
  else prompt("", txt);
}
function linksBox(cur, acts){
  const box = document.getElementById("linksBox");
  if(!box.hidden){ box.hidden = true; return; }
  const rows = [[T2.thisTopic, U.id+"/"+cur]].concat(acts.map(a=>[S.g[a.id][0], U.id+"/"+cur+"/"+a.id]));
  box.innerHTML = `<div class="fr-panel" style="margin-top:var(--sp-3);background:var(--paper)">
    <h3 class="fr-h2" style="font-size:20px">${T2.linksTitle}: ${esc(noEmo(tr(U.topics[cur].name)))}</h3>
    <p class="fr-muted" style="margin:0 0 var(--sp-3)">${T2.linksNote}</p>
    ${rows.map(([n,h])=>`<div style="display:flex;align-items:center;gap:var(--sp-3);padding:6px 0;border-top:1px solid var(--grey-200)">
      <span style="flex:1;font-weight:800">${esc(n)}</span><button class="fr-btn" data-h="${h}" style="min-height:44px">${T2.copy}</button></div>`).join("")}
    <button class="fr-btn" id="linksClose" style="margin-top:var(--sp-3)">${T2.close}</button></div>`;
  box.hidden = false;
  box.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>copyText(pageURL(b.dataset.h), b));
  document.getElementById("linksClose").onclick = ()=>{ box.hidden = true; };
}

/* ---------- take your progress to another computer (#mover) ---------- */
const MOVE_KEYS = k => /^aJugar(-|$)/.test(k);
async function packProgress(){
  const data = {}; for(let i=0;i<localStorage.length;i++){ const k = localStorage.key(i); if(MOVE_KEYS(k)) data[k] = localStorage.getItem(k); }
  const raw = new TextEncoder().encode(JSON.stringify({v:1, d:data}));
  let bytes = raw, tag = "J";
  if(window.CompressionStream){ try{ bytes = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer()); tag = "Z"; }catch(e){ bytes = raw; tag = "J"; } }
  let bin = ""; bytes.forEach(b=>bin += String.fromCharCode(b));
  return "AJ1" + tag + btoa(bin).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
async function unpackProgress(code){
  code = String(code).replace(/\s+/g,"");
  if(!/^AJ1[JZ]/.test(code)) throw 0;
  const tag = code[3], b64 = code.slice(4).replace(/-/g,"+").replace(/_/g,"/");
  const bin = atob(b64 + "===".slice((b64.length + 3) % 4)); let bytes = Uint8Array.from(bin, c=>c.charCodeAt(0));
  if(tag === "Z") bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
  const obj = JSON.parse(new TextDecoder().decode(bytes));
  if(!obj || obj.v !== 1 || typeof obj.d !== "object") throw 0;
  const keys = Object.keys(obj.d).filter(MOVE_KEYS); if(!keys.length) throw 0;
  return Object.fromEntries(keys.map(k=>[k, String(obj.d[k])]));
}
async function moveScreen(){
  document.body.classList.add("fr"); U = null;
  app.innerHTML = `
  <div class="fr-top">${backBtn("toUnits", S.units)}${AJ.html(L)}${frStars()}</div>
  <div class="fr-header fresca-row"><img class="fr-header__guide fresca" src="${IMG}pj/${MASC}.webp" alt="${PJ[MASC]}">
    <div><h1 class="fr-rotulo fr-rotulo--unit">${T2.moveTitle}</h1><p class="fr-header__sub">${esc(G.name)}</p></div></div>
  <div class="fr-panel"><h2 class="fr-h2">${T2.moveSave}</h2><p class="fr-muted" style="margin:0 0 var(--sp-3)">${T2.moveSaveNote}</p>
    <textarea id="mvOut" readonly rows="3" style="width:100%;font:14px/1.3 monospace;border:var(--bd);border-radius:12px;padding:10px;word-break:break-all"></textarea>
    <div class="fr-chips" style="margin-top:var(--sp-3)"><button class="fr-btn fr-btn--main" id="mvCopy">${T2.moveCopy}</button><button class="fr-btn" id="mvFile">${T2.moveFile}</button></div></div>
  <div class="fr-panel" style="margin-top:var(--sp-4)"><h2 class="fr-h2">${T2.moveLoad}</h2><p class="fr-muted" style="margin:0 0 var(--sp-3)">${T2.moveLoadNote}</p>
    <textarea id="mvIn" rows="3" style="width:100%;font:14px/1.3 monospace;border:var(--bd);border-radius:12px;padding:10px;word-break:break-all"></textarea>
    <div class="fr-chips" style="margin-top:var(--sp-3)"><button class="fr-btn fr-btn--main" id="mvLoad">${T2.moveBtn}</button>
      <label class="fr-btn" style="cursor:pointer">${T2.movePick}<input type="file" id="mvPick" accept=".txt,text/plain" hidden></label></div>
    <p id="mvMsg" class="fr-bubble" style="margin-top:var(--sp-3)" hidden></p></div>`;
  document.getElementById("toUnits").onclick = ()=>{ location.hash = ""; };
  const out = document.getElementById("mvOut"), msg = document.getElementById("mvMsg");
  out.value = await packProgress();
  document.getElementById("mvCopy").onclick = e=>{ out.select(); copyText(out.value, e.currentTarget); };
  document.getElementById("mvFile").onclick = ()=>{ const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([out.value], {type:"text/plain"})); a.download = "a-jugar-progreso.txt"; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href), 2000); };
  document.getElementById("mvPick").onchange = async e=>{ const f = e.target.files[0]; if(f) document.getElementById("mvIn").value = (await f.text()).trim(); };
  document.getElementById("mvLoad").onclick = async ()=>{
    let d; try{ d = await unpackProgress(document.getElementById("mvIn").value); }catch(err){ msg.textContent = T2.moveBad; msg.hidden = false; return; }
    if(!confirm(T2.moveAsk)) return;
    Object.entries(d).forEach(([k,v])=>{ try{ localStorage.setItem(k, v); }catch(e){} });
    msg.textContent = T2.moveOk; msg.hidden = false;
    setTimeout(()=>{ location.hash = ""; location.reload(); }, 1200);
  };
}

/* ---------- shell ---------- */
function shell(id){ document.body.classList.remove("arc"); markMode(id); curGame = (U ? U.id : "") + ":" + id;
  if(G.fase2){ document.body.classList.add("fr"); app.innerHTML = `
  <div class="fr-gamebar">${backBtn("back", S.back)}<div class="fr-progress bar"><i style="width:0%"></i></div>${frStars()}</div>
  <div class="fr-gametitle"><h2 class="fr-rotulo">${S.g[id][0]}</h2><p class="fr-muted" style="margin:6px 0 0">${S.g[id][2]}</p></div>
  <div class="stage fr-panel fr-stage" id="stage"></div>`; }
  else app.innerHTML = `
  <div class="topbar"><button class="back" id="back">${S.back}</button><div class="bar"><i style="width:0%"></i></div>${starsHTML()}</div>
  <div class="task outline">${S.g[id][0]}<span class="sub">${S.g[id][2]}</span></div>
  <div class="stage" id="stage"></div>`;
  document.getElementById("back").onclick = ()=>{ try{speechSynthesis.cancel();}catch(e){} toMenu(); };
  return document.getElementById("stage");
}
function setBar(d,t){ const i=app.querySelector(".bar i"); if(i) i.style.width = Math.round(d/t*100)+"%"; }
function finish(again, earned, newSticker, total, menu, extra){
  menu = menu || toMenu;
  confetti();
  const perfect = total && earned>=total, newGold = perfect && !state.gold[U.id];
  if(total && curGame){ if(perfect && state.failKey === curGame){ state.comeback = true; state.failKey = null; } else if(!perfect) state.failKey = curGame; }
  if(perfect) state.gold[U.id]=true;
  state.games++; if(U) state.played[U.id]=true;
  const today=new Date().toISOString().slice(0,10); if(!state.days.includes(today)) state.days.push(today);
  save(); const fresh = checkAch();
  const drops = ALB.takeFresh(), st = drops.filter(d=>d.type==="album").map(d=>STICKERS[d.i]), colD = drops.filter(d=>d.type==="col");
  const isArc = document.body.classList.contains("arc");
  if(G.fase2 && isArc){ const g0 = again; again = ()=>{ plainBody(); g0(); }; document.body.classList.add("amb-noche"); }
  if(G.fase2){ document.body.classList.add("fr");
    const cel = (FA.fresca||{}).celebra, rw = (k, body, cls="") => `<div class="fr-reward ${cls}"><span class="fr-reward__kicker">${plain(k).split("!")[0].replace(/^¡/,"")}</span>${body}</div>`;
    const plain = t => String(t).replace(/[^\p{L}\p{N}!¡?¿ .,]/gu,"").trim();
    app.innerHTML = `
  <div class="fr-top">${backBtn("back", S.back)}${frStars()}</div>
  <div class="${isArc?"fr-end--noche":"fr-panel"} fr-end stage end">
    <img class="fr-end__guide" src="${cel && MASC==="fresca" ? IMG+cel : IMG+"pj/"+MASC+".webp"}" alt="">
    <p class="fr-end__msg">${rnd(PRAISE)}</p>
    <p class="fr-end__stars">${UI("star","⭐")} ${plain(S.youGot(earned))}</p>${extra?`<p class="fr-end__stars">${extra}</p>`:""}
    ${(st.length||colD.length||newGold||fresh.length)?`<div class="fr-rewards">
      ${st.map(x=>rw(plain(S.newSticker), art(x))).join("")}
      ${colD.map(({c,i})=>rw(plain(S.newSticker), `<img src="${colImg(c,i)}" alt=""><b>${esc(c.items[i][1])}</b>`, "colsticker")).join("")}
      ${newGold?rw(plain(S.newGold), goldBadge(U,true,true), "gold"):""}
      ${fresh.map(a=>rw(plain(S.newAch), `${a.rare?`<img src="${IMG}${a.rare}.webp" alt="">`:art(a.ico)}<b>${a.n[L]}</b>${LEGEND[a.id]?`<img src="${IMG}pj/${LEGEND[a.id]}_card.webp" alt="" style="width:110px">`:""}`, "fr-reward--ach")).join("")}
    </div>`:""}
    <div class="fr-actions"><button class="fr-btn fr-btn--main" id="again">${plain(S.again)}</button><button class="fr-btn" id="tomenu">${plain(S.menu)}</button>${(fresh.length||newGold||drops.length)?`<button class="fr-btn" id="toAlb">${plain(S.album)}</button>`:""}</div>
  </div>`;
  } else app.innerHTML = `
  <div class="topbar"><button class="back" id="back">${S.back}</button><div style="flex:1"></div>${starsHTML()}</div>
  <div class="stage end"><img src="${IMG}chao.webp" style="width:min(320px,75%);transform:rotate(-3deg)" alt="¡Chao pescao!"><br>${guide()}<h2 class="outline">${rnd(PRAISE)}</h2>
    <div style="font-size:24px;font-weight:800">${S.youGot(earned)}</div>${extra?`<div style="font-size:22px;font-weight:900;margin-top:6px">${extra}</div>`:""}
    ${st.map(x=>`<div class="newsticker">${S.newSticker}<span>${art(x)}</span></div>`).join("")}
    ${colD.map(({c,i})=>`<div class="newsticker colsticker">✨ ${c.ico} ${S.newSticker}<span><img src="${colImg(c,i)}" alt="" style="width:120px;vertical-align:middle"> <b>${esc(c.items[i][1])}</b></span></div>`).join("")}
    ${newGold?`<div class="newsticker gold">${S.newGold}<span>${goldBadge(U,true,true)}</span></div>`:""}
    ${fresh.map(a=>`<div class="newsticker">${S.newAch} ${art(a.ico)} <b>${a.n[L]}</b><span>${a.rare?`<img src="${IMG}${a.rare}.webp" alt="" style="width:150px">`:""}${LEGEND[a.id]?`<img src="${IMG}pj/${LEGEND[a.id]}_card.webp" alt="" style="width:120px;margin-left:8px">`:""}</span></div>`).join("")}
    <div class="opts" style="margin-top:22px"><button class="next" id="again">${S.again}</button>
    <button class="next" id="tomenu" style="background:var(--green)">${S.menu}</button>${(fresh.length||newGold||drops.length)?`<button class="next" id="toAlb" style="background:var(--lime)">${S.album}</button>`:""}</div></div>`;
  const ta=document.getElementById("toAlb"); if(ta) ta.onclick=()=>{ location.hash="album"; };
  document.getElementById("back").onclick = menu;
  document.getElementById("tomenu").onclick = menu;
  document.getElementById("again").onclick = again;
  const hadCol=colD.length;
  say(fresh.length||newGold||hadCol ? "¡Qué fuerte! ¡Nueva pegatina!" : st.length ? "¡Nueva pegatina! ¡Chao pescao!" : "¡Muy bien! ¡Chao pescao!");
}
function confetti(){ const e=["⭐","🎉","✨","🌟","🎊"]; for(let i=0;i<26;i++){ const s=document.createElement("div"); s.className="confetti"; s.textContent=rnd(e); s.style.left=Math.random()*100+"vw"; s.style.animationDuration=(1.6+Math.random()*1.8)+"s"; document.body.appendChild(s); setTimeout(()=>s.remove(),3600); } }
function run(id, again, qs, renderQ){
  let i=0, earned=0, sticker=false; const stage = shell(id);
  const next = () => { if(i>=qs.length){ finish(again, earned, sticker, qs.length); return; } setBar(i, qs.length);
    renderQ(stage, qs[i], ok=>{ if(ok){ earned++; if(id==="spell"){ state.spellOk++; save(); } if(addStar()) sticker=true; } i++; setTimeout(next, 1300); }); };
  next();
}
function oops(fb, msg){ fb.innerHTML = `<img src="${IMG}pj/${MASC}_icon.webp" alt=""> ${msg || S.tryAgain}`; }
let lastPop = 0;
function praise(fb, extra){
  fb.textContent = rnd(PRAISE) + (extra ? " " + extra : "");
  if(Date.now() - lastPop < 900) return; lastPop = Date.now();
  const im = document.createElement("img"); im.className = "pop"; im.src = IMG + rnd(POPS) + ".webp"; im.alt = "";
  document.body.appendChild(im); setTimeout(()=>im.remove(), 1200);
}
function wrong(b, stage, msg){ b.classList.add("bad"); setTimeout(()=>{b.classList.remove("bad");b.classList.add("faded");},400); oops(stage.querySelector("#fb"), msg); }

const fw = s => s.toLowerCase().replace(/[¿?¡!.,]/g,"").split(" ")[0];
const qaWrong = (list, a, n) => { const ok=list.filter(x=>x[1]!==a && fw(x[1])!==fw(a)); return (ok.length>=n?ok:list.filter(x=>x[1]!==a)); };
/* ---------- games ---------- */
const GAMES = {};
GAMES.match = function(){
  const set = shuffle(items()).slice(0,6); const stage = shell("match");
  stage.innerHTML = `<div class="match">
    <div class="col">${shuffle(set).map(([w,p])=>`<button class="tile pic" data-w="${esc(w)}">${picHTML(p,46)}</button>`).join("")}</div>
    <div class="col">${shuffle(set).map(([w])=>`<button class="tile wd" data-w="${esc(w)}">${w}</button>`).join("")}</div></div><div class="feedback" id="fb"></div>`;
  let sp=null, sw=null, matched=0, earned=0, sticker=false, miss=0; const fb = stage.querySelector("#fb");
  const check = () => { if(!sp||!sw) return;
    if(sp.dataset.w===sw.dataset.w){ [sp,sw].forEach(t=>{t.classList.remove("sel");t.classList.add("ok");t.disabled=true;});
      say(sw.dataset.w); matched++; setBar(matched,set.length); if(!miss){ earned++; if(addStar()) sticker=true; } miss=0; praise(fb);
      if(matched===set.length) setTimeout(()=>finish(GAMES.match,earned,sticker,set.length),1300);
    } else { miss++; [sp,sw].forEach(t=>{t.classList.remove("sel");t.classList.add("bad");setTimeout(()=>t.classList.remove("bad"),450);}); oops(fb); }
    sp=sw=null; };
  stage.querySelectorAll(".tile.pic").forEach(t=>t.onclick=()=>{ stage.querySelectorAll(".tile.pic").forEach(x=>x.classList.remove("sel")); sp=t; t.classList.add("sel"); check(); });
  stage.querySelectorAll(".tile.wd").forEach(t=>t.onclick=()=>{ stage.querySelectorAll(".tile.wd").forEach(x=>x.classList.remove("sel")); sw=t; t.classList.add("sel"); check(); });
};
GAMES.choose = function(){
  run("choose", GAMES.choose, shuffle(items()).slice(0,8), (stage,[w,p],done)=>{
    const opts = shuffle([w, ...shuffle(items().filter(x=>x[0]!==w)).slice(0,2).map(x=>x[0])]);
    stage.innerHTML = `<div class="bigpic">${picHTML(p)}</div><div class="opts">${opts.map(o=>`<button class="opt" data-o="${esc(o)}">${o}</button>`).join("")}</div><div class="feedback" id="fb"></div>`;
    let first=true;
    stage.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{ if(b.dataset.o===w){ b.classList.add("ok"); stage.querySelectorAll(".opt").forEach(x=>x.disabled=true); say(w); praise(stage.querySelector("#fb")); done(first); } else { first=false; wrong(b,stage); } });
  });
};
GAMES.listen = function(){
  run("listen", GAMES.listen, shuffle(items()).slice(0,8), (stage,[w,p],done)=>{
    const opts = shuffle([[w,p], ...shuffle(items().filter(x=>x[0]!==w)).slice(0,3)]);
    stage.innerHTML = `${canSpeak?`<button class="speak" id="play" style="font-size:32px;padding:12px 28px">${UI("sound","🔊")} Escucha</button>`:""}
      <div id="showw" style="font-size:40px;font-weight:900;margin-top:8px;${canSpeak?'visibility:hidden':''}">${w}</div>
      ${canSpeak?`<button class="hint" id="showbtn">${S.showWord}</button>`:""}
      <div class="pics">${opts.map(([ow,op])=>`<button class="picbtn" data-o="${esc(ow)}">${picHTML(op,80)}</button>`).join("")}</div><div class="feedback" id="fb"></div>`;
    let first=true;
    if(canSpeak){ stage.querySelector("#play").onclick=()=>say(w); stage.querySelector("#showbtn").onclick=()=>{ first=false; stage.querySelector("#showw").style.visibility="visible"; }; setTimeout(()=>say(w),350); }
    stage.querySelectorAll(".picbtn").forEach(b=>b.onclick=()=>{ if(b.dataset.o===w){ b.classList.add("ok"); stage.querySelectorAll(".picbtn").forEach(x=>x.disabled=true); stage.querySelector("#showw").style.visibility="visible"; praise(stage.querySelector("#fb")); done(first); } else { first=false; wrong(b,stage,S.listenAgain); } });
  });
};
GAMES.spell = function(){
  const strip = w => w.replace(/^(el|la|los|las) /,"");
  const pool = items().map(([w,p])=>[strip(w),p,w]).filter(([w])=>/^[a-záéíóúñü]+$/i.test(w) && w.length<=10);
  run("spell", GAMES.spell, shuffle(pool).slice(0,6), (stage,[w,p,full],done)=>{
    stage.innerHTML = `<div class="bigpic">${picHTML(p)}</div>${full!==w?`<div class="gloss">${full.split(" ")[0]} …</div>`:""}
      <div class="slots">${w.split("").map(()=>`<div class="slot"></div>`).join("")}</div>
      <div class="tiles">${shuffle(w.split("")).map(l=>`<button class="letter" data-l="${l}">${l}</button>`).join("")}</div>
      <button class="hint" id="hint">${UI("hint","")} ${S.help}</button><div class="feedback" id="fb"></div>`;
    let pos=0, first=true; const slots = stage.querySelectorAll(".slot");
    stage.querySelector("#hint").onclick=()=>{ first=false; say(full); const fb=stage.querySelector("#fb"); fb.textContent=w; setTimeout(()=>{ if(pos<w.length) fb.textContent=""; },1800); };
    stage.querySelectorAll(".letter").forEach(b=>b.onclick=()=>{ if(b.dataset.l===w[pos]){ slots[pos].textContent=w[pos]; slots[pos].classList.add("filled"); b.classList.add("used"); pos++; if(pos===w.length){ say(full); praise(stage.querySelector("#fb"), full); done(first); } } else { first=false; b.classList.add("bad"); setTimeout(()=>b.classList.remove("bad"),400); } });
  });
};
GAMES.memory = function(){
  const set = shuffle(items()).slice(0,6); const stage = shell("memory");
  const cards = shuffle([...set.map(([w,p])=>({w,p,type:"pic"})), ...set.map(([w])=>({w,type:"word"}))]);
  stage.innerHTML = `<div class="mem">${cards.map((c,i)=>`<button class="card" data-i="${i}">?</button>`).join("")}</div><div class="feedback" id="fb"></div>`;
  let open=[], found=0, lock=false, tries=0; const els = stage.querySelectorAll(".card");
  const show = i=>{ const c=cards[i], el=els[i]; el.classList.add("open"); if(c.type==="word"){ el.classList.add("w"); el.textContent=c.w; } else el.innerHTML=picHTML(c.p,52); };
  const hide = i=>{ els[i].classList.remove("open","w"); els[i].textContent="?"; };
  els.forEach(el=>el.onclick=()=>{ const i=+el.dataset.i; if(lock||open.includes(i)||el.classList.contains("done")) return; show(i); open.push(i);
    if(open.length===2){ const [a,b]=open; tries++;
      if(cards[a].w===cards[b].w && cards[a].type!==cards[b].type){ els[a].classList.add("done"); els[b].classList.add("done"); say(cards[a].w); found++; setBar(found,set.length); open=[]; praise(stage.querySelector("#fb"));
        if(found===set.length){ const earned = tries<=10?6:tries<=14?5:4; let st=false; for(let k=0;k<earned;k++) if(addStar()) st=true; setTimeout(()=>finish(GAMES.memory,earned,st,tries<=8?earned:99),1300); }
      } else { lock=true; setTimeout(()=>{ hide(a); hide(b); open=[]; lock=false; },1100); } } });
};
GAMES.sentence = function(){
  run("sentence", GAMES.sentence, shuffle(U.sentences).slice(0,6), (stage,[s,p],done)=>{
    const words = s.split(" ");
    stage.innerHTML = `<div class="bigpic" style="font-size:90px;min-height:110px">${picHTML(p,90)}</div>
      <div class="slots">${words.map(()=>`<div class="slot wslot"></div>`).join("")}</div>
      <div class="tiles">${shuffle(words).map(t=>`<button class="word" data-w="${esc(t)}">${t}</button>`).join("")}</div>
      <button class="hint" id="hint">${UI("hint","")} ${S.help}</button><div class="feedback" id="fb"></div>`;
    let pos=0, first=true; const slots = stage.querySelectorAll(".slot");
    stage.querySelector("#hint").onclick=()=>{ first=false; say(s); const btn=[...stage.querySelectorAll(".word")].find(b=>!b.classList.contains("used")&&b.dataset.w===words[pos]); if(btn){ btn.classList.add("ok"); setTimeout(()=>btn.classList.remove("ok"),900); } };
    stage.querySelectorAll(".word").forEach(b=>b.onclick=()=>{ if(b.dataset.w===words[pos]){ slots[pos].textContent=words[pos]; slots[pos].classList.add("filled"); b.classList.add("used"); pos++; if(pos===words.length){ say(s); praise(stage.querySelector("#fb")); done(first); } } else { first=false; b.classList.add("bad"); setTimeout(()=>b.classList.remove("bad"),400); } });
  });
};
GAMES.gap = function(){
  run("gap", GAMES.gap, shuffle(U.gaps).slice(0,8), (stage,[s,opts,ans,p,gl],done)=>{
    stage.innerHTML = `<div class="bigpic" style="font-size:80px;min-height:100px">${picHTML(p,80)}</div>
      <div class="gapline" id="line">${s.replace("___","<b>&nbsp;?&nbsp;</b>")}</div>
      ${gl?`<div class="gloss">${S.gloss} ${esc(tr(gl.t))}</div>`:""}
      <div class="opts">${opts.map(o=>`<button class="opt" data-o="${esc(o)}">${o}</button>`).join("")}</div><div class="feedback" id="fb"></div>`;
    let first=true;
    stage.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{ if(b.dataset.o===ans){ b.classList.add("ok"); stage.querySelectorAll(".opt").forEach(x=>x.disabled=true); stage.querySelector("#line").innerHTML=s.replace("___",`<b>${ans}</b>`); say(s.replace("___",ans)); praise(stage.querySelector("#fb")); done(first); } else { first=false; wrong(b,stage); } });
  });
};
GAMES.qa = function(){
  run("qa", GAMES.qa, shuffle(U.qa).slice(0,8), (stage,[q,a],done)=>{
    const opts = shuffle([a, ...shuffle(qaWrong(U.qa,a,2)).slice(0,2).map(x=>x[1])]);
    stage.innerHTML = `<div class="question">${q}</div>${canSpeak?`<button class="speak" id="play">${UI("sound","🔊")}</button>`:""}
      <div class="opts" style="flex-direction:column;align-items:center">${opts.map(o=>`<button class="opt long" data-o="${esc(o)}">${o}</button>`).join("")}</div><div class="feedback" id="fb"></div>`;
    if(canSpeak) stage.querySelector("#play").onclick=()=>say(q);
    let first=true;
    stage.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{ if(b.dataset.o===a){ b.classList.add("ok"); stage.querySelectorAll(".opt").forEach(x=>x.disabled=true); say(q+" "+a); praise(stage.querySelector("#fb")); done(first); } else { first=false; wrong(b,stage); } });
  });
};

GAMES.read = function(){
  const qs=[]; shuffle(U.readings).slice(0,2).forEach(r=>shuffle(r.qs).slice(0,2).forEach(q=>qs.push({r,q})));
  run("read", GAMES.read, qs, (stage,{r,q},done)=>{
    const [question, opts, ans, si] = q; const order = shuffle(opts.map((o,i)=>({o,i})));
    stage.innerHTML = `<div class="readbox"><div class="rtitle"><span class="rpic">${r.pic}</span><b>${esc(r.t)}</b>${canSpeak?`<button class="hint" id="rsay" style="margin-left:auto">${UI("sound","🔊")}</button>`:""}</div>
      <p class="rtext">${r.text.map((x,k)=>`<span class="rs" data-s="${k}">${esc(x)}</span>`).join(" ")}</p>
      ${r.tr?`<button class="hint" id="rtr" style="font-size:14px">${S.trBtn}</button><div class="gloss" id="rtrt" style="display:none">${esc(tr(r.tr.t))}</div>`:""}</div>
      <div class="gapline" style="margin-top:10px">${esc(question)}</div>
      <div class="ropts">${order.map(({o,i})=>`<button class="ropt" data-i="${i}"><span class="rp">${o[1]}</span><span>${esc(o[0])}</span></button>`).join("")}</div>
      <button class="hint" id="where">${UI("hint","")} ${S.where}</button><div class="feedback" id="fb"></div>`;
    let first=true; const lit=()=>stage.querySelector(`.rs[data-s="${si}"]`).classList.add("lit");
    if(canSpeak) stage.querySelector("#rsay").onclick=()=>say(r.text.join(" "));
    if(r.tr) stage.querySelector("#rtr").onclick=()=>{ const t=stage.querySelector("#rtrt"); t.style.display=t.style.display==="none"?"block":"none"; };
    stage.querySelector("#where").onclick=()=>{ lit(); say(r.text[si]); };
    stage.querySelectorAll(".ropt").forEach(b=>b.onclick=()=>{ if(+b.dataset.i===ans){ b.classList.add("ok"); stage.querySelectorAll(".ropt").forEach(x=>x.disabled=true); lit(); say(opts[ans][0]); praise(stage.querySelector("#fb")); done(first); } else { first=false; wrong(b,stage); } });
  });
};

/* ---------- 🕹️ ARCADE: games for using vocabulary with rhythm ---------- */
const AR = {
  es:{ title:"Arcade", sub:"Juega rápido con las palabras que sabes", unit:"Vocabulario", all:"Todo", best:"Récord",
       snake:"La serpiente", blq:"Bloques", blqSub:"¿el, la, los o las? ¡Pon cada palabra en su caja!", blqHow:"← → mover · ↓ más rápido · espacio = soltar · en el móvil: toca una columna", blqWrong:"¡Uy! Es", blqFew:"Este apartado tiene pocos sustantivos: usamos todo tu vocabulario.", pac:"Comecocos", pacSub:"¡Come las palabras en orden!", pacOrder:"Haz la frase:", pacNot:"¡Todavía no! ¿Qué palabra va primero?", pacHow:"Flechas / WASD · desliza en el móvil · extras: ⚡ más rápido · 🍒 +1 vida · ⭐ protección contra los fantasmas 8 s", lad:"Escalera de palabras", ladSub:"¡Cambia una letra cada vez!", lv3:"3 letras", lv4:"4 letras", lvPro:"PRO · 5 letras", ladGo:"Cambia UNA letra. Palabra nueva:", ladOne:"¡Cambia solo una letra!", ladLen:n=>`Necesita ${n} letras`, ladNo:"Esa no: mira la pista", ladHint:"¿Qué letra?", ladDone:"¡Escalera completa!", ladNext:"Otra escalera →", proGo:"Llega a la última palabra. Cambia una letra en cada paso. Valen todas las palabras reales en español.", proUnk:"No conozco esa palabra", proPar:"Camino más corto", proSteps:"Tus pasos", proUndo:"Atrás", proShow:"Ver un camino", proNew:"Otra", proWin:n=>`¡Lo has hecho en ${n} pasos!`, proPerfect:"¡Perfecto: el camino más corto!", check:"Comprobar", rain:"Lluvia de palabras", rainSub:"¡Escribe la palabra antes de que caiga!", rainPh:"Escribe en español…", rainHint:"Los acentos dan puntos extra: sin ellos también vale", rainAcc:"Atención al acento:", fishTip:"Escribe «pez» para pescar el pez 🐟", topos:"Topos", toposSub:"¡Dale a la imagen correcta!", tapStart:"Toca para empezar", keysTp:"Haz clic o toca · también con las teclas 1–9", missed:"¡Muy lento! La correcta:", snakeSub:"¡Come la imagen correcta!", soon:"Más juegos muy pronto…",
       start:"Pulsa una flecha (o desliza) para empezar", lives:"Vidas", eat:"Busca y come:",
       wrongW:"¡Uy! La correcta:", howTo:"Flechas / WASD · desliza en el móvil", fish:"¡Un pez! Cómelo y gana puntos extra",
       newBest:"¡Nuevo récord!", by:"La serpiente viene de la pegatina de Ben", learnFirst:"Consejo: primero aprende las palabras en los temas y luego juega aquí." },
  en:{ title:"Arcade", sub:"Play fast with the words you know", unit:"Vocabulary", all:"Everything", best:"Record",
       snake:"The snake", blq:"Blocks", blqSub:"el, la, los or las? Drop each word in its box!", blqHow:"← → move · ↓ faster · space = drop · on a phone: tap a column", blqWrong:"Oops! It is", blqFew:"This topic has few nouns, so we use all your vocabulary.", pac:"Comecocos", pacSub:"Eat the words in the right order!", pacOrder:"Build the sentence:", pacNot:"Not yet! Which word comes first?", pacHow:"Arrow keys / WASD · swipe on a phone · bonuses: ⚡ faster · 🍒 +1 life · ⭐ ghost shield for 8 s", lad:"Word ladder", ladSub:"Change one letter at a time!", lv3:"3 letters", lv4:"4 letters", lvPro:"PRO · 5 letters", ladGo:"Change ONE letter. New word:", ladOne:"Change only one letter!", ladLen:n=>`It needs ${n} letters`, ladNo:"Not that one: look at the clue", ladHint:"Which letter?", ladDone:"Ladder complete!", ladNext:"Next ladder →", proGo:"Reach the last word changing one letter each step. Any real Spanish word counts.", proUnk:"I don't know that word", proPar:"Best known route", proSteps:"Your steps", proUndo:"Undo", proShow:"Show a route", proNew:"Another one", proWin:n=>`Done in ${n} steps!`, proPerfect:"Perfect: the shortest route!", check:"Check", rain:"Word rain", rainSub:"Write the word before it lands!", rainPh:"Write in Spanish…", rainHint:"Accents are a bonus: without them it still counts", rainAcc:"Watch the accent:", fishTip:"Type «pez» to catch the fish 🐟", topos:"Whack-a-mole", toposSub:"Bonk the right picture!", tapStart:"Tap to start", keysTp:"Click or tap · keys 1–9 also work", missed:"Too slow! The right one:", snakeSub:"Eat the right picture!", soon:"More games coming soon…",
       start:"Press an arrow key (or swipe) to start", lives:"Lives", eat:"Find and eat:",
       wrongW:"Oops! The right one:", howTo:"Arrow keys / WASD · swipe on a phone", fish:"A fish! Eat it for bonus points",
       newBest:"New record!", by:"Snake inspired by Ben's sticker", learnFirst:"Tip: learn the words in the units first, then play here." },
  sv:{ title:"Arcade", sub:"Spela snabbt med orden du kan", unit:"Ordförråd", all:"Allt", best:"Rekord",
       snake:"Ormen", blq:"Blocken", blqSub:"el, la, los eller las? Släpp varje ord i rätt låda!", blqHow:"← → flytta · ↓ snabbare · mellanslag = släpp · på mobilen: tryck på en kolumn", blqWrong:"Hoppsan! Det heter", blqFew:"Temat har få substantiv, så vi använder allt ditt ordförråd.", pac:"Comecocos", pacSub:"Ät orden i rätt ordning!", pacOrder:"Bygg meningen:", pacNot:"Inte än! Vilket ord kommer först?", pacHow:"Piltangenter / WASD · svep på mobilen · bonusar: ⚡ snabbare · 🍒 +1 liv · ⭐ skydd mot spökena i 8 s", lad:"Ordstegen", ladSub:"Byt en bokstav i taget!", lv3:"3 bokstäver", lv4:"4 bokstäver", lvPro:"PRO · 5 bokstäver", ladGo:"Byt EN bokstav. Nytt ord:", ladOne:"Byt bara en bokstav!", ladLen:n=>`Det behövs ${n} bokstäver`, ladNo:"Inte det: titta på ledtråden", ladHint:"Vilken bokstav?", ladDone:"Stegen klar!", ladNext:"Nästa stege →", proGo:"Ta dig till sista ordet genom att byta en bokstav i varje steg. Alla riktiga spanska ord räknas.", proUnk:"Det ordet känner jag inte till", proPar:"Kortaste kända väg", proSteps:"Dina steg", proUndo:"Ångra", proShow:"Visa en väg", proNew:"En till", proWin:n=>`Klart på ${n} steg!`, proPerfect:"Perfekt: kortaste vägen!", check:"Kolla", rain:"Ordregnet", rainSub:"Skriv ordet innan det landar!", rainPh:"Skriv på spanska…", rainHint:"Accenter är bonus: utan dem räknas det ändå", rainAcc:"Tänk på accenten:", fishTip:"Skriv «pez» för att fånga fisken 🐟", topos:"Mullvadsjakten", toposSub:"Bonka rätt bild!", tapStart:"Tryck för att börja", keysTp:"Klicka eller tryck · tangenterna 1–9 funkar också", missed:"För långsamt! Rätt svar:", snakeSub:"Ät rätt bild!", soon:"Fler spel kommer snart…",
       start:"Tryck på en piltangent (eller svep) för att börja", lives:"Liv", eat:"Hitta och ät:",
       wrongW:"Hoppsan! Rätt svar:", howTo:"Piltangenter / WASD · svep på mobilen", fish:"En fisk! Ät den för bonuspoäng",
       newBest:"Nytt rekord!", by:"Ormen är inspirerad av Bens klistermärke", learnFirst:"Tips: lär dig orden i temana först, spela sedan här." }
}[L];
if(!state.arc) state.arc = {best:{}};
const arcUnit = () => { const us = groupUnits(); return us.includes(state.arcU) ? state.arcU : (us.includes(G.current) ? G.current : us[0]); };
function arcPool(){
  const u = window.UNITS[arcUnit()], t = state.arcT && u.topics[state.arcT] ? state.arcT : "*";
  const list = t==="*" ? Object.values(u.topics).flatMap(x=>x.items) : u.topics[t].items;
  const seen = {}; return list.filter(it=>!seen[it[0]] && (seen[it[0]]=1));
}
function arcade(){ document.body.classList.add("arc");
  if(G.fase2) return arcadeFr();
  U = null; const uid = arcUnit(), u = window.UNITS[uid], t = state.arcT && u.topics[state.arcT] ? state.arcT : "*";
  const best = state.arc.best.snake || 0;
  app.innerHTML = `
  <div class="topbar"><button class="back" id="toUnits">${S.units}</button><div style="flex:1"></div>${starsHTML()}</div>
  <header><h1 class="outline"><span class="w2">🕹️ ${AR.title}</span><span class="sub">${esc(G.name)} · ${AR.sub}</span></h1></header>
  <div class="panel"><p class="label">${AR.unit}</p>
    <div class="topics">${groupUnits().map(id=>`<button class="topic ${id===uid?'on':''}" data-au="${id}">${window.UNITS[id].icon} ${esc(window.UNITS[id].title)}</button>`).join("")}</div>
    <div class="topics" style="margin-top:12px">${[["*",AR.all]].concat(Object.entries(u.topics).map(([k,v])=>[k,noEmo(tr(v.name))])).map(([k,n])=>`<button class="topic ${k===t?'on':''}" data-at="${k}" style="font-size:15px;padding:6px 13px">${esc(n)}</button>`).join("")}</div>
    <p class="note">${AR.learnFirst}</p></div>
  <div class="arcgrid">
    <button class="arcard" id="goSnake"><img class="arlogo" src="${IMG}arcade/snake.webp" alt="${AR.snake}"><span>${AR.snakeSub}</span><i>${UI("trophy","🏆")} ${AR.best}: ${best}</i></button>
    <button class="arcard" id="goTopos"><img class="arlogo" src="${IMG}arcade/topos.webp" alt="${AR.topos}"><span>${AR.toposSub}</span><i>${UI("trophy","🏆")} ${AR.best}: ${state.arc.best.topos||0}</i></button>
    <button class="arcard" id="goRain"><img class="arlogo" src="${IMG}arcade/rain.webp" alt="${AR.rain}"><span>${AR.rainSub}</span><i>${UI("trophy","🏆")} ${AR.best}: ${state.arc.best.rain||0}</i></button>
    <button class="arcard" id="goPac"><img class="arlogo" src="${IMG}arcade/pac.webp" alt="${AR.pac}"><span>${AR.pacSub}</span><i>${UI("trophy","🏆")} ${AR.best}: ${state.arc.best.pac||0}</i></button>
    <button class="arcard" id="goLad"><img class="arlogo" src="${IMG}arcade/lad.webp" alt="${AR.lad}"><span>${AR.ladSub}</span><i>🕶️ PRO: ${(state.arc.pro||[]).length}</i></button>
    <button class="arcard" id="goBlq"><img class="arlogo" src="${IMG}arcade/bloques.webp" alt="${AR.blq}"><span>${AR.blqSub}</span><i>${UI("trophy","🏆")} ${AR.best}: ${state.arc.best.blq||0}</i></button>
  </div>`;
  document.getElementById("toUnits").onclick = ()=>{ location.hash = ""; };
  app.querySelectorAll("[data-au]").forEach(b=>b.onclick=()=>{ state.arcU=b.dataset.au; state.arcT="*"; save(); arcade(); });
  app.querySelectorAll("[data-at]").forEach(b=>b.onclick=()=>{ state.arcT=b.dataset.at; save(); arcade(); });
  document.getElementById("goSnake").onclick = snake;
  document.getElementById("goTopos").onclick = topos;
  document.getElementById("goRain").onclick = rain;
  document.getElementById("goPac").onclick = comecocos;
  document.getElementById("goLad").onclick = ()=>escalera();
  document.getElementById("goBlq").onclick = bloques;
}

const plainBody = () => document.body.classList.remove("fr","amb-noche");
function arcadeFr(){ document.body.classList.add("arc","fr","amb-noche");
  U = null; const uid = arcUnit(), u = window.UNITS[uid], t = state.arcT && u.topics[state.arcT] ? state.arcT : "*", B = state.arc.best;
  const lab = id => G.labels && G.labels[id] ? G.labels[id] : "";
  const rec = n => `<span class="fr-counter">${UI("trophy","🏆")} ${AR.best}: ${n||0}</span>`;
  const card = (id, g, name, sub, foot) => `<button class="fr-arccard" id="${id}"><img class="logo" src="${IMG}arcade/${g}.webp" alt="${name}"><span>${sub}</span>${foot}</button>`;
  app.innerHTML = `
  <div class="fr-top">${backBtn("toUnits", S.units)}${AJ.html(L)}${frStars()}</div>
  <h1 class="fr-rotulo">${AR.title}</h1>
  <p class="fr-muted" style="margin:6px 0 var(--sp-5)">${esc(G.name)} · ${AR.sub}</p>
  <section class="fr-arcpick">
    <h2 class="fr-h2">${AR.unit}</h2>
    <div class="fr-chips">${groupUnits().map(id=>`<button class="fr-chip" aria-pressed="${id===uid}" data-au="${id}"><span class="fr-code fr-code--chip">${themeCode(lab(id))}</span> ${esc(window.UNITS[id].title)}</button>`).join("")}</div>
    <div class="fr-chips" style="margin-top:var(--sp-3)">${[["*",AR.all]].concat(Object.entries(u.topics).map(([k,v])=>[k,noEmo(tr(v.name))])).map(([k,n])=>`<button class="fr-chip fr-chip--s" aria-pressed="${k===t}" data-at="${k}">${esc(n)}</button>`).join("")}</div>
    <p class="fr-muted" style="margin:var(--sp-3) 0 0">${AR.learnFirst}</p>
  </section>
  <div class="fr-arcgrid">
    ${card("goSnake","snake",AR.snake,AR.snakeSub,rec(B.snake))}
    ${card("goTopos","topos",AR.topos,AR.toposSub,rec(B.topos))}
    ${card("goRain","rain",AR.rain,AR.rainSub,rec(B.rain))}
    ${card("goPac","pac",AR.pac,AR.pacSub,rec(B.pac))}
    ${card("goLad","lad",AR.lad,AR.ladSub,`<span class="fr-counter fr-counter--pro">PRO: ${(state.arc.pro||[]).length}</span>`)}
    ${card("goBlq","bloques",AR.blq,AR.blqSub,rec(B.blq))}
  </div>`;
  document.getElementById("toUnits").onclick = ()=>{ location.hash = ""; };
  app.querySelectorAll("[data-au]").forEach(b=>b.onclick=()=>{ state.arcU=b.dataset.au; state.arcT="*"; save(); arcade(); });
  app.querySelectorAll("[data-at]").forEach(b=>b.onclick=()=>{ state.arcT=b.dataset.at; save(); arcade(); });
  document.getElementById("goSnake").onclick = ()=>{ plainBody(); snake(); };
  document.getElementById("goTopos").onclick = ()=>{ plainBody(); topos(); };
  document.getElementById("goRain").onclick = ()=>{ plainBody(); rain(); };
  document.getElementById("goPac").onclick = ()=>{ plainBody(); comecocos(); };
  document.getElementById("goLad").onclick = ()=>{ plainBody(); escalera(); };
  document.getElementById("goBlq").onclick = ()=>{ plainBody(); bloques(); };
}

/* 🐍 La serpiente: a Spanish word appears, the snake eats the right picture. */
function snake(){ const SSPR = ["cabeza","cuerpo","cola"].map(n=>{ const im = new Image(); im.src = `${IMG}fresca/arcade/serpiente_${n}.webp`; return im; }); markMode("arc-snake"); curGame = null; document.body.classList.add("arc");
  const pool = arcPool(); if(pool.length < 3) return;
  const ROUND = 15, narrow = innerWidth < 560, COLS_ = narrow ? 12 : 18, ROWS_ = narrow ? 14 : 12;
  app.innerHTML = `
  <div class="topbar"><button class="back" id="back">← ${AR.title}</button><div class="bar"><i style="width:0%"></i></div>${starsHTML()}</div>
  <div class="snkhud"><div class="snkq"><small>${AR.eat}</small><b id="sq"></b>${canSpeak?`<button class="snksay" id="ssay" aria-label="🔊">${UI("sound","🔊")}</button>`:""}</div>
    <div class="snkst"><span id="slives"></span><span>${UI("trophy","🏆")} <b id="spts">0</b></span></div></div>
  <div class="snkwrap"><canvas id="cv"></canvas><div class="snkmsg" id="smsg">${AR.start}</div></div>
  <div class="snkpad"><button data-d="u">▲</button><button data-d="l">◀</button><button data-d="d">▼</button><button data-d="r">▶</button></div>
  <p class="note" style="text-align:center">${AR.howTo} · ${AR.by}</p>`;
  const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
  const cell = Math.floor(Math.min(app.clientWidth, 760) / COLS_), dpr = window.devicePixelRatio || 1;
  cv.width = COLS_*cell*dpr; cv.height = ROWS_*cell*dpr; cv.style.width = COLS_*cell+"px"; cv.style.height = ROWS_*cell+"px";
  ctx.scale(dpr, dpr);
  const TFONT = `800 ${Math.max(11, Math.round(cell*.42))}px Nunito, system-ui, sans-serif`;
  let snk, prev, dir, nextDir, grow, tokens = [], fish = null, q = null, lives = 3, pts = 0, done = 0, earned = 0, sticker = false;
  let timer = null, running = false, paused = true, over = false, missQ = [], deck = shuffle(pool), lastStep = 0;
  const reset = () => { const y = Math.floor(ROWS_/2); snk = [[3,y],[2,y],[1,y]]; prev = snk.map(s=>s.slice()); dir = nextDir = [1,0]; grow = 0; };
  const occupied = (x,y) => snk.some(s=>s[0]===x&&s[1]===y) || tokens.some(t=>y===t.y && x>=t.x && x<t.x+t.w) || (fish && fish.x===x && fish.y===y);
  const near = (x,y) => Math.abs(x-snk[0][0]) + Math.abs(y-snk[0][1]) < 4;
  function place(w){ for(let k=0;k<300;k++){ const x = Math.floor(Math.random()*(COLS_-w+1)), y = Math.floor(Math.random()*ROWS_);
      let ok = true; for(let i=-1;i<=w && ok;i++) for(let j=-1;j<=1 && ok;j++) if(occupied(x+i,y+j) || near(x+i,y+j)) ok = false;
      if(ok) return [x,y]; } return null; }
  const key = p => JSON.stringify(p);
  const tokW = p => { if(p && p.t){ ctx.font = TFONT; return Math.min(COLS_, Math.ceil((ctx.measureText(tr(p.t)).width + 16)/cell)); } return 1; };
  function newQ(){
    q = missQ.length && missQ[0].due <= done ? missQ.shift().it : (deck.length ? deck.pop() : (deck = shuffle(pool)).pop());
    const kind = p => typeof p==="string" ? "e" : Object.keys(p||{})[0];
    const others = shuffle(pool.filter(x=>x[0]!==q[0] && key(x[1])!==key(q[1]))).sort((a,b)=>(kind(a[1])!==kind(q[1]))-(kind(b[1])!==kind(q[1])));
    const opts = [q].concat(others.slice(0,2));
    tokens = [];
    shuffle(opts).forEach(o=>{ const w = tokW(o[1]); const p = place(w); if(p) tokens.push({pic:o[1], word:o[0], x:p[0], y:p[1], w, ok:o===q}); });
    if(!tokens.some(t=>t.ok)) { tokens = []; return newQ(); }
    document.getElementById("sq").textContent = q[0];
    if(!paused) say(q[0]);
    if(done >= 3 && !fish && Math.random() < .3){ const p = place(1); if(p) fish = {x:p[0], y:p[1], ttl:45}; }
  }
  const smallPic = p => typeof p==="string" ? `<span style="font-size:52px;line-height:1">${p}</span>` : picHTML(p, 52);
  function hud(){ document.getElementById("slives").innerHTML = UI("heart","❤️").repeat(lives) + UI("heartEmpty","🖤").repeat(Math.max(0,3-lives)); document.getElementById("spts").textContent = pts;
    const b = app.querySelector(".bar i"); if(b) b.style.width = Math.round(done/ROUND*100)+"%"; }
  function msg(html, ms){ const m = document.getElementById("smsg"); m.innerHTML = html; m.style.display = "flex"; if(ms) setTimeout(()=>{ if(!over) m.style.display = "none"; }, ms); }
  function hold(ms, then){ running = false; setTimeout(()=>{ if(over) return; running = true; lastStep = performance.now(); then && then(); }, ms); }
  const speed = () => Math.max(130, 240 - done*7);
  function loop(){ clearTimeout(timer); if(over) return; if(!document.body.contains(cv)) return stop(); if(running && !paused) step(); timer = setTimeout(loop, speed()); }
  function lose(text){
    lives--; hud(); cv.classList.add("shake"); setTimeout(()=>cv.classList.remove("shake"), 400);
    if(lives <= 0){ msg(text, 0); return end(); }
    msg(text, 1600); hold(1600);
  }
  function step(){
    dir = nextDir; prev = snk.map(s=>s.slice()); lastStep = performance.now();
    const h = [(snk[0][0]+dir[0]+COLS_)%COLS_, (snk[0][1]+dir[1]+ROWS_)%ROWS_];
    if(snk.slice(0, snk.length-1).some(s=>s[0]===h[0]&&s[1]===h[1])){ reset(); lose("💥"); return; }
    snk.unshift(h); if(grow > 0) grow--; else snk.pop();
    if(fish){ if(fish.x===h[0] && fish.y===h[1]){ fish = null; pts += 5; grow += 2; hud(); say("¡Chao pescao!");
        msg(`<img src="${IMG}concurso/chaopescao.webp" alt="¡Chao pescao!" style="width:min(240px,60%)"><b style="font-size:26px">+5</b>`, 1400); hold(1400); return; }
      if(--fish.ttl <= 0) fish = null; }
    const t = tokens.find(t=>h[1]===t.y && h[0]>=t.x && h[0]<t.x+t.w);
    if(!t) return;
    tokens = []; done++;
    if(t.ok){ pts += 10; earned++; grow += 1; if(addStar()) sticker = true; hud();
      if(done >= ROUND) return end(); newQ(); }
    else { missQ.push({it:q, due:done+3}); hud(); const w = q; reset();
      lose(`<span>✗ ${smallPic(t.pic)}</span><small>${AR.wrongW}</small><b>${esc(w[0])}</b><span>= ${smallPic(w[1])}</span>`); say(w[0]);
      if(!over){ if(done >= ROUND) return end(); newQ(); } }
  }
  function rr(x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
  const INK = TK("--ink"), SKIN = TK("--arc-snake-skin"), DOT = TK("--pink"), NEON = TK("--cyan");
  function drawTok(t){
    const x = t.x*cell, y = t.y*cell, cx = x + t.w*cell/2, cy = y + cell/2, p = t.pic;
    ctx.lineWidth = 3; ctx.strokeStyle = NEON; ctx.shadowColor = NEON; ctx.shadowBlur = 12;
    if(p && p.c){ ctx.beginPath(); ctx.arc(cx, cy, cell*.4, 0, 7); ctx.fillStyle = p.c; ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0; return; }
    rr(x+3, y+3, t.w*cell-6, cell-6, cell*.28); ctx.fillStyle = TK("--white"); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
    ctx.fillStyle = INK;
    if(typeof p === "string"){ ctx.font = `${Math.round(cell*.68)}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif`; ctx.fillText(p, cx, cy+cell*.04); }
    else if(p && p.n !== undefined){ ctx.font = `900 ${Math.round(cell*.6)}px Nunito, sans-serif`; ctx.fillStyle = DOT; ctx.fillText(p.n, cx, cy+1); }
    else if(p && p.t){ ctx.font = TFONT; ctx.fillText(tr(p.t), cx, cy+1); }
  }
  /* smooth, tapering body: interpolate between ticks, split at wrap-around, Chaikin-smooth, stamp circles */
  function bodyRuns(f){
    const pts_ = snk.map((b,i)=>{ let a = prev[i] || b; if(Math.abs(a[0]-b[0]) + Math.abs(a[1]-b[1]) > 1) a = b;
      return [(a[0] + (b[0]-a[0])*f + .5)*cell, (a[1] + (b[1]-a[1])*f + .5)*cell]; });
    const runs = [[pts_[0]]];
    for(let i=1;i<pts_.length;i++){ const A = pts_[i-1], B = pts_[i]; if(Math.hypot(A[0]-B[0], A[1]-B[1]) > cell*1.5) runs.push([]); runs[runs.length-1].push(B); }
    return {pts:pts_, runs:runs.map(r=>{ for(let k=0;k<3 && r.length>2;k++){ const o=[r[0]]; for(let i=0;i<r.length-1;i++){ const A=r[i],B=r[i+1]; o.push([A[0]*.75+B[0]*.25, A[1]*.75+B[1]*.25],[A[0]*.25+B[0]*.75, A[1]*.25+B[1]*.75]); } o.push(r[r.length-1]); r=o; } return r; })};
  }
  function stamp(runs, total, extra, color){
    ctx.fillStyle = color; let d = 0;
    runs.forEach(r=>{ if(r.length===1){ ctx.beginPath(); ctx.arc(r[0][0], r[0][1], cell*.42+extra, 0, 7); ctx.fill(); return; }
      for(let i=0;i<r.length-1;i++){ const A=r[i], B=r[i+1], L=Math.hypot(B[0]-A[0], B[1]-A[1]), n=Math.max(1, Math.ceil(L/1.5));
        for(let k=0;k<=n;k++){ const t=k/n, u=(d + L*t)/total; ctx.beginPath(); ctx.arc(A[0]+(B[0]-A[0])*t, A[1]+(B[1]-A[1])*t, cell*(.42 - .24*Math.pow(u,1.3))+extra, 0, 7); ctx.fill(); }
        d += L; } });
  }
  function draw(now){
    const W = COLS_*cell, H = ROWS_*cell;
    ctx.fillStyle = TK("--arc-board"); ctx.fillRect(0,0,W,H);
    ctx.fillStyle = TK("--arc-board-2"); for(let x=0;x<COLS_;x++) for(let y=0;y<ROWS_;y++) if((x+y)%2) ctx.fillRect(x*cell,y*cell,cell,cell);
    ctx.fillStyle = "rgba(51,212,242,.35)"; for(let x=1;x<COLS_;x++) for(let y=1;y<ROWS_;y++){ ctx.beginPath(); ctx.arc(x*cell, y*cell, 1.3, 0, 7); ctx.fill(); }
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    tokens.forEach(drawTok);
    if(fish){ ctx.beginPath(); ctx.arc(fish.x*cell+cell/2, fish.y*cell+cell/2, cell*.48, 0, 7); ctx.fillStyle = `rgba(228,242,28,${.25+.15*Math.sin(now/150)})`; ctx.fill(); ctx.font = `${Math.round(cell*.85)}px system-ui`; ctx.globalAlpha = fish.ttl < 10 && Math.floor(now/200)%2 ? .35 : 1;
      drawFish(ctx, fish.x*cell+cell/2, fish.y*cell+cell/2 + Math.sin(now/180)*cell*.06, cell); ctx.globalAlpha = 1; }
    const f = running && !paused ? Math.min(1, (now - lastStep)/speed()) : 1;
    const {pts:P, runs} = bodyRuns(f);
    if(SSPR.every(im=>im.complete && im.naturalWidth)){ /* serpiente de la dirección artística: cabeza, cuerpo y cola */
      const [CAB, CUE, COL] = SSPR, n = P.length;
      const toward = k => { let ddx = P[k-1][0]-P[k][0], ddy = P[k-1][1]-P[k][1]; if(Math.hypot(ddx,ddy) > cell*1.5){ ddx = -Math.sign(ddx); ddy = -Math.sign(ddy); } return Math.atan2(ddy, ddx); };
      const put = (im, x, y, ang, h) => { const w = h*im.naturalWidth/im.naturalHeight; ctx.save(); ctx.translate(x, y);
        if(Math.abs(Math.abs(ang) - Math.PI) < .3) ctx.scale(-1, 1); else ctx.rotate(ang); ctx.drawImage(im, -w/2, -h/2, w, h); ctx.restore(); };
      ctx.shadowColor = DOT; ctx.shadowBlur = 12;
      for(let k=n-1; k>=1; k--){ const ang = toward(k); if(k === n-1) put(COL, P[k][0], P[k][1], ang + Math.PI, cell*.85); else put(CUE, P[k][0], P[k][1], ang, cell*.85); }
      put(CAB, P[0][0], P[0][1], Math.atan2(dir[1], dir[0]), cell*1.05);
      ctx.shadowBlur = 0;
      return; }
    let total = 0; runs.forEach(r=>{ for(let i=0;i<r.length-1;i++) total += Math.hypot(r[i+1][0]-r[i][0], r[i+1][1]-r[i][1]); }); total = Math.max(total, 1);
    ctx.shadowColor = DOT; ctx.shadowBlur = 14; stamp(runs, total, 2.5, INK); ctx.shadowBlur = 0; stamp(runs, total, 0, SKIN);
    for(let i=1;i<P.length-1;i++){ const nx = P[i-1][1]-P[i+1][1], ny = P[i+1][0]-P[i-1][0], nl = Math.hypot(nx,ny) || 1, s = (i%2 ? 1 : -1)*cell*.08, r = cell*(.17 - .08*i/P.length);
      ctx.beginPath(); ctx.arc(P[i][0] + nx/nl*s, P[i][1] + ny/nl*s, r, 0, 7); ctx.fillStyle = DOT; ctx.fill(); }
    const [hx, hy] = P[0], dx = dir[0], dy = dir[1];
    if(Math.floor(now/1400)%3 === 0 && now%1400 < 260){ ctx.strokeStyle = TK("--arc-tongue"); ctx.lineWidth = 2; const tx = hx+dx*cell*.42, ty = hy+dy*cell*.42, e = cell*.22;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx+dx*e, ty+dy*e); ctx.lineTo(tx+dx*e*1.5+dy*e*.4, ty+dy*e*1.5+dx*e*.4); ctx.moveTo(tx+dx*e, ty+dy*e); ctx.lineTo(tx+dx*e*1.5-dy*e*.4, ty+dy*e*1.5-dx*e*.4); ctx.stroke(); }
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(Math.atan2(dy, dx));
    ctx.beginPath(); ctx.ellipse(cell*.06, 0, cell*.52, cell*.44, 0, 0, 7); ctx.fillStyle = SKIN; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
    [-1,1].forEach(sd=>{ ctx.beginPath(); ctx.arc(cell*.14, sd*cell*.17, cell*.12, 0, 7); ctx.fillStyle = TK("--white"); ctx.fill(); ctx.lineWidth = 1.8; ctx.stroke();
      ctx.beginPath(); ctx.arc(cell*.18, sd*cell*.17, cell*.065, 0, 7); ctx.fillStyle = INK; ctx.fill(); });
    ctx.beginPath(); ctx.arc(cell*.4, -cell*.06, cell*.025, 0, 7); ctx.arc(cell*.4, cell*.06, cell*.025, 0, 7); ctx.fillStyle = INK; ctx.fill();
    ctx.restore();
  }
  function frame(now){ if(!document.body.contains(cv)) return stop(); draw(now); if(!over) requestAnimationFrame(frame); }
  function turn(d){ const m = {u:[0,-1], d:[0,1], l:[-1,0], r:[1,0]}[d]; if(!m || over) return;
    if(m[0] === -dir[0] && m[1] === -dir[1]) return; nextDir = m;
    if(paused){ paused = false; running = true; lastStep = performance.now(); document.getElementById("smsg").style.display = "none"; say(q[0]); } }
  const KEYS = {ArrowUp:"u", ArrowDown:"d", ArrowLeft:"l", ArrowRight:"r", w:"u", s:"d", a:"l", d:"r", W:"u", S:"d", A:"l", D:"r"};
  const onKey = e => { if(!document.body.contains(cv)) return document.removeEventListener("keydown", onKey); const d = KEYS[e.key]; if(d){ e.preventDefault(); turn(d); } };
  document.addEventListener("keydown", onKey);
  let t0 = null;
  cv.addEventListener("touchstart", e=>{ t0 = [e.touches[0].clientX, e.touches[0].clientY]; }, {passive:true});
  cv.addEventListener("touchmove", e=>e.preventDefault(), {passive:false});
  cv.addEventListener("touchend", e=>{ if(!t0) return; const dx = e.changedTouches[0].clientX - t0[0], dy = e.changedTouches[0].clientY - t0[1]; t0 = null;
    if(Math.max(Math.abs(dx), Math.abs(dy)) < 18) return; turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "r" : "l") : (dy > 0 ? "d" : "u")); });
  app.querySelectorAll(".snkpad button").forEach(b=>b.onpointerdown = e=>{ e.preventDefault(); turn(b.dataset.d); });
  const sb = document.getElementById("ssay"); if(sb) sb.onclick = ()=>{ say(q[0]); sb.blur(); };
  const onVis = () => { if(document.hidden && !over && !paused){ paused = true; msg(AR.start, 0); } };
  document.addEventListener("visibilitychange", onVis);
  function stop(){ over = true; clearTimeout(timer); document.removeEventListener("keydown", onKey); document.removeEventListener("visibilitychange", onVis); }
  function end(){
    stop(); const rec = pts > (state.arc.best.snake || 0); if(rec && state.arc.best.snake) state.arc.beats = (state.arc.beats||0) + 1; if(rec){ state.arc.best.snake = pts; save(); }
    setTimeout(()=>finish(snake, earned, sticker, 0, arcade, rec ? `${UI("trophy","🏆")} ${AR.newBest} ${pts}` : `${UI("trophy","🏆")} ${pts} · ${AR.best}: ${state.arc.best.snake}`), 1200);
  }
  document.getElementById("back").onclick = ()=>{ stop(); try{ speechSynthesis.cancel(); }catch(e){} arcade(); };
  if(location.search.includes("aj-test")) window.__snk = ()=>({tokens, snk, fish, dir, over, running, paused, C:COLS_, R:ROWS_});
  reset(); newQ(); hud(); loop(); requestAnimationFrame(frame);
}


/* 🔨 Caza topos: a Spanish word is heard/shown, moles pop up holding pictures, bonk the right one. */
const MOLE = `<img class="mole m-a" src="${IMG}fresca/arcade/topo_asoma.webp" alt=""><img class="mole m-s" src="${IMG}fresca/arcade/topo_sorpresa.webp" alt=""><img class="mole m-g" src="${IMG}fresca/arcade/topo_golpe.webp" alt="">`;
function signHTML(p){
  if(typeof p === "string") return `<span class="tpemo">${p}</span>`;
  if(p.c) return `<span class="tpcol" style="background:${p.c}"></span>`;
  if(p.n !== undefined) return `<span class="tpnum">${p.n}</span>`;
  return `<span class="tptxt">${esc(tr(p.t))}</span>`;
}
function topos(){ markMode("arc-topos"); curGame = null; document.body.classList.add("arc");
  const pool = arcPool(); if(pool.length < 3) return;
  const ROUND = 15, key = p => JSON.stringify(p), kind = p => typeof p==="string" ? "e" : Object.keys(p||{})[0];
  app.innerHTML = `
  <div class="topbar"><button class="back" id="back">← ${AR.title}</button><div class="bar"><i style="width:0%"></i></div>${starsHTML()}</div>
  <div class="snkhud"><div class="snkq"><b id="sq"></b>${canSpeak?`<button class="snksay" id="ssay" aria-label="🔊">${UI("sound","🔊")}</button>`:""}</div>
    <div class="snkst"><span id="slives"></span><span>${UI("trophy","🏆")} <b id="spts">0</b></span></div></div>
  <div class="tpboard"><div class="tpgrid">${[...Array(9)].map((_,i)=>`<button class="tphole" data-h="${i}" aria-label="${i+1}"><span class="tpclip"><span class="tpm"><span class="tpsign"></span>${MOLE}</span></span><span class="tprim"></span><span class="tpk">${[7,8,9,4,5,6,1,2,3][i]}</span></button>`).join("")}</div>
    <div class="snkmsg" id="smsg" style="pointer-events:auto;cursor:pointer">▶ ${AR.tapStart}</div></div>
  <p class="note" style="text-align:center">${AR.keysTp}</p>`;
  const holes = [...app.querySelectorAll(".tphole")];
  let q = null, lives = 3, pts = 0, done = 0, earned = 0, sticker = false, over = false, busy = true, wave = 0;
  let up = {}, timers = [], missQ = [], deck = shuffle(pool);
  const later = (fn, ms) => { const t = setTimeout(()=>{ if(!over && document.body.contains(holes[0])) fn(); else stop(); }, ms); timers.push(t); };
  const clearT = () => { timers.forEach(clearTimeout); timers = []; };
  function hud(){ document.getElementById("slives").innerHTML = UI("heart","❤️").repeat(lives) + UI("heartEmpty","🖤").repeat(Math.max(0,3-lives)); document.getElementById("spts").textContent = pts;
    const b = app.querySelector(".bar i"); if(b) b.style.width = Math.round(done/ROUND*100)+"%"; }
  function msg(html, ms){ const m = document.getElementById("smsg"); m.innerHTML = html; m.style.pointerEvents = "none"; m.style.display = "flex"; if(ms) later(()=>{ m.style.display = "none"; }, ms); }
  const smallPic = p => typeof p==="string" ? `<span style="font-size:52px;line-height:1">${p}</span>` : picHTML(p, 52);
  function hideAll(){ holes.forEach(h=>{ h.classList.remove("up","hit","bad","right"); }); up = {}; }
  const upMs = () => Math.max(1300, 2700 - done*80);
  function newQ(){
    clearT(); hideAll(); if(done >= ROUND) return end();
    q = missQ.length && missQ[0].due <= done ? missQ.shift().it : (deck.length ? deck.pop() : (deck = shuffle(pool)).pop());
    document.getElementById("sq").textContent = q[0]; say(q[0]); wave = 0; busy = false;
    later(popWave, 500);
  }
  function popWave(){
    hideAll();
    if(wave >= 3){ // too slow: the word comes back later, no life lost
      busy = true; missQ.push({it:q, due:done+3}); done++; hud();
      msg(`<small>${AR.missed}</small><b>${esc(q[0])}</b><span>= ${smallPic(q[1])}</span>`, 1500); return later(newQ, 1600);
    }
    wave++;
    const others = shuffle(pool.filter(x=>x[0]!==q[0] && key(x[1])!==key(q[1]))).sort((a,b)=>(kind(a[1])!==kind(q[1]))-(kind(b[1])!==kind(q[1])));
    const items = [{it:q, ok:true}].concat(others.slice(0,2).map(it=>({it, ok:false})));
    if(done >= 3 && Math.random() < .2) items.push({fish:true});
    const spots = shuffle([...Array(9).keys()]).slice(0, items.length);
    items.forEach((m,i)=>{ const h = holes[spots[i]];
      h.querySelector(".tpsign").innerHTML = m.fish ? fishHTML() : signHTML(m.it[1]);
      h.classList.toggle("fishy", !!m.fish);
      later(()=>{ up[spots[i]] = m; h.classList.add("up"); }, Math.random()*350); });
    later(()=>{ hideAll(); later(popWave, 380); }, upMs() + 350);
  }
  function whack(i){
    if(over) return;
    const m = up[i], h = holes[i];
    if(busy || !m) { h.classList.add("miss"); setTimeout(()=>h.classList.remove("miss"), 200); return; }
    if(m.fish){ delete up[i]; h.classList.add("hit"); pts += 5; hud(); say("¡Chao pescao!");
      msg(`<img src="${IMG}concurso/chaopescao.webp" alt="¡Chao pescao!" style="width:min(240px,60%)"><b style="font-size:26px">+5</b>`, 1300); return; }
    busy = true; clearT();
    if(m.ok){ h.classList.add("hit"); pts += 10; earned++; done++; if(addStar()) sticker = true; hud();
      Object.keys(up).forEach(k=>{ if(+k!==i) holes[k].classList.remove("up"); });
      later(newQ, 750); }
    else { h.classList.add("bad"); lives--; done++; missQ.push({it:q, due:done+3}); hud(); say(q[0]);
      const r = Object.keys(up).find(k=>up[k].ok); if(r !== undefined) holes[r].classList.add("right");
      app.querySelector(".tpboard").classList.add("shake"); setTimeout(()=>app.querySelector(".tpboard")?.classList.remove("shake"), 400);
      if(lives <= 0){ msg(`<small>${AR.wrongW}</small><b>${esc(q[0])}</b><span>= ${smallPic(q[1])}</span>`, 0); return end(); }
      later(newQ, 1700); }
  }
  holes.forEach((h,i)=>h.onpointerdown = e=>{ e.preventDefault(); whack(i); });
  const KEYMAP = {"7":0,"8":1,"9":2,"4":3,"5":4,"6":5,"1":6,"2":7,"3":8};
  const onKey = e => { if(!document.body.contains(holes[0])) return stop(); if(e.key in KEYMAP){ e.preventDefault(); whack(KEYMAP[e.key]); } };
  document.addEventListener("keydown", onKey);
  function stop(){ over = true; clearT(); document.removeEventListener("keydown", onKey); }
  function end(){
    stop(); const rec = pts > (state.arc.best.topos || 0); if(rec && state.arc.best.topos) state.arc.beats = (state.arc.beats||0) + 1; if(rec){ state.arc.best.topos = pts; save(); }
    setTimeout(()=>finish(topos, earned, sticker, 0, arcade, rec ? `${UI("trophy","🏆")} ${AR.newBest} ${pts}` : `${UI("trophy","🏆")} ${pts} · ${AR.best}: ${state.arc.best.topos}`), 1300);
  }
  const startBtn = document.getElementById("smsg");
  startBtn.onclick = ()=>{ startBtn.style.display = "none"; startBtn.onclick = null; newQ(); };
  const sb = document.getElementById("ssay"); if(sb) sb.onclick = ()=>{ if(q) say(q[0]); sb.blur(); };
  document.getElementById("back").onclick = ()=>{ stop(); try{ speechSynthesis.cancel(); }catch(e){} arcade(); };
  if(location.search.includes("aj-test")) window.__tp = ()=>({up:Object.fromEntries(Object.entries(up).map(([k,v])=>[k, v.fish?"fish":v.ok])), busy, over});
  hud();
}


/* 🌧️ Lluvia de palabras: pictures fall, write the Spanish word before they land (production + spelling). */
const rnNorm = t => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[¡!¿?.,…]/g,"").replace(/\s+/g," ").trim();
const rnBare = t => rnNorm(t).replace(/^(el|la|los|las|un|una|unos|unas) /,"");
function rain(){ markMode("arc-rain"); curGame = null; document.body.classList.add("arc");
  const pool = arcPool(); if(pool.length < 3) return;
  const ROUND = 15;
  app.innerHTML = `
  <div class="topbar"><button class="back" id="back">← ${AR.title}</button><div class="bar"><i style="width:0%"></i></div>${starsHTML()}</div>
  <div class="snkhud"><div class="snkq rnq"><span id="rnlast">${AR.rainHint}</span></div>
    <div class="snkst"><span id="slives"></span><span>${UI("trophy","🏆")} <b id="spts">0</b></span></div></div>
  <div class="rnboard" id="rnb"><div class="rnclouds">${[0,1,2].map(i=>`<img src="${IMG}fresca/arcade/nube.webp" alt="" class="rncloud c${i}">`).join("")}</div><div class="rnground"></div><div class="snkmsg" id="smsg" style="pointer-events:auto;cursor:pointer">▶ ${AR.tapStart}</div></div>
  <form class="rnform" id="rnf" autocomplete="off"><input id="rni" lang="es" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${AR.rainPh}" aria-label="${AR.rainPh}">
    <div class="rnacc">${["á","é","í","ó","ú","ñ","ü"].map(c=>`<button type="button" data-c="${c}">${c}</button>`).join("")}</div></form>
  <p class="note" style="text-align:center">${AR.fishTip}</p>`;
  const board = document.getElementById("rnb"), inp = document.getElementById("rni");
  let drops = [], lives = 3, pts = 0, done = 0, launched = 0, earned = 0, sticker = false, over = false, started = false, last = 0, nextAt = 0, missQ = [], deck = shuffle(pool), raf = 0, holdUntil = 0;
  const H = () => board.clientHeight;
  function hud(){ document.getElementById("slives").innerHTML = UI("heart","❤️").repeat(lives) + UI("heartEmpty","🖤").repeat(Math.max(0,3-lives)); document.getElementById("spts").textContent = pts;
    const b = app.querySelector(".bar i"); if(b) b.style.width = Math.round(done/ROUND*100)+"%"; }
  function msg(html, ms){ const m = document.getElementById("smsg"); m.innerHTML = html; m.style.pointerEvents = "none"; m.style.display = "flex"; if(ms) setTimeout(()=>{ if(!over) m.style.display = "none"; }, ms); }
  const fallMs = () => Math.max(7500, 12000 - done*300);
  const smallPic = p => typeof p==="string" ? `<span style="font-size:48px;line-height:1">${p}</span>` : picHTML(p, 48);
  function hintOf(w, n){ // reveal the first n letters (spaces always shown), never the whole word
    const letters = w.replace(/\s/g,"").length; n = Math.max(1, Math.min(n, letters - 1)); let k = 0;
    return [...w].map(c=> c===" " ? " " : (k++ < n ? c : "_")).join(""); }
  function spawn(fish){
    let it = null;
    if(!fish){ it = missQ.length && missQ[0].due <= launched ? missQ.shift().it : (deck.length ? deck.pop() : (deck = shuffle(pool)).pop());
      if(drops.some(d=>d.it && d.it[0]===it[0])) return; launched++; }
    const el = document.createElement("div"); el.className = "rndrop" + (fish ? " fishy" : "");
    el.innerHTML = fish ? fishHTML() : signHTML(it[1]) + `<small class="rnhint"></small>`;
    board.appendChild(el);
    const x = 8 + Math.random()*68;
    el.style.left = x + "%";
    drops.push({el, it, fish, t:0, dur: fish ? 6500 : fallMs(), hinted:false});
  }
  function pop(d, good){
    drops = drops.filter(x=>x!==d);
    d.el.classList.add(good ? "caught" : "splash"); setTimeout(()=>d.el.remove(), 500);
  }
  function lose(d){
    pop(d, false); if(d.fish) return;
    lives--; done++; missQ.push({it:d.it, due:launched+2}); hud(); say(d.it[0]);
    board.classList.add("shake"); setTimeout(()=>board.classList.remove("shake"), 400);
    msg(`<small>${AR.missed}</small><b>${esc(d.it[0])}</b><span>= ${smallPic(d.it[1])}</span>`, 1600);
    holdUntil = performance.now() + 1700;
    if(lives <= 0) return end();
    if(done >= ROUND && !drops.some(x=>!x.fish)) end();
  }
  function frame(now){
    if(over || !document.body.contains(board)) return stop();
    const dt = last ? Math.min(60, now - last) : 0; last = now;
    if(started && now >= holdUntil){
      drops.forEach(d=>{ d.t += dt; const f = d.t / d.dur; d.el.style.transform = `translateY(${f*(H()-d.el.offsetHeight-6)}px)`;
        if(!d.fish && f > .3){ const L = d.it[0].replace(/\s/g,"").length, n = 1 + Math.floor((f - .3) / .6 * (L - 1));
          if(n !== d.shown){ d.shown = n; d.hinted = true; d.el.querySelector(".rnhint").textContent = hintOf(d.it[0], n); } }
        if(f >= 1) lose(d); });
      const live = drops.filter(d=>!d.fish).length, max = done < 4 ? 1 : 2;
      if(!over && launched < ROUND + missQ.length && done + live < ROUND && live < max && now >= nextAt){ spawn(false); nextAt = now + (live ? 2600 : 900); }
      if(!over && done >= 3 && !drops.some(d=>d.fish) && Math.random() < .0015) spawn(true);
    }
    raf = requestAnimationFrame(frame);
  }
  function check(final){
    const v = inp.value; if(!v.trim()) return;
    const nv = rnNorm(v), bv = rnBare(v);
    const d = drops.find(d=> d.fish ? nv === "pez" || bv === "pez" : (nv === rnNorm(d.it[0]) || bv === rnBare(d.it[0])));
    if(!d){ if(final){ inp.classList.add("no"); setTimeout(()=>inp.classList.remove("no"), 350); } return; }
    inp.value = "";
    if(d.fish){ pop(d, true); pts += 5; hud(); say("¡Chao pescao!");
      msg(`<img src="${IMG}concurso/chaopescao.webp" alt="¡Chao pescao!" style="width:min(220px,55%)"><b style="font-size:26px">+5</b>`, 1300); return; }
    pop(d, true); done++; earned++; pts += 10 + (d.hinted ? 0 : 5); if(addStar()) sticker = true; say(d.it[0]); hud();
    const exactAcc = v.trim().toLowerCase().replace(/^(el|la|los|las|un|una|unos|unas) /,"") === d.it[0].toLowerCase().replace(/^(el|la|los|las|un|una|unos|unas) /,"");
    const hasAcc = /[áéíóúñü]/i.test(d.it[0]);
    document.getElementById("rnlast").innerHTML = hasAcc && !exactAcc ? `✓ ${AR.rainAcc} <b>${esc(d.it[0])}</b>` : `✓ <b>${esc(d.it[0])}</b>`;
    if(done >= ROUND && !drops.some(x=>!x.fish)) end();
  }
  inp.addEventListener("input", ()=>check(false));
  document.getElementById("rnf").onsubmit = e=>{ e.preventDefault(); check(true); };
  app.querySelectorAll(".rnacc button").forEach(b=>b.onpointerdown = e=>{ e.preventDefault(); const st = inp.selectionStart ?? inp.value.length; inp.value = inp.value.slice(0,st) + b.dataset.c + inp.value.slice(inp.selectionEnd ?? st); inp.setSelectionRange(st+1, st+1); inp.focus(); check(false); });
  function stop(){ over = true; cancelAnimationFrame(raf); }
  function end(){
    if(over) return; stop(); drops.forEach(d=>d.el.remove()); drops = []; inp.disabled = true;
    const rec = pts > (state.arc.best.rain || 0); if(rec && state.arc.best.rain) state.arc.beats = (state.arc.beats||0) + 1; if(rec){ state.arc.best.rain = pts; save(); }
    setTimeout(()=>finish(rain, earned, sticker, 0, arcade, rec ? `${UI("trophy","🏆")} ${AR.newBest} ${pts}` : `${UI("trophy","🏆")} ${pts} · ${AR.best}: ${state.arc.best.rain}`), 1400);
  }
  const startBtn = document.getElementById("smsg");
  startBtn.onclick = ()=>{ startBtn.style.display = "none"; startBtn.onclick = null; started = true; inp.focus(); };
  document.getElementById("back").onclick = ()=>{ stop(); try{ speechSynthesis.cancel(); }catch(e){} arcade(); };
  if(location.search.includes("aj-test")) window.__rn = ()=>({drops:drops.map(d=>d.fish ? "pez" : d.it[0]), over, done});
  hud(); raf = requestAnimationFrame(frame);
}


/* 🪜 Escalera de palabras: change one letter per step. 3/4 letters with picture clues, PRO = free 5-letter ladder. */
function loadJS(src){ return new Promise((ok, ko)=>{ if(document.querySelector(`script[src="${src}"]`)) return ok(); const t = document.createElement("script"); t.src = src; t.onload = ok; t.onerror = ko; document.head.appendChild(t); }); }
const ladNorm = t => t.toLowerCase().trim().replace(/ñ/g,"\u0001").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/\u0001/g,"ñ");
const ladDiff = (a,b) => a.length!==b.length ? 99 : [...a].filter((c,i)=>c!==b[i]).length;
const ladTiles = (w, prev, cls="") => `<span class="ltiles ${cls}">${[...w].map((c,i)=>`<i class="${prev && prev[i]!==c ? "ch" : ""}">${c==="?"?"":esc(c.toUpperCase())}</i>`).join("")}</span>`;
async function escalera(level){ document.body.classList.add("arc");
  try{ await Promise.all([loadJS("../engine/escaleras.js"), loadJS("../engine/dic5.js")]); }catch(e){ return; }
  if(!level) level = state.arcLv || (/Åk ?[67]\b|MYP ?1/.test(G.name) ? "3" : "4");
  state.arcLv = level; save();
  if(!state.arc.pro) state.arc.pro = [];
  const head = `<div class="topbar"><button class="back" id="back">← ${AR.title}</button><div class="bar"><i style="width:0%"></i></div>${starsHTML()}</div>
    <header><h1 class="outline"><span class="w2">${AR.lad}</span></h1></header>
    <div class="topics ladlv">${[["3",AR.lv3],["4",AR.lv4],["pro",AR.lvPro]].map(([k,n])=>`<button class="topic ${k===level?'on':''}" data-lv="${k}">${n}</button>`).join("")}</div>`;
  const wire = () => { document.getElementById("back").onclick = arcade; app.querySelectorAll("[data-lv]").forEach(b=>b.onclick=()=>escalera(b.dataset.lv)); };
  level === "pro" ? ladPro(head, wire) : ladClues(level, head, wire);
}
function ladClues(level, head, wire){ markMode("arc-lad"); curGame = null;
  const N = 4, ladders = shuffle(window.ESCALERAS[level].slice()).slice(0, N), clue = r => `<span class="lclue"><span class="lemo">${r[1]}</span><small>${esc(ML==="sv" ? r[3] : r[2])}</small></span>`;
  let li = 0, step = 1, tries = 0, hint = false, earned = 0, sticker = false;
  function render(){
    const lad = ladders[li];
    app.innerHTML = head + `
    <div class="ladboard">${lad.map((r,i)=> i < step ? `<div class="lrow done">${clue(r)}${ladTiles(r[0], i ? lad[i-1][0] : null)}</div>`
        : i === step ? `<div class="lrow now">${clue(r)}${ladTiles([...lad[i-1][0]].map((c,k)=> hint && c!==r[0][k] ? "?" : c).join(""), null, "ghost")}</div>`
        : `<div class="lrow todo">${clue(r)}${ladTiles("?".repeat(r[0].length), null, "empty")}</div>`).join("")}</div>
    ${step < lad.length ? `<form class="rnform" id="lf" autocomplete="off"><p class="label" style="color:#fff">${AR.ladGo}</p>
      <div style="display:flex;gap:8px"><input id="li" lang="es" maxlength="${lad[0][0].length}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" style="text-transform:uppercase;letter-spacing:6px"><button class="next" style="margin:0">${AR.check}</button></div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span id="lmsg" class="lmsg"></span><button type="button" class="topic" id="lh">${AR.ladHint}</button></div></form>`
      : `<div class="ladwin"><b>${AR.ladDone}</b><button class="next" id="lnext">${li+1 < N ? AR.ladNext : "OK"}</button></div>`}`;
    wire(); if(location.search.includes("aj-test")) window.__ladWant = lad[step] ? lad[step][0] : null; const bar = app.querySelector(".bar i"); if(bar) bar.style.width = Math.round((li + (step-1)/(lad.length-1))/N*100)+"%";
    const f = document.getElementById("lf");
    if(f){ const inp = document.getElementById("li"); inp.focus();
      document.getElementById("lh").onclick = ()=>{ hint = true; render(); };
      f.onsubmit = e=>{ e.preventDefault(); const v = ladNorm(inp.value), prev = lad[step-1][0], want = lad[step][0], m = document.getElementById("lmsg");
        if(v.length !== want.length) return m.textContent = AR.ladLen(want.length);
        if(ladDiff(v, prev) !== 1) return (m.textContent = AR.ladOne, inp.select());
        if(v !== want){ tries++; m.textContent = AR.ladNo; inp.select(); if(tries >= 2 && !hint){ hint = true; setTimeout(render, 900); } return; }
        if(addStar()) sticker = true; earned++; say(want); step++; tries = 0; hint = false; render(); }; }
    const nx = document.getElementById("lnext");
    if(nx) nx.onclick = ()=>{ li++; step = 1; if(li >= N) return finish(()=>escalera(level), earned, sticker, 0, arcade); render(); };
  }
  render();
}
function ladPro(head, wire){ markMode("arc-lad"); curGame = null;
  const P = window.ESCALERAS.pro, todo = P.map((_,i)=>i).filter(i=>!state.arc.pro.includes(i));
  const pi = (todo.length ? todo : P.map((_,i)=>i))[Math.floor(Math.random() * (todo.length || P.length))], pz = P[pi], start = pz[0], goal = pz[pz.length-1], par = pz.length-1;
  let path = [start], shown = false, done = false;
  function render(msg){
    const last = path[path.length-1];
    app.innerHTML = head + `
    <p class="note" style="text-align:center">${AR.proGo}</p>
    <div class="ladboard pro">
      ${path.map((w,i)=>`<div class="lrow done">${ladTiles(w, i ? path[i-1] : null)}</div>`).join("")}
      ${done ? "" : `<div class="lrow now">${ladTiles("?????", null, "empty")}</div><div class="ldots">⋮</div><div class="lrow goal">${ladTiles(goal, null, "goalt")}</div>`}
    </div>
    <p class="lmeta">${AR.proSteps}: <b>${path.length-1}</b> · ${AR.proPar}: <b>${par}</b></p>
    ${done ? `<div class="ladwin"><b>${AR.proWin(path.length-1)}</b>${path.length-1 <= par ? `<span>${UI("star","⭐")} ${AR.proPerfect}</span>` : ""}<button class="next" id="pnew">${AR.proNew}</button></div>`
    : `<form class="rnform" id="lf" autocomplete="off"><div style="display:flex;gap:8px"><input id="li" lang="es" maxlength="5" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" style="text-transform:uppercase;letter-spacing:6px"><button class="next" style="margin:0">${AR.check}</button></div>
      <span id="lmsg" class="lmsg">${msg||""}</span>
      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><button type="button" class="topic" id="pundo">${AR.proUndo}</button><button type="button" class="topic" id="pshow">${AR.proShow}</button><button type="button" class="topic" id="pnew">${AR.proNew}</button></div>
      ${shown ? `<p class="lmeta">${pz.map(w=>w.toUpperCase()).join(" → ")}</p>` : ""}</form>`}`;
    wire(); if(location.search.includes("aj-test")) window.__pro = pz;
    document.getElementById("pnew").onclick = ()=>escalera("pro");
    const f = document.getElementById("lf"); if(!f) return;
    const inp = document.getElementById("li"); inp.focus();
    document.getElementById("pundo").onclick = ()=>{ if(path.length > 1) path.pop(); render(); };
    document.getElementById("pshow").onclick = ()=>{ shown = true; render(); };
    f.onsubmit = e=>{ e.preventDefault(); const v = ladNorm(inp.value), m = document.getElementById("lmsg");
      if(v.length !== 5) return m.textContent = AR.ladLen(5);
      if(ladDiff(v, last) !== 1) return (m.textContent = AR.ladOne, inp.select());
      if(!window.DIC5.has(v)) return (m.textContent = `${v.toUpperCase()}? ${AR.proUnk}`, inp.select());
      path.push(v);
      if(v === goal){ done = true;
        if(!shown){ if(!state.arc.pro.includes(pi)) state.arc.pro.push(pi); addStar(); if(path.length-1 <= par) addStar(); save(); } }
      render(); };
  }
  render();
}


/* 🍓 Comecocos: Fresca eats the words of a sentence in the right order; the other fruits are the ghosts. */
const MAZES = {
  wide:["###################","#.................#","#.###.#.###.#.###.#","#.#...#.....#...#.#","#.#.#####.#####.#.#","#.......GGG.......#","###.#.#.###.#.#.###","#...#.........#...#","#.###.###.###.###.#","#.....#.....#.....#","#.###.#.###.#.###.#","#........P........#","###################"],
  narrow:["#############","#.....#.....#","#.###.#.###.#","#...........#","#.#.#####.#.#","#.#...#...#.#","#.###.#.###.#","#....GGG....#","###.#.#.#.###","#...#...#...#","#.#.##.##.#.#","#.#.......#.#","#.###.#.###.#","#.....#.....#","#.#.#####.#.#","#.....P.....#","#############"]};
const pacTokens = t => t.split(" ").reduce((a,w)=>{ if(/^[.,?!]$/.test(w) && a.length) a[a.length-1] += w; else a.push(w); return a; }, []);
function comecocos(){ markMode("arc-pac"); curGame = null; document.body.classList.add("arc");
  const u = window.UNITS[arcUnit()], sents = shuffle((u.sentences||[]).slice()); if(sents.length < 2) return;
  const ROUND = Math.min(5, sents.length), narrow = innerWidth < 560, M = MAZES[narrow ? "narrow" : "wide"], R = M.length, C = M[0].length;
  const FR = ["arandano","banana","coco","durian","manzana","pera","pina"];
  const spr = n => { const i = new Image(); i.src = `${IMG}arcade/pac/${n}.webp`; return i; };
  const ghostImgs = shuffle(FR.slice()).slice(0, 3).map(n=>[spr(n+"_a"), spr(n+"_b")]);
  const FS = {a:spr("fresca_a"), o:spr("fresca_o"), hit:spr("hit"), power:spr("power")}, SCARED = spr("scared");
  const BON = {bolt:spr("bolt"), cherry:spr("cherry"), star:spr("star")};
  let bonus = null, bonusClock = 0, turbo = 0, shield = 0, toast = null;
  const ok = i => i.complete && i.naturalWidth; let hitUntil = 0;
  app.innerHTML = `
  <div class="topbar"><button class="back" id="back">← ${AR.title}</button><div class="bar"><i style="width:0%"></i></div>${starsHTML()}</div>
  <div class="snkhud"><div class="snkq pacq"><small>${AR.pacOrder}</small><span id="pemo" class="pacemo"></span><span id="pslots" class="pacslots"></span></div>
    <div class="snkst"><span id="slives"></span><span>${UI("trophy","🏆")} <b id="spts">0</b></span></div></div>
  <div class="snkwrap"><canvas id="cv"></canvas><div class="snkmsg" id="smsg">${AR.start}</div></div>
  <div class="snkpad"><button data-d="u">▲</button><button data-d="l">◀</button><button data-d="d">▼</button><button data-d="r">▶</button></div>
  <p class="note" style="text-align:center">${AR.pacHow}</p>`;
  const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
  const cell = Math.floor(Math.min(app.clientWidth, 760) / C), dpr = window.devicePixelRatio || 1;
  cv.width = C*cell*dpr; cv.height = R*cell*dpr; cv.style.width = C*cell+"px"; cv.style.height = R*cell+"px"; ctx.scale(dpr, dpr);
  const TFS = Math.max(12, Math.round(cell*.48));
  const wall = (x,y) => y<0||y>=R||x<0||x>=C || M[y][x] === "#";
  const find = ch => { const out = []; M.forEach((r,y)=>[...r].forEach((c,x)=>{ if(c===ch) out.push([x,y]); })); return out; };
  const P0 = find("P")[0], HOUSE = find("G"), open = []; M.forEach((r,y)=>[...r].forEach((c,x)=>{ if(c!=="#") open.push([x,y]); }));
  const D = {u:[0,-1], d:[0,1], l:[-1,0], r:[1,0]}, DIRS = Object.values(D);
  let fr, ghosts, pellets, toks = [], sent, want = [], idx = 0, clean = true, lives = 3, pts = 0, done = 0, earned = 0, sticker = false;
  let over = false, paused = true, running = false, scared = 0, fish = null, timer = null, last = 0, acc = {f:0, g:0};
  const key = (x,y) => x+","+y;
  function resetPos(){ fr = {x:P0[0], y:P0[1], px:P0[0], py:P0[1], dir:[0,0], next:[0,0]};
    ghosts = ghostImgs.map((img,i)=>({img, x:HOUSE[i%HOUSE.length][0], y:HOUSE[i%HOUSE.length][1], px:HOUSE[i%HOUSE.length][0], py:HOUSE[i%HOUSE.length][1], dir:[0,-1], wait: 6 + i*14, eaten:false})); }
  function newSentence(){
    sent = sents[done % sents.length]; want = pacTokens(sent[0]); idx = 0; clean = true;
    document.getElementById("pemo").textContent = sent[1];
    slots();
    const far = open.filter(([x,y])=>M[y][x]!=="G" && Math.abs(x-fr.x)+Math.abs(y-fr.y) > 3 && !(x===P0[0]&&y===P0[1]));
    toks = [];
    ctx.font = `900 ${TFS}px Nunito, system-ui, sans-serif`;
    // each word sits in a horizontal corridor wide enough for its label, so it never overlaps a wall
    const fits = (x,y,k) => { for(let dx=-k; dx<=k; dx++){ const c = M[y] && M[y][x+dx]; if(!c || c==="#" || c==="G") return false; } return true; };
    shuffle(want.map((w,i)=>({w, i}))).sort((a,b)=>b.w.length-a.w.length).forEach(t=>{
      const k = Math.max(0, Math.ceil(((ctx.measureText(t.w).width + 12)/cell - 1)/2));
      const clear = ([x,y]) => toks.every(o=> o.y===y ? Math.abs(o.x-x) > o.k + k : Math.abs(o.x-x)+Math.abs(o.y-y) >= 3);
      let c = shuffle(far.slice()).find(p=>fits(p[0],p[1],k) && clear(p));
      if(!c) c = shuffle(open.filter(([x,y])=>M[y][x]!=="G")).find(p=>fits(p[0],p[1],k) && clear(p) && !(p[0]===fr.x&&p[1]===fr.y));
      if(!c) c = far[Math.floor(Math.random()*far.length)];
      toks.push({w:t.w, x:c[0], y:c[1], k}); });
    if(!pellets || pellets.size < open.length*.25){ pellets = new Set(open.filter(([x,y])=>M[y][x]===".").map(([x,y])=>key(x,y))); }
    toks.forEach(t=>pellets.delete(key(t.x,t.y)));
  }
  function slots(bad){ document.getElementById("pslots").innerHTML = want.map((w,i)=>`<i class="${i<idx?"ok":""}${i===idx&&bad?" bad":""}">${i<idx ? esc(w) : "&nbsp;"}</i>`).join(""); }
  function hud(){ document.getElementById("slives").innerHTML = UI("heart","❤️").repeat(lives) + UI("heartEmpty","🖤").repeat(Math.max(0,3-lives)); document.getElementById("spts").textContent = pts;
    const b = app.querySelector(".bar i"); if(b) b.style.width = Math.round(done/ROUND*100)+"%"; }
  function msg(html, ms){ const m = document.getElementById("smsg"); m.innerHTML = html; m.style.display = "flex"; if(ms) setTimeout(()=>{ if(!over) m.style.display = "none"; }, ms); }
  function hold(ms){ running = false; setTimeout(()=>{ if(!over){ running = true; last = performance.now(); } }, ms); }
  const fStep = () => turbo > 0 ? 120 : 190, gStep = () => scared > 0 ? 420 : Math.max(240, 330 - done*15);
  function moveFresca(){
    fr.px = fr.x; fr.py = fr.y;
    if(!wall(fr.x+fr.next[0], fr.y+fr.next[1])) fr.dir = fr.next;
    if(wall(fr.x+fr.dir[0], fr.y+fr.dir[1])) return;
    fr.x += fr.dir[0]; fr.y += fr.dir[1];
    const k = key(fr.x, fr.y);
    if(pellets.delete(k)) pts += 1;
    if(fish && fish.x===fr.x && fish.y===fr.y){ fish = null; pts += 5; say("¡Chao pescao!"); hud();
      msg(`<img src="${IMG}concurso/chaopescao.webp" alt="¡Chao pescao!" style="width:min(220px,55%)"><b style="font-size:26px">+5</b>`, 1300); hold(1300); }
    if(bonus && bonus.x===fr.x && bonus.y===fr.y){ const b = bonus.type; bonus = null; pts += 5;
      if(b === "bolt"){ turbo = 8000; toast = {t:"⚡ ¡Turbo!", until:performance.now()+1400}; }
      if(b === "star"){ shield = 8000; toast = {t:"⭐ ¡Escudo!", until:performance.now()+1400}; }
      if(b === "cherry"){ if(lives < 3){ lives++; toast = {t:"🍒 +1 ❤️", until:performance.now()+1400}; } else { pts += 10; toast = {t:"🍒 +10", until:performance.now()+1400}; } }
      hud(); }
    const t = toks.find(t=>t.x===fr.x && t.y===fr.y);
    if(t){
      if(t.w === want[idx]){ toks = toks.filter(o=>o!==t); idx++; pts += 5; slots(); hud();
        if(idx >= want.length){ done++; earned++; if(addStar()) sticker = true; if(clean){ earned++; if(addStar()) sticker = true; }
          pts += 20; hud(); say(sent[0].replace(/ ([.,?!])/g,"$1")); scared = 6000; ghosts.forEach(g=>g.dir = [-g.dir[0], -g.dir[1]]);
          msg(`<b>${esc(sent[0].replace(/ ([.,?!])/g,"$1"))}</b><span style="font-size:40px">${sent[1]}</span>`, 1700); hold(1700);
          if(done >= ROUND) return end();
          setTimeout(()=>{ if(!over){ newSentence(); if(done >= 2 && Math.random() < .5){ const c = shuffle(open.filter(([x,y])=>M[y][x]==="." && !toks.some(o=>o.x===x&&o.y===y)))[0]; fish = {x:c[0], y:c[1], ttl:60}; } } }, 900); }
      } else { clean = false; pts = Math.max(0, pts-2); slots(true); hud(); toast = {t:"✗ ¡Todavía no!", until:performance.now()+1300, bad:true}; }
    }
  }
  function moveGhost(g){
    g.px = g.x; g.py = g.y;
    if(g.wait > 0){ g.wait--; return; }
    const opts = DIRS.filter(d=>!wall(g.x+d[0], g.y+d[1]) && !(d[0]===-g.dir[0] && d[1]===-g.dir[1]));
    const cand = opts.length ? opts : DIRS.filter(d=>!wall(g.x+d[0], g.y+d[1]));
    const dist = d => Math.abs(g.x+d[0]-fr.x) + Math.abs(g.y+d[1]-fr.y);
    let d;
    if(scared > 0) d = cand.sort((a,b)=>dist(b)-dist(a))[0];
    else d = Math.random() < .6 ? cand.sort((a,b)=>dist(a)-dist(b))[0] : cand[Math.floor(Math.random()*cand.length)];
    g.dir = d; g.x += d[0]; g.y += d[1];
  }
  function collide(){
    for(const g of ghosts){
      const hit = (g.x===fr.x && g.y===fr.y) || (g.x===fr.px && g.y===fr.py && g.px===fr.x && g.py===fr.y);
      if(!hit) continue;
      if(scared <= 0 && shield > 0) continue;
      if(scared > 0){ pts += 20; hud(); const h = HOUSE[1] || HOUSE[0]; g.x = g.px = h[0]; g.y = g.py = h[1]; g.wait = 10; continue; }
      lives--; hud(); cv.classList.add("shake"); setTimeout(()=>cv.classList.remove("shake"), 400);
      if(lives <= 0){ hitUntil = performance.now() + 5000; return end(); }
      hitUntil = performance.now() + 1100; running = false;
      setTimeout(()=>{ if(over) return; resetPos(); hold(700); }, 1100); return;
    }
  }
  function tick(){
    clearTimeout(timer); if(over) return; if(!document.body.contains(cv)) return stop();
    const now = performance.now(), dt = Math.min(100, now - (last || now)); last = now;
    if(running && !paused){
      if(scared > 0) scared -= dt; if(turbo > 0) turbo -= dt; if(shield > 0) shield -= dt;
      if(bonus && (bonus.ttl -= dt) <= 0) bonus = null;
      if(!bonus && (bonusClock += dt) > (location.search.includes("aj-test") ? 3000 : 13000)){ bonusClock = 0;
        const types = lives < 3 ? ["cherry","bolt","star"] : ["bolt","star"], c = shuffle(open.filter(([x,y])=>M[y][x]==="." && Math.abs(x-fr.x)+Math.abs(y-fr.y) > 4 && !toks.some(o=>o.x===x&&o.y===y)))[0];
        if(c) bonus = {type: types[Math.floor(Math.random()*types.length)], x:c[0], y:c[1], ttl:10000}; }
      if(fish && --fish.ttl <= 0) fish = null;
      acc.f += dt; acc.g += dt;
      if(acc.f >= fStep()){ acc.f = 0; fr.t0 = now; moveFresca(); collide(); }
      if(running && acc.g >= gStep()){ acc.g = 0; ghosts.forEach(g=>{ g.t0 = now; moveGhost(g); }); collide(); }
    }
    timer = setTimeout(tick, 30);
  }
  function rr(x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
  const lerp = (e, step, now) => { const f = running && !paused && e.t0 ? Math.min(1, (now - e.t0)/step) : 1; return [(e.px + (e.x-e.px)*f + .5)*cell, (e.py + (e.y-e.py)*f + .5)*cell]; };
  function draw(now){
    ctx.fillStyle = TK("--arc-bg"); ctx.fillRect(0,0,C*cell,R*cell);
    ctx.strokeStyle = TK("--cyan"); ctx.lineWidth = 2.5; ctx.shadowColor = TK("--cyan"); ctx.shadowBlur = 8;
    for(let y=0;y<R;y++) for(let x=0;x<C;x++) if(M[y][x]==="#"){ rr(x*cell+3, y*cell+3, cell-6, cell-6, cell*.25); ctx.stroke(); }
    ctx.shadowBlur = 0;
    ctx.fillStyle = TK("--arc-pellet"); ctx.strokeStyle = TK("--ink"); ctx.lineWidth = 1.5; pellets.forEach(k=>{ const [x,y] = k.split(",").map(Number); ctx.beginPath(); ctx.arc(x*cell+cell/2, y*cell+cell/2, Math.max(2.5, cell*.1), 0, 7); ctx.fill(); ctx.stroke(); });
    if(fish) drawFish(ctx, fish.x*cell+cell/2, fish.y*cell+cell/2 + Math.sin(now/180)*2, cell);
    if(bonus && !(bonus.ttl < 2500 && Math.floor(now/180)%2)){ const s = cell*(1 + Math.sin(now/200)*.08), img = BON[bonus.type];
      if(ok(img)) ctx.drawImage(img, bonus.x*cell+cell/2-s/2, bonus.y*cell+cell/2-s/2, s, s); }
    const fs = TFS;
    ctx.font = `900 ${fs}px Nunito, system-ui, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    toks.forEach(t=>{ const w = ctx.measureText(t.w).width + 12, cx = t.x*cell+cell/2, cy = t.y*cell+cell/2;
      rr(cx-w/2, cy-Math.min(fs*.8, cell*.42), w, Math.min(fs*1.6, cell*.84), fs*.6); ctx.fillStyle = TK("--white"); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = TK("--lime"); ctx.shadowColor = TK("--lime"); ctx.shadowBlur = 10; ctx.stroke(); ctx.shadowBlur = 0;
      ctx.fillStyle = TK("--ink"); ctx.fillText(t.w, cx, cy+1); });
    ghosts.forEach((g,i)=>{ const [x,y] = lerp(g, gStep(), now), s = cell*1.15, bob = Math.sin(now/220 + i)*cell*.05;
      const img = scared > 0 && !(scared < 1500 && Math.floor(now/150)%2) ? SCARED : g.img[Math.floor(now/400 + i)%2];
      ctx.save(); ctx.translate(x, y + bob); if(scared <= 0 && g.dir[0] < 0) ctx.scale(-1, 1);
      if(ok(img)) ctx.drawImage(img, -s/2, -s/2, s, s); else { ctx.beginPath(); ctx.arc(0,0,s/2.4,0,7); ctx.fillStyle="#ff9d2e"; ctx.fill(); }
      ctx.restore(); });
    const [fx, fy] = lerp(fr, fStep(), now), fsz = cell*1.25, moving = running && !paused && (fr.dir[0] || fr.dir[1]);
    const fimg = now < hitUntil ? FS.hit : (moving && Math.floor(now/(turbo > 0 ? 90 : 140))%2 ? FS.o : (scared > 0 || shield > 0 ? FS.power : FS.a));
    ctx.save(); ctx.translate(fx, fy); if(fr.dir[0] < 0 && now >= hitUntil) ctx.scale(-1, 1);
    ctx.shadowColor = shield > 0 ? TK("--pink") : turbo > 0 ? TK("--cyan") : scared > 0 ? TK("--lime") : TK("--pink"); ctx.shadowBlur = shield > 0 || turbo > 0 || scared > 0 ? 24 : 12;
    if(shield > 0 && !(shield < 1500 && Math.floor(now/150)%2)){ ctx.strokeStyle = TK("--pink"); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, fsz*.58, 0, 7); ctx.stroke(); }
    if(ok(fimg)) ctx.drawImage(fimg, -fsz/2, -fsz/2, fsz, fsz); else { ctx.beginPath(); ctx.arc(0,0,fsz/2.4,0,7); ctx.fillStyle="#ff2f5a"; ctx.fill(); }
    ctx.restore();
    if(toast && now < toast.until){ const a = Math.min(1, (toast.until - now)/400); ctx.globalAlpha = a; ctx.font = `900 ${Math.round(cell*.9)}px Nunito, system-ui, sans-serif`;
      const tw = ctx.measureText(toast.t).width, tx = Math.max(tw/2+4, Math.min(C*cell - tw/2 - 4, fx)), ty = Math.max(cell*.6, fy - cell*(1.1 + (1-a)*.6));
      ctx.lineWidth = 6; ctx.strokeStyle = TK("--ink"); ctx.strokeText(toast.t, tx, ty); ctx.fillStyle = toast.bad ? TK("--error-text") : TK("--lime"); ctx.fillText(toast.t, tx, ty); ctx.globalAlpha = 1; }
  }
  function frame(now){ if(!document.body.contains(cv)) return stop(); draw(now); requestAnimationFrame(frame); }
  function turn(d){ const m = D[d]; if(!m || over) return; fr.next = m; if(!fr.dir[0] && !fr.dir[1] && !wall(fr.x+m[0], fr.y+m[1])) fr.dir = m;
    if(paused){ paused = false; running = true; last = performance.now(); document.getElementById("smsg").style.display = "none"; } }
  const KEYS = {ArrowUp:"u", ArrowDown:"d", ArrowLeft:"l", ArrowRight:"r", w:"u", s:"d", a:"l", d:"r", W:"u", S:"d", A:"l", D:"r"};
  const onKey = e => { if(!document.body.contains(cv)) return document.removeEventListener("keydown", onKey); const d = KEYS[e.key]; if(d){ e.preventDefault(); turn(d); } };
  document.addEventListener("keydown", onKey);
  let t0 = null;
  cv.addEventListener("touchstart", e=>{ t0 = [e.touches[0].clientX, e.touches[0].clientY]; }, {passive:true});
  cv.addEventListener("touchmove", e=>e.preventDefault(), {passive:false});
  cv.addEventListener("touchend", e=>{ if(!t0) return; const dx = e.changedTouches[0].clientX - t0[0], dy = e.changedTouches[0].clientY - t0[1]; t0 = null;
    if(Math.max(Math.abs(dx), Math.abs(dy)) < 18) return; turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "r" : "l") : (dy > 0 ? "d" : "u")); });
  app.querySelectorAll(".snkpad button").forEach(b=>b.onpointerdown = e=>{ e.preventDefault(); turn(b.dataset.d); });
  const onVis = () => { if(document.hidden && !over && !paused){ paused = true; msg(AR.start, 0); } };
  document.addEventListener("visibilitychange", onVis);
  function stop(){ over = true; clearTimeout(timer); document.removeEventListener("keydown", onKey); document.removeEventListener("visibilitychange", onVis); }
  function end(){
    stop(); const rec = pts > (state.arc.best.pac || 0); if(rec && state.arc.best.pac) state.arc.beats = (state.arc.beats||0) + 1; if(rec){ state.arc.best.pac = pts; save(); }
    setTimeout(()=>finish(comecocos, earned, sticker, 0, arcade, rec ? `${UI("trophy","🏆")} ${AR.newBest} ${pts}` : `${UI("trophy","🏆")} ${pts} · ${AR.best}: ${state.arc.best.pac}`), 1500);
  }
  document.getElementById("back").onclick = ()=>{ stop(); try{ speechSynthesis.cancel(); }catch(e){} arcade(); };
  if(location.search.includes("aj-test")) window.__pac = ()=>({bonus, turbo, shield, fr:[fr.x,fr.y], dir:fr.dir, toks:toks.map(t=>[t.w,t.x,t.y,t.k]), want:want[idx], ghosts:ghosts.map(g=>[g.x,g.y]), scared, over, running, paused, M, done, lives});
  resetPos(); newSentence(); hud(); tick(); requestAnimationFrame(frame);
}


/* 🧱 Bloques: cae un sustantivo sin artículo; el alumno lo lleva a la columna el / la / los / las.
   Acierto: el bloque desaparece. Fallo: se queda apilado y la palabra vuelve más tarde. */
function bloques(){ document.body.classList.add("arc"); markMode("arc-blq"); curGame = null;
  const ART = ["el","la","los","las"], RX = /^(el|la|los|las)\s+(.+)$/i;
  const nouns = list => { const seen = {}; return list.map(it=>{ const m = String(it[0]).match(RX); return m && !seen[it[0]] && (seen[it[0]]=1) ? {art:m[1].toLowerCase(), w:m[2], it} : null; }).filter(Boolean); };
  let pool = nouns(arcPool()), few = false;
  if(pool.length < 6){ few = true; pool = nouns(groupUnits().flatMap(id=>Object.values(window.UNITS[id].topics).flatMap(t=>t.items))); }
  if(pool.length < 4) return arcade();
  const ROUND = 15, ROWS = 6, PIECE = `${IMG}fresca/arcade/bloques/barra.webp`, HEAD = `${IMG}fresca/arcade/bloques/cuadrado.webp`;
  app.innerHTML = `
  <div class="topbar"><button class="back" id="back">← ${AR.title}</button><div class="bar"><i style="width:0%"></i></div>${starsHTML()}</div>
  <div class="snkhud"><div class="snkq"><b id="sq"></b><span id="spic" class="blqpic"></span>${canSpeak?`<button class="snksay" id="ssay" aria-label="🔊">${UI("sound","🔊")}</button>`:""}</div>
    <div class="snkst"><span id="slives"></span><span>${UI("trophy","🏆")} <b id="spts">0</b></span></div></div>
  ${few?`<p class="note" style="text-align:center">${AR.blqFew}</p>`:""}
  <div class="blqboard" id="bb"><div class="blqcols">${ART.map((a,i)=>`<div class="blqcol" data-c="${i}"><div class="blqstack"></div><div class="blqhead"><img src="${HEAD}" alt=""><b>${a}</b></div></div>`).join("")}</div>
    <div class="blqfall" id="bf"><img src="${PIECE}" alt=""><b></b></div>
    <div class="snkmsg" id="smsg" style="pointer-events:auto;cursor:pointer">▶ ${AR.tapStart}</div></div>
  <div class="snkpad blqpad"><button data-d="l">◀</button><button data-d="d">▼</button><button data-d="r">▶</button></div>
  <p class="note" style="text-align:center">${AR.blqHow}</p>`;
  const board = document.getElementById("bb"), fall = document.getElementById("bf"), cols = [...app.querySelectorAll(".blqcol")];
  const stacks = [0,0,0,0];
  let cur = null, col = 1, y = 0, pts = 0, done = 0, earned = 0, sticker = false, over = false, started = false, fast = false, last = 0, raf = 0, holdUntil = 0, missQ = [], deck = shuffle(pool.slice());
  const rowH = () => (board.clientHeight - cols[0].querySelector(".blqhead").offsetHeight) / ROWS;
  const fallMs = () => Math.max(3800, 7500 - done*220);
  function hud(){ document.getElementById("slives").innerHTML = ""; document.getElementById("spts").textContent = pts;
    const b = app.querySelector(".bar i"); if(b) b.style.width = Math.round(done/ROUND*100)+"%"; }
  function msg(html, ms){ const m = document.getElementById("smsg"); m.innerHTML = html; m.style.pointerEvents = "none"; m.style.display = "flex"; if(ms) setTimeout(()=>{ if(!over) m.style.display = "none"; }, ms); }
  function place(){ fall.style.left = `calc(${col*25}% + 1.5%)`; fall.style.top = y + "px"; }
  function next(){
    if(done >= ROUND) return end();
    cur = missQ.length && missQ[0].due <= done ? missQ.shift().n : (deck.length ? deck.pop() : (deck = shuffle(pool.slice())).pop());
    col = 1 + Math.floor(Math.random()*2); y = 0; fast = false;
    fall.querySelector("b").textContent = cur.w; fall.style.display = "block";
    document.getElementById("sq").textContent = cur.w;
    document.getElementById("spic").innerHTML = typeof cur.it[1]==="string" ? cur.it[1] : (cur.it[1] && cur.it[1].t ? esc(tr(cur.it[1].t)) : "");
    say(cur.w); place();
  }
  function land(){
    const ok = ART[col] === cur.art; fall.style.display = "none"; done++;
    say(cur.art + " " + cur.w);
    if(ok){ pts += 10; earned++; if(addStar()) sticker = true; cols[col].classList.add("flash"); setTimeout(()=>cols[col].classList.remove("flash"), 400); }
    else { stacks[col]++; const d = document.createElement("div"); d.className = "blqdead"; d.innerHTML = `<img src="${PIECE}" alt=""><b>${esc(cur.w)}</b>`; cols[col].querySelector(".blqstack").appendChild(d);
      missQ.push({n:cur, due:done+3}); board.classList.add("shake"); setTimeout(()=>board.classList.remove("shake"), 400);
      msg(`<small>${AR.blqWrong}</small><b>${esc(cur.art)} ${esc(cur.w)}</b>`, 1500); holdUntil = performance.now() + 1500;
      if(stacks[col] >= ROWS - 1){ hud(); return end(); } }
    hud(); cur = null; setTimeout(()=>{ if(!over) next(); }, ok ? 300 : 1500);
  }
  function frame(now){
    if(over || !document.body.contains(board)) return stop();
    const dt = last ? Math.min(60, now - last) : 0; last = now;
    if(started && cur && now >= holdUntil){
      const floor = board.clientHeight - cols[0].querySelector(".blqhead").offsetHeight - stacks[col]*rowH() - fall.offsetHeight;
      y += dt * (board.clientHeight / fallMs()) * (fast ? 8 : 1);
      if(y >= floor){ y = floor; place(); land(); } else place();
    }
    raf = requestAnimationFrame(frame);
  }
  function move(d){ if(!cur || over) return; if(d==="l" && col>0) col--; if(d==="r" && col<3) col++; if(d==="d") fast = true; place(); }
  const onKey = e => { if(!document.body.contains(board)) return stop();
    const k = {ArrowLeft:"l", ArrowRight:"r", ArrowDown:"d", a:"l", d:"r", s:"d", A:"l", D:"r", S:"d", " ":"d"}[e.key]; if(k){ e.preventDefault(); move(k); } };
  document.addEventListener("keydown", onKey);
  cols.forEach((c,i)=>c.onpointerdown = e=>{ if(!cur || !started) return; e.preventDefault(); col = i; fast = true; place(); });
  app.querySelectorAll(".snkpad button").forEach(b=>b.onpointerdown = e=>{ e.preventDefault(); move(b.dataset.d); });
  function stop(){ over = true; cancelAnimationFrame(raf); document.removeEventListener("keydown", onKey); }
  function end(){ if(over) return; stop(); fall.style.display = "none";
    const rec = pts > (state.arc.best.blq || 0); if(rec && state.arc.best.blq) state.arc.beats = (state.arc.beats||0) + 1; if(rec){ state.arc.best.blq = pts; save(); }
    setTimeout(()=>finish(bloques, earned, sticker, 0, arcade, rec ? `${UI("trophy","🏆")} ${AR.newBest} ${pts}` : `${UI("trophy","🏆")} ${pts} · ${AR.best}: ${state.arc.best.blq}`), 1300); }
  const startBtn = document.getElementById("smsg");
  startBtn.onclick = ()=>{ startBtn.style.display = "none"; startBtn.onclick = null; started = true; next(); };
  const sb = document.getElementById("ssay"); if(sb) sb.onclick = ()=>{ if(cur) say(cur.w); sb.blur(); };
  document.getElementById("back").onclick = ()=>{ stop(); try{ speechSynthesis.cancel(); }catch(e){} arcade(); };
  if(location.search.includes("aj-test")) window.__blq = ()=>({cur: cur && {art:cur.art, w:cur.w}, col, over, done, stacks:stacks.slice()});
  hud(); raf = requestAnimationFrame(frame);
}

/* selector de idioma: guarda la elección y recarga en la misma pantalla (el progreso ya está guardado) */
app.addEventListener("click", e=>{ const b = e.target.closest(".fr-lang button"); if(b && b.dataset.lang !== L){ window.AJLang.set(b.dataset.lang); location.reload(); } });

/* ---------- routing: #unit-id opens a unit directly (good for QR codes) ---------- */
function route(){
  document.body.classList.remove("fr","amb-noche");
  const [id, tp, gm] = decodeURIComponent(location.hash.slice(1)).split("/");
  if(id==="mover"){ moveScreen(); window.scrollTo(0,0); return; }
  if(id==="album"){ U=null; album(); window.scrollTo(0,0); return; }
  if(id==="arcade"){ arcade(); window.scrollTo(0,0); return; }
  if(id && window.UNITS[id] && G.units.includes(id)){ U = window.UNITS[id];
    if(tp && U.topics[tp]){ state.topics[U.id] = tp; save(); }
    if(!U.topics[state.topics[U.id]]) state.topics[U.id] = Object.keys(U.topics)[0];
    const act = gm && ACTS.find(a=>a.id===gm && (!a.need || (U[a.need] && U[a.need].length >= (a.min||1))));
    if(act && GAMES[gm]){ GAMES[gm](); window.scrollTo(0,0); return; }
    unitMenu(); }
  else home();
  window.scrollTo(0,0);
}
window.addEventListener("hashchange", route);
route();
if(location.search.includes("aj-test")) window.__aj={addStar:()=>addStar(), finish:(...a)=>finish(...a)};
})();
