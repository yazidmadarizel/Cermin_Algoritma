/**
 * Cermin Algoritma: Eksplorasi Identitas & Potensi Diri dalam Seni Generatif
 * Menggunakan p5.js (HSB color space, Perlin noise, randomSeed, transformasi polar, dan rekursi fraktal)
 */

// Palet warna emosi dalam format HSB: [Hue (0-360), Saturation (0-100), Brightness (0-100)]
const MOOD_PALETTES = {
  tenang: {
    label: "Tenang & Reflektif",
    bg: [222, 65, 9],
    colors: [
      [195, 78, 92],
      [172, 68, 86],
      [215, 62, 95],
      [240, 48, 88]
    ],
    toneMsg: "Ketenangan bukan berarti pasif, melainkan ruang jernih untuk mendengar arah dirimu sendiri."
  },
  optimis: {
    label: "Bersemangat & Optimis",
    bg: [18, 60, 10],
    colors: [
      [34, 88, 98],
      [12, 82, 96],
      [48, 84, 96],
      [345, 72, 94]
    ],
    toneMsg: "Antusiasmemu adalah energi penggerak yang mampu menyalakan ide-ide baru di sekitarmu."
  },
  fokus: {
    label: "Fokus & Analitis",
    bg: [232, 62, 10],
    colors: [
      [226, 72, 96],
      [190, 82, 94],
      [260, 62, 92],
      [175, 60, 88]
    ],
    toneMsg: "Kejelasan pikirmu membantu memecah tantangan besar menjadi langkah-langkah yang dapat ditaklukkan."
  },
  syukur: {
    label: "Hangat & Bersyukur",
    bg: [162, 58, 9],
    colors: [
      [152, 72, 88],
      [44, 78, 95],
      [128, 56, 86],
      [182, 62, 90]
    ],
    toneMsg: "Rasa syukur membuat hal-hal sederhana terasa cukup, sekaligus menguatkan fondasi mentalmu."
  },
  tangguh: {
    label: "Tangguh & Berani",
    bg: [275, 58, 10],
    colors: [
      [318, 76, 95],
      [278, 68, 96],
      [352, 74, 95],
      [205, 68, 92]
    ],
    toneMsg: "Keberanian bukan berarti tanpa rasa ragu, melainkan tetap melangkah meski tantangan masih terasa berat."
  }
};

// Contoh inspirasi refleksi
const INSPIRATION_PRESETS = [
  {
    name: "Nadia",
    strength: "Teliti, Peduli, Kritis",
    goal: "Berani menyampaikan gagasan saat diskusi kelas",
    mood: "fokus",
    energy: 7,
    confidence: 6
  },
  {
    name: "Raka",
    strength: "Adaptif, Kreatif, Sabar",
    goal: "Menuntaskan proyek kreatif tanpa menunda",
    mood: "optimis",
    energy: 8,
    confidence: 8
  },
  {
    name: "Sora",
    strength: "Pendengar Baik, Jujur, Ulet",
    goal: "Memberi waktu istirahat yang cukup untuk diri sendiri",
    mood: "tenang",
    energy: 4,
    confidence: 5
  },
  {
    name: "Bima",
    strength: "Pantang Menyerah, Analitis, Kolaboratif",
    goal: "Belajar dari kegagalan debugging dengan kepala dingin",
    mood: "tangguh",
    energy: 6,
    confidence: 9
  },
  {
    name: "Laras",
    strength: "Hangat, Terstruktur, Penuh Rasa Ingin Tahu",
    goal: "Mensyukuri tiga hal kecil sebelum tidur setiap malam",
    mood: "syukur",
    energy: 5,
    confidence: 7
  }
];

// State aplikasi
const state = {
  name: "Aruna",
  strength: "Tangguh, Pembelajar, Empatis",
  goal: "Konsisten belajar sedikit demi sedikit setiap hari",
  mood: "tenang",
  energy: 6,
  confidence: 7,
  appreciation: 1,
  showCaption: true,
  isPaused: false,
  seed: 0,
  seedHex: "#000000",
  shortQuote: ""
};

let mainCanvas;
let timePhase = 0;
let pulseRadius = 0;
let pulseAlpha = 0;
let particles = [];

// Referensi elemen DOM (p5.Element)
let ui = {};

function setup() {
  mainCanvas = createCanvas(720, 720);
  mainCanvas.parent("canvas-holder");
  pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
  colorMode(HSB, 360, 100, 100, 100);
  textFont("Plus Jakarta Sans, sans-serif");

  // Hormati preferensi aksesibilitas sistem (Reduce Motion)
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    state.isPaused = true;
  }

  bindDOM();
  syncStateFromDOM();
  updateMotionButtonUI();
  rebuildIdentityGeometry();
}

/**
 * Menghubungkan elemen HTML dengan p5.js DOM API
 */
function bindDOM() {
  ui.name = select("#input-name");
  ui.strength = select("#input-strength");
  ui.goal = select("#input-goal");
  ui.mood = select("#input-mood");
  ui.energy = select("#input-energy");
  ui.confidence = select("#input-confidence");
  ui.valEnergy = select("#val-energy");
  ui.valConfidence = select("#val-confidence");
  ui.toggleCaption = select("#toggle-caption");

  ui.btnAppreciate = select("#btn-appreciate");
  ui.btnResetAppreciate = select("#btn-reset-appreciate");
  ui.appreciationBadge = select("#appreciation-badge");
  ui.btnSave = select("#btn-save");
  ui.btnMotion = select("#btn-motion");
  ui.btnInspire = select("#btn-inspire");

  ui.metricSeed = select("#metric-seed");
  ui.metricSymmetry = select("#metric-symmetry");
  ui.metricNoise = select("#metric-noise");
  ui.metricFractal = select("#metric-fractal");

  ui.affirmationTitle = select("#affirmation-title");
  ui.affirmationText = select("#affirmation-text");
  ui.affirmationMeta = select("#affirmation-meta");

  // Event listener input interaktif
  ui.name.input(handleInputChange);
  ui.strength.input(handleInputChange);
  ui.goal.input(handleInputChange);
  ui.mood.changed(handleInputChange);
  ui.energy.input(handleInputChange);
  ui.confidence.input(handleInputChange);

  ui.toggleCaption.changed(() => {
    state.showCaption = ui.toggleCaption.elt.checked;
  });

  // Tombol Apresiasi Diri -> menumbuhkan fraktal rekursif + gelombang cahaya
  ui.btnAppreciate.mousePressed(() => {
    if (state.appreciation < 6) {
      state.appreciation += 1;
    }
    triggerPulse();
    updateUIOutputs();
  });

  ui.btnResetAppreciate.mousePressed(() => {
    state.appreciation = 0;
    updateUIOutputs();
  });

  // Tombol Simpan Karya (PNG)
  ui.btnSave.mousePressed(exportArtworkPNG);

  // Tombol Aksesibilitas: Jeda / Lanjutkan Gerakan
  ui.btnMotion.mousePressed(() => {
    state.isPaused = !state.isPaused;
    updateMotionButtonUI();
  });

  // Tombol Acak Inspirasi
  ui.btnInspire.mousePressed(applyRandomInspiration);

}

function handleInputChange() {
  syncStateFromDOM();
  rebuildIdentityGeometry();
}

function syncStateFromDOM() {
  state.name = ui.name.value().trim();
  state.strength = ui.strength.value().trim();
  state.goal = ui.goal.value().trim();
  state.mood = ui.mood.value();
  state.energy = int(ui.energy.value());
  state.confidence = int(ui.confidence.value());
  state.showCaption = ui.toggleCaption.elt.checked;

  ui.valEnergy.html(`${state.energy} / 10`);
  ui.valConfidence.html(`${state.confidence} / 10`);
}

/**
 * Algoritma FNV-1a 32-bit untuk mengubah teks identitas menjadi seed deterministik
 */
function hashString(str) {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function rebuildIdentityGeometry() {
  const identityKey = `${state.name}|${state.strength}|${state.goal}|${state.mood}`.toLowerCase();
  state.seed = hashString(identityKey || "cermin-algoritma");
  state.seedHex = "#" + state.seed.toString(16).toUpperCase().padStart(6, "0").slice(0, 6);

  initParticles();
  updateUIOutputs();
}

/**
 * Inisialisasi partikel konstelasi menggunakan randomSeed() & random()
 */
function initParticles() {
  randomSeed(state.seed);
  const count = floor(map(state.energy, 1, 10, 24, 95));
  particles = [];

  for (let i = 0; i < count; i++) {
    const angle = random(TWO_PI);
    const radius = random(55, width * 0.44);
    particles.push({
      angle,
      radius,
      baseRadius: radius,
      size: random(2.2, 6.2),
      speed: random(0.0015, 0.0065) * (random() > 0.5 ? 1 : -1),
      colorIdx: floor(random(4)),
      offset: random(1000)
    });
  }
}

function triggerPulse() {
  pulseRadius = 18;
  pulseAlpha = 75;
}

function updateMotionButtonUI() {
  ui.btnMotion.html(state.isPaused ? "Lanjutkan Gerakan" : "Jeda Gerakan");
  ui.btnMotion.attribute("aria-pressed", state.isPaused ? "true" : "false");
}

function applyRandomInspiration() {
  const preset = INSPIRATION_PRESETS[floor(Math.random() * INSPIRATION_PRESETS.length)];
  ui.name.value(preset.name);
  ui.strength.value(preset.strength);
  ui.goal.value(preset.goal);
  ui.mood.value(preset.mood);
  ui.energy.value(preset.energy);
  ui.confidence.value(preset.confidence);
  state.appreciation = Math.max(1, state.appreciation);
  triggerPulse();
  handleInputChange();
}

/**
 * Manipulasi DOM untuk memperbarui telemetri matematis & teks afirmasi personal
 */
function updateUIOutputs() {
  const palette = MOOD_PALETTES[state.mood] || MOOD_PALETTES.tenang;
  const symmetry = getSymmetryCount();
  const noiseSpeed = getNoiseSpeed();

  ui.appreciationBadge.html(`Tahap ${state.appreciation} / 6`);
  ui.metricSeed.html(state.seedHex);
  ui.metricSymmetry.html(`${symmetry} lipatan`);
  ui.metricNoise.html(`${noiseSpeed.toFixed(4)} rad`);
  ui.metricFractal.html(`Kedalaman ${state.appreciation}`);

  // Penyusunan pesan afirmasi yang personal & empatik (bukan toxic positivity)
  const displayName = state.name || "Sahabat Pembelajar";
  const strengths = state.strength
    ? state.strength
        .split(/[,;]+/)
        .map((s) => s.trim())
        .filter(Boolean)
    : ["rasa ingin tahu", "kemauan bertumbuh"];

  const primaryStrength = strengths[0];
  const strengthListText =
    strengths.length > 1
      ? `${strengths.slice(0, -1).join(", ")} dan ${strengths[strengths.length - 1]}`
      : primaryStrength;

  let energyNote = "";
  if (state.energy <= 3) {
    energyNote =
      "Energimu sedang pelan hari ini, dan itu sepenuhnya wajar. Pola yang tenang menunjukkan bahwa beristirahat juga bagian dari bertumbuh.";
  } else if (state.energy <= 7) {
    energyNote =
      "Ritme energimu berada pada keseimbangan yang sehat untuk melangkah secara konsisten.";
  } else {
    energyNote =
      "Aliran energimu sangat hidup; arahkan momentum ini pada hal yang paling bermakna bagimu.";
  }

  let confidenceNote = "";
  if (state.confidence <= 4) {
    confidenceNote = `Kepercayaan diri yang masih bertumbuh tidak mengurangi nilaimu—setiap ${symmetry} sumbu simetri di kanvasmu membuktikan bahwa fondasimu sudah ada.`;
  } else if (state.confidence <= 7) {
    confidenceNote = `Dengan ${symmetry} sumbu simetri, kamu sedang membangun keyakinan yang stabil dari pengalaman nyata.`;
  } else {
    confidenceNote = `Struktur ${symmetry} sumbu simetri mencerminkan kemantapan diri yang kuat untuk terus berkarya dan memberi dampak.`;
  }

  const goalPart = state.goal
    ? ` Langkahmu menuju "${state.goal}" layak dirayakan.`
    : "";

  const appreciationPart =
    state.appreciation > 0
      ? ` Kamu telah menumbuhkan ${state.appreciation} lapis fraktal apresiasi diri hari ini.`
      : " Coba tekan tombol '+ Apresiasi Diri' untuk merayakan satu usaha kecilmu hari ini.";

  ui.affirmationTitle.html(`Cerminan untuk ${displayName}`);
  ui.affirmationMeta.html(`${palette.label} &bull; DNA ${state.seedHex}`);
  ui.affirmationText.html(
    `<strong>${displayName}</strong>, karakter <em>${strengthListText}</em> membentuk pola visual unik yang hanya dimiliki olehmu. ${palette.toneMsg} ${energyNote} ${confidenceNote}${goalPart}${appreciationPart}`
  );

  // Ringkasan pendek untuk ditampilkan pada bingkai PNG
  state.shortQuote = `${displayName} • Kekuatan: ${strengthListText} — "${palette.toneMsg}"`;
}

function getSymmetryCount() {
  return floor(map(state.confidence, 1, 10, 4, 14));
}

function getNoiseSpeed() {
  return map(state.energy, 1, 10, 0.0018, 0.015);
}

/**
 * Loop render utama p5.js
 */
function draw() {
  const palette = MOOD_PALETTES[state.mood] || MOOD_PALETTES.tenang;
  const symmetry = getSymmetryCount();

  if (!state.isPaused) {
    timePhase += getNoiseSpeed();
  }

  // Tetapkan seed deterministik per frame agar bentuk tidak berkedip
  randomSeed(state.seed);
  noiseSeed(state.seed);

  // Latar belakang bernuansa emosi
  background(palette.bg[0], palette.bg[1], palette.bg[2]);

  // Efek pendar latar lembut
  drawAmbientGlow(palette);

  push();
  translate(width / 2, height / 2 - (state.showCaption ? 22 : 0));

  // Lapisan 1: Aura Organik berbasis Perlin Noise
  drawPerlinAura(palette, symmetry);

  // Lapisan 2: Geometri Mandala Simetris (for loop + rotate + translate)
  drawMandalaGeometry(palette, symmetry);

  // Lapisan 3: Fraktal Rekursif dari tombol "Apresiasi Diri"
  if (state.appreciation > 0) {
    drawAppreciationFractal(palette, symmetry);
  }

  // Lapisan 4: Konstelasi Partikel Responsif Kursor
  drawParticleConstellation(palette);

  // Lapisan 5: Inti Identitas + Gelombang Apresiasi
  drawIdentityCore(palette);

  pop();

  // Lapisan 6: Bingkai Kutipan untuk Dokumentasi PNG
  if (state.showCaption) {
    drawCaptionOverlay(palette);
  }
}

function drawAmbientGlow(palette) {
  noStroke();
  const c0 = palette.colors[0];
  const c1 = palette.colors[1];
  const centerY = height / 2 - (state.showCaption ? 22 : 0);

  for (let r = width * 0.48; r > 40; r -= 48) {
    const alpha = map(r, 40, width * 0.48, 9, 1.2);
    fill(lerp(c0[0], c1[0], r / (width * 0.5)), c0[1] * 0.7, c0[2], alpha);
    circle(width / 2, centerY, r * 2);
  }
}

/**
 * Lapisan 1: Cincin organik yang dibentuk oleh Perlin noise()
 */
function drawPerlinAura(palette, symmetry) {
  const rings = floor(map(state.confidence, 1, 10, 3, 6));
  const noiseAmp = map(state.energy, 1, 10, 14, 58);
  const baseMaxR = min(width, height) * 0.34;

  noFill();
  for (let ring = 0; ring < rings; ring++) {
    const col = palette.colors[ring % palette.colors.length];
    const baseR = map(ring, 0, rings, 72, baseMaxR);
    stroke(col[0], col[1], col[2], map(ring, 0, rings, 42, 18));
    strokeWeight(map(ring, 0, rings, 2.2, 1.1));

    beginShape();
    const steps = 90;
    for (let i = 0; i <= steps; i++) {
      const a = map(i, 0, steps, 0, TWO_PI);
      const nx = cos(a) * 1.15 + ring * 0.45 + 10;
      const ny = sin(a) * 1.15 + ring * 0.45 + 10;
      const nVal = noise(nx, ny, timePhase * 0.7 + ring * 0.25);
      const harmonic = sin(a * symmetry + timePhase * 1.4) * (6 + state.confidence * 0.8);
      const r = baseR + map(nVal, 0, 1, -noiseAmp, noiseAmp) + harmonic;
      vertex(cos(a) * r, sin(a) * r);
    }
    endShape(CLOSE);
  }
}

/**
 * Lapisan 2: Pola Geometris Simetris menggunakan for loop, translate(), dan rotate()
 */
function drawMandalaGeometry(palette, symmetry) {
  const sliceAngle = TWO_PI / symmetry;
  const maxPetalR = map(state.confidence, 1, 10, 115, 225);
  const swirl = sin(timePhase * 0.6) * 0.14;

  for (let i = 0; i < symmetry; i++) {
    push();
    rotate(i * sliceAngle + swirl);

    const colA = palette.colors[i % palette.colors.length];
    const colB = palette.colors[(i + 1) % palette.colors.length];

    // Kelopak Bezier organik
    const spread = map(state.energy, 1, 10, 22, 62);
    const breath = sin(timePhase * 1.5 + i * 0.5) * 10;
    const tip = maxPetalR + breath;

    fill(colA[0], colA[1], colA[2], 12);
    stroke(colA[0], colA[1], colA[2], 58);
    strokeWeight(1.4);

    beginShape();
    vertex(0, 0);
    bezierVertex(
      tip * 0.35, -spread,
      tip * 0.75, -spread * 0.55,
      tip, 0
    );
    bezierVertex(
      tip * 0.75, spread * 0.55,
      tip * 0.35, spread,
      0, 0
    );
    endShape();

    // Titik nodal di ujung kelopak
    noStroke();
    fill(colB[0], colB[1] * 0.8, 100, 82);
    circle(tip * 0.82, 0, 5.5);

    // Busur penghubung halus
    noFill();
    stroke(colB[0], colB[1], colB[2], 32);
    strokeWeight(1);
    arc(tip * 0.45, 0, 44, 44, -HALF_PI, HALF_PI);

    pop();
  }
}

/**
 * Lapisan 3: Fraktal Rekursif yang tumbuh saat tombol "Apresiasi Diri" ditekan
 */
function drawAppreciationFractal(palette, symmetry) {
  const branches = min(symmetry, 8);
  const maxDepth = min(state.appreciation, 5);
  const startLen = map(state.appreciation, 1, 6, 36, 78);
  const spreadAngle = map(state.energy, 1, 10, 0.32, 0.58) + sin(timePhase) * 0.04;

  for (let i = 0; i < branches; i++) {
    push();
    rotate((TWO_PI / branches) * i - timePhase * 0.2);
    translate(28, 0);
    drawFractalBranch(startLen, maxDepth, spreadAngle, palette, i);
    pop();
  }
}

function drawFractalBranch(len, depth, spreadAngle, palette, colorOffset) {
  if (depth <= 0 || len < 6) return;

  const col = palette.colors[(depth + colorOffset) % palette.colors.length];
  stroke(col[0], col[1] * 0.85, 100, map(depth, 1, 5, 45, 85));
  strokeWeight(map(depth, 1, 5, 0.9, 2.5));

  line(0, 0, len, 0);
  translate(len, 0);

  // Kuncup cahaya di ujung cabang terdalam
  if (depth === 1) {
    noStroke();
    fill(col[0], 35, 100, 90);
    circle(0, 0, 4.5 + state.appreciation * 0.4);
    return;
  }

  push();
  rotate(spreadAngle);
  drawFractalBranch(len * 0.68, depth - 1, spreadAngle, palette, colorOffset + 1);
  pop();

  push();
  rotate(-spreadAngle);
  drawFractalBranch(len * 0.68, depth - 1, spreadAngle, palette, colorOffset + 2);
  pop();
}

/**
 * Lapisan 4: Konstelasi partikel dengan interaksi kursor lembut
 */
function drawParticleConstellation(palette) {
  const speedFactor = map(state.energy, 1, 10, 0.35, 1.9);
  const centerY = height / 2 - (state.showCaption ? 22 : 0);
  const localMouseX = mouseX - width / 2;
  const localMouseY = mouseY - centerY;
  const mouseInside = mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height;

  noStroke();
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    if (!state.isPaused) {
      p.angle += p.speed * speedFactor;
    }

    const drift = map(noise(p.offset, timePhase * 0.8), 0, 1, -28, 28);
    let px = cos(p.angle) * (p.baseRadius + drift);
    let py = sin(p.angle) * (p.baseRadius + drift);

    // Resonansi lembut saat kursor mendekati partikel
    let glowBoost = 0;
    if (mouseInside) {
      const d = dist(px, py, localMouseX, localMouseY);
      if (d < 110) {
        const pull = map(d, 0, 110, 16, 0);
        px += ((localMouseX - px) / (d + 1)) * pull;
        py += ((localMouseY - py) / (d + 1)) * pull;
        glowBoost = map(d, 0, 110, 3.5, 0);
      }
    }

    const col = palette.colors[p.colorIdx % palette.colors.length];
    fill(col[0], col[1] * 0.7, 100, 22);
    circle(px, py, (p.size + glowBoost) * 2.4);

    fill(col[0], 30, 100, 88);
    circle(px, py, p.size + glowBoost * 0.5);
  }
}

/**
 * Lapisan 5: Inti identitas di pusat mandala + riak tombol Apresiasi Diri
 */
function drawIdentityCore(palette) {
  const c0 = palette.colors[0];
  const coreSize = map(state.confidence, 1, 10, 22, 46) + sin(timePhase * 2) * 3;

  noStroke();
  fill(c0[0], c0[1], 100, 22);
  circle(0, 0, coreSize * 2.1);

  fill(c0[0], 45, 100, 75);
  circle(0, 0, coreSize);

  fill(0, 0, 100, 95);
  circle(0, 0, coreSize * 0.42);

  // Animasi gelombang saat Apresiasi Diri ditekan
  if (pulseAlpha > 0.5) {
    noFill();
    stroke(c0[0], 40, 100, pulseAlpha);
    strokeWeight(2.5);
    circle(0, 0, pulseRadius * 2);
    pulseRadius += 7.5;
    pulseAlpha *= 0.93;
  }
}

/**
 * Lapisan 6: Bingkai kutipan langsung di kanvas agar PNG siap dibagikan
 */
function drawCaptionOverlay(palette) {
  const barH = 92;
  const barY = height - barH;

  noStroke();
  fill(palette.bg[0], palette.bg[1], 6, 86);
  rect(0, barY, width, barH);

  stroke(palette.colors[0][0], palette.colors[0][1], 90, 45);
  strokeWeight(1);
  line(24, barY, width - 24, barY);

  noStroke();
  fill(palette.colors[0][0], 45, 100, 95);
  textAlign(LEFT, TOP);
  textSize(12);
  text(
    `CERMIN ALGORITMA  •  DNA ${state.seedHex}  •  APRESIASI TAHAP ${state.appreciation}/6`,
    28,
    barY + 14
  );

  fill(0, 0, 96, 95);
  textSize(14);
  text(state.shortQuote, 28, barY + 36, width - 56, 48);
}

/**
 * Fitur Output & Dokumentasi Diri menggunakan saveCanvas()
 */
function exportArtworkPNG() {
  const safeName = (state.name || "identitas")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const filename = `cermin-algoritma-${safeName || "karya"}-${state.seedHex.slice(1)}`;
  saveCanvas(mainCanvas, filename, "png");
}

