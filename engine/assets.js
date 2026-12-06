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
  /* Álbum: una pegatina cada 10 estrellas. Colección «pegatinas normales» de la dirección artística (dic 2026): 10 grupos × 6 */
  album: Array.from({length:60}, (_,i)=>`fresca/album/album_${String(i+1).padStart(2,"0")}.webp`),
  albumGroups: ["La pandilla Fresca","¡Qué cara!","¡Con las manos!","Cosas bonitas","¡Lo has conseguido!","¡A comer!","¡De aventura!","Música y ritmo","Deportes","¡Qué locura!"],
  /* Logros (medallas). PROVISIONAL: emojis */
  achievements: { primera:"🎮", perfecto:"💯", cien:"⭐", deletreo:"🔤", detective:"🔐", poliglota:"🌍", racha:"🔥", llave:"🗝️", oro:"🥇" }
};
