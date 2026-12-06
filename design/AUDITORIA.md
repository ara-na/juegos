# Auditoría visual · ¡A jugar! (6/12/2026)

Estado de la web antes de incorporar el sistema visual de Fresca. Esta auditoría no ha cambiado nada visualmente: lo he comprobado con capturas antes y después en 12 páginas, en ordenador y en móvil.

## 1. Resumen
La web combina tres tipos de material visual:
1. **Ilustraciones entregadas por Ara o por alumnos** (personajes, pegatinas, logos, sprites). Tienen buena calidad y son coherentes entre sí.
2. **Emojis usados como ilustración.** Aparecen en recompensas clave (álbum, logros), en la interfaz y en el vocabulario.
3. **Elementos visuales improvisados en código** durante el desarrollo: el estilo arcade oscuro con brillos neón, las medallas dibujadas con CSS, el topo y la serpiente dibujados por programa y varios degradados.

Hay que revisar los tipos 2 y 3. Hay también dos lenguajes visuales mezclados: el estilo «pegatina sobre papel claro» del resto de la web y el estilo «neón sobre fondo oscuro» del arcade.

## 2. Color
- Hay **7 colores de marca** definidos, pero en el código aparecían **73 valores distintos**.
- Ya están todos centralizados en `engine/tokens.css`, con sus valores actuales. En `games.css` ya no queda ningún color escrito a mano.
- Valores **improvisados** que habría que aprobar o eliminar:
  - Paleta oscura del arcade: `#120a2e`, `#2a1766`, `#1b1140`, `#21164d`, `#0b0620`, `#cfc8ff`, `#5a4c99`, `#ffe81c`.
  - Dorados de medallas: `#fff6b0` → `#b37a00`.
  - Arcoíris de la insignia PRO.
  - Verde «terminal» de la Misión PRO (`#39ff88`, `#203a2a`).
  - Grises sueltos.
- Los colores del vocabulario (`engine/base.js`, «rojo», «azul»…) son **contenido didáctico**: hay que mantenerlos fieles al color que nombran.

## 3. Tipografía
- Hay dos familias, usadas de forma coherente: **Luckiest Guy** (rótulos) y **Nunito** (texto), las dos cargadas desde Google Fonts en todas las páginas.
- Pendiente de decidir: si se aprueban y si conviene servirlas desde la propia web (privacidad y funcionamiento sin conexión).

## 4. Contornos, sombras y efectos
- Hay un estilo base coherente con las pegatinas: contorno negro de 4 px y sombra desplazada sin desenfoque.
- Hay unas **130 sombras o brillos**. Las sombras duras son del estilo base. Los **brillos neón** del arcade (paredes cian, marcos rosas, halos) son **improvisados**.
- **5 degradados**, todos improvisados:
  - Fondo del arcade.
  - Tablero de la lluvia.
  - Medalla de oro.
  - Legendarias.
  - Insignia PRO.
- Fondo general con rayas diagonales lima: está desde el principio, pero está pendiente de aprobar.

## 5. Ilustraciones y recursos
| Grupo | Cantidad | Origen | Estado |
|---|---|---|---|
| Fresca + 7 personajes (`img/pj/`) | 24 archivos | Ara (Fresca, diseño de Elliot) | ✅ válido |
| Expresiones sueltas (¡Vamos!, Planazo…) | 7 | Ara | ✅ |
| Colecciones Latina, Navidad, Frases | 66 | Ara (recortadas de sus hojas) | ✅ |
| Concurso de alumnos | 4 | Sri, Elliot, Sila, Ben | ✅ con autor |
| Logos arcade | 6 | Ara | ✅ |
| Sprites Fresca Arcade | 38 | Ara (recortados de su hoja) | ✅ |
| **Topo del caza topos** | 1 SVG | dibujado en código | ⚠️ improvisado |
| **Cuerpo de la serpiente** | canvas | dibujado en código (colores de la pegatina de Ben) | ⚠️ improvisado |
| **Gotas de la lluvia, tablero, suelo** | CSS | código | ⚠️ improvisado |
| **Tablero, paredes y escalera del arcade** | canvas/CSS | código | ⚠️ improvisado |
| **Medallas de oro, legendarias, PRO** | CSS | código | ⚠️ improvisado |
| Diploma y página Misión PRO | HTML/CSS | código | ⚠️ improvisado |

## 6. Emojis usados como ilustración
| Dónde | Cantidad | Importancia |
|---|---|---|
| ~~Álbum de pegatinas~~ | ~~30~~ | ✅ sustituido el 6/12 por las pegatinas de la dirección artística |
| **Logros** | 9 | 🔴 alta |
| Medalla de oro (emoji del tema dentro) | 12 temas | 🟠 |
| Iconos de temas y apartados | ~45 | 🟠 |
| Interfaz: ⭐ estrellas, ❤️ vidas, 🏆 récord, 🔊, 🔒, ✨, 📒… | ~30 tipos | 🟠 |
| Pez sorpresa en los juegos (🐟) | 4 juegos | 🟡 (el «¡Chao pescao!» ya usa la pegatina de Ben) |
| Pistas de la escalera y del comecocos | ~50 | 🟡 contenido |
| **Dibujos del vocabulario** | 238 de 456 elementos (12 temas) | 🟡 contenido didáctico: decisión de dirección |
| Categorías de «Mira y piensa» | 6 | 🟡 |

## 7. Páginas con estilos propios
Todas las páginas cargan `engine/games.css` (y, con ella, `tokens.css`), pero estas tienen además estilos propios escritos dentro del HTML, que habrá que pasar a tokens al aplicar el manual:
- `verbos/` (escape room)
- `reto/`
- `english-basics/`
- `watch/`
- `pro/`
- `cartas/imprimir.html`
- `live/`
- portada `index.html`

## 8. Estructura técnica preparada (sin cambios visuales)
- `FRESCA_STYLE_GUIDE.md`: esqueleto del manual, con reglas y secciones pendientes.
- `engine/tokens.css`: todos los valores visuales en un único sitio, marcados como provisionales o improvisados.
- `engine/games.css`: ya usa solo tokens (0 colores escritos a mano).
- Juegos dibujados con código (serpiente, comecocos): leen sus colores de `tokens.css`.
- `engine/assets.js`: registro de huecos (álbum y logros). Para cambiar un emoji por la imagen definitiva basta con poner la ruta; el motor ya sabe mostrarla.
- `design/ASSETS.md`: inventario y lista de recursos que faltan.
- `img/fresca/`: carpeta preparada para recibir los recursos definitivos.

## 9. Decisiones que necesito de la dirección artística
1. Paleta definitiva y si el arcade mantiene un estilo oscuro propio.
2. ¿Se mantienen los brillos neón y los degradados, o se eliminan?
3. ¿Los dibujos del vocabulario siguen siendo emojis (apoyo didáctico) o se ilustran?
4. ¿La iconografía de interfaz (estrellas, vidas, sonido…) será propia o se mantienen emojis?
5. Diseño de las recompensas: álbum, logros, oro, legendarias, PRO.
