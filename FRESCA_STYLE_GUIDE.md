# FRESCA_STYLE_GUIDE.md
**Manual de identidad visual de Fresca · ¡A jugar!**

> Referencia obligatoria para cualquier cambio visual en la web.
> La dirección artística la hace Ara, que desarrolla los recursos fuera de la web. La implementación técnica integra fielmente lo que este manual define.
> **Estado:** esqueleto preparado el 6/12/2026. Las secciones marcadas con ⏳ esperan la definición de la dirección artística. Los valores que aparecen como «actual» son los que hay hoy en la web y **no están aprobados**.

---

## 0. Reglas de trabajo (vinculantes)

1. La implementación técnica **no inventa** estilos de ilustración, pegatinas, personajes ni medallas.
2. **No se sustituyen** ilustraciones existentes por emojis, iconos genéricos, gráficos vectoriales ni imágenes generadas automáticamente.
3. **No se improvisan** colores, efectos, sombras, degradados ni adornos. Todo valor visual sale de `engine/tokens.css`, y todo valor de `tokens.css` tiene que estar en este manual.
4. **No se modifica** la identidad de los personajes entregados: proporciones, colores, expresiones y accesorios se respetan.
5. Las medallas, recompensas y pegatinas **solo se rediseñan** a partir de las referencias visuales entregadas.
6. Si falta un recurso, **no se crea un sustituto**: se apunta en `design/ASSETS.md` como «falta» y se pide a la dirección artística.
7. Un recurso solo se integra cuando cumple las especificaciones de entrega (sección 9).

---

## 1. Esencia de la marca ⏳
- Personalidad de Fresca:
- Tono visual (tres palabras):
- Qué NO es Fresca:
- Créditos: Fresca está basada en un diseño de **Elliot** (alumno), y su crédito aparece en la web.

## 2. Paleta de color ⏳
Cada color aprobado tendrá nombre, valor y uso. La implementación lo traslada a `engine/tokens.css`.

| Token | Valor actual (provisional) | Uso actual | Aprobado |
|---|---|---|---|
| `--lime` | `#e4f21c` | acentos, estrellas, botones | ⏳ |
| `--pink` | `#ff2fa0` | títulos, acentos, marcos arcade | ⏳ |
| `--cyan` | `#33d4f2` | acentos, paredes arcade | ⏳ |
| `--purple` | `#9b3cf0` | botones de juego | ⏳ |
| `--red` | `#ff5236` | errores, botones | ⏳ |
| `--orange` | `#ff9a1f` | botones | ⏳ |
| `--green` | `#22c56b` | aciertos | ⏳ |
| `--ink` | `#141414` | contornos y texto | ⏳ |
| `--paper` | `#fbfbe9` | fondo general | ⏳ |
| Arcade (`--arc-*`) | morados oscuros | fondo y tableros arcade | ⏳ **improvisado** |
| Recompensas (`--gold-*`, `--pro-*`) | dorados, arcoíris | medallas CSS | ⏳ **improvisado** |

Excepción de contenido: los colores del vocabulario («rojo», «azul»…) son contenido didáctico, no marca, y se definen en `engine/base.js`.

## 3. Tipografía ⏳
| Rol | Actual (provisional) | Aprobado |
|---|---|---|
| Rótulos y títulos | Luckiest Guy (Google Fonts) | ⏳ |
| Texto y botones | Nunito 600/800/900 (Google Fonts) | ⏳ |
- Tamaños mínimos y jerarquía: ⏳
- ¿Se sirven las fuentes desde la propia web en lugar de Google? ⏳

## 4. Contornos, sombras, formas y efectos ⏳
- Contorno: actual `4px` sólido `--ink`.
- Sombra: actual desplazada `5px 5px 0 --ink` (sin desenfoque).
- Radio: actual `22px`.
- Brillos neón (glow) del arcade: **improvisados**, pendientes de aprobar o eliminar.
- Degradados: hay 5 en la web, todos **improvisados**, pendientes de aprobar o eliminar.
- Animaciones permitidas: ⏳

## 5. Personajes ⏳
Para cada personaje: ficha, proporciones, colores, expresiones permitidas y poses entregadas.
- Fresca (protagonista)
- Arándano · Banana · Coco · Durián · Manzana · Pera · Piña
- Sprites arcade entregados: `img/arcade/pac/` (boca cerrada/abierta, golpeado, power-up, derrota).
- Normas de uso: tamaño mínimo, orientación (¿se puede voltear horizontalmente?), fondo.

## 6. Pegatinas y colecciones ⏳
- Estilo de pegatina: borde blanco, contorno negro, rotulación.
- Colecciones existentes: Latina (28), Navidad (15), Frases (23), y las expresiones sueltas (¡Vamos!, Planazo, ¡Qué fuerte!, Todo bien, ¡Hola!, ¡Chao pescao!).
- Pegatinas del concurso de alumnos: siempre con el nombre del autor.

## 7. Recompensas y medallas ⏳
Pendientes de diseño, hoy son provisionales:
- ✅ Álbum: «pegatinas normales» de la dirección artística, 67 en 10 secciones (`img/fresca/album/`). Una cada 10 ⭐. Orden y secciones en `engine/assets.js`.
- ✅ 13 medallas de logros (`img/fresca/logros/`), compartidas por grupos y Studion.
- ✅ Medalla dorada de tema: imagen única con cinta vacía; el nombre del tema se escribe encima (tipografía de rótulos, blanco con contorno tinta).
- ✅ Legendarias: marco dorado de la dirección artística con el personaje en la ventana y su nombre en la cartela.
- ✅ Insignia PRO.
- ✅ 6 doradas legendarias: Récord superado (Arcade ×5), Fiel a Fresca (15 días), 500 estrellas, Sección completa (3), Colección completa, Álbum completo.

## 7b. Reparto de pegatinas (dic 2026)
- Una pegatina cada **15 ⭐** (`engine/album.js`). Con un 20 % de probabilidad es de una colección especial; si no, del álbum. Siempre una que el alumno no tenga, al azar.
- Migración: se conservaron hasta 30 pegatinas del álbum anterior y las de colección ya conseguidas.

## 7c. Código de tema (en lugar de icono)
- Los temas no llevan icono: se identifican por su código en la tipografía de rótulos con reborde oscuro (`.fr-code`).
- Capítulo del libro: **K** + número + letra (K1a, K2b, K2c). En MYP, **U** + número + letra (U1a…).
- Todo lo que no es capítulo (verbos, describir personas, tiempo libre, una región, una receta…) es proyecto: **P** + número.
- El código se deriva de la etiqueta del grupo (`labels` en la página de cada grupo); la fuente de verdad es la programación de Ara.
- Estado (dic 2026): todos los grupos han llegado hasta la unidad 2c de su nivel. Revisión completa con el índice de los libros en Navidad.

## 8. Interfaz ⏳
- Botones (primario, secundario, de nivel), tarjetas, paneles, barra de progreso, contador de estrellas, vidas, récords.
- ✅ Arcade (decidido 6/12/2026): mantiene estética propia **oscura con brillos neón**. Los tokens `--arc-*` y los brillos del arcade quedan aprobados.
- ✅ Iconos de interfaz propios: estrella, vidas, trofeo, sonido, candado, álbum (`img/fresca/ui/`).
- ✅ Dibujos del vocabulario (decidido 6/12/2026): **se mantienen los emojis** por ahora. Si se ilustran más adelante: primero se cierra la lista completa de necesidades y luego se encarga todo de una vez siguiendo este manual.

## 9. Especificaciones de entrega
- **Coherencia de las hojas:** cada hoja nueva debe respetar la lista cerrada de elementos que se pidió (mismos elementos, mismo orden, sin repetidos entre secciones). Si una regeneración cambia elementos o el trazo, hay que revisarla antes de integrarla.
- **Formato:** PNG con fondo transparente (preferido) o hoja de sprites con fondo transparente.
- **Tamaño:** mínimo 512 px en el lado mayor para personajes y pegatinas, y 1024 px para logos y fondos.
- **Un archivo por recurso**, o una hoja con cuadrícula regular si son muchos.
- **Nombres:** minúsculas, sin tildes ni espacios: `fresca_feliz.png`, `album_01.png`.
- **Dónde:** la implementación los convierte a `.webp` y los guarda en `img/fresca/<carpeta>/` (ver `img/fresca/README.md`).
- **Lista de lo que falta:** `design/ASSETS.md`.

## 10. Implementación técnica (referencia)
| Qué | Dónde |
|---|---|
| Valores visuales (colores, fuentes, contornos, sombras) | `engine/tokens.css` (importado por `engine/games.css`) |
| Huecos de recursos que hoy son emojis (álbum, logros) | `engine/assets.js`: se cambia el emoji por la ruta de la imagen |
| Colores en los juegos dibujados con código (canvas) | se leen de `tokens.css` con `TK("--token")` en `engine/engine.js` |
| Inventario y faltantes | `design/ASSETS.md` |
| Auditoría inicial | `design/AUDITORIA.md` |

## Historial
- 6/12/2026: esqueleto inicial y auditoría. Ningún cambio visual.
- 6/12/2026: integradas las pegatinas normales del álbum (sustituyen a 30 emojis).
- 6/12/2026: integradas las 12 medallas de logros; nuevos logros Explorador, Coleccionista y Sin rendirse.
- 6/12/2026: medalla Music star (grupos: «Mira y piensa»; Studion: test musical). Colecciones Latina, Navidad y Frases también en Studion.
