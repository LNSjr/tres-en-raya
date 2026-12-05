# Tres en raya

Juego de tres en raya (tic-tac-toe) en HTML, CSS y JavaScript sin dependencias ni backend.

## Qué hay

- **Contra el ordenador** con tres niveles: fácil (juega al azar el 60 % de las veces),
  normal (22 %) e imposible (minimax perfecto: no se le puede ganar; comprobado por fuerza bruta).
- **Dos jugadores** en el mismo dispositivo.
- Marcador de la sesión (X, empates, O) y línea sobre la combinación ganadora.
- Teclado: cada casilla es un botón y se navega con las flechas. `aria-live` en el estado.
- Sin `fetch`, sin claves, sin cookies: son tres ficheros estáticos.

## Dónde está publicado (las dos, sin login)

| Dirección | Quién sirve | Nota |
|---|---|---|
| https://tresenraya.lnsjr.com | servicio `vistas-previas` de la máquina | IP de Cloudflare: **cae con el bloqueo de LaLiga** |
| https://lnsjr.github.io/tres-en-raya/ | GitHub Pages (rama `main`, raíz) | IP de GitHub: aguanta el bloqueo |

Las dos sirven exactamente los mismos ficheros. El repo es **público** porque GitHub Pages no admite
repos privados en el plan gratuito.

## Republicar tras un cambio

lnsjr.com (copia servida por `vistas-previas`):

```bash
rsync -a --delete index.html estilo.css app.js \
  ~/proyectos/taller/previews/tresenraya.lnsjr.com/
printf 'rama main · commit %s · tres en raya\n' "$(git rev-parse --short HEAD)" \
  > ~/proyectos/taller/previews/tresenraya.lnsjr.com/.nota.txt
python3 ~/proyectos/taller/tools/vistas-previas/indice.py
```

GitHub Pages se republica solo con `git push` a `main` (~1 min de compilación).
