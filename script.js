const promptCard = document.getElementById("prompt-card");
const surpriseCard = document.getElementById("surprise-card");
const nameForm = document.getElementById("name-form");
const nameInput = document.getElementById("name-input");
const errorMsg = document.getElementById("error-msg");
const userNameDisplay = document.getElementById("user-name-display");
const surpriseMessage = document.getElementById("surprise-message");
const songLyrics = document.getElementById("song-lyrics");
const singAgainBtn = document.getElementById("sing-again-btn");
const celebrateAgainBtn = document.getElementById("celebrate-again-btn");
const resetBtn = document.getElementById("reset-btn");
const catSingers = Array.from(document.querySelectorAll(".cat-singer"));
const confettiCanvas = document.getElementById("confetti-canvas");
const ctx = confettiCanvas.getContext("2d");

const SURPRISE_NOTES = [
  (name) =>
    `Our kitty choir practiced all week just to wish you the sweetest birthday, ${name}! May your year ahead be filled with purrs, laughter, and cake.`,
  (name) =>
    `Three tiny party cats are serenading you right now, ${name}! Hope your birthday brings cozy moments, big smiles, and everything you wished for.`,
  (name) =>
    `Sending you a chorus of happy meows and birthday confetti, ${name}! May today be as wonderful and bright as you are.`
];

const CONFETTI_COLORS = [
  "#ec4899",
  "#8b5cf6",
  "#f59e0b",
  "#10b981",
  "#3b82f6",
  "#fb7185"
];

// "Happy Birthday to You" in F major (frequencies in Hz)
const BIRTHDAY_VERSES = [
  {
    lyric: () => "🎵 Meow! Happy Birthday to you~",
    cats: [0],
    notes: [
      { freq: 261.63, dur: 0.28 },
      { freq: 261.63, dur: 0.2 },
      { freq: 293.66, dur: 0.45 },
      { freq: 261.63, dur: 0.45 },
      { freq: 349.23, dur: 0.45 },
      { freq: 329.63, dur: 0.8 }
    ]
  },
  {
    lyric: () => "🎶 Meow! Happy Birthday to you~",
    cats: [1],
    notes: [
      { freq: 261.63, dur: 0.28 },
      { freq: 261.63, dur: 0.2 },
      { freq: 293.66, dur: 0.45 },
      { freq: 261.63, dur: 0.45 },
      { freq: 392.0, dur: 0.45 },
      { freq: 349.23, dur: 0.8 }
    ]
  },
  {
    lyric: (name) => `🎵 Happy Birthday, dear ${name}~`,
    cats: [2],
    notes: [
      { freq: 261.63, dur: 0.28 },
      { freq: 261.63, dur: 0.2 },
      { freq: 523.25, dur: 0.45 },
      { freq: 440.0, dur: 0.45 },
      { freq: 349.23, dur: 0.45 },
      { freq: 329.63, dur: 0.45 },
      { freq: 293.66, dur: 0.72 }
    ]
  },
  {
    lyric: () => "🎶 Happy Birthday to you! 🎂",
    cats: [0, 1, 2],
    notes: [
      { freq: 466.16, dur: 0.28 },
      { freq: 466.16, dur: 0.2 },
      { freq: 440.0, dur: 0.45 },
      { freq: 349.23, dur: 0.45 },
      { freq: 392.0, dur: 0.45 },
      { freq: 349.23, dur: 0.95 }
    ]
  }
];

let particles = [];
let animationFrameId = null;
let sharedAudioCtx = null;
let songTimers = [];
let activeOscillators = [];
let currentName = "";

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

function setSingingCats(indices) {
  catSingers.forEach((cat, idx) => {
    cat.classList.toggle("singing", indices.includes(idx));
  });
}

function stopBirthdaySong() {
  songTimers.forEach((id) => clearTimeout(id));
  songTimers = [];

  activeOscillators.forEach((osc) => {
    try {
      osc.stop();
    } catch {
      // Oscillator may have already finished.
    }
  });
  activeOscillators = [];
  setSingingCats([]);
}

function scheduleMeowNote(audioCtx, freq, startTime, duration) {
  const osc = audioCtx.createOscillator();
  const filter = audioCtx.createBiquadFilter();
  const gain = audioCtx.createGain();

  osc.type = "triangle";
  // Gentle upward "meow" scoop into the target pitch
  osc.frequency.setValueAtTime(freq * 0.92, startTime);
  osc.frequency.exponentialRampToValueAtTime(freq, startTime + Math.min(0.055, duration * 0.35));

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1400, startTime);
  filter.frequency.exponentialRampToValueAtTime(900, startTime + duration);

  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.exponentialRampToValueAtTime(0.14, startTime + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.08, startTime + duration * 0.7);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
  activeOscillators.push(osc);
}

function playBirthdaySong(name) {
  stopBirthdaySong();

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let audioCtx = null;

  if (AudioCtx) {
    try {
      if (!sharedAudioCtx) {
        sharedAudioCtx = new AudioCtx();
      }
      if (sharedAudioCtx.state === "suspended") {
        sharedAudioCtx.resume().catch(() => {});
      }
      audioCtx = sharedAudioCtx;
    } catch {
      audioCtx = null;
    }
  }

  let offsetSec = 0.08;
  const baseAudioTime = audioCtx ? audioCtx.currentTime : 0;
  const noteGap = 0.06;
  const versePause = 0.2;

  BIRTHDAY_VERSES.forEach((verse) => {
    const verseStartMs = offsetSec * 1000;
    const verseTimer = setTimeout(() => {
      songLyrics.textContent = verse.lyric(name);
      setSingingCats(verse.cats);
    }, verseStartMs);
    songTimers.push(verseTimer);

    verse.notes.forEach((note) => {
      if (audioCtx) {
        scheduleMeowNote(audioCtx, note.freq, baseAudioTime + offsetSec, note.dur);
      }
      offsetSec += note.dur + noteGap;
    });

    offsetSec += versePause;
  });

  const finaleTimer = setTimeout(() => {
    setSingingCats([]);
    songLyrics.textContent = `🐾 Purr-fect! Happy Birthday, ${name}!`;
    launchConfetti(80);
  }, offsetSec * 1000);
  songTimers.push(finaleTimer);
}

function showValidationError(message) {
  errorMsg.textContent = message;
  promptCard.classList.remove("shake");
  void promptCard.offsetWidth;
  promptCard.classList.add("shake");
  nameInput.focus();
}

function revealSurprise(name) {
  currentName = name;
  const notePicker = SURPRISE_NOTES[Math.floor(Math.random() * SURPRISE_NOTES.length)];
  userNameDisplay.textContent = name;
  surpriseMessage.textContent = notePicker(name);

  promptCard.classList.add("hidden");
  surpriseCard.classList.remove("hidden", "pop-in");
  void surpriseCard.offsetWidth;
  surpriseCard.classList.add("pop-in");
  surpriseCard.focus();

  launchConfetti(140);
  playBirthdaySong(name);
}

nameForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const trimmedName = nameInput.value.trim();

  if (!trimmedName) {
    showValidationError("Please type your name first so the cats know who to sing to!");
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

singAgainBtn.addEventListener("click", () => {
  if (currentName) {
    playBirthdaySong(currentName);
  }
});

celebrateAgainBtn.addEventListener("click", () => {
  launchConfetti(110);
});

resetBtn.addEventListener("click", () => {
  stopBirthdaySong();
  surpriseCard.classList.add("hidden");
  surpriseCard.classList.remove("pop-in");
  promptCard.classList.remove("hidden");
  nameInput.value = "";
  errorMsg.textContent = "";
  nameInput.focus();
});
