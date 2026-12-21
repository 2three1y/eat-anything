(() => {
  'use strict';

  const form = document.getElementById('eat-form');
  const input = document.getElementById('food-input');
  const btn = document.getElementById('eat-btn');
  const cravingBtn = document.getElementById('craving-btn');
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

  const aftertastes = ['tingling', 'regret', 'the taste of 1997', 'pure joy', 'a faint hum', 'nothing at all', 'your childhood', 'static'];

  const cravings = [
    'microplastics', 'wet cement', 'lava', 'fiberglass insulation', 'uranium 235',
    'car battery', 'neutron star', 'lego', 'jet fuel', 'mothballs', 'a traffic cone',
    'WD-40', 'sidewalk chalk', 'drywall', 'a rubber duck', 'hot tar', 'bleach',
    'the Wi-Fi router', 'a thumbtack', 'a bowling ball'
  ];

  // Flavor vocabulary used by the universal review generator
  const TEXTURES = ['gritty', 'silky', 'springy', 'brittle', 'gooey', 'fizzy', 'fibrous', 'waxy', 'glassy', 'spongy', 'static-charged', 'hollow'];
  const FLAVORS = ['burnt toast', 'rain on hot metal', 'old pennies', 'cotton candy', 'dying fireworks', 'wet cardboard', 'lightning', 'sweet regret', 'licorice from the void', 'a thunderstorm', 'bubblegum on a bus seat', 'pure static', 'a library book', 'copper and nostalgia', 'mystery sauce', 'fried ozone'];
  const CATEGORY_LABELS = { metal: 'Clangy', wet: 'Gloopy', energy: 'Buzzing', crunch: 'Snappy', soft: 'Pillowy' };

  // Bespoke hazards keep their own notes and audio. Matched by substring.
  const HAZARDS = [
    {
      name: 'Car Battery',
      match: ['car battery'],
      notes: [
        '12 volts of pure electric tang. Spicy battery acid notes. Your teeth are tingling.',
        'Car battery: sour, sparky, and faintly of a jump start gone wrong.'
      ],
      verdict: 'Electrifying',
      audio: acidSizzle
    },
    {
      name: 'Fiberglass Insulation',
      match: ['fiberglass', 'fibreglass'],
      notes: [
        'Cotton candy of forbidden itch. Every bite files a tiny grievance.',
        'Fiberglass insulation: pink, fluffy, and absolutely not for the mouth. Scratchy. Delicious? Unclear.'
      ],
      verdict: 'Itchy',
      audio: fiberglassShimmer
    },
    {
      name: 'Uranium',
      match: ['uranium'],
      notes: [
        '20 billion calories in one bite. Glowing mouthfeel. The Geiger counter is clapping.',
        'Uranium: dense, radioactive, and somehow still on the menu. Your fillings are humming.'
      ],
      verdict: 'Radioactive',
      audio: geigerClicks
    },
    {
      name: 'Lava',
      match: ['lava'],
      notes: [
        'Thermal sizzle. Molten, smoky, and it has already started a small fire in your chest.',
        'Lava: hot enough to reshape your personality. Notes of basalt and poor decisions.'
      ],
      verdict: 'Molten',
      audio: thermalSizzle
    },
    {
      name: 'Microplastics',
      match: ['microplastic'],
      notes: [
        'Tiny plinks of tasteless confetti. Crunchy in the way that makes you feel watched.',
        'Microplastics: no flavor, infinite particles, and a faint sense that you will be finding them later.'
      ],
      verdict: 'Plinky',
      audio: plinks
    },
    {
      name: 'Wet Cement',
      match: ['wet cement', 'cement', 'concrete'],
      notes: [
        'Gritty, gloopy, and it is slowly setting in your molars. Gurgle gurgle.',
        'Wet cement: chalky with a mineral finish. Your jaw is now load bearing.'
      ],
      verdict: 'Load Bearing',
      audio: cementGurgle
    },
    {
      name: 'Lego',
      match: ['lego'],
      notes: [
        'Clicky, plasticky, and you just stepped on a bite-sized brick. Ow, and yum.',
        'Lego: a little stud crunch, a lot of regret, and one brick somehow left in your cheek.'
      ],
      verdict: 'Stud Crunch',
      audio: legoStomp
    },
    {
      name: 'Neutron Star',
      match: ['neutron star'],
      notes: [
        'Denser than a mountain in a teaspoon. Bass so low it tastes like gravity.',
        'Neutron star: one spoonful weighs more than a mountain range and it wants to be a supernova in your mouth.'
      ],
      verdict: 'Crushing',
      audio: neutronHum
    }
  ];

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
  const pickFrom = (arr, r) => arr[Math.floor(r() * arr.length)];
  const clamp01 = (x) => Math.max(0, Math.min(1, x));

  // ---- Deterministic hashing: same string always gives the same sound and review ----

  function hashString(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    h ^= h >>> 15;
    h = Math.imul(h, 0x2c1b3c6d);
    h ^= h >>> 12;
    return h >>> 0;
  }

  function seededRandom(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Turns ANY string into acoustic parameters and a flavor review. No word filtering.
  function buildProfile(raw) {
    const text = raw.toLowerCase();
    const seed = hashString(raw);
    const rand = seededRandom(seed);
    const letters = text.replace(/[^a-z]/g, '');
    const total = Math.max(1, letters.length);
    const share = (set) => {
      let n = 0;
      for (const ch of letters) if (set.indexOf(ch) !== -1) n++;
      return n / total;
    };
    const len = Math.max(1, raw.length);
    const digitShare = (text.match(/[0-9]/g) || []).length / len;
    const spaceCount = (text.match(/\s/g) || []).length;
    const punctShare = (text.match(/[^a-z0-9\s]/g) || []).length / len;
    const nonAsciiShare = (raw.match(/[^\x00-\x7F]/g) || []).length / len;
    const vowel = share('aeiou');

    const scores = {
      metal: share('bktxzcdg'),
      wet: share('lmwoupbv'),
      energy: share('ezxrjqy') + nonAsciiShare * 0.5 + digitShare * 0.5,
      crunch: share('sthckpfr'),
      soft: share('aeiouylnwh')
    };

    let dominant = null;
    let best = 0;
    for (const key of Object.keys(scores)) {
      if (scores[key] > best) { best = scores[key]; dominant = key; }
    }
    const label = dominant ? CATEGORY_LABELS[dominant] : 'Unclassifiable';

    const p = {
      rand,
      label,
      // Base pitch between 110 Hz and 880 Hz, from the hash
      pitch: 110 * Math.pow(2, (seed % 3600) / 1200),
      crunchiness: clamp01(scores.crunch * 1.4 + punctShare * 0.5),
      resonance: clamp01(0.3 + vowel * 0.6),
      squish: clamp01(scores.wet * 1.5),
      metal: clamp01(scores.metal * 1.6),
      slurp: clamp01(scores.wet * 0.8 + spaceCount * 0.1),
      sizzle: clamp01(scores.energy * 1.3),
      snap: clamp01(scores.crunch * 0.8 + scores.metal * 0.5),
      thud: clamp01(scores.soft * 1.2 + (1 - vowel) * 0.3),
      hum: clamp01(scores.energy * 1.2 + digitShare * 2),
      chews: 2 + Math.floor(rand() * 4) + Math.min(3, Math.floor(letters.length / 6)),
      burp: rand() < 0.35,
      rating: 1 + (seed % 10)
    };
    return p;
  }

  function buildReview(name, p) {
    const r = p.rand;
    const texture = pickFrom(TEXTURES, r);
    const flavorA = pickFrom(FLAVORS, r);
    const flavorB = pickFrom(FLAVORS, r);
    const line = pickFrom(reactions, r).replace('{x}', name);
    const soundLine = 'Sound profile: ' + p.label + ', ' + Math.round(p.pitch) + ' Hz base, crunch ' + Math.round(p.crunchiness * 100) + '%, squish ' + Math.round(p.squish * 100) + '%.';
    const review = name + ' has a ' + texture + ' texture with notes of ' + flavorA + ' and ' + flavorB + '. ' + soundLine;
    return { line: line, review: review };
  }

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
    const buf = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * duration)), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  // Shared helper: noise burst through a filter with a quick decay
  function noiseBurst(ctx, t, dur, filterType, freq, peak, q) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx, dur + 0.02);
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;
    filter.Q.value = q || 1;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(peak, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  // Shared helper: short tone with exponential decay
  function tone(ctx, t, dur, type, freqStart, freqEnd, peak) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t);
    if (freqEnd && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
    }
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(peak, t + Math.min(0.02, dur / 4));
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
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

  // ---- Universal sound sequence: bite -> chew -> swallow (-> burp) ----

  function playProfile(ctx, p) {
    const t = ctx.currentTime + 0.02;
    const r = p.rand;
    const base = p.pitch;

    // Bite: optional metal clang, then a snap
    if (p.metal > 0.3) {
      const ratios = [1, 2.76, 5.4];
      ratios.forEach((ratio, i) => {
        tone(ctx, t, 0.5 + p.metal * 0.8, 'sine', base * 2 * ratio, base * 2 * ratio * 0.99, 0.12 * p.metal / (i + 1));
      });
    }
    noiseBurst(ctx, t, 0.04, 'highpass', 2500 + base * 2, 0.2 + p.snap * 0.6, 2);

    // Chew: crunch bursts or squelches, with sizzle tails if energetic
    const gap = 0.14 + (1 - p.crunchiness) * 0.1;
    const chewStart = t + 0.12;
    for (let i = 0; i < p.chews; i++) {
      const at = chewStart + i * gap;
      if (p.squish > p.crunchiness) {
        tone(ctx, at, 0.18, 'sawtooth', base * 1.5, base * 0.4, 0.1 + p.squish * 0.2);
      } else {
        noiseBurst(ctx, at, 0.05 + p.crunchiness * 0.08, 'bandpass', 800 + r() * 2000 * (0.5 + p.crunchiness), 0.4 + p.crunchiness * 0.5, 1 + r() * 2);
      }
      if (p.sizzle > 0.35) {
        for (let k = 0; k < 4; k++) {
          noiseBurst(ctx, at + r() * 0.3, 0.03, 'highpass', 4000, 0.15 * p.sizzle, 2);
        }
      }
    }
    const chewEnd = chewStart + p.chews * gap;

    // Energy hum and hollow thud
    if (p.hum > 0.4) tone(ctx, chewEnd, 0.9, 'sine', base * 2, base * 2 * 0.98, 0.1 * p.hum);
    if (p.thud > 0.5) tone(ctx, chewEnd, 0.3, 'sine', base * 0.25, base * 0.125, 0.5 * p.thud);

    // Swallow: pitch-dropping gulp with a slurp of noise
    const swallowAt = chewEnd + 0.05;
    tone(ctx, swallowAt, 0.45, 'sine', base * 0.8, base * 0.25, 0.3 + p.slurp * 0.2);
    noiseBurst(ctx, swallowAt, 0.3, 'lowpass', 400 + p.slurp * 800, 0.1 + p.slurp * 0.2, 1);

    if (p.burp) burp(ctx, swallowAt + 0.6);
  }

  // Empty air: hollow vacuum whoosh and ethereal shimmer
  function voidGulp(ctx) {
    const t = ctx.currentTime + 0.02;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx, 1.8);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 2;
    filter.frequency.setValueAtTime(2400, t);
    filter.frequency.exponentialRampToValueAtTime(120, t + 1.6);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.5, t + 0.3);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 1.8);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(t);
    src.stop(t + 1.85);
    tone(ctx, t, 1.6, 'sine', 320, 45, 0.25);
    tone(ctx, t + 0.9, 0.5, 'sine', 90, 40, 0.3);
    tone(ctx, t, 2, 'triangle', 660, 220, 0.06);
  }

  // ---- UI sounds ----

  let lastTickAt = 0;
  // Each printable key gets a pitch from its character code; backspace gets a lower tick
  function typeTick(code, isBackspace) {
    const now = performance.now();
    if (now - lastTickAt < 18) return;
    lastTickAt = now;
    const ctx = getCtx();
    if (!ctx) return;
    const t = ctx.currentTime + 0.005;
    if (isBackspace) {
      tone(ctx, t, 0.06, 'triangle', 260, 160, 0.14);
      return;
    }
    const freq = 400 + (code % 48) * 25;
    tone(ctx, t, 0.03, 'square', freq, freq * 0.9, 0.05);
    noiseBurst(ctx, t, 0.012, 'highpass', 3000 + (code % 7) * 400, 0.08, 1);
  }

  function rattle(ctx, t, intensity) {
    const n = 2 + Math.round(intensity * 5);
    for (let i = 0; i < n; i++) {
      noiseBurst(ctx, t + i * 0.05, 0.02, 'bandpass', 1500 + Math.random() * 1000, 0.1 + intensity * 0.2, 3);
    }
  }

  let lastHoverAt = 0;
  btn.addEventListener('pointerenter', () => {
    if (!audioCtx) return; // no sound until the user has interacted
    const now = performance.now();
    if (now - lastHoverAt < 120) return;
    lastHoverAt = now;
    const ctx = getCtx();
    if (!ctx) return;
    const intensity = parseFloat(btn.style.getPropertyValue('--shake')) || 0;
    rattle(ctx, ctx.currentTime + 0.005, intensity);
  });

  function hoverBlip() {
    if (!audioCtx) return;
    const ctx = getCtx();
    if (!ctx) return;
    tone(ctx, ctx.currentTime + 0.005, 0.08, 'sine', 880, 1320, 0.05);
  }
  cravingBtn.addEventListener('focus', hoverBlip);
  cravingBtn.addEventListener('pointerenter', hoverBlip);

  // ---- Hazard audio routines ----

  // Car battery: sizzle crackle over a low electric buzz
  function acidSizzle(ctx, t) {
    for (let i = 0; i < 18; i++) {
      noiseBurst(ctx, t + Math.random() * 0.9, 0.03, 'highpass', 3000 + Math.random() * 4000, 0.35, 2);
    }
    tone(ctx, t, 0.9, 'sawtooth', 120, 90, 0.12);
    tone(ctx, t + 0.9, 0.2, 'square', 900, 400, 0.15);
  }

  // Fiberglass: a dense shimmer of tiny itchy high pitched ticks
  function fiberglassShimmer(ctx, t) {
    for (let i = 0; i < 40; i++) {
      tone(ctx, t + Math.random() * 0.8, 0.03, 'sine', 6000 + Math.random() * 3000, 5000, 0.08);
    }
    noiseBurst(ctx, t, 0.8, 'highpass', 7000, 0.06, 0.7);
  }

  // Uranium: Geiger counter click bursts
  function geigerClicks(ctx, t) {
    for (let burst = 0; burst < 3; burst++) {
      const start = t + burst * 0.45;
      const count = 10 + Math.floor(Math.random() * 10);
      for (let i = 0; i < count; i++) {
        noiseBurst(ctx, start + Math.random() * 0.35, 0.012, 'highpass', 2000, 0.8, 0.5);
      }
    }
    tone(ctx, t + 1.5, 0.3, 'sine', 1800, 1200, 0.05);
  }

  // Lava: thermal sizzle that swells and fades
  function thermalSizzle(ctx, t) {
    noiseBurst(ctx, t, 1.6, 'bandpass', 3000, 0.25, 0.8);
    for (let i = 0; i < 12; i++) {
      noiseBurst(ctx, t + Math.random() * 1.4, 0.04, 'highpass', 4000, 0.3, 1.5);
    }
    tone(ctx, t, 1.4, 'sawtooth', 70, 55, 0.08);
  }

  // Microplastics: tiny plinks of plastic confetti
  function plinks(ctx, t) {
    for (let i = 0; i < 25; i++) {
      tone(ctx, t + Math.random() * 0.9, 0.06, 'sine', 1500 + Math.random() * 1500, 1200, 0.1);
    }
  }

  // Wet cement: low slow gurgle
  function cementGurgle(ctx, t) {
    tone(ctx, t, 1.2, 'sine', 90, 55, 0.35);
    noiseBurst(ctx, t, 1.2, 'lowpass', 300, 0.2, 1);
    for (let i = 0; i < 4; i++) {
      tone(ctx, t + 0.2 + i * 0.25, 0.15, 'sine', 180, 80, 0.15);
    }
  }

  // Lego: stomp thump then tiny plastic stud clicks
  function legoStomp(ctx, t) {
    tone(ctx, t, 0.25, 'sine', 120, 40, 0.6);
    for (let i = 0; i < 4; i++) {
      tone(ctx, t + 0.35 + i * 0.07, 0.03, 'square', 2600 - i * 200, 2200, 0.08);
    }
  }

  // Neutron star: sub-bass hum with a falling high whine
  function neutronHum(ctx, t) {
    tone(ctx, t, 1.8, 'sine', 40, 35, 0.5);
    tone(ctx, t, 1.5, 'sine', 4000, 1800, 0.06);
  }

  // ---- Logging and rendering ----

  function addLog(food, text, verdict, rating, forbidden) {
    const entry = {
      food,
      text,
      verdict,
      aftertaste: pick(aftertastes),
      rating,
      forbidden: Boolean(forbidden),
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
      if (h.forbidden) li.className = 'forbidden';
      const strong = document.createElement('strong');
      strong.textContent = h.food + (h.forbidden ? ' (Forbidden)' : '');
      const small = document.createElement('small');
      small.textContent = h.verdict + ' | Rating ' + h.rating + '/10 | Aftertaste: ' + h.aftertaste;
      li.appendChild(strong);
      li.appendChild(small);
      if (h.review) {
        const note = document.createElement('small');
        note.textContent = h.review;
        li.appendChild(note);
      }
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

  function setReaction(text, hazardous) {
    reaction.textContent = text;
    reaction.classList.toggle('hazard', Boolean(hazardous));
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const food = input.value.trim();
    const ctx = getCtx();

    if (!food) {
      if (ctx) voidGulp(ctx);
      setReaction('You ate nothing. The void took a bite out of your silence.', false);
      input.focus();
      return;
    }

    const hazard = findHazard(food);
    animateBite(food);

    let text;
    let verdict;
    let rating;
    if (hazard) {
      text = pick(hazard.notes);
      verdict = hazard.verdict;
      rating = Math.floor(Math.random() * 4) + 1;
      if (ctx) hazard.audio(ctx, ctx.currentTime + 0.02);
    } else {
      const name = food.length > 40 ? food.slice(0, 40) + '...' : food;
      const profile = buildProfile(food);
      const generated = buildReview(name, profile);
      text = generated.line;
      verdict = profile.label;
      rating = profile.rating;
      if (ctx) playProfile(ctx, profile);
      addLog(food, text, verdict, rating, false);
      history[0].review = generated.review;
      save();
      renderLog();
      setReaction(text, false);
      input.value = '';
      updateButton();
      input.focus();
      return;
    }

    setReaction(text, true);
    addLog(food, text, verdict, rating, true);
    input.value = '';
    updateButton();
    input.focus();
  });

  // Typing sounds, and backspace gets its own lower tick
  input.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Backspace') {
      typeTick(0, true);
    } else if (e.key.length === 1) {
      typeTick(e.key.charCodeAt(0), false);
    }
  });

  // Forbidden Craving: fills the input with a random inedible thing and plays a roll sound
  cravingBtn.addEventListener('click', () => {
    const pickedCraving = pick(cravings);
    input.value = pickedCraving;
    updateButton();
    const ctx = getCtx();
    if (ctx) {
      const base = 220 + (hashString(pickedCraving) % 880);
      const t = ctx.currentTime + 0.01;
      [1, 1.25, 1.5, 2].forEach((mult, i) => {
        tone(ctx, t + i * 0.07, 0.12, 'triangle', base * mult, base * mult * 1.01, 0.12);
      });
    }
    setReaction('Forbidden craving: ' + pickedCraving + '. Hit the button if you dare.', false);
    input.focus();
  });

  resetBtn.addEventListener('click', () => {
    if (!window.confirm('Clear your entire eating history?')) return;
    history = [];
    save();
    renderLog();
    const ctx = getCtx();
    if (ctx) {
      const t = ctx.currentTime + 0.01;
      noiseBurst(ctx, t, 0.4, 'highpass', 2000, 0.4, 1);
      tone(ctx, t, 0.6, 'sawtooth', 880, 110, 0.1);
    }
    setReaction('History cleared. Your stomach forgives you.', false);
  });

  renderLog();
})();
