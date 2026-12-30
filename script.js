/* =========================================================
   DIANA / HATSUNE MIKU × ROG
   INTERACCIONES PRINCIPALES
   ========================================================= */

/* =========================================================
   CONFIGURACIÓN
   ========================================================= */

const USAR_MP3 = false;
// Cambia a true si activas el audio MP3 opcional del HTML.

const $ = (selector) => document.querySelector(selector);

const backgroundVideo = $("#backgroundVideo");
const mikuImage = $("#mikuImage");
const mikuFallback = $("#mikuFallback");

/* =========================================================
   VIDEO DE FONDO
   ========================================================= */

// El video local se encuentra en video/fondo.mp4.
// El fondo CSS se mantiene si no existe el archivo.

if (backgroundVideo) {

  backgroundVideo.muted = true;

  const tryPlay = () => {
    backgroundVideo.play().catch(() => {});
  };

  tryPlay();

  document.addEventListener("visibilitychange", () => {

    if (!document.hidden) {
      tryPlay();
    }

  });

}

/* =========================================================
   IMAGEN PNG DE HATSUNE MIKU
   ========================================================= */

// Si falta el PNG, se muestra el diseño alternativo.

mikuImage.addEventListener("error", () => {

  mikuImage.style.display = "none";

  mikuFallback.style.display = "grid";

});

mikuImage.addEventListener("load", () => {

  mikuFallback.style.display = "none";

});

/* =========================================================
   ANIMACIONES AL HACER SCROLL
   ========================================================= */

const revealObserver = new IntersectionObserver((entries) => {

  entries.forEach(entry => {

    if (entry.isIntersecting) {

      entry.target.classList.add("visible");

      revealObserver.unobserve(entry.target);

    }

  });

}, {
  threshold: 0.12
});

document.querySelectorAll(".reveal").forEach(el => {

  revealObserver.observe(el);

});

/* =========================================================
   ESTRELLAS AMBIENTALES
   ========================================================= */

const ambientCanvas = $("#ambientCanvas");

const ambientCtx = ambientCanvas.getContext("2d");

let ambientW = 0;
let ambientH = 0;

let stars = [];

function resizeAmbient() {

  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  ambientW = innerWidth;
  ambientH = innerHeight;

  ambientCanvas.width = ambientW * dpr;
  ambientCanvas.height = ambientH * dpr;

  ambientCanvas.style.width = ambientW + "px";
  ambientCanvas.style.height = ambientH + "px";

  ambientCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  stars = Array.from({ length: 85 }, () => ({

    x: Math.random() * ambientW,

    y: Math.random() * ambientH,

    r: Math.random() * 1.7 + .3,

    v: Math.random() * .24 + .05,

    phase: Math.random() * 6.28,

    pink: Math.random() > .72

  }));

}

function drawStars(time = 0) {

  ambientCtx.clearRect(0, 0, ambientW, ambientH);

  stars.forEach(s => {

    s.y -= s.v;

    if (s.y < -4) {

      s.y = ambientH + 4;

      s.x = Math.random() * ambientW;

    }

    ambientCtx.globalAlpha =
      .25 + (Math.sin(time * .001 + s.phase) + 1) * .3;

    ambientCtx.fillStyle = s.pink ? "#ff70ad" : "#00e5d4";

    ambientCtx.shadowBlur = 10;

    ambientCtx.shadowColor = ambientCtx.fillStyle;

    ambientCtx.beginPath();

    ambientCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);

    ambientCtx.fill();

  });

  ambientCtx.globalAlpha = 1;

  ambientCtx.shadowBlur = 0;

  requestAnimationFrame(drawStars);

}

resizeAmbient();

requestAnimationFrame(drawStars);

/* =========================================================
   ROSA DE LOS DESEOS
   DOCE PÉTALOS INTERACTIVOS
   ========================================================= */

const petals = [...document.querySelectorAll(".petal")];

const petalCount = $("#petalCount");

const roseInstruction = $("#roseInstruction");

const wishDisplay = $("#wishDisplay");

const resetRose = $("#resetRose");

/* LISTA DE DESEOS */

const wishes = [

  "Que nunca te falten motivos para sonreír. ♥",

  "Que todos tus sueños encuentren su camino.",

  "Que siempre tengas personas bonitas a tu lado.",

  "Que cada nuevo día te traiga algo especial.",

  "Que nunca pierdas esa luz que te hace única.",

  "Que tengas muchísimos momentos felices.",

  "Que todo lo bonito que das regrese a ti.",

  "Que tus metas se conviertan en grandes logros.",

  "Que encuentres felicidad incluso en los días pequeños.",

  "Que la vida te sorprenda con cosas maravillosas.",

  "Que nunca te falten fuerzas para seguir tus sueños.",

  "Que este nuevo año esté lleno de aventuras increíbles."

];

let remaining = petals.length;

let wishPool = [...wishes];

let roseBusy = false;

/* ACTUALIZAR CONTADOR */

function updatePetals() {

  petalCount.textContent = remaining;

}

/* OBTENER DESEO SIN REPETICIÓN */

function nextWish() {

  if (!wishPool.length) {

    wishPool = [...wishes];

  }

  const index = Math.floor(Math.random() * wishPool.length);

  return wishPool.splice(index, 1)[0];

}

/* MOSTRAR DESEO */

function displayWish(message) {

  wishDisplay.textContent = message;

  wishDisplay.animate(

    [
      {
        opacity: 0,
        transform: "translateY(10px)"
      },

      {
        opacity: 1,
        transform: "translateY(0)"
      }
    ],

    {
      duration: 380,
      easing: "ease-out"
    }

  );

}

/* RETIRAR PÉTALO */

function takePetal(petal) {

  if (
    roseBusy ||
    petal.classList.contains("removed")
  ) {

    return;

  }

  roseBusy = true;

  petal.classList.add("removing");

  remaining--;

  updatePetals();

  displayWish(nextWish());

  window.setTimeout(() => {

    petal.classList.add("removed");

    roseBusy = false;

    if (remaining === 0) {

      roseInstruction.textContent =
        "Has descubierto todos los deseos. ¡Que cada uno se haga realidad!";

      displayWish(
        "¡Diana, que tu vida florezca siempre con felicidad! 🌹"
      );

      resetRose.classList.remove("hidden");

    }

  }, 950);

}

/* EVENTOS DE LOS PÉTALOS */

petals.forEach((petal, index) => {

  petal.setAttribute("tabindex", "0");

  petal.setAttribute("role", "button");

  petal.setAttribute(
    "aria-label",
    `Descubrir deseo ${index + 1}`
  );

  petal.addEventListener("click", () => {

    takePetal(petal);

  });

  petal.addEventListener("keydown", e => {

    if (e.key === "Enter" || e.key === " ") {

      e.preventDefault();

      takePetal(petal);

    }

  });

});

/* REINICIAR ROSA */

resetRose.addEventListener("click", () => {

  petals.forEach((petal, index) => {

    petal.classList.remove("removing", "removed");

    petal.animate(

      [
        {
          opacity: 0,
          transform: "scale(.35) rotate(-45deg)"
        },

        {
          opacity: 1,
          transform: "scale(1) rotate(0)"
        }
      ],

      {
        duration: 550,
        delay: index * 35,
        easing: "ease-out"
      }

    );

  });

  remaining = petals.length;

  wishPool = [...wishes];

  updatePetals();

  roseInstruction.textContent =
    "La rosa ha vuelto a florecer. Descubre nuevos deseos.";

  displayWish("Una nueva rosa, doce nuevos deseos...");

  resetRose.classList.add("hidden");

});

/* =========================================================
   FUEGOS ARTIFICIALES
   ========================================================= */

const fireworksCanvas = $("#fireworksCanvas");

const fwCtx = fireworksCanvas.getContext("2d");

let fwW = 0;
let fwH = 0;

let rockets = [];
let sparks = [];

let fwFrame = null;
let fwTimer = null;
let fwStopTimer = null;

/* COLORES DE LOS FUEGOS */

const fireworkColors = [

  "#ff1744",
  "#ffd700",
  "#ff70ad",
  "#00e5d4",
  "#a78bfa",
  "#66ff99",
  "#ffffff"

];

/* AJUSTAR CANVAS */

function resizeFireworks() {

  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  fwW = innerWidth;
  fwH = innerHeight;

  fireworksCanvas.width = fwW * dpr;
  fireworksCanvas.height = fwH * dpr;

  fireworksCanvas.style.width = fwW + "px";
  fireworksCanvas.style.height = fwH + "px";

  fwCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

}

/* =========================================================
   CLASE PARTICLE
   ========================================================= */

class Particle {

  constructor(x, y, color, angle, speed) {

    this.x = x;
    this.y = y;

    this.color = color;

    this.vx = Math.cos(angle) * speed;

    this.vy = Math.sin(angle) * speed;

    this.alpha = 1;

    this.decay = .006 + Math.random() * .009;

    this.gravity = .045;

    this.size = 1 + Math.random() * 1.7;

    this.trail = [];

  }

  update() {

    this.trail.push([this.x, this.y]);

    if (this.trail.length > 4) {

      this.trail.shift();

    }

    this.vx *= .985;

    this.vy = this.vy * .985 + this.gravity;

    this.x += this.vx;

    this.y += this.vy;

    this.alpha -= this.decay;

    return this.alpha > 0;

  }

  draw() {

    fwCtx.save();

    fwCtx.globalAlpha = Math.max(0, this.alpha);

    fwCtx.strokeStyle = this.color;

    fwCtx.fillStyle = this.color;

    fwCtx.shadowBlur = 9;

    fwCtx.shadowColor = this.color;

    if (this.trail.length > 1) {

      fwCtx.beginPath();

      fwCtx.moveTo(...this.trail[0]);

      this.trail.forEach(p => {

        fwCtx.lineTo(...p);

      });

      fwCtx.stroke();

    }

    fwCtx.beginPath();

    fwCtx.arc(
      this.x,
      this.y,
      this.size,
      0,
      Math.PI * 2
    );

    fwCtx.fill();

    fwCtx.restore();

  }

}

/* =========================================================
   CLASE FIREWORK
   ========================================================= */

class Firework {

  constructor() {

    this.x = Math.random() * fwW;

    this.y = fwH + 5;

    this.tx = fwW * (.15 + Math.random() * .7);

    this.ty = fwH * (.12 + Math.random() * .42);

    this.vx = (this.tx - this.x) * .012;

    this.vy = -(5.8 + Math.random() * 2.4);

    this.color =
      fireworkColors[
        Math.floor(Math.random() * fireworkColors.length)
      ];

    this.trail = [];

  }

  update() {

    this.trail.push([this.x, this.y]);

    if (this.trail.length > 8) {

      this.trail.shift();

    }

    this.x += this.vx;

    this.y += this.vy;

    this.vy += .035;

    if (this.y <= this.ty || this.vy > -.2) {

      for (let i = 0; i < 75; i++) {

        sparks.push(

          new Particle(

            this.x,

            this.y,

            this.color,

            Math.random() * Math.PI * 2,

            1 + Math.random() * 4.4

          )

        );

      }

      return false;

    }

    return true;

  }

  draw() {

    fwCtx.save();

    fwCtx.strokeStyle = this.color;

    fwCtx.shadowBlur = 12;

    fwCtx.shadowColor = this.color;

    fwCtx.beginPath();

    this.trail.forEach((p, i) => {

      if (i) {

        fwCtx.lineTo(...p);

      } else {

        fwCtx.moveTo(...p);

      }

    });

    fwCtx.stroke();

    fwCtx.restore();

  }

}

/* ANIMACIÓN */

function animateFireworks() {

  fwCtx.save();

  fwCtx.globalCompositeOperation = "destination-out";

  fwCtx.fillStyle = "rgba(0,0,0,.17)";

  fwCtx.fillRect(0, 0, fwW, fwH);

  fwCtx.restore();

  fwCtx.globalCompositeOperation = "lighter";

  rockets = rockets.filter(r => {

    const alive = r.update();

    if (alive) r.draw();

    return alive;

  });

  sparks = sparks.filter(p => {

    const alive = p.update();

    if (alive) p.draw();

    return alive;

  });

  fwCtx.globalCompositeOperation = "source-over";

  if (fwTimer || rockets.length || sparks.length) {

    fwFrame = requestAnimationFrame(animateFireworks);

  } else {

    fwFrame = null;

  }

}

/* INICIAR ESPECTÁCULO */

function startFireworks() {

  clearInterval(fwTimer);

  clearTimeout(fwStopTimer);

  rockets = [];
  sparks = [];

  fwCtx.clearRect(0, 0, fwW, fwH);

  rockets.push(new Firework());

  fwTimer = setInterval(() => {

    rockets.push(new Firework());

  }, 330);

  if (!fwFrame) {

    fwFrame = requestAnimationFrame(animateFireworks);

  }

  fwStopTimer = setTimeout(() => {

    clearInterval(fwTimer);

    fwTimer = null;

    setTimeout(() => {

      if (fwFrame && !rockets.length && !sparks.length) {

        cancelAnimationFrame(fwFrame);

      }

      fwFrame = null;

      fwCtx.clearRect(0, 0, fwW, fwH);

    }, 4500);

  }, 6500);

}

/* =========================================================
   PASTEL Y VELAS
   ========================================================= */

const flames = [...document.querySelectorAll(".flame")];

const blowButton = $("#blowCandles");

const relightButton = $("#relightCandles");

const cakeTrigger = $("#cakeTrigger");

const celebrationMessage = $("#celebrationMessage");

let celebrated = false;

/* SOPLAR VELAS */

function blowCandles() {

  if (celebrated) return;

  celebrated = true;

  flames.forEach((flame, i) => {

    setTimeout(() => {

      flame.classList.add("blown");

    }, i * 90);

  });

  blowButton.disabled = true;

  blowButton.style.opacity = ".55";

  celebrationMessage.classList.add("visible");

  startFireworks();

}

/* VOLVER A ENCENDER */

function relightCandles() {

  celebrated = false;

  flames.forEach(flame => {

    flame.classList.remove("blown");

  });

  blowButton.disabled = false;

  blowButton.style.opacity = "1";

  celebrationMessage.classList.remove("visible");

}

/* EVENTOS DEL PASTEL */

blowButton.addEventListener("click", blowCandles);

cakeTrigger.addEventListener("click", blowCandles);

relightButton.addEventListener("click", relightCandles);

/* =========================================================
   MÚSICA CON WEB AUDIO API
   ========================================================= */

/*
  Melodía definida como:
  [frecuencia, inicio, duración]

  Instrumento: oscilador triangle.
  Envolvente: ADSR simplificada.
*/

const melody = [

  [261.63,0,.32],
  [261.63,.38,.32],
  [293.66,.76,.60],
  [261.63,1.48,.60],
  [349.23,2.20,.60],
  [329.63,2.92,1.05],

  [261.63,4.35,.32],
  [261.63,4.73,.32],
  [293.66,5.11,.60],
  [261.63,5.83,.60],
  [392,6.55,.60],
  [349.23,7.27,1.05],

  [261.63,8.70,.32],
  [261.63,9.08,.32],
  [523.25,9.46,.60],
  [440,10.18,.60],
  [349.23,10.90,.60],
  [329.63,11.62,.60],
  [293.66,12.34,1.05],

  [466.16,13.77,.32],
  [466.16,14.15,.32],
  [440,14.53,.60],
  [349.23,15.25,.60],
  [392,15.97,.60],
  [349.23,16.69,1.25]

];

const songDuration = 18.3;

let audioContext = null;

let musicPlaying = false;

let musicTimer = null;

let musicVolume = .5;

/* ELEMENTOS DEL REPRODUCTOR */

const musicToggle = $("#musicToggle");

const musicDisc = $("#musicDisc");

const musicStatus = $("#musicStatus");

const volumeControl = $("#volumeControl");

const mp3Audio = $("#audio-mp3");

/* CREAR CONTEXTO DE AUDIO */

function getAudioContext() {

  if (!audioContext) {

    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {

      throw new Error("Web Audio API no disponible");

    }

    audioContext = new AudioContextClass();

  }

  if (audioContext.state === "suspended") {

    audioContext.resume();

  }

}

/* REPRODUCIR NOTA */

function playNote(freq, offset, duration) {

  if (!audioContext || audioContext.state !== "running") {

    return;

  }

  const oscillator = audioContext.createOscillator();

  const gain = audioContext.createGain();

  const start = audioContext.currentTime + offset;

  oscillator.type = "triangle";

  oscillator.frequency.setValueAtTime(freq, start);

  gain.gain.setValueAtTime(.0001, start);

  gain.gain.linearRampToValueAtTime(
    Math.max(.0002, musicVolume * .15),
    start + .045
  );

  gain.gain.linearRampToValueAtTime(
    Math.max(.0002, musicVolume * .10),
    start + duration * .65
  );

  gain.gain.exponentialRampToValueAtTime(
    .0001,
    start + duration
  );

  oscillator.connect(gain);

  gain.connect(audioContext.destination);

  oscillator.start(start);

  oscillator.stop(start + duration + .04);

  oscillator.onended = () => {

    oscillator.disconnect();

    gain.disconnect();

  };

}

/* REPRODUCIR MELODÍA COMPLETA */

function playMelody() {

  melody.forEach(([f, t, d]) => {

    playNote(f, t, d);

  });

}

/* DETENER MÚSICA */

function stopMusic() {

  clearInterval(musicTimer);

  musicTimer = null;

}

/* BOTÓN PLAY / PAUSE */

async function toggleMusic() {

    try {

        if (!musicPlaying) {

            mp3Audio.volume = musicVolume;

            await mp3Audio.play();

            musicPlaying = true;

            musicToggle.textContent = "Ⅱ";

            musicDisc.classList.add("playing");

            musicStatus.textContent = "NOW PLAYING";

        } else {

            mp3Audio.pause();

            musicPlaying = false;

            musicToggle.textContent = "▶";

            musicDisc.classList.remove("playing");

            musicStatus.textContent = "PAUSED";

        }

    } catch (error) {

        console.error("Error al reproducir la música:", error);

        musicStatus.textContent = "ERROR DE AUDIO";

    }

}
/* EVENTO DEL BOTÓN */

musicToggle.addEventListener("click", toggleMusic);

/* CONTROL DE VOLUMEN */

volumeControl.addEventListener("input", () => {

  musicVolume = Number(volumeControl.value);

  if (USAR_MP3 && mp3Audio) {

    mp3Audio.volume = musicVolume;

  }

});

/* =========================================================
   RESPONSIVIDAD DE CANVAS
   ========================================================= */

let resizeTimeout;

window.addEventListener("resize", () => {

  clearTimeout(resizeTimeout);

  resizeTimeout = setTimeout(() => {

    resizeAmbient();

    resizeFireworks();

  }, 150);

});

window.addEventListener("orientationchange", () => {

  setTimeout(() => {

    resizeAmbient();

    resizeFireworks();

  }, 250);

});

/* =========================================================
   INICIALIZACIÓN
   ========================================================= */

resizeFireworks();

updatePetals();