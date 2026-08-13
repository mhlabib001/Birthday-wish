let audioCtx = null;
let blownCandlesCount = 0;
let fireworksCanvas = null;
let fireworksContext = null;
let fireworksParticles = [];
let fireworksAnimation = null;

function getAudioContext() {
  if (audioCtx) return audioCtx;

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;

  try {
    audioCtx = new AudioContextClass();
    return audioCtx;
  } catch {
    return null;
  }
}

function playPopSound() {
  const context = getAudioContext();
  if (!context) return;

  if (context.state === 'suspended') {
    context.resume().catch(() => {});
  }

  try {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(400, now);
    oscillator.frequency.exponentialRampToValueAtTime(800, now + 0.1);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.1);
  } catch {
    // Audio is optional.
  }
}

function startExperience() {
  const hero = document.getElementById('hero');
  const middle = document.getElementById('middle');

  if (!hero || !middle) return;

  hero.classList.add('hidden');
  middle.classList.remove('hidden');
  triggerConfetti();
  launchFireworks(3);
  playPopSound();
  middle.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function triggerConfetti() {
  if (typeof window.confetti !== 'function') return;

  window.confetti({
    particleCount: 120,
    spread: 80,
    origin: { y: 0.6 },
    colors: ['#ff4b91', '#ffd700', '#00f2fe', '#ffffff']
  });
}

function triggerConfettiAgain() {
  triggerConfetti();
  launchFireworks(5);
  playPopSound();
}

function toggleTheme() {
  const body = document.body;
  const button = document.querySelector('.theme-toggle');

  body.classList.toggle('light-theme');

  if (button) {
    button.textContent = body.classList.contains('light-theme') ? '☀️' : '🌙';
  }

  try {
    localStorage.setItem(
      'birthdayTheme',
      body.classList.contains('light-theme') ? 'light' : 'dark'
    );
  } catch {
    // Local storage is optional.
  }
}

function loadSavedTheme() {
  try {
    if (localStorage.getItem('birthdayTheme') === 'light') {
      document.body.classList.add('light-theme');

      const button = document.querySelector('.theme-toggle');
      if (button) button.textContent = '☀️';
    }
  } catch {
    // Local storage is optional.
  }
}

const candleCaptions = {
  1: '🕯️ ১ম মোমবাতি: জীবনের প্রতিটি মোড়ে আলো ছড়িয়ে পড়ুক!',
  2: '🕯️ ২য় মোমবাতি: তোমার সব স্বপ্ন ডানা মেলুক নীল আকাশে!',
  3: '🕯️ ৩য় মোমবাতি: চিরকাল হাসিখুশি থেকো, শুভ জন্মদিন কুসুম!'
};

function blowCandle(id) {
  const candle = document.querySelector(`#flame${id}`)?.parentElement;
  const flame = document.getElementById(`flame${id}`);
  const messageBox = document.getElementById('candleMessage');
  const dot = document.getElementById(`dot${id}`);

  if (!flame || !messageBox || !candle || !candleCaptions[id]) return;
  if (flame.classList.contains('off')) return;

  flame.classList.add('extinguishing');
  candle.classList.add('candle-blown');

  addSmoke(candle);

  window.setTimeout(() => {
    flame.classList.add('off');
  }, 650);

  if (dot) dot.classList.add('active');

  playBlowSound();
  messageBox.classList.remove('hidden-box');
  messageBox.textContent = candleCaptions[id];
  blownCandlesCount += 1;

  if (blownCandlesCount === 3) {
    window.setTimeout(() => {
      messageBox.textContent =
        '🎉 ওয়াও! সব মোমবাতি নেভানো শেষ! তোমার সব ইচ্ছা পূরণ হোক! ❤️';
      triggerConfetti();
      launchFireworks(6);
    }, 900);
  }
}

function addSmoke(candle) {
  const smoke = document.createElement('span');
  smoke.className = 'realistic-smoke';
  smoke.setAttribute('aria-hidden', 'true');
  candle.appendChild(smoke);

  window.setTimeout(() => {
    smoke.remove();
  }, 2600);
}

function playBlowSound() {
  const context = getAudioContext();
  if (!context) return;

  try {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;

    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(180, now);
    oscillator.frequency.exponentialRampToValueAtTime(45, now + 0.35);

    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.35);
  } catch {
    // Audio is optional.
  }
}

function handleCandleKey(event, id) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    blowCandle(id);
  }
}

const moodMessages = {
  happy: '😊 তোমার হাসি যেন প্রতিদিন চারপাশের সবাইকে আনন্দে ভরিয়ে দেয়!',
  dream: '🌟 তোমার দেখা প্রতিটি স্বপ্ন একদিন সুন্দর বাস্তবতায় পরিণত হোক!',
  love: '💖 তোমার জীবন পরিবার, বন্ধু এবং প্রিয় মানুষের ভালোবাসায় পূর্ণ থাকুক!',
  success: '🏆 তোমার প্রতিটি চেষ্টা সাফল্য এবং গর্বের কারণ হয়ে উঠুক!'
};

function showMood(type, selectedButton) {
  const result = document.getElementById('moodResult');
  if (!result || !moodMessages[type]) return;

  document.querySelectorAll('.mood-card').forEach(button => {
    button.classList.remove('selected');
  });

  if (selectedButton) selectedButton.classList.add('selected');

  result.classList.remove('hidden-box');
  result.textContent = moodMessages[type];
  playPopSound();
  triggerConfetti();
}

const gameCaptions = [
  '🌟 লাইফলাইন ১: আজ তোমার জন্য অপেক্ষা করছে সেরা সব সারপ্রাইজ ও আনন্দ!',
  '💖 লাইফলাইন ২: তুমি যেমন আছো সবসময় তেমনই পজিটিভ ও সুন্দর থেকো!',
  '🎁 লাইফলাইন ৩: আগামী দিনগুলো তোমার জীবনের সেরা সাফল্য নিয়ে আসুক!'
];

function openBox(index) {
  const gameResult = document.getElementById('gameResult');
  const caption = gameCaptions[index - 1];

  if (!gameResult || !caption) return;

  playPopSound();
  gameResult.classList.remove('hidden-box');
  gameResult.textContent = caption;
  triggerConfetti();
  launchFireworks(2);
}

function scrollToEnding() {
  const middle = document.getElementById('middle');
  const ending = document.getElementById('ending');

  if (!middle || !ending) return;

  middle.classList.add('hidden');
  ending.classList.remove('hidden');
  ending.scrollIntoView({ behavior: 'smooth', block: 'start' });
  triggerConfetti();
  launchFireworks(4);
}

/* Fireworks */
function createFireworksCanvas() {
  if (document.getElementById('fireworksCanvas')) return;

  fireworksCanvas = document.createElement('canvas');
  fireworksCanvas.id = 'fireworksCanvas';
  fireworksCanvas.setAttribute('aria-hidden', 'true');

  document.body.appendChild(fireworksCanvas);
  fireworksContext = fireworksCanvas.getContext('2d');

  resizeFireworksCanvas();
  window.addEventListener('resize', resizeFireworksCanvas);
  fireworksCanvas.addEventListener('click', event => {
    launchFirework(event.clientX, event.clientY);
  });
}

function resizeFireworksCanvas() {
  if (!fireworksCanvas) return;

  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  fireworksCanvas.width = window.innerWidth * ratio;
  fireworksCanvas.height = window.innerHeight * ratio;
  fireworksCanvas.style.width = `${window.innerWidth}px`;
  fireworksCanvas.style.height = `${window.innerHeight}px`;

  if (fireworksContext) {
    fireworksContext.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
}

function launchFirework(x, y) {
  if (!fireworksCanvas) return;

  const colors = ['#ff4b91', '#ffd700', '#00f2fe', '#ffffff', '#ff9fba'];
  const color = colors[Math.floor(Math.random() * colors.length)];

  for (let i = 0; i < 42; i += 1) {
    const angle = (Math.PI * 2 * i) / 42;
    const speed = 1.5 + Math.random() * 4;

    fireworksParticles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      size: 1.5 + Math.random() * 2,
      color
    });
  }

  playPopSound();
  animateFireworks();
}

function launchFireworks(amount = 3) {
  createFireworksCanvas();

  for (let i = 0; i < amount; i += 1) {
    window.setTimeout(() => {
      launchFirework(
        window.innerWidth * (0.18 + Math.random() * 0.64),
        window.innerHeight * (0.18 + Math.random() * 0.38)
      );
    }, i * 260);
  }
}

function animateFireworks() {
  if (fireworksAnimation || !fireworksContext) return;

  const draw = () => {
    fireworksAnimation = requestAnimationFrame(draw);

    fireworksContext.clearRect(
      0,
      0,
      window.innerWidth,
      window.innerHeight
    );

    fireworksParticles = fireworksParticles.filter(particle => particle.life > 0);

    fireworksParticles.forEach(particle => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += 0.035;
      particle.vx *= 0.99;
      particle.life -= 0.018;

      fireworksContext.globalAlpha = Math.max(particle.life, 0);
      fireworksContext.fillStyle = particle.color;
      fireworksContext.shadowBlur = 12;
      fireworksContext.shadowColor = particle.color;
      fireworksContext.beginPath();
      fireworksContext.arc(
        particle.x,
        particle.y,
        particle.size,
        0,
        Math.PI * 2
      );
      fireworksContext.fill();
    });

    fireworksContext.globalAlpha = 1;
    fireworksContext.shadowBlur = 0;

    if (!fireworksParticles.length) {
      cancelAnimationFrame(fireworksAnimation);
      fireworksAnimation = null;
    }
  };

  draw();
}

/* Watermarks and scratch letter */
function addWatermarks() {
  if (document.querySelector('.watermark')) return;

  const watermarkTexts = [
    'MH Labib • শুভেচ্ছা',
    'MH Labib ❤️',
    'Wished by MH Labib'
  ];

  watermarkTexts.forEach((text, index) => {
    const watermark = document.createElement('div');
    watermark.className = `watermark watermark-${index + 1}`;
    watermark.textContent = text;
    watermark.setAttribute('aria-hidden', 'true');
    document.body.appendChild(watermark);
  });

  document.querySelectorAll('.glass-card, .card').forEach((card, index) => {
    const mark = document.createElement('span');
    mark.className = 'card-watermark';
    mark.textContent = index % 2 === 0 ? 'Wished by MH Labib' : 'MH Labib ❤️';
    mark.setAttribute('aria-hidden', 'true');
    card.appendChild(mark);
  });
}

function addScratchLetter() {
  if (document.getElementById('scratchLetter')) return;

  const section = document.createElement('section');
  section.id = 'scratchLetter';
  section.className = 'scratch-letter-section';

  section.innerHTML = `
    <div class="scratch-letter-card">
      <div class="letter-seal">💌</div>
      <h2>MH Labib-এর পক্ষ থেকে একটি চিঠি</h2>
      <p class="scratch-hint">আঙুল বা মাউস দিয়ে উপরটা ঘষে চিঠিটি পড়ো ✨</p>

      <div class="letter-paper">
        <div class="letter-content">
          <strong>প্রিয় কুসুম,</strong>
          <p>
            তোমার জন্মদিনে রইলো অনেক অনেক ভালোবাসা, দোয়া ও শুভকামনা।
            তোমার প্রতিটি দিন হাসি, আনন্দ এবং সাফল্যে ভরে উঠুক।
          </p>
          <p>
            সবসময় নিজের স্বপ্নকে বিশ্বাস করো এবং সুন্দরভাবে এগিয়ে চলো।
            তোমার হাসি যেন কখনো ম্লান না হয়।
          </p>
          <strong>ভালো থেকো — MH Labib ❤️</strong>
        </div>
        <canvas id="scratchCanvas" aria-label="স্ক্র্যাচ করে চিঠি প্রকাশ করুন"></canvas>
      </div>

      <button class="scratch-reset" type="button" id="scratchReset">
        আবার ঢেকে দাও 🔄
      </button>
    </div>
  `;

  document.body.appendChild(section);
  setupScratchCard();
}

function setupScratchCard() {
  const canvas = document.getElementById('scratchCanvas');
  const resetButton = document.getElementById('scratchReset');

  if (!canvas) return;

  const context = canvas.getContext('2d', { willReadFrequently: true });
  let isDrawing = false;
  let scratchedPixels = 0;

  function resizeScratchCanvas() {
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = rect.width * ratio;
    canvas.height = rect.height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    paintScratchSurface(rect.width, rect.height);
  }

  function paintScratchSurface(width, height) {
    context.globalCompositeOperation = 'source-over';

    const gradient = context.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, '#ffc857');
    gradient.addColorStop(0.5, '#fff1a8');
    gradient.addColorStop(1, '#ff9fba');

    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);

    context.fillStyle = 'rgba(255,255,255,.28)';
    for (let i = 0; i < 80; i += 1) {
      context.beginPath();
      context.arc(
        Math.random() * width,
        Math.random() * height,
        Math.random() * 2.5,
        0,
        Math.PI * 2
      );
      context.fill();
    }

    context.fillStyle = '#642b73';
    context.font = '600 18px Poppins, sans-serif';
    context.textAlign = 'center';
    context.fillText('ঘষে চিঠিটি পড়ো ✨', width / 2, height / 2);
    scratchedPixels = 0;
  }

  function scratch(event) {
    if (!isDrawing) return;

    const rect = canvas.getBoundingClientRect();
    const point = event.touches ? event.touches[0] : event;
    const x = point.clientX - rect.left;
    const y = point.clientY - rect.top;

    context.globalCompositeOperation = 'destination-out';
    context.beginPath();
    context.arc(x, y, 24, 0, Math.PI * 2);
    context.fill();

    scratchedPixels += 1;

    if (scratchedPixels > 35) {
      canvas.classList.add('scratch-complete');
    }
  }

  canvas.addEventListener('pointerdown', event => {
    isDrawing = true;
    canvas.setPointerCapture?.(event.pointerId);
    scratch(event);
  });

  canvas.addEventListener('pointermove', scratch);

  canvas.addEventListener('pointerup', () => {
    isDrawing = false;
  });

  canvas.addEventListener('pointercancel', () => {
    isDrawing = false;
  });

  resetButton?.addEventListener('click', () => {
    canvas.classList.remove('scratch-complete');
    const rect = canvas.getBoundingClientRect();
    paintScratchSurface(rect.width, rect.height);
  });

  window.addEventListener('resize', resizeScratchCanvas);
  resizeScratchCanvas();
}

function injectEnhancementStyles() {
  if (document.getElementById('enhancementStyles')) return;

  const style = document.createElement('style');
  style.id = 'enhancementStyles';

  style.textContent = `
    #fireworksCanvas {
      position: fixed;
      inset: 0;
      z-index: 50;
      pointer-events: none;
    }

    #fireworksCanvas:active {
      pointer-events: auto;
    }

    .watermark {
      position: fixed;
      z-index: 0;
      color: rgba(255, 255, 255, .13);
      font: 700 1rem Poppins, sans-serif;
      letter-spacing: 2px;
      transform: rotate(-25deg);
      pointer-events: none;
      user-select: none;
      white-space: nowrap;
    }

    .watermark-1 { top: 18%; left: -20px; }
    .watermark-2 { top: 53%; right: -25px; transform: rotate(25deg); }
    .watermark-3 { bottom: 8%; left: 12%; }

    .card-watermark {
      position: absolute;
      right: 16px;
      bottom: 10px;
      color: rgba(255, 255, 255, .2);
      font: 600 .68rem Poppins, sans-serif;
      letter-spacing: .5px;
      pointer-events: none;
    }

    .card,
    .glass-card {
      position: relative;
      overflow: hidden;
    }

    .candle-blown {
      animation: candleShake .45s ease;
    }

    .flame {
      transform-origin: 50% 100%;
      filter: drop-shadow(0 0 5px #fff3a3);
    }

    .flame::after {
      content: '';
      position: absolute;
      width: 6px;
      height: 10px;
      left: 4px;
      top: 5px;
      background: #fff8c4;
      border-radius: 50%;
      opacity: .8;
    }

    .flame.extinguishing {
      animation: blowOut .65s ease forwards !important;
    }

    .realistic-smoke {
      position: absolute;
      z-index: 5;
      width: 13px;
      height: 13px;
      left: 1px;
      top: -23px;
      border-radius: 50%;
      background: rgba(230, 230, 230, .65);
      filter: blur(2px);
      animation: smokeRise 2.5s ease-out forwards;
      pointer-events: none;
    }

    .realistic-smoke::before,
    .realistic-smoke::after {
      content: '';
      position: absolute;
      border-radius: 50%;
      background: rgba(220, 220, 220, .5);
    }

    .realistic-smoke::before {
      width: 15px;
      height: 15px;
      left: -7px;
      top: 10px;
    }

    .realistic-smoke::after {
      width: 19px;
      height: 19px;
      left: 5px;
      top: 18px;
    }

    @keyframes blowOut {
      0% {
        transform: scale(1) rotate(0);
        opacity: 1;
      }
      35% {
        transform: scale(1.35, .65) rotate(-18deg);
        opacity: .9;
      }
      70% {
        transform: translateX(-7px) scale(.7, .35) rotate(-28deg);
        opacity: .45;
      }
      100% {
        transform: translateX(-10px) scale(.05);
        opacity: 0;
      }
    }

    @keyframes smokeRise {
      0% {
        opacity: .75;
        transform: translate(0, 0) scale(.7);
      }
      45% {
        opacity: .5;
        transform: translate(8px, -30px) scale(1.2);
      }
      100% {
        opacity: 0;
        transform: translate(-12px, -80px) scale(1.8);
      }
    }

    @keyframes candleShake {
      0%, 100% { transform: translateX(0); }
      30% { transform: translateX(-3px) rotate(-4deg); }
      60% { transform: translateX(3px) rotate(4deg); }
    }

    .scratch-letter-section {
      position: relative;
      z-index: 2;
      padding: 30px 15px 70px;
      background: linear-gradient(180deg, transparent, rgba(20, 8, 50, .35));
    }

    .scratch-letter-card {
      max-width: 600px;
      margin: auto;
      padding: 28px 20px;
      border: 1px solid rgba(255,255,255,.25);
      border-radius: 24px;
      background: rgba(255,255,255,.1);
      backdrop-filter: blur(15px);
      box-shadow: 0 15px 35px rgba(0,0,0,.25);
    }

    .letter-seal {
      font-size: 2.2rem;
      animation: bounce 2s infinite;
    }

    .scratch-letter-card h2 {
      color: var(--gold);
      margin: 8px 0;
    }

    .scratch-hint {
      opacity: .8;
      margin-bottom: 18px;
    }

    .letter-paper {
      position: relative;
      min-height: 245px;
      overflow: hidden;
      border-radius: 16px;
      background: #fff8dc;
      color: #542750;
      text-align: left;
      box-shadow: inset 0 0 20px rgba(120, 70, 30, .15);
    }

    .letter-content {
      min-height: 245px;
      padding: 24px;
      line-height: 1.65;
      font-family: 'Hind Siliguri', sans-serif;
    }

    .letter-content p {
      margin: 10px 0;
    }

    #scratchCanvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      cursor: grab;
      touch-action: none;
      transition: opacity .5s ease;
    }

    #scratchCanvas:active {
      cursor: grabbing;
    }

    #scratchCanvas.scratch-complete {
      opacity: .18;
      pointer-events: none;
    }

    .scratch-reset {
      margin-top: 16px;
      padding: 9px 18px;
      border: 1px solid rgba(255,255,255,.3);
      border-radius: 30px;
      background: rgba(255,255,255,.12);
      color: inherit;
      cursor: pointer;
    }

    .scratch-reset:hover {
      background: rgba(255,255,255,.25);
    }

    body.light-theme .watermark {
      color: rgba(60, 20, 75, .18);
    }

    @media (max-width: 480px) {
      .letter-content {
        padding: 18px;
        font-size: .92rem;
      }

      .watermark {
        font-size: .72rem;
      }
    }
  `;

  document.head.appendChild(style);
}

document.addEventListener('DOMContentLoaded', () => {
  loadSavedTheme();
  injectEnhancementStyles();
  createFireworksCanvas();
  addWatermarks();
  addScratchLetter();
});