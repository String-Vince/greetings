const promptCard = document.getElementById("prompt-card");
const surpriseCard = document.getElementById("surprise-card");
const nameForm = document.getElementById("name-form");
const nameInput = document.getElementById("name-input");
const errorMsg = document.getElementById("error-msg");
const userNameDisplay = document.getElementById("user-name-display");
const surpriseMessage = document.getElementById("surprise-message");
const songLyrics = document.getElementById("song-lyrics");
const catAudio = document.getElementById("cat-audio");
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

// Timestamps synced to cat-birthday-song.wav
const SONG_CUES = [
  {
    start: 0.0,
    end: 3.05,
    cats: [0],
    lyric: () => "🎵 Meow! Happy Birthday to you~"
  },
  {
    start: 3.05,
    end: 6.1,
    cats: [1],
    lyric: () => "🎶 Meow! Happy Birthday to you~"
  },
  {
    start: 6.1,
    end: 9.6,
    cats: [2],
    lyric: (name) => `🎵 Happy Birthday, dear ${name}~`
  },
  {
    start: 9.6,
    end: 13.6,
    cats: [0, 1, 2],
    lyric: () => "🎶 Happy Birthday to you! 🎂"
  }
];

let particles = [];
let animationFrameId = null;
let syncFrameId = null;
let fallbackTimers = [];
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

function clearFallbackTimers() {
  fallbackTimers.forEach((id) => clearTimeout(id));
  fallbackTimers = [];
}

function syncCatsToTime(timeSec) {
  const cue = SONG_CUES.find((c) => timeSec >= c.start && timeSec < c.end);
  if (cue) {
    setSingingCats(cue.cats);
    songLyrics.textContent = cue.lyric(currentName);
  } else {
    setSingingCats([]);
  }
}

function startAudioSyncLoop() {
  if (syncFrameId) cancelAnimationFrame(syncFrameId);

  const tick = () => {
    if (!catAudio.paused && !catAudio.ended) {
      syncCatsToTime(catAudio.currentTime);
      syncFrameId = requestAnimationFrame(tick);
    } else {
      syncFrameId = null;
    }
  };

  syncFrameId = requestAnimationFrame(tick);
}

function runVisualFallback() {
  clearFallbackTimers();
  SONG_CUES.forEach((cue) => {
    const id = setTimeout(() => {
      setSingingCats(cue.cats);
      songLyrics.textContent = cue.lyric(currentName);
    }, cue.start * 1000);
    fallbackTimers.push(id);
  });

  // Loop the visual fallback cleanly when audio is unavailable
  const loopId = setTimeout(() => {
    runVisualFallback();
  }, 13600);
  fallbackTimers.push(loopId);
}

function stopBirthdaySong() {
  clearFallbackTimers();
  if (syncFrameId) {
    cancelAnimationFrame(syncFrameId);
    syncFrameId = null;
  }
  catAudio.pause();
  catAudio.currentTime = 0;
  setSingingCats([]);
}

function playBirthdaySong() {
  clearFallbackTimers();
  catAudio.currentTime = 0;
  syncCatsToTime(0);

  const playPromise = catAudio.play();
  if (playPromise && typeof playPromise.then === "function") {
    playPromise
      .then(() => {
        startAudioSyncLoop();
      })
      .catch(() => {
        // Fallback if audio playback is blocked or unavailable
        runVisualFallback();
      });
  } else {
    startAudioSyncLoop();
  }
}

catAudio.addEventListener("play", () => {
  clearFallbackTimers();
  startAudioSyncLoop();
});

catAudio.addEventListener("pause", () => {
  if (syncFrameId) {
    cancelAnimationFrame(syncFrameId);
    syncFrameId = null;
  }
  if (!catAudio.ended) {
    setSingingCats([]);
  }
});

catAudio.addEventListener("seeked", () => {
  if (!catAudio.paused) {
    syncCatsToTime(catAudio.currentTime);
  }
});

catAudio.addEventListener("ended", () => {
  if (syncFrameId) {
    cancelAnimationFrame(syncFrameId);
    syncFrameId = null;
  }
  setSingingCats([]);
  songLyrics.textContent = `🐾 Purr-fect! Happy Birthday, ${currentName}!`;
  launchConfetti(80);
});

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
  playBirthdaySong();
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
