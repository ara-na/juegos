/* =====================================================================
   FRESCA · registro de recursos gráficos (fuente única)
   ---------------------------------------------------------------------
   Cada "hueco" visual de la web apunta aquí. Hoy muchos huecos usan un
   emoji PROVISIONAL. Cuando la dirección artística entregue el recurso
   definitivo, basta con cambiar el valor por la ruta de la imagen
   (relativa a img/), p. ej. "fresca/album/01.webp": el motor la mostrará
   como imagen en lugar del emoji. No inventar recursos: ver
   FRESCA_STYLE_GUIDE.md y design/ASSETS.md (lista de lo que falta).
   ===================================================================== */
window.FRESCA_ASSETS = {
  /* Álbum: una pegatina cada 10 estrellas. Colección «pegatinas normales» de la dirección artística (dic 2026).
     Orden = orden de desbloqueo. albumGroups: [título de sección, número de pegatinas] */
  album: Array.from({length:67}, (_,i)=>`fresca/album/album_${String(i+1).padStart(2,"0")}.webp`),
  albumGroups: [["La pandilla Fresca", 7], ["¡Qué cara!", 6], ["¡Con las manos!", 6], ["Cosas bonitas", 6], ["¡Lo has conseguido!", 7], ["¡A comer!", 8], ["¡De aventura!", 6], ["Música y ritmo", 7], ["Deportes", 6], ["¡Qué locura!", 8]],
  /* Logros (medallas). PROVISIONAL: emojis */
  achievements: { primera:"🎮", perfecto:"💯", cien:"⭐", deletreo:"🔤", detective:"🔐", poliglota:"🌍", racha:"🔥", llave:"🗝️", oro:"🥇" }
};
