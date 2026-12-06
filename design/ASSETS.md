# Recursos gráficos · inventario y faltantes

Leyenda: ✅ definitivo · ⚠️ provisional o improvisado (hay que sustituirlo) · ❌ falta

## A. Recursos que FALTAN (por prioridad)

### Prioridad 1: recompensas (las ven todos los alumnos cada pocos minutos)
| Id | Qué | Cantidad | Hoy | Dónde se integra |
|---|---|---|---|---|
| `medalla_oro` | Medalla dorada por tema: UNA común con cartela vacía; la web escribe el nombre del tema | 1 | ⚠️ círculo CSS + emoji | álbum (grupos y Studion) |
| `marco_legendaria` | Marco o fondo de las tarjetas legendarias | 1 | ⚠️ CSS | álbum |
| `insignia_pro` | Insignia PRO | 1 | ⚠️ círculo arcoíris CSS | álbum y Misión PRO |

### Prioridad 2: juegos arcade
| Id | Qué | Hoy |
|---|---|---|
| `topo_*` | Topo del caza topos: escondido / asomado / golpeado (el del logo serviría de referencia) | ⚠️ SVG dibujado en código |
| `serpiente_*` | Cabeza y cuerpo de la serpiente (referencia: pegatina de Ben) | ⚠️ dibujo en código |
| `gota`, `nube` | Gota y nube de la lluvia de palabras | ⚠️ tarjetas CSS |
| `bloque_*` | Piezas de Bloques (próximo juego) | ❌ |
| `pez` | Pez sorpresa (hoy 🐟; al atraparlo sale la pegatina de Ben) | ⚠️ emoji |
| `tablero_arcade` | Especificación del fondo y los tableros arcade (o imagen de fondo) | ⚠️ improvisado |

### Prioridad 3: interfaz
| Id | Qué | Hoy |
|---|---|---|
| `ui_estrella` | Estrella del contador | ⚠️ ⭐ |
| `ui_vida` / `ui_vida_vacia` | Vidas | ⚠️ ❤️ 🖤 (la hoja arcade tiene un corazón ✅) |
| `ui_record` | Récord | ⚠️ 🏆 |
| `ui_sonido`, `ui_candado`, `ui_album` | Iconos de interfaz | ⚠️ 🔊 🔒 📒 |
| `tema_*` | Iconos de los 12 temas | ⚠️ emojis |
| `favicon` | Icono de la pestaña | ❌ |

### Pendiente de decisión (sin pedir todavía)
- Dibujos del vocabulario (238 emojis en 12 temas): ¿se mantienen?
- Categorías de «Mira y piensa» (6 emojis).

## B2. Recibidos, pendientes de integrar
| `img/fresca/recompensas/dorada_*.webp` | 6 pegatinas doradas de celebración (Fresca con laurel, trofeo, corona, estrella, medalla, Fresca en el podio). Irán con las legendarias: falta decidir cómo se desbloquean. |

## B. Recursos DEFINITIVOS ya integrados ✅
| Carpeta | Contenido |
|---|---|
| `img/fresca/logros/` | **Medallas de logros** (6/12/2026): 13 medallas (primera, perfecto, cien, deletreo, detective, poliglota, racha, llave, oro, explorador, coleccionista, sinrendirse, music). Compartidas por los grupos y Studion. |
| `img/fresca/album/` | **Pegatinas normales del álbum**: 67 en 10 secciones (7·6·6·6·7·8·6·7·6·8). Base: segunda hoja de Ara; de la primera hoja: Durián, emoji de dormir, matasuegras, regalo, sandía, dónut, bola de discoteca, gafas de natación, caca y gato. Sin repetidas. Se usan en los grupos y en Studion. |
| `img/fresca.webp`, `img/pj/` | Fresca + Arándano, Banana, Coco, Durián, Manzana, Pera, Piña (imagen, tarjeta, icono) |
| `img/*.webp` | ¡Vamos!, Planazo, ¡Qué fuerte!, Todo bien, ¡Hola!, ¡Chao pescao! |
| `img/pegatinas/latina` · `navidad` · `frases` | Colecciones (28 · 15 · 23), en los grupos y, desde el 6/12, también en Studion |
| `img/concurso/` | Chili (Sri), Rambután (Elliot), Reloj (Sila), ¡Chao pescao! (Ben) |
| `img/arcade/*.webp` | Logos: Serpiente, Cazatopos, Lluvia de palabras, Palabras, Comecocos, Bloques |
| `img/arcade/pac/` | Sprites Fresca Arcade: 8 personajes × 4 poses, golpeado, power-up, derrota, rayo, cerezas, estrella |

Recursos de la hoja Fresca Arcade todavía sin usar: corazón y punto. El punto se usa solo como referencia del color de los puntitos.

## C. Cómo se sustituye un recurso
1. Ara entrega el archivo (ver especificaciones en `FRESCA_STYLE_GUIDE.md` §9).
2. Se convierte a `.webp` y se guarda en `img/fresca/<carpeta>/`.
3. **Álbum y logros:** en `engine/assets.js`, se cambia el emoji por la ruta (p. ej. `"fresca/album/album_01.webp"`).
4. **Archivos que ya son imagen:** se sobrescribe el archivo con el mismo nombre.
5. Se marca como ✅ en esta lista.
