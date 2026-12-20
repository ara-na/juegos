/* =====================================================================
   EL ÁRBOL DE FRESCA · Navidad 2026 · ajustes
   ---------------------------------------------------------------------
   ESTE ES EL ÚNICO AJUSTE PARA QUITAR EL ÁRBOL:  activo: false
   Con activo:false la portada vuelve a ser la de siempre y no se carga
   nada más (ni Firebase ni estilos del árbol).
   Archivo clásico (no módulo) para que la portada sepa antes de pintarse
   si tiene que mostrar el árbol.
   ===================================================================== */
window.ARBOL = {
  activo: true,

  /* Solo en la web de clase (ara-na.github.io). La web pública copia este
     repositorio a diario: con true, allí no aparece el árbol.
     Decidido por Ara (19/12/2026): el árbol NO sale en la web pública. */
  soloWebDeClase: true,

  /* Apertura: 14/01/2027 a las 00:00 en Suecia (= 13/01 23:00 UTC).
     Tiene que coincidir con OPEN en live/database.rules.json. */
  apertura: Date.UTC(2027, 0, 13, 23, 0, 0),   // 1799881200000

  /* Último día: 15/01/2027. Desde el 16/01 a las 00:00 (Suecia) la portada
     vuelve sola a la normal. Los regalos se quedan guardados en Firebase.
     Para el año que viene: cambiar ruta (arbol/2027), apertura, hasta y
     las fechas de las reglas de Firebase. */
  hasta: Date.UTC(2027, 0, 15, 23, 0, 0),

  /* Recursos de los juegos navideños (navidad/). Vacío = hueco marcado. */
  juegos: {
    uva: "img/fresca/navidad/uva.webp",
    uvaComida: "img/fresca/navidad/uva_mordida.webp",
    reloj: "img/fresca/navidad/reloj_puerta_del_sol.webp",
    reverso: "img/fresca/navidad/reverso.webp",   // reverso de las cartas de la memoria
    papel: "img/fresca/navidad/papel_carta.webp",   // ya lleva impreso «Queridos Reyes Magos:»
    reyes: "img/pegatinas/navidad/14.webp",   // pegatina «los Reyes Magos» (si faltan los tres de abajo)
    melchor: "img/fresca/navidad/rey_melchor.webp", gaspar: "img/fresca/navidad/rey_gaspar.webp", baltasar: "img/fresca/navidad/rey_baltasar.webp"
  },

  maxPorDispositivo: 3,   // guardado solo en el navegador
  topeTotal: 600,         // tiene que coincidir con las reglas de Firebase
  ruta: "arbol/2026",     // nodo de la base de datos

  /* Recursos de Ara (FRESCA_STYLE_GUIDE.md). Mientras la ruta esté vacía
     se muestra un hueco marcado con el nombre del recurso que falta. */
  recursos: {
    fondoEscritorio: "img/fresca/navidad/fondo_escritorio.webp",   // 1920 × 1080, sin árbol
    fondoMovil: "img/fresca/navidad/fondo_movil.webp",        // 1080 × 1920, sin árbol
    arbol: "img/fresca/navidad/arbol.webp",
    estrella: "img/fresca/navidad/estrella.webp",
    titulo: "img/fresca/navidad/titulo.webp",
    fresca: "img/fresca/navidad/fresca_navidad.webp",            // Fresca en pose navideña
    cartelApertura: "",    // opcional: «¡Se abren el 14 de enero!»
    gracias: "img/fresca/personajes/fresca_celebra.webp",  // opcional; mientras tanto, una existente
    /* Amigos de Fresca alrededor del árbol (solo escritorio). Hoja completa en img/fresca/navidad/amigo_1…8 */
    amigos: ["img/fresca/navidad/amigo_3.webp", "img/fresca/navidad/amigo_4_sin_piernas.webp", "img/fresca/navidad/amigo_7.webp"],  // Banana, Piña (asoma detrás del arbusto), Manzana
    arbusto: "img/fresca/navidad/arbusto_derecha.webp",  // recorte del fondo de escritorio: tapa a Piña
    /* Un envoltorio por línea: cerrado y abierto. Entre 6 y 8. */
    envoltorios: [
      { cerrado: "img/fresca/navidad/regalo_1.webp", abierto: "img/fresca/navidad/regalo_1_abierto.webp" },
      { cerrado: "img/fresca/navidad/regalo_2.webp", abierto: "img/fresca/navidad/regalo_2_abierto.webp" },
      { cerrado: "img/fresca/navidad/regalo_3.webp", abierto: "img/fresca/navidad/regalo_3_abierto.webp" },
      { cerrado: "img/fresca/navidad/regalo_4.webp", abierto: "img/fresca/navidad/regalo_4_abierto.webp" },
      { cerrado: "img/fresca/navidad/regalo_5.webp", abierto: "img/fresca/navidad/regalo_5_abierto.webp" },
      { cerrado: "img/fresca/navidad/regalo_6.webp", abierto: "img/fresca/navidad/regalo_6_abierto.webp" },
      { cerrado: "img/fresca/navidad/regalo_7.webp", abierto: "img/fresca/navidad/regalo_7_abierto.webp" },
      { cerrado: "img/fresca/navidad/regalo_8.webp", abierto: "img/fresca/navidad/regalo_8_abierto.webp" }
    ]
  },

  /* Frases cerradas (A1). Aprobadas por Ara el 19/12/2026.
     En la base de datos solo se guarda el número (1–12): no cambiar el
     orden una vez abierto el envío; para quitar una, ponerla en null. */
  frases: [
    { es: "¡Feliz Navidad!", sv: "God jul!", en: "Merry Christmas!" },
    { es: "¡Felices fiestas!", sv: "Trevliga helger!", en: "Happy holidays!" },
    { es: "¡Feliz Año Nuevo!", sv: "Gott nytt år!", en: "Happy New Year!" },
    { es: "¡Que los Reyes Magos te traigan muchos regalos!", sv: "Hoppas att de tre vise männen ger dig massor av julklappar!", en: "May the Three Kings bring you lots of presents!" },
    { es: "Te deseo mucha suerte en 2027.", sv: "Jag önskar dig lycka till under 2027.", en: "I wish you lots of luck in 2027." },
    { es: "¡Eres genial!", sv: "Du är grym!", en: "You're awesome!" },
    { es: "¡Gracias por ser mi compañero/a!", sv: "Tack för att du är min klasskompis!", en: "Thanks for being my classmate!" },
    { es: "¡Qué guay es esta clase!", sv: "Den här klassen är så cool!", en: "This class is so cool!" },
    { es: "¡Nos vemos en enero!", sv: "Vi ses i januari!", en: "See you in January!" },
    { es: "¡A descansar y a comer turrón!", sv: "Nu vilar vi och äter turrón!", en: "Time to rest and eat turrón!" },
    { es: "¡Vamos! ¡Tú puedes!", sv: "Kom igen! Du klarar det!", en: "Come on! You can do it!" },
    { es: "¡Chao pescao!", sv: "Hej då! (ordagrant: ”hej då, fisk”)", en: "Bye-bye! (literally “bye, fish”)" }
  ]
};
