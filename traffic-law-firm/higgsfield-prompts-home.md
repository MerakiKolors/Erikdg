# The Traffic Law Firm — Home header · imagen de fondo + video (Higgsfield)

Orden de trabajo:
1. Crear la **imagen de fondo** (paso 1).
2. Con esa imagen como primer frame, crear el **video** (paso 2): nubes, autos y agua en movimiento.

Referencia: `img/hero-miami.jpg` (ya en la orientación correcta, igual que el mockup:
skyline y causeway a la **izquierda**, cielo y bahía libres a la **derecha** para el logo y los textos).

---

## Paso 1 · Imagen de fondo

- Modelo: **GPT Image 2.6** (o **Cinema Studio Image 2.5** si se busca un look más de cine)
- Image reference: `img/hero-miami.jpg`
- Aspect ratio: **16:9** · Resolución: **4k** · Quality: **high**

```
Photorealistic photograph of Miami, Florida on a clear, sunny late morning.
Keep the exact composition of the reference image: the Brickell skyline of glass
towers on the LEFT side of the frame, and the Rickenbacker Causeway curving in from
the lower-left corner toward the city, lined with palm trees, with a few cars
driving on it in both directions. The RIGHT half of the frame is open: calm turquoise
Biscayne Bay below and a deep blue sky with a few soft white cumulus clouds above,
leaving clean empty space for a logo and text.

Make it look like a real photo taken from a drone at about 60 meters, full-frame
camera, 24mm lens, f/8, natural polarized sky, true-to-life reflections of the towers
in the water, real water texture with small ripples and sun glints, realistic cars
with correct scale, real lane markings, guardrails and street lamps on the bridge,
natural light haze toward the horizon.

No text, no logos, no watermarks, no people in close-up, no HDR halos,
no oversaturated colors, no repeated or melted buildings.
```

Antes de pasar al video, revisar: autos con forma real, edificios sin repetir,
carretera continua, y el lado derecho limpio (sin edificios altos ni nubes pesadas
detrás de donde irá el logo).

---

## Paso 2 · Video (a partir de la imagen del paso 1)

- Modelo de video *image-to-video* de Higgsfield (ej. Kling / Veo / Seedance, el que tenga mejor realismo en tu plan)
- Primer frame: la imagen del paso 1
- Duración: **8–10 s** · 16:9 · Cámara **fija** (así el video puede repetirse en loop y el texto encima no “baila”)

```
Locked-off camera, no camera movement. Same scene as the input image, real-time
natural motion: cars drive smoothly along the causeway toward the city and away
from it at a steady speed, the clouds drift slowly from left to right, the bay water
ripples gently with moving sun glints, palm fronds sway slightly in the breeze.
Photorealistic, daytime, consistent lighting, no cuts, no new objects appearing,
no text.
```

Consejos para el loop en la web:
- Pedir la versión **sin audio** (el sonido del swoosh del logo lo agregamos aparte).
- Si el inicio y el final no empatan, lo resolvemos en edición con un *crossfade* de 1 s.
- Exportar MP4 (H.264) y WebM; la imagen del paso 1 queda como *poster* mientras carga.
