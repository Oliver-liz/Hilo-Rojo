
const canvas = document.getElementById("hilo");
const ctx = canvas.getContext("2d");

const mensaje = document.getElementById("mensaje");
const instruccion = document.getElementById("instruccion");
const contenido = document.getElementById("contenido");
const boton = document.getElementById("continuar");

let ancho = 0;
let alto = 0;
let puntos = [];
let objetivos = [];

let arrastrando = false;
let seleccionado = -1;
let ultimaPosicion = null;

let escena = 0;
let finalizando = false;
let progresoFinal = 0;

// ------------------------------------------------
// CONFIGURACIÓN
// ------------------------------------------------

function ajustarPantalla() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    ancho = window.innerWidth;
    alto = window.innerHeight;

    canvas.width = Math.round(ancho * dpr);
    canvas.height = Math.round(alto * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (puntos.length === 0) {
        crearHiloInicial();
    }
}

function crearHiloInicial() {
    puntos = [];

    const cantidad = 140;

    for (let i = 0; i < cantidad; i++) {
        const t = i / (cantidad - 1);

        puntos.push({
            x: ancho * (0.12 + t * 0.76),
            y: alto * 0.55 + Math.sin(t * Math.PI * 5) * 35,
            vx: 0,
            vy: 0
        });
    }
}

window.addEventListener("resize", ajustarPantalla);
ajustarPantalla();

// ------------------------------------------------
// HISTORIA
// ------------------------------------------------

const historia = [
    {
        mensaje: "Cuando estoy contigo, mi cariño por ti es este hilo...",
        ayuda: "Toca y mueve el hilo."
    },
    {
        mensaje: "Parece simple, pero entre más lo mueves, más sigue moviéndose y se enreda...",
        ayuda: "Estíralo, muévelo y juega con él."
    },
    {
        mensaje: "Ahora intenta romperlo...",
        ayuda: "Tira de él todo lo que quieras."
    },
    {
        mensaje: "Jamás se rompe.",
        ayuda: "Siempre vuelve a unirse."
    },
    {
        mensaje: "Dale forma.",
        ayuda: "Haz que adopte la forma que quieras."
    },
    {
        mensaje: "Adopta todas las formas...",
        ayuda: "Muévelo una última vez."
    },
    {
        mensaje: "Pero al final del día siempre hay una conclusión...",
        ayuda: "Mira lo que el hilo quiere decirte."
    }
];

function avanzar() {
    if (finalizando) return;

    if (escena < historia.length) {
        const actual = historia[escena];

        mensaje.style.opacity = "0";

        setTimeout(() => {
            mensaje.textContent = actual.mensaje;
            instruccion.textContent = actual.ayuda;
            mensaje.style.opacity = "1";
        }, 350);

        boton.textContent =
            escena === historia.length - 1
            ? "Descubrir ❤️"
            : "Continuar";

        if (escena === 2) {
            puntos.forEach((p, i) => {
                p.vx += i % 2 === 0 ? 3 : -3;
            });
        }

        escena++;
    } else {
        iniciarFinal();
    }
}

boton.addEventListener("click", avanzar);

// ------------------------------------------------
// INTERACCIÓN CON EL HILO
// ------------------------------------------------

function obtenerPosicion(evento) {
    const rect = canvas.getBoundingClientRect();

    return {
        x: evento.clientX - rect.left,
        y: evento.clientY - rect.top
    };
}

function buscarPunto(x, y) {
    let mejor = -1;
    let distanciaMinima = 85 * 85;

    puntos.forEach((p, i) => {
        const distancia =
            (p.x - x) ** 2 +
            (p.y - y) ** 2;

        if (distancia < distanciaMinima) {
            distanciaMinima = distancia;
            mejor = i;
        }
    });

    return mejor;
}

canvas.addEventListener("pointerdown", evento => {
    if (finalizando) return;

    const pos = obtenerPosicion(evento);
    const indice = buscarPunto(pos.x, pos.y);

    if (indice !== -1) {
        arrastrando = true;
        seleccionado = indice;
        ultimaPosicion = pos;

        canvas.setPointerCapture(evento.pointerId);
    }
});

canvas.addEventListener("pointermove", evento => {
    if (!arrastrando || seleccionado < 0) return;

    const pos = obtenerPosicion(evento);
    const p = puntos[seleccionado];

    p.x = pos.x;
    p.y = pos.y;

    p.vx = (pos.x - ultimaPosicion.x) * 0.8;
    p.vy = (pos.y - ultimaPosicion.y) * 0.8;

    ultimaPosicion = pos;

    for (let i = 1; i <= 8; i++) {
        const izquierda = puntos[seleccionado - i];
        const derecha = puntos[seleccionado + i];

        if (izquierda) {
            izquierda.x += (pos.x - izquierda.x) * 0.07;
            izquierda.y += (pos.y - izquierda.y) * 0.07;
        }

        if (derecha) {
            derecha.x += (pos.x - derecha.x) * 0.07;
            derecha.y += (pos.y - derecha.y) * 0.07;
        }
    }
});

function soltarHilo() {
    arrastrando = false;
    seleccionado = -1;
    ultimaPosicion = null;
}

canvas.addEventListener("pointerup", soltarHilo);
canvas.addEventListener("pointercancel", soltarHilo);

// ------------------------------------------------
// CREAR EL RECORRIDO CONTINUO DE TE AMO
// ------------------------------------------------

// Coordenadas de las letras en una cuadrícula.
// Cada letra se dibuja con un único trazo.
// Los enlaces entre letras también forman parte
// del mismo hilo continuo.

function crearCaminoFinal() {
    const letras = [
        // T
        [
            [0, 0],
            [1, 0],
            [0.5, 0],
            [0.5, 1]
        ],

        // E
        [
            [0, 0],
            [0, 1],
            [0.85, 1],
            [0, 1],
            [0, 0.5],
            [0.7, 0.5],
            [0, 0.5],
            [0, 0],
            [0.85, 0]
        ],

        // A
        [
            [0, 1],
            [0.5, 0],
            [1, 1],
            [0.78, 0.55],
            [0.22, 0.55]
        ],

        // M
        [
            [0, 1],
            [0, 0],
            [0.5, 0.55],
            [1, 0],
            [1, 1]
        ],

        // O
        Array.from({ length: 49 }, (_, i) => {
            const a = Math.PI * 2 * i / 48;
            return [
                0.5 + 0.5 * Math.cos(a),
                0.5 + 0.5 * Math.sin(a)
            ];
        })
    ];

    const margen = ancho < 600 ? 0.035 : 0.10;
    const espacioDisponible = ancho * (1 - margen * 2);

    const altoLetra = Math.min(
        alto * 0.22,
        espacioDisponible / 5.8
    );

    const anchoLetra = altoLetra * 0.65;
    const separacion = anchoLetra * 0.25;

    const anchoTotal =
        anchoLetra * 5 + separacion * 4;

    const inicioX = (ancho - anchoTotal) / 2;
    const inicioY = alto * 0.43;

    const camino = [];

    letras.forEach((letra, indice) => {
        const baseX = inicioX + indice * (anchoLetra + separacion);

        letra.forEach(p => {
            camino.push({
                x: baseX + p[0] * anchoLetra,
                y: inicioY + p[1] * altoLetra
            });
        });
    });

    // Interpolar el recorrido para que el hilo
    // tenga una cantidad uniforme de puntos.

    const denso = [];

    for (let i = 0; i < camino.length - 1; i++) {
        const a = camino[i];
        const b = camino[i + 1];

        const distancia = Math.hypot(
            b.x - a.x,
            b.y - a.y
        );

        const pasos = Math.max(
            2,
            Math.ceil(distancia / 4)
        );

        for (let j = 0; j < pasos; j++) {
            const t = j / pasos;

            denso.push({
                x: a.x + (b.x - a.x) * t,
                y: a.y + (b.y - a.y) * t
            });
        }
    }

    denso.push(camino[camino.length - 1]);

    return denso;
}

// ------------------------------------------------
// COMENZAR LA ANIMACIÓN FINAL
// ------------------------------------------------

function iniciarFinal() {
    finalizando = true;

    contenido.classList.add("oculto");
    boton.classList.add("oculto");

    objetivos = crearCaminoFinal();

    const cantidad = 140;
    puntos = [];

    for (let i = 0; i < cantidad; i++) {
        const t = i / (cantidad - 1);

        const indice = Math.round(
            t * (objetivos.length - 1)
        );

        puntos.push({
            x: ancho * 0.5 + Math.sin(i * 0.5) * 100,
            y: alto * 0.55 + Math.cos(i * 0.3) * 100,
            vx: 0,
            vy: 0,
            destino: indice
        });
    }

    progresoFinal = 0;
}

// ------------------------------------------------
// ANIMACIÓN
// ------------------------------------------------

function animar() {
    ctx.clearRect(0, 0, ancho, alto);

    if (finalizando) {
        progresoFinal = Math.min(
            1,
            progresoFinal + 0.003
        );

        puntos.forEach(p => {
            const destino = objetivos[p.destino];

            p.x += (destino.x - p.x) * 0.035;
            p.y += (destino.y - p.y) * 0.035;
        });

    } else {
        puntos.forEach((p, i) => {
            if (arrastrando && i === seleccionado) return;

            p.vx *= 0.94;
            p.vy *= 0.94;

            p.x += p.vx;
            p.y += p.vy;

            p.y += Math.sin(
                performance.now() * 0.001 + i * 0.2
            ) * 0.12;
        });
    }

    // Dibujar un único hilo continuo.

    if (puntos.length > 1) {
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        ctx.beginPath();

        puntos.forEach((p, i) => {
            if (i === 0) {
                ctx.moveTo(p.x, p.y);
            } else {
                ctx.lineTo(p.x, p.y);
            }
        });

        // Sombra
        ctx.strokeStyle = "#650c25";
        ctx.lineWidth = 9;
        ctx.shadowColor = "#ff174f";
        ctx.shadowBlur = 22;
        ctx.stroke();

        // Hilo rojo
        ctx.shadowBlur = 14;
        ctx.strokeStyle = "#ed315b";
        ctx.lineWidth = 4;
        ctx.stroke();

        // Brillo
        ctx.shadowBlur = 5;
        ctx.strokeStyle = "#ff9bad";
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.shadowBlur = 0;
    }

    requestAnimationFrame(animar);
}

animar();
