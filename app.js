'use strict';

// ---------- reglas ----------

const COMBOS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function ganadorDe(b) {
  for (const [a, c, d] of COMBOS) {
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return { jugador: b[a], linea: [a, c, d] };
  }
  return null;
}

function lleno(b) {
  return b.every((v) => v !== '');
}

function libres(b) {
  const salida = [];
  b.forEach((v, i) => { if (!v) salida.push(i); });
  return salida;
}

// puntuación desde el punto de vista de la O (el ordenador)
function minimax(b, turno, prof) {
  const g = ganadorDe(b);
  if (g) return g.jugador === 'O' ? 10 - prof : prof - 10;
  if (lleno(b)) return 0;

  const jugadas = libres(b);
  if (turno === 'O') {
    let mejor = -Infinity;
    for (const i of jugadas) {
      b[i] = 'O';
      mejor = Math.max(mejor, minimax(b, 'X', prof + 1));
      b[i] = '';
    }
    return mejor;
  }
  let peor = Infinity;
  for (const i of jugadas) {
    b[i] = 'X';
    peor = Math.min(peor, minimax(b, 'O', prof + 1));
    b[i] = '';
  }
  return peor;
}

function jugadaPerfecta(b) {
  let mejor = -Infinity;
  let elegida = libres(b)[0];
  for (const i of libres(b)) {
    b[i] = 'O';
    const valor = minimax(b, 'X', 0);
    b[i] = '';
    if (valor > mejor) {
      mejor = valor;
      elegida = i;
    }
  }
  return elegida;
}

// probabilidad de que el ordenador juegue al azar según el nivel
const FALLO = { facil: 0.6, normal: 0.22, imposible: 0 };

function jugadaOrdenador(b, nivel) {
  const opciones = libres(b);
  if (Math.random() < FALLO[nivel]) {
    return opciones[Math.floor(Math.random() * opciones.length)];
  }
  return jugadaPerfecta(b);
}

// ---------- estado ----------

const partida = {
  tablero: Array(9).fill(''),
  turno: 'X',
  modo: 'cpu',
  nivel: 'imposible',
  bloqueado: false,
  puntos: { X: 0, O: 0, E: 0 },
  ultima: null,
};

// ---------- piezas de la interfaz ----------

const SVG_X = '<svg viewBox="0 0 100 100" aria-hidden="true">' +
  '<line x1="27" y1="27" x2="73" y2="73"></line><line x1="73" y1="27" x2="27" y2="73"></line></svg>';
const SVG_O = '<svg viewBox="0 0 100 100" aria-hidden="true">' +
  '<circle cx="50" cy="50" r="26"></circle></svg>';

const el = {
  tablero: document.getElementById('tablero'),
  sub: document.getElementById('sub'),
  estado: document.getElementById('estado'),
  linea: document.getElementById('linea'),
  lineaTrazo: document.getElementById('linea-trazo'),
  puntosX: document.getElementById('puntos-x'),
  puntosO: document.getElementById('puntos-o'),
  puntosE: document.getElementById('puntos-e'),
  ladoX: document.getElementById('lado-x'),
  ladoO: document.getElementById('lado-o'),
  niveles: document.getElementById('niveles'),
  reiniciar: document.getElementById('reiniciar'),
};

let casillas = [];

function crearTablero() {
  el.tablero.innerHTML = '';
  casillas = [];
  for (let i = 0; i < 9; i++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'casilla';
    b.dataset.i = String(i);
    b.setAttribute('aria-label', 'Casilla ' + (i + 1) + ', vacía');
    b.addEventListener('click', () => jugar(i));
    b.addEventListener('keydown', navegar);
    el.tablero.appendChild(b);
    casillas.push(b);
  }
}

function navegar(ev) {
  const i = Number(ev.currentTarget.dataset.i);
  const fila = Math.floor(i / 3);
  const col = i % 3;
  let destino = null;
  if (ev.key === 'ArrowRight') destino = fila * 3 + ((col + 1) % 3);
  else if (ev.key === 'ArrowLeft') destino = fila * 3 + ((col + 2) % 3);
  else if (ev.key === 'ArrowDown') destino = ((fila + 1) % 3) * 3 + col;
  else if (ev.key === 'ArrowUp') destino = ((fila + 2) % 3) * 3 + col;
  if (destino !== null) {
    ev.preventDefault();
    casillas[destino].focus();
  }
}

function nombres() {
  if (partida.modo === 'dos') return { X: 'X', O: 'O' };
  return { X: 'Tú', O: 'Ordenador' };
}

function pintarMarcador() {
  const n = nombres();
  el.ladoX.querySelector('.marcador__quien').textContent = n.X;
  el.ladoO.querySelector('.marcador__quien').textContent = n.O;
  el.puntosX.textContent = String(partida.puntos.X);
  el.puntosO.textContent = String(partida.puntos.O);
  el.puntosE.textContent = String(partida.puntos.E);
  el.ladoX.classList.toggle('turno', partida.turno === 'X' && !partida.bloqueado);
  el.ladoO.classList.toggle('turno', partida.turno === 'O' && !partida.bloqueado);
}

function decir(texto, gana) {
  el.estado.textContent = texto;
  el.estado.classList.toggle('gana', Boolean(gana));
}

function pintarLinea(linea) {
  if (!linea) {
    el.linea.classList.remove('visible');
    return;
  }
  const centro = (i) => ({ x: (i % 3) * 100 + 50, y: Math.floor(i / 3) * 100 + 50 });
  const a = centro(linea[0]);
  const b = centro(linea[2]);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const modulo = Math.hypot(dx, dy) || 1;
  const estirar = 22;
  el.lineaTrazo.setAttribute('x1', String(a.x - (dx / modulo) * estirar));
  el.lineaTrazo.setAttribute('y1', String(a.y - (dy / modulo) * estirar));
  el.lineaTrazo.setAttribute('x2', String(b.x + (dx / modulo) * estirar));
  el.lineaTrazo.setAttribute('y2', String(b.y + (dy / modulo) * estirar));
  el.linea.classList.add('visible');
}

function pintarCasilla(i) {
  const ficha = partida.tablero[i];
  const c = casillas[i];
  c.dataset.ficha = ficha;
  c.innerHTML = ficha === 'X' ? SVG_X : ficha === 'O' ? SVG_O : '';
  c.disabled = Boolean(ficha) || partida.bloqueado;
  c.classList.toggle('ultima', partida.ultima === i);
  c.setAttribute(
    'aria-label',
    'Casilla ' + (i + 1) + ', ' + (ficha ? 'ocupada por ' + ficha : 'vacía'),
  );
}

// ---------- juego ----------

function jugar(i) {
  if (partida.bloqueado || partida.tablero[i]) return;
  if (partida.modo === 'cpu' && partida.turno !== 'X') return;

  poner(i);
  const fin = comprobar();
  if (fin) return;

  if (partida.modo === 'cpu') {
    partida.turno = 'O';
    partida.bloqueado = true;
    pintarMarcador();
    decir('Piensa el ordenador…');
    setTimeout(turnoOrdenador, 420);
  } else {
    partida.turno = partida.turno === 'X' ? 'O' : 'X';
    pintarMarcador();
    decir('Le toca a la ' + partida.turno + '.');
  }
}

function poner(i) {
  partida.tablero[i] = partida.turno;
  partida.ultima = i;
  pintarCasilla(i);
}

function turnoOrdenador() {
  const i = jugadaOrdenador(partida.tablero.slice(), partida.nivel);
  poner(i);
  partida.bloqueado = false;
  const fin = comprobar();
  if (fin) return;
  partida.turno = 'X';
  pintarMarcador();
  decir('Te toca.');
}

function comprobar() {
  const g = ganadorDe(partida.tablero);
  if (g) {
    partida.bloqueado = true;
    partida.puntos[g.jugador] += 1;
    g.linea.forEach((i) => casillas[i].classList.add('ganadora'));
    pintarLinea(g.linea);
    casillas.forEach((c) => { c.disabled = true; });
    const n = nombres();
    let texto;
    if (partida.modo === 'dos') texto = 'Gana la ' + n[g.jugador] + '.';
    else texto = g.jugador === 'X' ? 'Ganas.' : 'Gana el ordenador.';
    decir(texto, true);
    pintarMarcador();
    return true;
  }
  if (lleno(partida.tablero)) {
    partida.bloqueado = true;
    partida.puntos.E += 1;
    casillas.forEach((c) => { c.disabled = true; });
    decir('Empate.');
    pintarMarcador();
    return true;
  }
  return false;
}

function nuevaPartida() {
  partida.tablero = Array(9).fill('');
  partida.turno = 'X';
  partida.bloqueado = false;
  partida.ultima = null;
  pintarLinea(null);
  crearTablero();
  casillas.forEach((c) => c.classList.remove('ganadora'));
  decir(partida.modo === 'cpu' ? 'Te toca.' : 'Empieza la X.');
  pintarMarcador();
}

// ---------- controles ----------

function activar(grupo, boton) {
  grupo.querySelectorAll('.segmentado__opcion').forEach((b) => {
    const on = b === boton;
    b.classList.toggle('activo', on);
    b.setAttribute('aria-checked', on ? 'true' : 'false');
  });
}

function conectarControles() {
  document.querySelectorAll('[data-modo]').forEach((b) => {
    b.addEventListener('click', () => {
      partida.modo = b.dataset.modo;
      activar(b.parentElement, b);
      el.niveles.classList.toggle('oculto', partida.modo !== 'cpu');
      el.sub.textContent = partida.modo === 'cpu'
        ? 'Tú eres la X. Tres en línea y ganas.'
        : 'Dos jugadores, por turnos. Tres en línea y ganas.';
      partida.puntos = { X: 0, O: 0, E: 0 };
      nuevaPartida();
    });
  });

  el.niveles.querySelectorAll('[data-nivel]').forEach((b) => {
    b.addEventListener('click', () => {
      partida.nivel = b.dataset.nivel;
      activar(el.niveles, b);
      nuevaPartida();
    });
  });

  el.reiniciar.addEventListener('click', nuevaPartida);
}

conectarControles();
nuevaPartida();
