(() => {
  'use strict';

  const form = document.getElementById('eat-form');
  const input = document.getElementById('food-input');
  const btn = document.getElementById('eat-btn');
  const chomper = document.getElementById('chomper');
  const biteItem = document.getElementById('bite-item');
  const reaction = document.getElementById('reaction');
  const logEl = document.getElementById('log');
  const countEl = document.getElementById('count');
  const resetBtn = document.getElementById('reset-btn');
  const mouth = chomper.querySelector('.mouth');

  const STORAGE_KEY = 'eat-anything-history-v1';
  const emojis = ['\u{1F374}', '\u{1F60B}', '\u{1F922}', '\u{1F631}', '\u{1F525}', '\u{1F480}', '\u{1F47D}', '\u{1F916}'];
  const mouths = ['\u{1F62E}', '\u{1F604}', '\u{1F60B}', '\u{1F92E}', '\u{1F929}'];

  const reactions = [
    'Crunch! {x} tastes like a bad decision with extra sprinkles.',
    'You ate {x}. Your stomach has filed a formal complaint.',
    'Chomp! {x} is surprisingly crunchy. Ten out of ten, would regret.',
    'Gulp. {x} went down like it had somewhere to be.',
    'The {x} was gone in one bite. The fork is still judging you.',
    'Mmm, {x}. Notes of cardboard, lightning, and nostalgia.',
    'You swallowed {x} whole. Your ancestors are whispering.',
    'Burp! That was {x}. It burped back.',
    'Five stars for {x}. Two stars for the aftertaste.',
    'Someone call a chef, {x} just achieved sentience and is delicious.'
  ];

  const verdicts = ['Crunchy', 'Squishy', 'Glowing', 'Suspicious', 'Electric', 'Mushy', 'Cosmic', 'Questionable'];
  const aftertastes = ['tingling', 'regret', 'the taste of 1997', 'pure joy', 'a faint hum', 'nothing at all', 'your childhood', 'static'];

  let history = load();
  let audioCtx = null;

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(history)); } catch (e) { /* storage unavailable */ }
  }

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // Button label and shake intensity follow the input
  function updateButton() {
    const value = input.value.trim();
    btn.textContent = value ? 'Eat ' + value : 'Eat it';
    const intensity = Math.min(value.length / 30, 1);
    btn.style.setProperty('--shake', intensity.toFixed(2));
  }
  input.addEventListener('input', updateButton);
  updateButton();

  function getCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function noiseBuffer(ctx, duration) {
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  function crunch(ctx, t, pitch) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx, 0.12);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1200 * pitch;
    filter.Q.value = 1.5;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.9, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(t);
    src.stop(t + 0.13);
  }

  function gulp(ctx, t) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(260, t);
    osc.frequency.exponentialRampToValueAtTime(90, t + 0.35);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.5, t + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.42);
  }

  function burp(ctx, t) {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, t);
    osc.frequency.linearRampToValueAtTime(70, t + 0.5);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.4, t + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
    osc.connect(filter).connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.6);
  }

  function playEatSound() {
    const ctx = getCtx();
    if (!ctx) return;
    const t = ctx.currentTime + 0.02;
    crunch(ctx, t, 1);
    crunch(ctx, t + 0.16, 1.3);
    crunch(ctx, t + 0.32, 0.8);
    gulp(ctx, t + 0.55);
    if (Math.random() < 0.4) burp(ctx, t + 1.0);
  }

  function addLog(food, text) {
    const entry = {
      food,
      text,
      verdict: pick(verdicts),
      aftertaste: pick(aftertastes),
      rating: Math.floor(Math.random() * 11),
      time: new Date().toISOString()
    };
    history.unshift(entry);
    if (history.length > 200) history.length = 200;
    save();
    renderLog();
  }

  function renderLog() {
    logEl.textContent = '';
    if (history.length === 0) {
      const li = document.createElement('li');
      li.className = 'empty';
      li.textContent = 'Nothing eaten yet. Your stomach is waiting.';
      logEl.appendChild(li);
    }
    history.forEach((h) => {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = h.food;
      const small = document.createElement('small');
      small.textContent = h.verdict + ' | Rating ' + h.rating + '/10 | Aftertaste: ' + h.aftertaste;
      li.appendChild(strong);
      li.appendChild(small);
      logEl.appendChild(li);
    });
    countEl.textContent = String(history.length);
  }

  function animateBite(food) {
    chomper.classList.remove('show', 'chomp');
    biteItem.classList.remove('fly');
    mouth.textContent = pick(mouths);
    chomper.textContent = '';
    chomper.appendChild(mouth);
    void chomper.offsetWidth;
    chomper.classList.add('show', 'chomp');
    biteItem.textContent = pick(emojis) + ' ' + food;
    void biteItem.offsetWidth;
    biteItem.classList.add('fly');
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const food = input.value.trim();
    if (!food) {
      reaction.textContent = 'You have to type something first. Air is not on the menu... yet.';
      input.focus();
      return;
    }
    animateBite(food);
    playEatSound();
    const text = pick(reactions).replace('{x}', food);
    reaction.textContent = text;
    addLog(food, text);
    input.value = '';
    updateButton();
    input.focus();
  });

  resetBtn.addEventListener('click', () => {
    if (!window.confirm('Clear your entire eating history?')) return;
    history = [];
    save();
    renderLog();
    reaction.textContent = 'History cleared. Your stomach forgives you.';
  });

  renderLog();
})();
