# Tres en raya

Juego de tres en raya (tic-tac-toe) en HTML, CSS y JavaScript sin dependencias ni backend.

## Qué hay

- **Contra el ordenador** con tres niveles: fácil (juega al azar el 60 % de las veces),
  normal (22 %) e imposible (minimax perfecto: no se le puede ganar; comprobado por fuerza bruta).
- **Dos jugadores** en el mismo dispositivo.
- Marcador de la sesión (X, empates, O) y línea sobre la combinación ganadora.
- Teclado: cada casilla es un botón y se navega con las flechas. `aria-live` en el estado.
- Sin `fetch`, sin claves, sin cookies: son tres ficheros estáticos.

## Dónde vive

- Repo: este.
- Publicado (privado, detrás del login de Cloudflare Access de la casa):
  https://tresenraya.lnsjr.com — servido por el servicio `vistas-previas` de la máquina,
  desde `~/proyectos/taller/previews/tresenraya.lnsjr.com/`.

Republicar tras un cambio:

```bash
rsync -a --delete index.html estilo.css app.js \
  ~/proyectos/taller/previews/tresenraya.lnsjr.com/
printf 'rama main · commit %s · tres en raya\n' "$(git rev-parse --short HEAD)" \
  > ~/proyectos/taller/previews/tresenraya.lnsjr.com/.nota.txt
python3 ~/proyectos/taller/tools/vistas-previas/indice.py
```
