(() => {
  'use strict';

  function start() {
    const form = document.getElementById('eat-form');
    const input = document.getElementById('food-input');
    const eatBtn = document.getElementById('eat-btn');
    const swallowBtn = document.getElementById('swallow-btn');
    const slurpBtn = document.getElementById('slurp-btn');
    const cravingBtn = document.getElementById('craving-btn');
    const chomper = document.getElementById('chomper');
    const biteItem = document.getElementById('bite-item');
    const prompt = document.getElementById('prompt');
    const reaction = document.getElementById('reaction');
    const receipt = document.getElementById('receipt');
    const logEl = document.getElementById('log');
    const countEl = document.getElementById('count');
    const resetBtn = document.getElementById('reset-btn');

    const required = { form, input, eatBtn, swallowBtn, slurpBtn, cravingBtn, chomper, biteItem, prompt, reaction, receipt, logEl, countEl, resetBtn };
    const missing = Object.keys(required).filter((k) => !required[k]);
    if (missing.length) {
      console.error('Eat Anything: missing elements: ' + missing.join(', '));
      return;
    }
    const mouth = chomper.querySelector('.mouth');

    const STORAGE_KEY = 'eat-anything-history-v1';
    const emojis = ['\u{1F374}', '\u{1F60B}', '\u{1F922}', '\u{1F631}', '\u{1F525}', '\u{1F480}', '\u{1F47D}', '\u{1F916}'];
    const mouths = ['\u{1F62E}', '\u{1F604}', '\u{1F60B}', '\u{1F92E}', '\u{1F929}'];
    const aftertastes = ['tingling', 'regret', 'the taste of 1997', 'pure joy', 'a faint hum', 'nothing at all', 'your childhood', 'static'];

    // ---- Procedural forbidden craving generator ----
    const CRAVE_POOLS = {
      states: [
        'unopened', 'radioactive', 'liquid', 'frozen', 'single wet', 'crumpled', 'haunted', 'expired',
        'lukewarm', 'sentient', 'microwaved', 'gift-wrapped', 'soggy', 'pressurized', 'laminated',
        'overdue', 'vintage', 'quantum', 'deep-fried', 'vibrating', 'slightly sunburnt', 'half-melted',
        'freshly rusted', 'wet', 'flaming', 'ticking', 'shrink-wrapped', 'unrefrigerated', 'recalled'
      ],
      materials: [
        'copper wire', 'liquid nitrogen', 'mercury', 'asphalt', 'fiberglass insulation', 'wet cement',
        'lead paint', 'graphite', 'bronze', 'cast iron', 'molten glass', 'hot tar', 'sawdust', 'drywall',
        'motor oil', 'mothballs', 'WD-40', 'bleach', 'sidewalk chalk', 'rubber cement', 'magnesium ribbon',
        'hydrochloric acid', 'helium', 'plutonium dust', 'quicksilver', 'grout', 'fishing line', 'tungsten'
      ],
      objects: [
        'mayonnaise jar', 'parking ticket', 'wet sock', 'dial-up modem motherboard', '5G cellular tower',
        'spool of 14-gauge copper wire', 'traffic cone', 'rubber duck', 'bowling ball', 'thumbtack',
        'Wi-Fi router', 'car battery', 'lego brick', 'VHS tape', 'CRT television', 'floppy disk',
        'garden gnome', 'fire extinguisher', 'toaster', 'bar of soap', 'tennis ball', 'shopping cart',
        'lava lamp', 'jigsaw puzzle piece', 'ceiling fan blade', 'phone charger', 'USB stick', 'fax machine',
        'pager', 'extension cord', 'cassette tape', 'microwave oven', 'bicycle chain', 'pinecone', 'brick'
      ],
      tech: [
        'quantum processor', 'fiber optic cable', 'cryptocurrency wallet', 'satellite dish', 'hard drive platter',
        'server rack', 'circuit board', 'lithium battery cell', 'solar panel', 'router firmware',
        'Bluetooth speaker', 'smoke detector', 'nuclear reactor coolant rod', 'drone propeller', 'airbag sensor'
      ],
      celestial: [
        'neutron star', 'black hole', 'comet tail', 'solar flare', 'Saturn ring fragment', 'moon dust',
        'meteorite', 'dark matter', 'the sun\'s outer corona', 'supernova remnant', 'Mars soil sample',
        'asteroid belt gravel', 'pulsar', 'nebula cloud', 'Venus sulfuric cloud'
      ],
      waste: [
        'spent nuclear fuel rod', 'coal slag', 'toxic sludge', 'pallet of industrial solvent', 'landfill compost',
        'used motor oil drum', 'radioactive mayonnaise', 'expired microwave popcorn bag', 'tire crumb rubber',
        'fly ash', 'paint thinner', 'hospital sharps bin', 'old sewer grease', 'rusted barrel of brine'
      ],
      household: [
        'sock', 'rubber band ball', 'sponge', 'cereal box prize', 'lint trap', 'loose AA battery',
        'pencil eraser', 'cheese grater', 'shower curtain', 'bath mat', 'houseplant soil', 'dish towel',
        'key from a lost drawer', 'wine cork', 'paper towel roll', 'bottle cap', 'dust bunny', 'coat hanger'
      ],
      concepts: [
        'Tuesday', 'the last unread email', 'a pending tax audit', 'the sound of a dial-up modem', 'a Monday morning',
        'an unsolicited opinion', 'a group chat argument', 'a voicemail from 2011', 'a hold music loop',
        'a software update', 'a meeting that could have been an email', 'a stale joke'
      ],
      absurd: [
        'bacon', 'pickle juice', 'a rubber chicken', 'cold gravy', 'a bag of dice', 'birthday candles',
        'a moon boot', 'a sea urchin shell', 'a whole rotisserie chicken', 'a pair of ski goggles', 'a juggling ball',
        'Grandma\'s fridge magnet', 'a drive-thru napkin', 'a tiny hot air balloon', 'a banana peel from 2003'
      ]
    };

    const CRAVE_DETAILS = [
      'the fine unpaid', 'the tracking number still attached', 'a spoon stuck in it', 'a small internal hum',
      'the warranty still active', 'a smiley face drawn in marker', 'the price tag from 1997', 'a faint smell of ozone',
      'a crumpled coupon', 'a sticky note that says do not eat', 'the manual still in it', 'a tiny plastic tag'
    ];
    const CRAVE_SUFFIXES = ['soup', 'sauce', 'jelly', 'spread', 'smoothie', 'gravy', 'pudding'];
    const CRAVE_GAUGES = ['10', '12', '14', '16', '18', '22'];
    const CRAVE_COMBINERS = ['wrapped in', 'stuffed with', 'dipped in', 'served on top of', 'smothered in', 'stacked on'];

    function randomInt(max) {
      if (window.crypto && window.crypto.getRandomValues) {
        const buf = new Uint32Array(1);
        window.crypto.getRandomValues(buf);
        return buf[0] % max;
      }
      return Math.floor(Math.random() * max);
    }
    const randomOf = (arr) => arr[randomInt(arr.length)];
    const randomPoolItem = () => randomOf(CRAVE_POOLS[randomOf(Object.keys(CRAVE_POOLS))]);

    const CRAVE_TEMPLATES = [
      () => randomOf(CRAVE_POOLS.states) + ' ' + randomOf(CRAVE_POOLS.objects),
      () => randomOf(CRAVE_POOLS.states) + ' ' + randomOf(CRAVE_POOLS.materials),
      () => randomOf(CRAVE_POOLS.objects) + ' ' + randomOf(CRAVE_COMBINERS) + ' ' + randomPoolItem(),
      () => randomOf(CRAVE_POOLS.materials) + ' ' + randomOf(CRAVE_SUFFIXES),
      () => 'a single ' + randomOf(CRAVE_POOLS.household) + ' from ' + (1970 + randomInt(60)),
      () => randomOf(CRAVE_POOLS.objects) + ' with ' + randomOf(CRAVE_DETAILS),
      () => randomOf(CRAVE_GAUGES) + '-gauge ' + randomOf(CRAVE_POOLS.materials) + ' spool',
      () => randomOf(CRAVE_POOLS.states) + ' ' + randomOf(CRAVE_POOLS.celestial) + ' ' + randomOf(CRAVE_COMBINERS) + ' ' + randomOf(CRAVE_POOLS.absurd),
      () => randomOf(CRAVE_POOLS.tech) + ' with ' + randomOf(CRAVE_DETAILS),
      () => randomOf(CRAVE_POOLS.waste) + ' on ' + randomOf(CRAVE_POOLS.concepts),
      () => randomOf(CRAVE_POOLS.states) + ' ' + randomOf(CRAVE_POOLS.concepts),
      () => 'a crumpled ' + randomOf(CRAVE_POOLS.objects) + ' ' + randomOf(CRAVE_COMBINERS) + ' ' + randomOf(CRAVE_POOLS.waste)
    ];

    let lastCraving = '';
    function generateCraving() {
      let phrase = '';
      for (let attempt = 0; attempt < 5; attempt++) {
        phrase = randomOf(CRAVE_TEMPLATES)();
        if (randomInt(4) === 0) phrase += ' ' + randomOf(CRAVE_COMBINERS) + ' ' + randomPoolItem();
        if (phrase !== lastCraving) break;
      }
      lastCraving = phrase;
      return phrase;
    }

    const chefOpeners = [
      'Chef is wiping away tears right now.',
      'The whole kitchen just stood up and clapped.',
      'Our head chef has written your name on the wall.',
      'The dishwasher asked to shake your hand.',
      'A waiter just fainted from the sheer joy of it.',
      'The grill has never been so proud.'
    ];
    const chefClosers = [
      'I am so proud of your order.',
      'Outstanding bite.',
      'Five stars across all tables.',
      'Truly a memorable performance.',
      'Our menu will never be the same.',
      'Please come back soon, we have more cursed items.',
      'Gold star for the stomach.'
    ];

    const CHEF_BESPOKE = [
      {
        match: ['wi-fi router', 'wifi router', 'router'],
        action: 'crunch',
        phrase: 'crunched an entire Wi-Fi router',
        line: 'Chef is wiping away tears right now.',
        closer: 'Outstanding bite.'
      },
      {
        match: ['uranium'],
        action: 'slurp',
        phrase: 'drank liquid uranium',
        line: 'The sheer dedication of our customer base is unmatched.',
        closer: 'Truly a glowing performance.'
      }
    ];

    const HAZARDS = [
      {
        name: 'Metal',
        match: [/\b(metals?|iron|steel|lead|copper|aluminum|aluminium|brass|screws?|nails?|car batter(?:y|ies))\b/],
        notes: [
          'Cold, sharp, and it rings when your teeth touch it. Faint taste of pennies.',
          'Metal: a bell in your mouth that nobody asked to ring. Your fillings are on strike.'
        ],
        receipt: 'Tastes like raw iron and dental debt.',
        verdict: 'Clangy',
        audio: metalAudio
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
      },
      {
        name: 'Tech & AI',
        match: [/\b(grok|servers?|gpus?|datacenters?|h100|vram|motherboards?|rams?|circuits?)\b/],
        notes: [
          'Electric, buzzing, and it smells faintly of ozone. Thermal paste on the back of your teeth.',
          'Tech & AI: a rack of fans spinning up inside your cheek. Neural static everywhere.'
        ],
        receipt: 'Ingested 80GB of VRAM and burning thermal paste.',
        verdict: 'Overclocked',
        audio: techAudio
      },
      {
        name: 'Explosive',
        match: [/\b(time ?bombs?|bombs?|c4|dynamite|explosives?|grenades?)\b/],
        notes: [
          'Ticking, then a flash of enamel. The clock was not joking.',
          'Explosive: a timer in your mouth and a bang you will feel in your jaw for a week.'
        ],
        receipt: 'Ticking stopped. Your molars are now shrapnel.',
        verdict: 'Ticking',
        audio: bombAudio
      }
    ];

    // The three one-click ways to eat. Each has its own sound, verbs, and aftermath lines.
    const ACTIONS = {
      crunch: {
        label: 'Crunch it',
        verb: 'crunched',
        verbPrefix: 'Crunch',
        sound: crunchSound,
        aftermath: [
          'Grit is lodged between your molars and it is organizing.',
          'Your jaw is still doing the chewing motion without permission.',
          'Fragments are in your gums. They are not leaving quietly.'
        ]
      },
      swallow: {
        label: 'Swallow whole',
        verb: 'swallowed',
        verbPrefix: 'Swallow',
        sound: swallowSound,
        aftermath: [
          'It is still in there. Waving.',
          'The choking lasted longer than the swallowing.',
          'You felt it sink with a heavy thud and a small existential sigh.'
        ]
      },
      slurp: {
        label: 'Slurp it',
        verb: 'slurped',
        verbPrefix: 'Slurp',
        sound: slurpSound,
        aftermath: [
          'Your tongue is buzzing and will be for an hour.',
          'The aftertaste is a fizzing gurgle that will not stop.',
          'Your stomach is bubbling like a tiny cauldron.'
        ]
      }
    };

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

    // Runs a sound or decoration step. A failure here must never block the UI.
    function safely(fn) {
      try {
        fn();
      } catch (e) {
        if (window.console) console.warn('Eat Anything: sound step skipped', e);
      }
    }

    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const clamp01 = (x) => Math.max(0, Math.min(1, x));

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

    const pickFrom = (arr, r) => arr[Math.floor(r() * arr.length)];

    const TEXTURES = ['gritty', 'silky', 'springy', 'brittle', 'gooey', 'fizzy', 'fibrous', 'waxy', 'glassy', 'spongy', 'static-charged', 'hollow'];
    const FLAVORS = ['burnt toast', 'rain on hot metal', 'old pennies', 'cotton candy', 'dying fireworks', 'wet cardboard', 'lightning', 'sweet regret', 'licorice from the void', 'a thunderstorm', 'bubblegum on a bus seat', 'pure static', 'a library book', 'copper and nostalgia', 'mystery sauce', 'fried ozone'];
    const CATEGORY_LABELS = { metal: 'Clangy', wet: 'Gloopy', energy: 'Buzzing', crunch: 'Snappy', soft: 'Pillowy' };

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

      return {
        rand: rand,
        label: label,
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
    }

    function buildReview(name, p) {
      const r = p.rand;
      const texture = pickFrom(TEXTURES, r);
      const flavorA = pickFrom(FLAVORS, r);
      const flavorB = pickFrom(FLAVORS, r);
      const soundLine = 'Sound profile: ' + p.label + ', ' + Math.round(p.pitch) + ' Hz base, crunch ' + Math.round(p.crunchiness * 100) + ' percent, squish ' + Math.round(p.squish * 100) + ' percent.';
      return name + ' has a ' + texture + ' texture with notes of ' + flavorA + ' and ' + flavorB + '. ' + soundLine;
    }

    function findHazard(food) {
      const lower = food.toLowerCase();
      for (const h of HAZARDS) {
        if (h.match.some((m) => (m instanceof RegExp ? m.test(lower) : lower.includes(m)))) return h;
      }
      return null;
    }

    function buildChefMessage(food, actionKey, profile) {
      const action = ACTIONS[actionKey];
      const name = food.length > 40 ? food.slice(0, 40) + '...' : food;
      const lower = food.toLowerCase();
      const hz = findHazard(food);
      if (hz && hz.receipt) {
        return "You put " + name + " in your mouth. " + hz.receipt + " I'm proud of you chef.";
      }
      const bespoke = CHEF_BESPOKE.find((b) => b.action === actionKey && b.match.some((m) => lower.includes(m)));
      if (bespoke) {
        return 'Order complete! You just ' + bespoke.phrase + '. ' + bespoke.line + ' ' + bespoke.closer;
      }
      const opener = pick(chefOpeners);
      const closer = pickFrom(chefClosers, profile.rand);
      const detail = 'Your ' + profile.label.toLowerCase() + ' technique earned a ' + profile.rating + ' out of 10 from the kitchen.';
      return 'Order complete! You just ' + action.verb + ' ' + name + '. ' + opener + ' ' + detail + ' ' + closer;
    }

    // iOS/WebKit can leave the context 'suspended' or 'interrupted' after the tab is backgrounded.
    // resume() only works inside a user gesture, so every sound path goes through here.
    function resumeAudio() {
      if (!audioCtx || audioCtx.state === 'running' || audioCtx.state === 'closed') return;
      try {
        const p = audioCtx.resume();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch (e) { /* ignore */ }
    }

    function getCtx() {
      try {
        if (!audioCtx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return null;
          audioCtx = new AC();
        }
        resumeAudio();
        return audioCtx;
      } catch (e) {
        return null;
      }
    }

    function noiseBuffer(ctx, duration) {
      const buf = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * duration)), ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      return buf;
    }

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

    function crunchSound(ctx, p) {
      const t = ctx.currentTime + 0.02;
      const r = p.rand;
      const base = p.pitch;
      const n = 16 + Math.round(p.crunchiness * 16) + p.chews * 2;
      const spread = 0.9 + p.crunchiness * 0.8;
      for (let i = 0; i < n; i++) {
        const at = t + (i / n) * spread + (r() - 0.5) * 0.03;
        const freq = 500 + r() * 2500 * (0.4 + p.crunchiness);
        noiseBurst(ctx, Math.max(t, at), 0.03 + r() * 0.05, 'bandpass', freq, 0.3 + p.crunchiness * 0.5, 1 + r() * 4);
      }
      const snaps = Math.ceil(p.snap * 4) + 1;
      for (let i = 0; i < snaps; i++) {
        noiseBurst(ctx, t + r() * spread, 0.02, 'highpass', 3500 + r() * 3000, 0.5, 2);
      }
      if (p.metal > 0.3) tone(ctx, t + 0.1, 0.4, 'sine', base * 3, base * 2.9, 0.08 * p.metal);
      tone(ctx, t, spread + 0.2, 'sawtooth', base * 0.4, base * 0.3, 0.04 + p.thud * 0.05);
    }

    function swallowSound(ctx, p) {
      const t = ctx.currentTime + 0.02;
      const r = p.rand;
      const base = p.pitch;
      tone(ctx, t, 0.5, 'sine', 150, 35, 0.9);
      noiseBurst(ctx, t, 0.08, 'lowpass', 300, 0.5, 1);
      let at = t + 0.25;
      const coughs = 3 + Math.floor(r() * 4);
      for (let i = 0; i < coughs; i++) {
        const f = 300 + r() * 500;
        tone(ctx, at, 0.12, 'sawtooth', f * 1.5, f * 0.6, 0.12);
        noiseBurst(ctx, at, 0.1, 'bandpass', f * 2, 0.25, 2);
        at += 0.12 + r() * 0.25;
      }
      tone(ctx, at + 0.05, 0.5, 'sine', base * 0.7, base * 0.2, 0.35);
      if (p.burp) burp(ctx, at + 0.6);
    }

    function slurpSound(ctx, p) {
      const t = ctx.currentTime + 0.02;
      const r = p.rand;
      const base = p.pitch;
      for (let i = 0; i < 14; i++) {
        noiseBurst(ctx, t + r() * 0.8, 0.02 + r() * 0.02, 'highpass', 4000 + r() * 4000, 0.2 + p.sizzle * 0.2, 2);
      }
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer(ctx, 0.9);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 3;
      filter.frequency.setValueAtTime(300, t);
      filter.frequency.exponentialRampToValueAtTime(1400, t + 0.7);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.4, t + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
      src.connect(filter).connect(gain).connect(ctx.destination);
      src.start(t);
      src.stop(t + 0.92);
      for (let i = 0; i < 8; i++) {
        const at = t + 0.3 + r() * 0.9;
        const f = base * (0.8 + r());
        tone(ctx, at, 0.08, 'sine', f, f * 1.8, 0.12);
      }
    }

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

    let lastTickAt = 0;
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

    function acidSizzle(ctx, t) {
      for (let i = 0; i < 18; i++) {
        noiseBurst(ctx, t + Math.random() * 0.9, 0.03, 'highpass', 3000 + Math.random() * 4000, 0.35, 2);
      }
      tone(ctx, t, 0.9, 'sawtooth', 120, 90, 0.12);
      tone(ctx, t + 0.9, 0.2, 'square', 900, 400, 0.15);
    }

    function fiberglassShimmer(ctx, t) {
      for (let i = 0; i < 40; i++) {
        tone(ctx, t + Math.random() * 0.8, 0.03, 'sine', 6000 + Math.random() * 3000, 5000, 0.08);
      }
      noiseBurst(ctx, t, 0.8, 'highpass', 7000, 0.06, 0.7);
    }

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

    function thermalSizzle(ctx, t) {
      noiseBurst(ctx, t, 1.6, 'bandpass', 3000, 0.25, 0.8);
      for (let i = 0; i < 12; i++) {
        noiseBurst(ctx, t + Math.random() * 1.4, 0.04, 'highpass', 4000, 0.3, 1.5);
      }
      tone(ctx, t, 1.4, 'sawtooth', 70, 55, 0.08);
    }

    function plinks(ctx, t) {
      for (let i = 0; i < 25; i++) {
        tone(ctx, t + Math.random() * 0.9, 0.06, 'sine', 1500 + Math.random() * 1500, 1200, 0.1);
      }
    }

    function cementGurgle(ctx, t) {
      tone(ctx, t, 1.2, 'sine', 90, 55, 0.35);
      noiseBurst(ctx, t, 1.2, 'lowpass', 300, 0.2, 1);
      for (let i = 0; i < 4; i++) {
        tone(ctx, t + 0.2 + i * 0.25, 0.15, 'sine', 180, 80, 0.15);
      }
    }

    function legoStomp(ctx, t) {
      tone(ctx, t, 0.25, 'sine', 120, 40, 0.6);
      for (let i = 0; i < 4; i++) {
        tone(ctx, t + 0.35 + i * 0.07, 0.03, 'square', 2600 - i * 200, 2200, 0.08);
      }
    }

    function neutronHum(ctx, t) {
      tone(ctx, t, 1.8, 'sine', 40, 35, 0.5);
      tone(ctx, t, 1.5, 'sine', 4000, 1800, 0.06);
    }

    // Metal: FM bell with a non-harmonic ratio (1.4), then teeth grinding.
    function fmBell(ctx, t, base) {
      const carrier = ctx.createOscillator();
      const modulator = ctx.createOscillator();
      const modGain = ctx.createGain();
      const gain = ctx.createGain();
      carrier.type = 'sine';
      modulator.type = 'sine';
      carrier.frequency.setValueAtTime(base, t);
      modulator.frequency.setValueAtTime(base * 1.4, t);
      modGain.gain.setValueAtTime(base * 3, t);
      modGain.gain.exponentialRampToValueAtTime(1, t + 1.2);
      modulator.connect(modGain).connect(carrier.frequency);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.3, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
      carrier.connect(gain).connect(ctx.destination);
      carrier.start(t);
      modulator.start(t);
      carrier.stop(t + 1.5);
      modulator.stop(t + 1.5);
    }

    function teethGrind(ctx, t) {
      for (let i = 0; i < 10; i++) {
        noiseBurst(ctx, t + i * 0.06, 0.05, 'bandpass', 2200 + Math.random() * 1800, 0.3, 5);
      }
    }

    function metalAudio(ctx, t) {
      fmBell(ctx, t, 330);
      teethGrind(ctx, t + 0.15);
    }

    // Tech & AI: electrical hum with buzz, a capacitor discharge sweep, then high-frequency crunch.
    function techAudio(ctx, t) {
      const hum = ctx.createOscillator();
      const humGain = ctx.createGain();
      hum.type = 'sawtooth';
      hum.frequency.setValueAtTime(120, t);
      humGain.gain.setValueAtTime(0.0001, t);
      humGain.gain.exponentialRampToValueAtTime(0.12, t + 0.05);
      humGain.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
      hum.connect(humGain).connect(ctx.destination);
      hum.start(t);
      hum.stop(t + 0.95);
      tone(ctx, t + 0.9, 0.5, 'sawtooth', 2400, 60, 0.18);
      for (let i = 0; i < 16; i++) {
        noiseBurst(ctx, t + 1.2 + Math.random() * 0.5, 0.012, 'highpass', 6000 + Math.random() * 4000, 0.3, 2);
      }
    }

    // Explosive: fast clock-tick beeps that speed up, a teeth crack, then a deep sub-bass thud.
    function bombAudio(ctx, t) {
      let at = t;
      let gap = 0.16;
      for (let i = 0; i < 8; i++) {
        tone(ctx, at, 0.04, 'square', 1200, 1100, 0.12);
        at += gap;
        gap *= 0.82;
      }
      noiseBurst(ctx, at, 0.04, 'bandpass', 2500, 0.6, 3);
      noiseBurst(ctx, at + 0.02, 0.08, 'highpass', 5000, 0.4, 2);
      tone(ctx, at, 1.2, 'sine', 55, 28, 0.9);
      noiseBurst(ctx, at, 0.6, 'lowpass', 180, 0.5, 1);
    }

    function addLog(entry) {
      history.unshift({
        food: entry.food,
        text: entry.text,
        verdict: entry.verdict,
        action: entry.action,
        aftertaste: pick(aftertastes),
        rating: entry.rating,
        forbidden: Boolean(entry.forbidden),
        review: entry.review || '',
        time: new Date().toISOString()
      });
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
        const actionPart = h.action ? h.action + ' | ' : '';
        small.textContent = actionPart + h.verdict + ' | Rating ' + h.rating + ' out of 10 | Aftertaste: ' + h.aftertaste;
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
      if (!mouth) return;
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

    // Live-region text. Clears first, then sets on a later tick so screen readers announce the new text.
    function announce(el, text) {
      el.textContent = '';
      setTimeout(() => { el.textContent = text; }, 40);
    }

    function setReaction(text, hazardous) {
      announce(reaction, text);
      reaction.classList.toggle('hazard', Boolean(hazardous));
    }

    function setReceipt(text, hazardous) {
      announce(receipt, text);
      receipt.classList.toggle('hazard', Boolean(hazardous));
    }

    // Button labels follow what is typed, e.g. "Crunch car battery". Empty input restores the plain labels.
    function shortName(food) {
      return food.length > 24 ? food.slice(0, 24) + '...' : food;
    }

    function updateLabels() {
      const food = input.value.trim();
      if (!food) {
        eatBtn.textContent = ACTIONS.crunch.label;
        swallowBtn.textContent = ACTIONS.swallow.label;
        slurpBtn.textContent = ACTIONS.slurp.label;
        return;
      }
      const short = shortName(food);
      eatBtn.textContent = ACTIONS.crunch.verbPrefix + ' ' + short;
      swallowBtn.textContent = ACTIONS.swallow.verbPrefix + ' ' + short;
      slurpBtn.textContent = ACTIONS.slurp.verbPrefix + ' ' + short;
    }

    // One click: eat the typed item with the chosen verb, right away. Never moves focus.
    function eatNow(actionKey) {
      const action = ACTIONS[actionKey];
      if (!action) return;
      const food = input.value.trim();
      const ctx = getCtx();

      if (!food) {
        if (ctx) safely(() => voidGulp(ctx));
        announce(prompt, '');
        setReceipt('', false);
        setReaction('You ate nothing. The void took a bite out of your silence.', false);
        return;
      }

      const hazard = findHazard(food);
      const name = food.length > 40 ? food.slice(0, 40) + '...' : food;
      const profile = buildProfile(food);

      safely(() => animateBite(food));
      if (ctx) {
        safely(() => action.sound(ctx, profile));
        if (hazard) safely(() => hazard.audio(ctx, ctx.currentTime + 0.6));
      }

      const review = buildReview(name, profile);
      const flavor = hazard ? pick(hazard.notes) : review;
      const aftermath = action.aftermath[Math.floor(profile.rand() * action.aftermath.length)];
      const rating = hazard ? Math.floor(Math.random() * 4) + 1 : profile.rating;
      const verdict = hazard ? hazard.verdict : profile.label;
      const chefMessage = buildChefMessage(food, actionKey, profile);

      announce(prompt, 'You just put ' + name + ' in your mouth and ' + action.verb + ' it!');
      setReceipt(chefMessage, Boolean(hazard));
      setReaction(flavor + ' ' + aftermath, Boolean(hazard));

      addLog({
        food: food,
        text: chefMessage,
        verdict: verdict,
        action: action.label,
        rating: rating,
        forbidden: Boolean(hazard),
        review: flavor + ' ' + aftermath
      });

      input.value = '';
      updateLabels();
    }

    // Enter in the text field submits the form, which eats with Crunch.
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      eatNow('crunch');
    });

    // Explicit Crunch click listener. preventDefault stops the form submit so one tap eats once.
    eatBtn.addEventListener('click', (e) => {
      e.preventDefault();
      eatNow('crunch');
    });

    swallowBtn.addEventListener('click', (e) => {
      e.preventDefault();
      eatNow('swallow');
    });

    slurpBtn.addEventListener('click', (e) => {
      e.preventDefault();
      eatNow('slurp');
    });

    input.addEventListener('input', updateLabels);

    input.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Backspace') {
        safely(() => typeTick(0, true));
      } else if (e.key.length === 1) {
        safely(() => typeTick(e.key.charCodeAt(0), false));
      }
    });

    cravingBtn.addEventListener('click', () => {
      const picked = generateCraving();
      input.value = picked;
      updateLabels();
      const ctx = getCtx();
      if (ctx) {
        safely(() => {
          const base = 220 + (hashString(picked) % 880);
          const t = ctx.currentTime + 0.01;
          [1, 1.25, 1.5, 2].forEach((mult, i) => {
            tone(ctx, t + i * 0.07, 0.12, 'triangle', base * mult, base * mult * 1.01, 0.12);
          });
        });
      }
      setReaction('Forbidden craving: ' + picked + '. Pick a way to eat it if you dare.', false);
    });

    resetBtn.addEventListener('click', () => {
      if (!window.confirm('Clear your entire eating history?')) return;
      history = [];
      save();
      renderLog();
      announce(prompt, '');
      setReceipt('', false);
      const ctx = getCtx();
      if (ctx) {
        safely(() => {
          const t = ctx.currentTime + 0.01;
          noiseBurst(ctx, t, 0.4, 'highpass', 2000, 0.4, 1);
          tone(ctx, t, 0.6, 'sawtooth', 880, 110, 0.1);
        });
      }
      setReaction('History cleared. Your stomach forgives you.', false);
    });

    // Returning from the home screen or another tab: resume the context so sounds keep working.
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) resumeAudio();
    });
    window.addEventListener('focus', resumeAudio);
    window.addEventListener('pageshow', resumeAudio);
    // Any real user gesture also unlocks audio on iOS.
    ['pointerdown', 'touchend', 'keydown'].forEach((evt) => {
      document.addEventListener(evt, resumeAudio, { passive: true });
    });

    renderLog();
    updateLabels();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
