const giftCard = document.getElementById("gift-card");
const openGiftBtn = document.getElementById("open-gift-btn");
const surpriseCard = document.getElementById("surprise-card");
const surpriseMessage = document.getElementById("surprise-message");
const songLyrics = document.getElementById("song-lyrics");
const catAudio = document.getElementById("cat-audio");
const catSingers = Array.from(document.querySelectorAll(".cat-singer"));
const presentCatBtn = document.getElementById("present-cat-btn");
const letterModal = document.getElementById("letter-modal");
const letterBackdrop = document.getElementById("letter-backdrop");
const letterSheet = letterModal.querySelector(".letter-sheet");
const closeLetterBtn = document.getElementById("close-letter-btn");
const letterDoneBtn = document.getElementById("letter-done-btn");
const confettiCanvas = document.getElementById("confetti-canvas");
const ctx = confettiCanvas.getContext("2d");

const CELEBRANT_NAME = "Micah";

const BIRTHDAY_MESSAGE =
  "Happy 21st Birthday, Micah! Our singing kitty choir practiced all week just for you. Wishing you a year overflowing with joy, laughter, unforgettable adventures, and all the sweetest moments!";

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
    lyric: "🎵 Meow! Happy Birthday to you~"
  },
  {
    start: 3.05,
    end: 6.1,
    cats: [1],
    lyric: "🎶 Meow! Happy Birthday to you~"
  },
  {
    start: 6.1,
    end: 9.6,
    cats: [2],
    lyric: `🎵 Happy Birthday, dear ${CELEBRANT_NAME}~`
  },
  {
    start: 9.6,
    end: 13.6,
    cats: [0, 1, 2],
    lyric: "🎶 Happy Birthday to you! 🎂"
  }
];

let particles = [];
let animationFrameId = null;
let syncFrameId = null;
let fallbackTimers = [];
let confettiIntervalId = null;

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  confettiCanvas.width = window.innerWidth * dpr;
  confettiCanvas.height = window.innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function launchConfetti(count = 120) {
  const originX = window.innerWidth / 2;
  const originY = window.innerHeight * 0.4;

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
    songLyrics.textContent = cue.lyric;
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
      songLyrics.textContent = cue.lyric;
    }, cue.start * 1000);
    fallbackTimers.push(id);
  });

  const loopId = setTimeout(() => {
    runVisualFallback();
  }, 13600);
  fallbackTimers.push(loopId);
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

function startPeriodicConfetti() {
  launchConfetti(140);
  if (confettiIntervalId) clearInterval(confettiIntervalId);
  confettiIntervalId = setInterval(() => {
    launchConfetti(110);
  }, 5000);
}

function openGift() {
  surpriseMessage.textContent = BIRTHDAY_MESSAGE;

  giftCard.classList.add("hidden");
  surpriseCard.classList.remove("hidden", "pop-in");
  void surpriseCard.offsetWidth;
  surpriseCard.classList.add("pop-in");
  surpriseCard.focus();

  startPeriodicConfetti();
  playBirthdaySong();
}

function openLetter() {
  letterModal.classList.remove("hidden");
  letterSheet.classList.remove("letter-pop");
  void letterSheet.offsetWidth;
  letterSheet.classList.add("letter-pop");
  letterSheet.focus();
  launchConfetti(90);
}

function closeLetter() {
  letterModal.classList.add("hidden");
  letterSheet.classList.remove("letter-pop");
  presentCatBtn.focus();
}

openGiftBtn.addEventListener("click", openGift);
presentCatBtn.addEventListener("click", openLetter);
closeLetterBtn.addEventListener("click", closeLetter);
letterDoneBtn.addEventListener("click", closeLetter);
letterBackdrop.addEventListener("click", closeLetter);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !letterModal.classList.contains("hidden")) {
    closeLetter();
  }
});
