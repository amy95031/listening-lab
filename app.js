const $ = id => document.getElementById(id);
const CHANNELS = ['pulse', 'pink', 'brown', 'rain'];

const PRESETS = {
  focus: { pulse: 35, pink: 0, brown: 45, rain: 0, label: 'DEEP FOCUS' },
  rain:  { pulse: 0, pink: 25, brown: 0, rain: 55, label: 'RAIN STUDY' },
  mask:  { pulse: 0, pink: 20, brown: 65, rain: 0, label: 'LOW MASK' },
  pulse: { pulse: 55, pink: 0, brown: 0, rain: 0, label: 'PURE 40 HZ' }
};

const I18N = {
  zh: {
    title: '40Hz 專注聲音工作台',
    lede: '本機瀏覽器即時合成 40Hz 脈衝、粉紅噪音、褐色噪音與細雨，無追蹤、零外部請求。',
    start: '開始聆聽',
    pause: '暫停播放',
    resetMix: '歸零',
    shortcut: 'Space 播放／暫停',
    ready: '待命',
    playing: '播放中',
    paused: '已暫停',
    presetFocus: '深度專注',
    presetRain: '雨聲閱讀',
    presetMask: '低頻屏蔽',
    presetPulse: '純 40Hz',
    pulse: '40 Hz 專注脈衝',
    pulseNote: '180 Hz 柔和載波以 40 Hz 振幅調變',
    pink: '粉紅噪音',
    pinkNote: '均衡柔和的環境遮蔽聲',
    brown: '褐色噪音',
    brownNote: '低沉平穩的低頻底色',
    rain: '細雨',
    rainNote: '2.2 kHz 低通濾波雨聲質地',
    master: '總音量',
    masterNote: '內建 -12 dBFS 響度限制器保護雙耳',
    timerTitle: '專注計時器',
    timerReady: '選擇時長後開始倒數，結束可自動淡出聲音。',
    timerRunning: '專注計時進行中。',
    timerDone: '時間到了，讓耳朵休息片刻。',
    autoFade: '結束自動淡出',
    timerStart: '開始計時',
    timerPause: '暫停計時',
    timerReset: '重設',
    safeTitle: '聽覺休息提醒',
    safeText: '請保持柔和舒適的音量，每專注 25 到 45 分鐘讓耳朵休息片刻。本工具僅為一般背景聲音合成，非聽力測試、分貝計或醫療建議。',
    faqTitle: '常見問題',
    faq1Q: '40Hz 專注聲音是什麼？',
    faq1A: '以 40Hz 柔和振幅調變打造的穩定背景音，可單獨播放，或混入細雨、褐色噪音搭配讀書與深度工作節奏。',
    faq2Q: '需要下載 App 或登入帳號嗎？',
    faq2A: '不需要。所有聲音都在你的瀏覽器內透過 Web Audio API 即時運算生成，不連網也能播放，也不會上傳任何資料。',
    faq3Q: '粉紅噪音和褐色噪音差在哪裡？',
    faq3A: '粉紅噪音頻率分布均衡柔和，適合遮蔽環境人聲；褐色噪音強調低頻、聽起來更低沉平穩，選擇耳朵最放鬆的組合即可。',
    millionkit: 'MillionKit 工具集',
    overthink: 'Overthink Dept',
    science: '米莉存老本｜科普頻道',
    footer: '所有聲音皆在本機瀏覽器生成，零追蹤、零外部字型請求。'
  },
  en: {
    title: '40Hz Focus Sound Desk',
    lede: 'Real-time 40Hz pulse, pink noise, brown noise, and gentle rain synthesized locally in your browser.',
    start: 'Start listening',
    pause: 'Pause',
    resetMix: 'Reset',
    shortcut: 'Space to play / pause',
    ready: 'Ready',
    playing: 'Playing',
    paused: 'Paused',
    presetFocus: 'Deep focus',
    presetRain: 'Rain study',
    presetMask: 'Low mask',
    presetPulse: 'Pure 40Hz',
    pulse: '40 Hz focus pulse',
    pulseNote: 'Soft 180 Hz carrier with 40 Hz amplitude modulation',
    pink: 'Pink noise',
    pinkNote: 'Balanced, gentle ambient masking',
    brown: 'Brown noise',
    brownNote: 'Deep, steady low-frequency foundation',
    rain: 'Gentle rain',
    rainNote: '2.2 kHz low-pass filtered rain texture',
    master: 'Master volume',
    masterNote: 'Built-in -12 dBFS dynamics limiter',
    timerTitle: 'Focus timer',
    timerReady: 'Pick a duration and start. Optionally fades audio at 00:00.',
    timerRunning: 'Focus session in progress.',
    timerDone: 'Time is up. Give your ears a short break.',
    autoFade: 'Auto-fade at 00:00',
    timerStart: 'Start timer',
    timerPause: 'Pause timer',
    timerReset: 'Reset',
    safeTitle: 'Listening break',
    safeText: 'Keep volume comfortable and rest your ears every 25 to 45 minutes. For ambient focus only; not a hearing test, SPL meter, or medical advice.',
    faqTitle: 'FAQ',
    faq1Q: 'What is the 40Hz focus sound?',
    faq1A: 'A gentle 40 Hz amplitude-modulated tone that can be played alone or blended with rain, pink, or brown noise for deep work.',
    faq2Q: 'Do I need to install an app or sign in?',
    faq2A: 'No. Everything is synthesized live via Web Audio API in your browser with zero tracking or external requests.',
    faq3Q: 'Pink noise vs brown noise?',
    faq3A: 'Pink noise is balanced and softer for masking speech; brown noise emphasizes lower frequencies for a deeper texture.',
    millionkit: 'MillionKit Tools',
    overthink: 'Overthink Dept',
    science: 'Millie Saves (Science)',
    footer: 'All audio is synthesized locally in your browser. Zero tracking, zero external fonts.'
  }
};

let lang = localStorage.getItem('ll_lang') === 'en' ? 'en' : 'zh';
let ctx = null;
let nodes = {};
let analyser = null;
let isPlaying = false;
let rafId = null;
let activePreset = 'focus';

let totalSecs = 25 * 60;
let remaining = totalSecs;
let timerId = null;

function createNoiseBuffer(audioCtx, kind) {
  const seconds = 4;
  const length = audioCtx.sampleRate * seconds;
  const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0, b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

  for (let i = 0; i < length; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === 'brown') {
      last = (last + 0.02 * w) / 1.02;
      data[i] = last * 3.2;
    } else if (kind === 'pink') {
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.96900 * b2 + w * 0.1538520;
      b3 = 0.86650 * b3 + w * 0.3104856;
      b4 = 0.55000 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.06;
      b6 = w * 0.115926;
    } else {
      data[i] = w * 0.45;
    }
  }
  // Short crossfade at loop boundary to prevent click
  const fade = Math.min(2048, Math.floor(length * 0.02));
  for (let i = 0; i < fade; i++) {
    const t = i / fade;
    data[i] = data[i] * t + data[length - fade + i] * (1 - t);
  }
  return buffer;
}

function initAudio() {
  if (ctx) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  ctx = new AudioCtx();

  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -12;
  limiter.knee.value = 12;
  limiter.ratio.value = 16;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.2;

  const master = ctx.createGain();
  master.gain.value = 0.0001;

  analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  analyser.smoothingTimeConstant = 0.82;

  master.connect(limiter);
  limiter.connect(analyser);
  analyser.connect(ctx.destination);
  nodes.master = master;

  [['pink', 'pink'], ['brown', 'brown'], ['rain', 'white']].forEach(([name, kind]) => {
    const src = ctx.createBufferSource();
    src.buffer = createNoiseBuffer(ctx, kind);
    src.loop = true;
    const g = ctx.createGain();
    g.gain.value = 0;

    if (name === 'rain') {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2200;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 320;
      src.connect(hp).connect(lp).connect(g);
    } else {
      src.connect(g);
    }
    g.connect(master);
    src.start();
    nodes[name] = g;
  });

  const carrier = ctx.createOscillator();
  const amp = ctx.createGain();
  const mod = ctx.createOscillator();
  const depth = ctx.createGain();
  const g = ctx.createGain();

  carrier.type = 'sine';
  carrier.frequency.value = 180;
  amp.gain.value = 0.5;
  mod.type = 'sine';
  mod.frequency.value = 40;
  depth.gain.value = 0.48;
  g.gain.value = 0;

  mod.connect(depth).connect(amp.gain);
  carrier.connect(amp).connect(g).connect(master);
  carrier.start();
  mod.start();
  nodes.pulse = g;
}

function updateSliderFill(el) {
  el.style.setProperty('--fill', `${el.value}%`);
}

function applyChannelGain(id) {
  if (!ctx || !nodes[id]) return;
  const v = (+$(id).value / 100) * 0.45;
  nodes[id].gain.setTargetAtTime(v, ctx.currentTime, 0.03);
}

function applyMasterGain(ramp = 0.04) {
  if (!ctx || !nodes.master) return;
  const target = isPlaying ? (+$('master').value / 100) * 0.6 : 0.0001;
  nodes.master.gain.setTargetAtTime(target, ctx.currentTime, ramp);
}

function renderSliders() {
  CHANNELS.forEach(id => {
    const el = $(id);
    updateSliderFill(el);
    el.nextElementSibling.textContent = `${el.value}%`;
  });
  const m = $('master');
  updateSliderFill(m);
  $('masterValue').textContent = `${m.value}%`;
  if (ctx) applyMasterGain(0.03);
  if (!isPlaying) drawScope();
}

function setStatus(stateKey) {
  const pill = $('statusPill');
  pill.dataset.state = stateKey === 'playing' ? 'playing' : 'idle';
  $('status').textContent = I18N[lang][stateKey];
}

function setPlayingUI(playing) {
  isPlaying = playing;
  const btn = $('playToggle');
  btn.dataset.playing = playing ? 'true' : 'false';
  $('playLabel').textContent = playing ? I18N[lang].pause : I18N[lang].start;
  setStatus(playing ? 'playing' : (ctx ? 'paused' : 'ready'));
}

async function startAudio() {
  // If user zeroed everything out, restore active preset so Play is never silent
  const allZero = CHANNELS.every(id => +$(id).value === 0);
  if (allZero) applyPreset(activePreset || 'focus');

  initAudio();
  if (ctx.state === 'suspended') await ctx.resume();
  CHANNELS.forEach(applyChannelGain);
  setPlayingUI(true);
  applyMasterGain(0.08);
  startScopeLoop();
}

function stopAudio(fadeSec = 0.08) {
  if (!ctx) return;
  setPlayingUI(false);
  applyMasterGain(fadeSec);
  setTimeout(() => {
    if (!isPlaying && ctx && ctx.state === 'running') {
      ctx.suspend();
    }
  }, Math.round(fadeSec * 4000) + 120);
}

function applyPreset(name) {
  const p = PRESETS[name];
  if (!p) return;
  activePreset = name;
  CHANNELS.forEach(id => {
    $(id).value = p[id];
    applyChannelGain(id);
  });
  $('scopePreset').textContent = p.label;
  document.querySelectorAll('.presets .pill').forEach(b => {
    b.classList.toggle('active', b.dataset.preset === name);
  });
  renderSliders();
}

// Live Oscilloscope Canvas
const canvas = $('scope');
const c2d = canvas.getContext('2d');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function drawScope() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  if (rect.width > 0 && (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr))) {
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
  }
  const w = canvas.width;
  const h = canvas.height;
  const mid = h / 2;

  const styles = getComputedStyle(document.documentElement);
  const accent = styles.getPropertyValue('--accent').trim() || '#1f4e8c';
  const rule = styles.getPropertyValue('--rule').trim() || '#dddddd';

  c2d.clearRect(0, 0, w, h);

  // Subtle center reference hairline
  c2d.strokeStyle = rule;
  c2d.lineWidth = Math.max(1, dpr * 0.75);
  c2d.beginPath();
  c2d.moveTo(0, mid);
  c2d.lineTo(w, mid);
  c2d.stroke();

  if (isPlaying && analyser) {
    const buf = new Float32Array(analyser.fftSize);
    analyser.getFloatTimeDomainData(buf);

    let sumSq = 0;
    for (let i = 0; i < buf.length; i++) sumSq += buf[i] * buf[i];
    const rms = Math.sqrt(sumSq / buf.length);
    const db = rms > 0.0001 ? (20 * Math.log10(rms)).toFixed(1) : '-∞';
    $('scopeReadout').textContent = `LIVE · ${db} dBFS`;

    c2d.strokeStyle = accent;
    c2d.lineWidth = Math.max(1.5, dpr * 1.4);
    c2d.beginPath();

    if (reducedMotion) {
      const levelW = Math.min(1, rms * 4.5) * w;
      c2d.moveTo(0, mid);
      c2d.lineTo(levelW, mid);
    } else {
      const step = w / buf.length;
      for (let i = 0; i < buf.length; i++) {
        const y = mid + buf[i] * (h * 1.45);
        if (i === 0) c2d.moveTo(0, y);
        else c2d.lineTo(i * step, y);
      }
    }
    c2d.stroke();
  } else {
    // Honest mathematical preview of current channel mix when idle
    const pV = +$('pulse').value / 100;
    const pkV = +$('pink').value / 100;
    const brV = +$('brown').value / 100;
    const rnV = +$('rain').value / 100;
    const mV = +$('master').value / 100;
    const activeSum = pV + pkV + brV + rnV;
    $('scopeReadout').textContent = activeSum > 0 ? 'PREVIEW · READY' : 'IDLE · -∞ dBFS';

    if (activeSum > 0 && mV > 0) {
      c2d.strokeStyle = accent;
      c2d.globalAlpha = 0.42;
      c2d.lineWidth = Math.max(1.25, dpr * 1.15);
      c2d.beginPath();
      const samples = 240;
      for (let i = 0; i <= samples; i++) {
        const t = i / samples;
        const env = Math.sin(t * Math.PI);
        const pulseWave = pV * Math.sin(t * Math.PI * 18) * (0.55 + 0.45 * Math.sin(t * Math.PI * 4));
        const brownWave = brV * (Math.sin(t * Math.PI * 5 + 0.7) * 0.7 + Math.sin(t * Math.PI * 9) * 0.3);
        const pinkWave = pkV * Math.sin(t * Math.PI * 29 + 1.3) * 0.55;
        const rainWave = rnV * Math.sin(t * Math.PI * 53 + 2.1) * 0.4;
        const y = mid + (pulseWave + brownWave + pinkWave + rainWave) * env * (h * 0.24) * (0.4 + 0.6 * mV);
        if (i === 0) c2d.moveTo(0, y);
        else c2d.lineTo(t * w, y);
      }
      c2d.stroke();
      c2d.globalAlpha = 1;
    }
  }
}

function startScopeLoop() {
  if (rafId) cancelAnimationFrame(rafId);
  function frame() {
    drawScope();
    if (isPlaying) {
      rafId = requestAnimationFrame(frame);
    } else {
      rafId = null;
    }
  }
  rafId = requestAnimationFrame(frame);
}

// Timer
function renderClock() {
  const m = Math.floor(remaining / 60);
  const s = remaining % 60;
  $('clock').textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  const pct = totalSecs > 0 ? ((totalSecs - remaining) / totalSecs) * 100 : 0;
  $('timerBar').style.width = `${Math.min(100, Math.max(0, pct))}%`;
}

function setTimerDuration(mins) {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
    $('timerStart').textContent = I18N[lang].timerStart;
  }
  totalSecs = mins * 60;
  remaining = totalSecs;
  $('timerState').textContent = I18N[lang].timerReady;
  document.querySelectorAll('.duration-pills .pill').forEach(b => {
    b.classList.toggle('active', +b.dataset.mins === mins);
  });
  renderClock();
}

function toggleTimer() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
    $('timerStart').textContent = I18N[lang].timerStart;
    return;
  }
  if (remaining <= 0) remaining = totalSecs;
  $('timerStart').textContent = I18N[lang].timerPause;
  $('timerState').textContent = I18N[lang].timerRunning;
  timerId = setInterval(() => {
    remaining -= 1;
    if (remaining <= 0) {
      remaining = 0;
      clearInterval(timerId);
      timerId = null;
      $('timerStart').textContent = I18N[lang].timerStart;
      $('timerState').textContent = I18N[lang].timerDone;
      if ($('autoFade').checked && isPlaying) {
        stopAudio(0.6);
      }
    }
    renderClock();
  }, 1000);
}

// Language & Theme
function applyLang() {
  document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (I18N[lang][key] !== undefined) el.textContent = I18N[lang][key];
  });
  $('lang').textContent = lang === 'zh' ? 'EN' : '中文';
  $('playLabel').textContent = isPlaying ? I18N[lang].pause : I18N[lang].start;
  $('timerStart').textContent = timerId ? I18N[lang].timerPause : I18N[lang].timerStart;
  setStatus(isPlaying ? 'playing' : (ctx ? 'paused' : 'ready'));
  localStorage.setItem('ll_lang', lang);
}

function applyTheme(theme) {
  if (theme) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('ll_theme', theme);
  }
  drawScope();
}

// Event bindings
CHANNELS.forEach(id => {
  $(id).addEventListener('input', () => {
    applyChannelGain(id);
    renderSliders();
    document.querySelectorAll('.presets .pill').forEach(b => b.classList.remove('active'));
    $('scopePreset').textContent = 'CUSTOM MIX';
  });
});

$('master').addEventListener('input', renderSliders);

$('playToggle').addEventListener('click', () => {
  if (isPlaying) stopAudio();
  else startAudio();
});

$('resetMix').addEventListener('click', () => {
  CHANNELS.forEach(id => {
    $(id).value = 0;
    applyChannelGain(id);
  });
  document.querySelectorAll('.presets .pill').forEach(b => b.classList.remove('active'));
  $('scopePreset').textContent = 'CUSTOM MIX';
  renderSliders();
});

document.querySelectorAll('.presets .pill').forEach(btn => {
  btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
});

document.querySelectorAll('.duration-pills .pill').forEach(btn => {
  btn.addEventListener('click', () => setTimerDuration(+btn.dataset.mins));
});

$('timerStart').addEventListener('click', toggleTimer);
$('timerReset').addEventListener('click', () => {
  const active = document.querySelector('.duration-pills .pill.active');
  setTimerDuration(active ? +active.dataset.mins : 25);
});

$('lang').addEventListener('click', () => {
  lang = lang === 'zh' ? 'en' : 'zh';
  applyLang();
});

$('themeToggle').addEventListener('click', () => {
  const cur = document.documentElement.dataset.theme ||
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyTheme(cur === 'dark' ? 'light' : 'dark');
});

document.addEventListener('keydown', e => {
  if (e.code === 'Space' && !['INPUT', 'BUTTON', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
    e.preventDefault();
    if (isPlaying) stopAudio();
    else startAudio();
  }
});

window.addEventListener('resize', drawScope);

// Initialize
const savedTheme = localStorage.getItem('ll_theme');
if (savedTheme === 'light' || savedTheme === 'dark') {
  document.documentElement.dataset.theme = savedTheme;
}
applyLang();
renderSliders();
renderClock();
drawScope();
