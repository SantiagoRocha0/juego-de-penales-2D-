const canvas = document.getElementById("juegoCanvas");
const ctx = canvas.getContext("2d");
const resultadoFinal = document.getElementById("resultadoFinal");
const resumen = document.getElementById("resumen");
const seleccionEquipo = document.getElementById("seleccionEquipo");

const arco = { x: 150, y: 50, width: 300, height: 100 };
const arquero = { x: 250, y: 130, width: 50, height: 50, dx: 0 };
const pelota = { x: 275, y: 350, radius: 15, dx: 0, dy: 0, inMotion: false };

let golesJugador = 0;
let golesCPU = 0;
let tiros = 0;
let turno = "jugador";
let equipoJugador = "";
let equipoCPU = "";
let turnoAleatorio = Math.random() < 0.5;
let ronda = 0;
const maxRondas = 5;
let desempate = false;
let jugadorControlaArquero = false;

function seleccionarEquipo(equipo) {
  equipoJugador = equipo;
  equipoCPU = equipo === "colombia" ? "argentina" : "colombia";
  turno = turnoAleatorio ? "jugador" : "cpu";
  seleccionEquipo.classList.add("oculto");
  canvas.classList.remove("oculto");
  reiniciar();
  dibujar();
}

function dibujarArco() {
  ctx.strokeStyle = "white";
  ctx.lineWidth = 4;
  ctx.strokeRect(arco.x, arco.y, arco.width, arco.height);
}

function dibujarArquero() {
  ctx.fillStyle = turno === "jugador"
    ? equipoCPU === "colombia" ? "yellow" : "skyblue"
    : equipoJugador === "colombia" ? "yellow" : "skyblue";
  ctx.fillRect(arquero.x, arquero.y, arquero.width, arquero.height);
}

function dibujarPelota() {
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.arc(pelota.x + pelota.radius, pelota.y + pelota.radius, pelota.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.closePath();
}

function limpiarCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function actualizar() {
  if (pelota.inMotion) {
    pelota.y += pelota.dy;
    pelota.x += pelota.dx;

    if (pelota.y <= arco.y + arco.height) {
      pelota.inMotion = false;
      tiros++;

      const atajado =
        pelota.x + pelota.radius > arquero.x &&
        pelota.x - pelota.radius < arquero.x + arquero.width;

      if (turno === "jugador") {
        if (!atajado) golesJugador++;
      } else {
        if (!atajado) golesCPU++;
      }

      setTimeout(() => {
        if (!desempate && ronda >= maxRondas && turno === "cpu") {
          if (golesJugador === golesCPU) {
            desempate = true;
            ronda = 0;
          } else {
            mostrarResultado();
            return;
          }
        } else if (desempate && turno === "cpu") {
          if (golesJugador !== golesCPU) {
            mostrarResultado();
            return;
          }
        }

        cambiarTurno();
        reiniciar();
      }, 500);
    }
  }

  dibujar();
  requestAnimationFrame(gameLoop);
}

function gameLoop() {
  actualizar();
}

function cambiarTurno() {
  turno = turno === "jugador" ? "cpu" : "jugador";
  if (turno === "jugador") ronda++;
  jugadorControlaArquero = turno === "cpu";
}

function dibujar() {
  limpiarCanvas();
  dibujarArco();
  dibujarArquero();
  dibujarPelota();
}

function reiniciar() {
  pelota.x = 275;
  pelota.y = 350;
  pelota.dx = 0;
  pelota.dy = 0;
  pelota.inMotion = false;
  arquero.x = 250;
  if (turno === "cpu") setTimeout(cpuPatea, 800);
  dibujar();
}

function mostrarResultado() {
  let ganador = "Empate";
  if (golesJugador > golesCPU) ganador = equipoJugador.toUpperCase() + " GANÓ";
  else if (golesCPU > golesJugador) ganador = equipoCPU.toUpperCase() + " GANÓ";

  resumen.innerHTML = `
    <h2>${ganador}</h2>
    <p>${equipoJugador.toUpperCase()}: ${golesJugador} goles</p>
    <p>${equipoCPU.toUpperCase()}: ${golesCPU} goles</p>
  `;
  resultadoFinal.style.display = "block";
}

function reiniciarJuego() {
  golesJugador = 0;
  golesCPU = 0;
  tiros = 0;
  ronda = 0;
  desempate = false;
  resultadoFinal.style.display = "none";
  seleccionEquipo.classList.remove("oculto");
  canvas.classList.add("oculto");
}

function cpuPatea() {
  pelota.inMotion = true;
  pelota.dy = -5;
  const direccion = Math.floor(Math.random() * 3);
  pelota.dx = direccion === 0 ? -2 : direccion === 1 ? 0 : 2;
  const posiciones = [150, 250, 350];
  if (!jugadorControlaArquero) {
    arquero.x = posiciones[Math.floor(Math.random() * posiciones.length)];
  }
}

canvas.addEventListener("click", (e) => {
  if (pelota.inMotion) return;
  const rect = canvas.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;

  if (turno === "jugador") {
    pelota.inMotion = true;
    pelota.dy = -5;
    pelota.dx = mouseX < 200 ? -2 : mouseX > 400 ? 2 : 0;
    const posiciones = [150, 250, 350];
    arquero.x = posiciones[Math.floor(Math.random() * posiciones.length)];
  } else if (jugadorControlaArquero) {
    const posiciones = [150, 250, 350];
    arquero.x = mouseX < 200 ? posiciones[0] : mouseX > 400 ? posiciones[2] : posiciones[1];
  }
});

requestAnimationFrame(gameLoop);