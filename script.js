const promptCard = document.getElementById("prompt-card");
const surpriseCard = document.getElementById("surprise-card");
const nameForm = document.getElementById("name-form");
const nameInput = document.getElementById("name-input");
const errorMsg = document.getElementById("error-msg");
const userNameDisplay = document.getElementById("user-name-display");
const surpriseMessage = document.getElementById("surprise-message");
const celebrateAgainBtn = document.getElementById("celebrate-again-btn");
const resetBtn = document.getElementById("reset-btn");
const confettiCanvas = document.getElementById("confetti-canvas");
const ctx = confettiCanvas.getContext("2d");

const SURPRISE_NOTES = [
  (name) =>
    `You bring so much warmth and brightness wherever you go, ${name}. May today treat you to smiles, kindness, and little moments of pure joy!`,
  (name) =>
    `Here is a big burst of good vibes just for you, ${name}! Keep shining—you make the world a lovelier place just by being in it.`,
  (name) =>
    `Sending you a pocketful of sunshine and confetti, ${name}! Hope something wonderful makes you smile today.`
];

const CONFETTI_COLORS = [
  "#ec4899",
  "#8b5cf6",
  "#f59e0b",
  "#10b981",
  "#3b82f6",
  "#fb7185"
];

let particles = [];
let animationFrameId = null;
let sharedAudioCtx = null;

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  confettiCanvas.width = window.innerWidth * dpr;
  confettiCanvas.height = window.innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function launchConfetti(count = 130) {
  const originX = window.innerWidth / 2;
  const originY = window.innerHeight * 0.42;

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 4 + Math.random() * 10;
    particles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 4,
      size: 6 + Math.random() * 6,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.25,
      gravity: 0.24,
      drag: 0.985,
      alpha: 1,
      shape: Math.random() > 0.4 ? "rect" : "circle"
    });
  }

  if (!animationFrameId) {
    animationFrameId = requestAnimationFrame(updateConfetti);
  }
}

function updateConfetti() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  particles = particles.filter((p) => p.alpha > 0.02 && p.y < window.innerHeight + 40);

  for (const p of particles) {
    p.vx *= p.drag;
    p.vy = p.vy * p.drag + p.gravity;
    p.x += p.vx;
    p.y += p.vy;
    p.rotation += p.rotationSpeed;
    p.alpha -= 0.007;

    ctx.save();
    ctx.globalAlpha = Math.max(p.alpha, 0);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.fillStyle = p.color;

    if (p.shape === "rect") {
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  if (particles.length > 0) {
    animationFrameId = requestAnimationFrame(updateConfetti);
  } else {
    animationFrameId = null;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

function playCelebrationChime() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  try {
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === "suspended") {
      sharedAudioCtx.resume();
    }
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const now = sharedAudioCtx.currentTime;

    notes.forEach((freq, idx) => {
      const osc = sharedAudioCtx.createOscillator();
      const gain = sharedAudioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);

      gain.gain.setValueAtTime(0.001, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.35);

      osc.connect(gain);
      gain.connect(sharedAudioCtx.destination);

      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.36);
    });
  } catch {
    // Ignore audio errors if blocked by browser preferences.
  }
}

function showValidationError(message) {
  errorMsg.textContent = message;
  promptCard.classList.remove("shake");
  void promptCard.offsetWidth;
  promptCard.classList.add("shake");
  nameInput.focus();
}

function revealSurprise(name) {
  const notePicker = SURPRISE_NOTES[Math.floor(Math.random() * SURPRISE_NOTES.length)];
  userNameDisplay.textContent = name;
  surpriseMessage.textContent = notePicker(name);

  promptCard.classList.add("hidden");
  surpriseCard.classList.remove("hidden", "pop-in");
  void surpriseCard.offsetWidth;
  surpriseCard.classList.add("pop-in");
  surpriseCard.focus();

  launchConfetti(140);
  playCelebrationChime();
}

nameForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const trimmedName = nameInput.value.trim();

  if (!trimmedName) {
    showValidationError("Please type your name first so I can personalize your surprise!");
    return;
  }

  errorMsg.textContent = "";
  revealSurprise(trimmedName);
});

nameInput.addEventListener("input", () => {
  if (errorMsg.textContent) {
    errorMsg.textContent = "";
  }
});

celebrateAgainBtn.addEventListener("click", () => {
  launchConfetti(110);
  playCelebrationChime();
});

resetBtn.addEventListener("click", () => {
  surpriseCard.classList.add("hidden");
  surpriseCard.classList.remove("pop-in");
  promptCard.classList.remove("hidden");
  nameInput.value = "";
  errorMsg.textContent = "";
  nameInput.focus();
});
