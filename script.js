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

  const verdicts = ['Crunchy', 'Squishy', 'Glowing', 'Suspicious', 'Electric', 'Mushy', 'Cosmic', 'Questionable'];
  const aftertastes = ['tingling', 'regret', 'the taste of 1997', 'pure joy', 'a faint hum', 'nothing at all', 'your childhood', 'static'];

  const cravings = [
    'microplastics', 'wet cement', 'lava', 'fiberglass insulation', 'uranium 235',
    'car battery', 'neutron star', 'lego', 'jet fuel', 'mothballs', 'a traffic cone',
    'WD-40', 'sidewalk chalk', 'drywall', 'a rubber duck', 'hot tar', 'bleach',
    'the Wi-Fi router', 'a thumbtack', 'a bowling ball'
  ];

  // Bespoke hazards. Matched by substring against the lowercased input.
  // Each has its own tasting notes and its own procedural audio routine.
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

  function findHazard(food) {
    const lower = food.toLowerCase();
    for (const h of HAZARDS) {
      if (h.match.some((m) => lower.includes(m))) return h;
    }
    return null;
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

  function crunch(ctx, t, pitch) {
    noiseBurst(ctx, t, 0.12, 'bandpass', 1200 * pitch, 0.9, 1.5);
  }

  function gulp(ctx, t) {
    tone(ctx, t, 0.4, 'sine', 260, 90, 0.5);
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

  // ---- Reactions ----

  function addLog(food, text, hazard) {
    const entry = {
      food,
      text,
      verdict: hazard ? hazard.verdict : pick(verdicts),
      aftertaste: pick(aftertastes),
      rating: hazard ? Math.floor(Math.random() * 4) + 1 : Math.floor(Math.random() * 11),
      forbidden: Boolean(hazard),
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
    if (!food) {
      setReaction('You have to type something first. Air is not on the menu... yet.', false);
      input.focus();
      return;
    }
    const hazard = findHazard(food);
    animateBite(food);

    let text;
    const ctx = getCtx();
    if (hazard) {
      text = pick(hazard.notes);
      if (ctx) hazard.audio(ctx, ctx.currentTime + 0.02);
    } else {
      text = pick(reactions).replace('{x}', food);
      playEatSound();
    }

    setReaction(text, hazard);
    addLog(food, text, hazard);
    input.value = '';
    updateButton();
    input.focus();
  });

  // Forbidden Craving: fills the input with a random inedible thing, never eats it
  cravingBtn.addEventListener('click', () => {
    const pickedCraving = pick(cravings);
    input.value = pickedCraving;
    updateButton();
    setReaction('Forbidden craving: ' + pickedCraving + '. Hit the button if you dare.', false);
    input.focus();
  });

  resetBtn.addEventListener('click', () => {
    if (!window.confirm('Clear your entire eating history?')) return;
    history = [];
    save();
    renderLog();
    setReaction('History cleared. Your stomach forgives you.', false);
  });

  renderLog();
})();
