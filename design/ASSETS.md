# Recursos gráficos · inventario y faltantes

Leyenda: ✅ definitivo · ⚠️ provisional o improvisado (hay que sustituirlo) · ❌ falta

## A. Recursos que FALTAN
| Id | Qué | Hoy |
|---|---|---|
| `tema_*` | Iconos de los temas | Propuesta: no se dibujan; código de libro (K1, U2, P1) en tipografía de rótulos |
| Dibujos del vocabulario | 238 emojis | ⚠️ decidido: se mantienen; encargo único más adelante |

## B2. Recibidos, pendientes de integrar
| `img/fresca/ui/nube.webp` | Nube sonriente (llegó en lugar de la cabeza de Fresca). Sin uso por ahora. |

## B. Recursos DEFINITIVOS ya integrados ✅
| Carpeta | Contenido |
|---|---|
| `img/fresca/marca/` | Logotipo «¡A jugar!» (6/12/2026) |
| `img/fresca/personajes/` | Fresca saluda / piensa / celebra |
| `img/fresca/secciones/` | Arcade, Mira y piensa, Escape, Álbum, Reto, musica (Music quiz, Studion) |
| `img/fresca/juegos/` | Tipos de juego: emparejar, elegir, escuchar, deletrear, memoria, frase, hueco, pregunta (Fråga & svar), leer (Lee y responde) |
| `img/fresca/escape/` | Salas #01–#06 (la #06 con candado = sala secreta) |
| `img/fresca/ui/` (ampliado) | Volver, menú, pista, idioma, cerrar, reloj, siguiente |
| `img/fresca/recompensas/` | Marco de las tarjetas legendarias (personaje en la ventana, nombre en la cartela); medalla dorada de tema (`medalla_oro`, la web escribe el nombre en la cinta), 6 doradas legendarias, insignia PRO |
| `img/fresca/arcade/` | Piezas de Bloques (barra = bloque que cae, cuadrado = caja de cada artículo; L y T sin uso), pez sorpresa, topo (asoma / sorpresa / golpe), serpiente (cabeza / cuerpo / cola), gota y nube de la lluvia |
| `img/fresca/ui/` | Cabeza de Fresca (icono de pestaña en las páginas generales e icono de pantalla de inicio en todas: `icono_32/180/512.png`, `/favicon.ico`); estrella, corazón, corazón vacío, trofeo, sonido (megáfono), candado, álbum |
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

## Recortes
Todos los iconos con borde de pegatina se perfilan con `design/perfil.py` (separa el dibujo, quita restos y retraza el borde blanco con grosor uniforme y bordes suaves). Las pegatinas de colecciones (`img/pegatinas/`) van sin borde blanco: `perfil.py origen destino - 0`.
