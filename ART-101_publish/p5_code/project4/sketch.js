/****************************************************
 * PROJECT 4 — INTERACTIVE AQUARIUM (VERSION D)
 * Fully regenerated with:
 * - Base day/night gradients (Project 2)
 * - Ambient audio when no song selected
 * - Song gradients + synth melodies when selected
 * - Toggle behavior for all songs
 * - Subtle dual‑halo glow in night mode (C2)
 * - Static Anemone + Starfish
 * - Swarm wandering
 ****************************************************/

// --------------------------------------------------
// GLOBALS
// --------------------------------------------------

let creatures = [];
let fishSwarm = [];
let plankton = [];
let bubbles = [];
let kelp = [];
let corals = [];
let shellObj;

let numPlankton = 120;
let kelpTopY;

const PAD = { left: 50, right: 50, top: 60, bottom: 120 };

// Audio
let bubblesSound;
let dayAmbient;
let nightAmbient;
let creatureSynth;
let dayMelodySynth;
let nightMelodySynth;

// UI state
let currentMode = "day";
let currentSongKey = null;
let choirMode = false;
let dreamySwim = false;
let ambientOn = true;

window.choirMode = choirMode;
window.dreamySwim = dreamySwim;
window.ambientOn = ambientOn;

const SONG_MIDI = {
  day: {
    sunlight: [55, 59, 62, 67],
    tideGlass: [60, 57, 59, 72],
    coralDawn: [62, 65, 69, 74]
  },
  night: {
    moonCurrent: [61, 64, 62, 71],
    deepSea: [62, 68, 69, 71],
    kelpNocturne: [67, 70, 69, 67]
  }
};

const SONG_GRADIENTS = {
  day: {
    sunlight: { top: [255,245,210], bottom: [240,210,150] },
    tideGlass: { top: [205,235,255], bottom: [80,150,220] },
    coralDawn: { top: [255,225,205], bottom: [240,135,120] }
  },
  night: {
    moonCurrent: { top: [40,60,110], bottom: [5,15,40] },
    deepSea: { top: [170,150,230], bottom: [25,15,70] },
    kelpNocturne: { top: [90,150,110], bottom: [10,45,25] }
  }
};

let topCol, bottomCol;
let baseDayTop, baseDayBottom;
let nightTop, nightBottom;

let creatureNoteMap = {};
let currentChordFreqs = [];
let swarmBaseFreq = 0;

let hoveringCreature = null;
let glowColor;

let kelpGreens = [
  [110,130,70],
  [130,150,80],
  [90,110,60]
];

// --------------------------------------------------
// PRELOAD
// --------------------------------------------------

function preload() {
  bubblesSound = loadSound("sounds/bubbles.mp3");
  dayAmbient   = loadSound("sounds/daytimemode.wav");
  nightAmbient = loadSound("sounds/nighttimemode.wav");
}

// --------------------------------------------------
// SETUP
// --------------------------------------------------

function setup() {
  let c = createCanvas(900, 600);
  c.parent("sketch-holder");

  noStroke();

  baseDayTop = color(120,210,215);
  baseDayBottom = color(30,100,140);

  nightTop = color(60,140,150);
  nightBottom = color(20,60,90);

  topCol = baseDayTop;
  bottomCol = baseDayBottom;

  kelpTopY = height - PAD.bottom;

  for (let i = 0; i < numPlankton; i++) {
    plankton.push({
      x: random(width),
      y: random(height),
      n: random(1000),
      size: random(1,3),
      c: color(
        random([200,255,180]),
        random([220,180,150]),
        random([240,200,255]),
        150
      )
    });
  }

  for (let i = 0; i < 40; i++) {
    bubbles.push({
      x: random(width),
      y: random(height),
      r: random(5,25),
      speed: random(0.2,1),
      wobble: random(0.5,1.5)
    });
  }

  let kelpCount = 8;
  let margin = 60;
  for (let i = 0; i < kelpCount; i++) {
    let x = map(i, 0, kelpCount - 1, margin, width - margin);
    kelp.push(new Kelp(x));
  }

  for (let i = 1; i < kelp.length; i += 3) {
    let xMid = (kelp[i - 1].x + kelp[i].x) / 2;
    corals.push(new Coral(xMid, height - 18));
  }

  let gapAIndex = 5;
  let gapA_X = (kelp[gapAIndex].x + kelp[gapAIndex + 1].x) / 2;

  let floorOffset = 48;
  let anemoneY = kelpTopY + floorOffset + 26;
  let shellY   = kelpTopY + floorOffset + 32;
  let starY    = kelpTopY + floorOffset + 30;

  let safeLeft  = PAD.left + 40;
  let safeRight = width - PAD.right - 40;

  let anemoneX = constrain(gapA_X - 40, safeLeft, safeRight);
  let shellX   = constrain(gapA_X + 12, safeLeft, safeRight);

  let lastCoral = corals[corals.length - 1];
  let starX = constrain(lastCoral.x + 60, safeLeft, safeRight);

  shellObj = new Shell(shellX, shellY);

  creatures.push(new Fish());
  creatures.push(new Seahorse());
  creatures.push(new Octopus());
  creatures.push(new Anemone(anemoneX, anemoneY));
  creatures.push(new Starfish(starX, starY));

  let total = 42;
  for (let i = 0; i < total; i++) {
    fishSwarm.push(new SwarmFish(i));
  }

  bubblesSound.loop();
  bubblesSound.setVolume(0.4);

  dayAmbient.setLoop(true);
  nightAmbient.setLoop(true);

  creatureSynth = new p5.Oscillator("sine");
  creatureSynth.start();
  creatureSynth.amp(0);

  dayMelodySynth = new p5.Oscillator("sine");
  dayMelodySynth.start();
  dayMelodySynth.amp(0);

  nightMelodySynth = new p5.Oscillator("sine");
  nightMelodySynth.start();
  nightMelodySynth.amp(0);

  applySongConfig();
}

// --------------------------------------------------
// UI HOOKS
// --------------------------------------------------

window.setChoirFromUI = function(on) {
  choirMode = on;
  window.choirMode = on;
  applySongConfig();
  updateSongButtonBorders();
};

window.selectDaySong = function(key) {
  currentMode = "day";

  if (currentSongKey === key) {
    clearSongSelection();
    return;
  }

  currentSongKey = key;
  applySongConfig();
  updateSongButtonBorders();
};

window.selectNightSong = function(key) {
  currentMode = "night";

  if (currentSongKey === key) {
    clearSongSelection();
    return;
  }

  currentSongKey = key;
  applySongConfig();
  updateSongButtonBorders();
};

window.clearSongSelection = function() {
  currentSongKey = null;
  applySongConfig();
  updateSongButtonBorders();
};

function updateSongButtonBorders() {
  const all = document.querySelectorAll(".song-button");
  all.forEach(btn => {
    const key = btn.getAttribute("data-song");
    btn.style.border = (key === currentSongKey)
      ? "2px solid white"
      : "2px solid transparent";
  });
}

// --------------------------------------------------
// APPLY SONG CONFIG
// --------------------------------------------------

function applySongConfig() {
  if (!currentSongKey) {
    if (currentMode === "day") {
      topCol = baseDayTop;
      bottomCol = baseDayBottom;
    } else {
      topCol = nightTop;
      bottomCol = nightBottom;
    }

    currentChordFreqs = [];
    creatureNoteMap = {
      Octopus: null,
      Seahorse: null,
      Fish: null,
      Anemone: null,
      Starfish: null,
      SwarmFish: null
    };
    swarmBaseFreq = 0;

  } else {
    let midiSet = SONG_MIDI[currentMode][currentSongKey];
    currentChordFreqs = midiSet.map(m => midiToFreq(m));

    creatureNoteMap = {
      Octopus: currentChordFreqs[0],
      Seahorse: currentChordFreqs[1],
      Fish: currentChordFreqs[2],
      Anemone: null,
      Starfish: null,
      SwarmFish: currentChordFreqs[3]
    };

    swarmBaseFreq = currentChordFreqs[3];

    let g = SONG_GRADIENTS[currentMode][currentSongKey];
    topCol = color(...g.top);
    bottomCol = color(...g.bottom);
  }

  let tc = topCol.levels;
  let bc = bottomCol.levels;
  let topBright = tc[0] + tc[1] + tc[2];
  let botBright = bc[0] + bc[1] + bc[2];
  let baseGlow = topBright >= botBright ? topCol : bottomCol;

  glowColor = {
    inner: color(red(baseGlow), green(baseGlow), blue(baseGlow), 110),
    outer: color(red(baseGlow), green(baseGlow), blue(baseGlow), 60)
  };
}

// --------------------------------------------------
// PLANKTON
// --------------------------------------------------

function drawPlankton() {
  for (let p of plankton) {
    p.x += map(noise(p.n), 0, 1, -0.3, 0.3);
    p.y += map(noise(p.n + 100), 0, 1, -0.2, 0.2);
    p.n += 0.01;

    if (p.x < 0) p.x = width;
    if (p.x > width) p.x = 0;
    if (p.y < 0) p.y = height;
    if (p.y > height) p.y = 0;

    fill(p.c);
    ellipse(p.x, p.y, p.size);
  }
}
window.setDayMode = function() {
  currentMode = "day";
  if (!currentSongKey) {
    applySongConfig();   // force base day gradient + ambient
  }
  updateSongButtonBorders();
};
window.setNightMode = function() {
  currentMode = "night";
  if (!currentSongKey) {
    applySongConfig();   // force base night gradient + ambient
  }
  updateSongButtonBorders();
};



// --------------------------------------------------
// BACKGROUND BUBBLES
// --------------------------------------------------

function drawBubbles() {
  for (let b of bubbles) {
    b.y -= b.speed;
    b.x += sin(frameCount * 0.01) * b.wobble;

    if (b.y < -20) {
      b.y = height + 20;
      b.x = random(width);
    }

    fill(255, 80);
    ellipse(b.x, b.y, b.r);
  }
}

// --------------------------------------------------
// KELP
// --------------------------------------------------

class Kelp {
  constructor(x) {
    this.x = x;
    this.baseY = height;
    this.h = random(140, 260);
    this.offset = random(1000);
    this.opacity = random(130, 210);
  }
  display() {
    push();
    translate(this.x, this.baseY);
    let segments = 10;
    let segLen = this.h / segments;
    for (let i = 0; i < segments; i++) {
      let sway = sin(frameCount * 0.18 + this.offset + i * 5) * (12 - i * 0.6);
      let g = kelpGreens[i % kelpGreens.length];
      fill(g[0], g[1], g[2], this.opacity - i * 10);
      noStroke();
      ellipse(sway, -i * segLen, 44 - i * 1.5, segLen + 16);
    }
    pop();
  }
}

// --------------------------------------------------
// CORAL
// --------------------------------------------------

class Coral {
  constructor(x,y){
    this.x=x;
    this.y=y;
  }
  display(){
    push();
    translate(this.x, this.y);
    noStroke();
    fill(255,180,190);
    beginShape();
    curveVertex(-10,0); curveVertex(-10,0);
    curveVertex(-25,-40); curveVertex(-10,-80);
    curveVertex(5,-50); curveVertex(15,-90);
    curveVertex(25,-50); curveVertex(10,0); curveVertex(10,0);
    endShape(CLOSE);
    pop();
  }
}

// --------------------------------------------------
// SHELL
// --------------------------------------------------

class Shell {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
  display() {
    push();
    translate(this.x, this.y);
    noStroke();
    fill(255,220,190);
    ellipse(0,0,50,38);
    fill(255,205,175);
    arc(0,0,50,38,PI,TWO_PI);
    stroke(255,190,160);
    strokeWeight(2);
    for (let i=-2;i<=2;i++){
      let x=i*6;
      line(x,-5,x,-15);
    }
    noStroke();
    pop();
  }
}
// --------------------------------------------------
// CREATURE BASE CLASS
// --------------------------------------------------

class Creature {
  constructor() {
    this.pos = createVector(
      random(PAD.left + 40, width - PAD.right - 40),
      random(PAD.top + 20, kelpTopY - 80)
    );
    this.vel = p5.Vector.random2D().mult(random(0.6, 1.6));
    this.size = 1;
  }

  wander(strength = 0.06) {
    let wanderAngle = noise(frameCount * 0.004 + this.pos.x * 0.01) * TWO_PI;
    let wanderForce = p5.Vector.fromAngle(wanderAngle).mult(strength);
    this.vel.add(wanderForce);
    this.vel.limit(2.4);
  }

  avoidKelp(kelpArr) {
    for (let k of kelpArr) {
      let dx = this.pos.x - k.x;
      if (abs(dx) < 70 && this.pos.y > kelpTopY - 140) {
        let push = createVector(dx, 0).setMag(0.9);
        this.vel.add(push);
        this.pos.x += push.x * 0.6;
      }
    }
  }

  stayInPaddedFrame() {
    let left = PAD.left;
    let right = width - PAD.right;
    let top = PAD.top;
    let bottom = kelpTopY - 20;

    if (this.pos.x < left) { this.pos.x = left; this.vel.x *= -1; }
    if (this.pos.x > right) { this.pos.x = right; this.vel.x *= -1; }
    if (this.pos.y < top) { this.pos.y = top; this.vel.y *= -1; }
    if (this.pos.y > bottom) { this.pos.y = bottom; this.vel.y *= -1; }
  }

  dreamyUpdate() {
    this.wander(0.05);
    this.pos.add(this.vel);
    this.avoidKelp(kelp);
    this.stayInPaddedFrame();
  }

  idleBop() {
    this.pos.y += sin(frameCount * 0.05 + this.pos.x * 0.01) * 0.2;
  }

  update() {}
  display() {}
}

// --------------------------------------------------
// FISH
// --------------------------------------------------

class Fish extends Creature {
  constructor() {
    super();
    this.size = 1.2;
    this.bodyCol = color(76, 187, 23);
    this.speed = random(1.2, 1.8);
    this.dir = random() < 0.5 ? 1 : -1;
    this.baseY = this.pos.y;
    this.waveOffset = random(1000);
  }

  update() {
    this.pos.x += this.speed * this.dir;
    this.baseY = constrain(this.baseY, PAD.top + 20, kelpTopY - 140);
    this.pos.y = this.baseY + sin((frameCount * 0.06) + this.pos.x * 0.02 + this.waveOffset) * 18;

    if (this.pos.x < PAD.left + 30) { this.pos.x = PAD.left + 30; this.dir *= -1; }
    if (this.pos.x > width - PAD.right - 30) { this.pos.x = width - PAD.right - 30; this.dir *= -1; }

    this.wander(0.02);
  }

  display() {
    push();

    if (currentMode === "night") {
      noStroke();
      fill(glowColor.outer);
      ellipse(this.pos.x, this.pos.y, 140, 90);
      fill(glowColor.inner);
      ellipse(this.pos.x, this.pos.y, 110, 70);
    }

    if (hoveringCreature === this && glowColor) {
      noStroke();
      fill(glowColor.outer);
      ellipse(this.pos.x, this.pos.y, 160, 110);
      fill(glowColor.inner);
      ellipse(this.pos.x, this.pos.y, 130, 90);
    }

    translate(this.pos.x, this.pos.y);
    scale(this.size * (this.dir > 0 ? 1 : -1), this.size);
    skFishBody(this.bodyCol);
    skFishFin();
    skFishEye();
    pop();
  }
}

// --------------------------------------------------
// SEAHORSE
// --------------------------------------------------

class Seahorse extends Creature {
  constructor() {
    super();
    this.size = 1.4;
    this.bodyCol = color(255, 180, 120);
    this.speed = random(0.6, 1.2);
    this.dir = random() < 0.5 ? 1 : -1;
  }

  update() {
    this.pos.x += this.speed * this.dir;
    this.pos.y += sin(frameCount * 0.02 + this.pos.x * 0.01) * 0.6;

    if (this.pos.x < PAD.left + 40) { this.pos.x = PAD.left + 40; this.dir *= -1; }
    if (this.pos.x > width - PAD.right - 40) { this.pos.x = width - PAD.right - 40; this.dir *= -1; }

    this.wander(0.02);
  }

  display() {
    push();

    if (currentMode === "night") {
      noStroke();
      fill(glowColor.outer);
      ellipse(this.pos.x, this.pos.y, 160, 160);
      fill(glowColor.inner);
      ellipse(this.pos.x, this.pos.y, 130, 130);
    }

    if (hoveringCreature === this && glowColor) {
      noStroke();
      fill(glowColor.outer);
      ellipse(this.pos.x, this.pos.y, 180, 180);
      fill(glowColor.inner);
      ellipse(this.pos.x, this.pos.y, 150, 150);
    }

    translate(this.pos.x, this.pos.y);
    scale(this.size);

    fill(this.bodyCol);
    beginShape();
    curveVertex(0, -40); curveVertex(0, -40);
    curveVertex(22, -10);
    curveVertex(18, 20);
    curveVertex(5, 45);
    curveVertex(-5, 60);
    curveVertex(-12, 70);
    curveVertex(-18, 60);
    curveVertex(-10, 40);
    curveVertex(-2, 15);
    curveVertex(0, -10);
    curveVertex(0, -40); curveVertex(0, -40);
    endShape();

    fill(255, 220);
    rect(12, -25, 26, 10, 4);

    fill(255, 150);
    beginShape();
    curveVertex(-8, -5);
    curveVertex(-20, -15);
    curveVertex(-28, 0);
    curveVertex(-20, 15);
    curveVertex(-8, 5);
    endShape(CLOSE);

    noFill();
    stroke(this.bodyCol);
    strokeWeight(5);
    beginShape();
    for (let a = 0; a < TWO_PI * 1.4; a += 0.22) {
      let r = 38 - a * 10;
      let x = cos(a) * r;
      let y = 70 + sin(a) * r;
      curveVertex(x, y);
    }
    endShape();
    noStroke();

    fill(255);
    ellipse(8, -30, 14, 14);
    fill(0);
    ellipse(8, -30, 6, 6);

    pop();
  }
}

// --------------------------------------------------
// OCTOPUS
// --------------------------------------------------

class Octopus extends Creature {
  constructor() {
    super();
    this.size = 1.4;
    this.bodyCol = color(180, 120, 200);
    this.spinAngle = random(TWO_PI);
    this.noiseX = random(1000);
    this.noiseY = random(2000);
    this.roamSpeed = random(0.6, 1.2);
  }

  update() {
    this.noiseX += 0.0035;
    this.noiseY += 0.0035;

    let tx = map(noise(this.noiseX), 0, 1, PAD.left + 60, width - PAD.right - 60);
    let ty = map(noise(this.noiseY), 0, 1, PAD.top + 60, kelpTopY - 140);

    let target = createVector(tx, ty);
    let steer = p5.Vector.sub(target, this.pos).setMag(0.14);
    this.vel.add(steer);
    this.vel.limit(this.roamSpeed + 0.8);

    this.wander(0.04);
    this.pos.add(this.vel);

    this.spinAngle += 0.09;

    this.stayInPaddedFrame();
  }

  display() {
    push();

    if (currentMode === "night") {
      noStroke();
      fill(glowColor.outer);
      ellipse(this.pos.x, this.pos.y, 200, 200);
      fill(glowColor.inner);
      ellipse(this.pos.x, this.pos.y, 160, 160);
    }

    if (hoveringCreature === this && glowColor) {
      noStroke();
      fill(glowColor.outer);
      ellipse(this.pos.x, this.pos.y, 230, 230);
      fill(glowColor.inner);
      ellipse(this.pos.x, this.pos.y, 190, 190);
    }

    translate(this.pos.x, this.pos.y);
    rotate(this.spinAngle);
    scale(this.size);
    skOctoHead(this.bodyCol);
    skOctoEye(-10, -10);
    skOctoEye(10, -10);
    for (let i = 0; i < 8; i++) skTentacle(i * 45 + frameCount * 2);
    pop();
  }
}

// --------------------------------------------------
// ANEMONE (STATIC)
// --------------------------------------------------

class Anemone extends Creature {
  constructor(x, y) {
    super();
    this.pos = createVector(x, y);
    this.size = 0.95;
    this.bodyCol = color(255, 160, 200);
  }
  update() {}
  idleBop() {}
  display() {
    push();

    if (currentMode === "night") {
      noStroke();
      fill(glowColor.outer);
      ellipse(this.pos.x, this.pos.y, 140, 100);
      fill(glowColor.inner);
      ellipse(this.pos.x, this.pos.y, 110, 80);
    }

    translate(this.pos.x, this.pos.y);
    scale(this.size);
    skAnemoneBase(this.bodyCol);
    for (let i = 0; i < 10; i++) {
      skAnemoneTentacle(i * 36 + sin(frameCount * 0.05 + i) * 10);
    }
    pop();
  }
}

// --------------------------------------------------
// STARFISH (STATIC)
// --------------------------------------------------

class Starfish extends Creature {
  constructor(x, y) {
    super();
    this.pos = createVector(x, y);
    this.size = 1.0;
    this.col = color(255, 240, 150);
  }
  update() {}
  idleBop() {}
  display() {
    push();

    if (currentMode === "night") {
      noStroke();
      fill(glowColor.outer);
      ellipse(this.pos.x, this.pos.y, 150, 150);
      fill(glowColor.inner);
      ellipse(this.pos.x, this.pos.y, 120, 120);
    }

    translate(this.pos.x, this.pos.y);
    scale(this.size);
    fill(this.col);
    let outerR = 26, innerR = 12;
    beginShape();
    for (let i = 0; i < 10; i++) {
      let angle = radians(i * 36 - 18);
      let r = i % 2 === 0 ? outerR : innerR;
      vertex(cos(angle) * r, sin(angle) * r);
    }
    endShape(CLOSE);
    pop();
  }
}

// --------------------------------------------------
// SWARM FISH
// --------------------------------------------------

class SwarmFish {
  constructor(index) {
    this.index = index;

    this.pos = createVector(
      random(PAD.left + 40, width - PAD.right - 40),
      random(PAD.top + 40, kelpTopY - 60)
    );
    this.vel = p5.Vector.random2D().mult(0.8);

    this.scale = 0.38;

    let palette = [
      color(144, 238, 144),
      color(255, 160, 140),
      color(255, 240, 150),
      color(180, 120, 200),
      color(255, 170, 120)
    ];
    this.bodyCol = random(palette);

    this.stopFriction = random(0.88, 0.97);
    this.dir = this.vel.heading();
  }

  stayInPaddedFrame() {
    let left = PAD.left;
    let right = width - PAD.right;
    let top = PAD.top;
    let bottom = kelpTopY - 20;

    if (this.pos.x < left) { this.pos.x = left; this.vel.x *= -1; }
    if (this.pos.x > right) { this.pos.x = right; this.vel.x *= -1; }
    if (this.pos.y < top) { this.pos.y = top; this.vel.y *= -1; }
    if (this.pos.y > bottom) { this.pos.y = bottom; this.vel.y *= -1; }
  }

  dreamyUpdate() {
    let wanderAngle = noise(frameCount * 0.004 + this.pos.x * 0.01) * TWO_PI;
    let wanderForce = p5.Vector.fromAngle(wanderAngle).mult(0.05);
    this.vel.add(wanderForce);
    this.vel.limit(2.2);
    this.pos.add(this.vel);
    this.stayInPaddedFrame();
    if (this.vel.magSq() > 0.0001) this.dir = this.vel.heading();
  }

  updateFollowing(targetVec) {
    let desired = p5.Vector.sub(targetVec, this.pos).mult(0.08);
    this.vel.add(desired);
    this.vel.limit(3);
    this.pos.add(this.vel);
    this.stayInPaddedFrame();
    if (this.vel.magSq() > 0.0001) {
      this.dir = this.vel.heading();
    }
  }

  updateIdle(hasDragged) {
    if (!hasDragged) {
      this.pos.x += sin(frameCount * 0.05 + this.index) * 0.3;
      this.pos.y += cos(frameCount * 0.05 + this.index) * 0.3;
    } else {
      this.vel.mult(this.stopFriction);
      this.pos.add(this.vel);
      this.stayInPaddedFrame();
      if (this.vel.magSq() > 0.0001) {
        this.dir = this.vel.heading();
      }
    }
  }

  display() {
    push();

    if (currentMode === "night") {
      noStroke();
      fill(glowColor.outer);
      ellipse(this.pos.x, this.pos.y, 120, 80);
      fill(glowColor.inner);
      ellipse(this.pos.x, this.pos.y, 90, 60);
    }

    if (hoveringCreature === this && glowColor) {
      noStroke();
      fill(glowColor.outer);
      ellipse(this.pos.x, this.pos.y, 140, 100);
      fill(glowColor.inner);
      ellipse(this.pos.x, this.pos.y, 110, 80);
    }

    let vibX = 0;
    let vibY = 0;

    if (!isDragging && !hasDragged) {
      vibX = sin(frameCount * 0.05 + this.index) * 0.4;
      vibY = cos(frameCount * 0.05 + this.index) * 0.4;
    }

    translate(this.pos.x + vibX, this.pos.y + vibY);
    rotate(this.dir);
    scale(this.scale);

    fill(this.bodyCol);
    ellipse(0, 0, 70, 35);

    fill(255, 180);
    triangle(-20, 0, -40, -10, -40, 10);

    fill(255);
    ellipse(15, -5, 10, 10);
    fill(0);
    ellipse(15, -5, 4, 4);

    pop();
  }
}
// --------------------------------------------------
// HOVER DETECTION
// --------------------------------------------------

function updateHoverState() {
  hoveringCreature = null;
  let hoverRadius = 40;

  for (let c of creatures) {
    if (c instanceof Anemone || c instanceof Starfish) continue;
    let d = dist(mouseX, mouseY, c.pos.x, c.pos.y);
    if (d < hoverRadius) {
      hoveringCreature = c;
      return;
    }
  }

  for (let s of fishSwarm) {
    let d = dist(mouseX, mouseY, s.pos.x, s.pos.y);
    if (d < hoverRadius) {
      hoveringCreature = s;
      return;
    }
  }
}

// --------------------------------------------------
// MOUSE INPUT FOR DRAG-FOLLOW
// --------------------------------------------------

let trail = [];
const TRAIL_LENGTH = 70;
let isDragging = false;
let hasDragged = false;
let lastMouseMove = 0;

function mousePressed() {
  isDragging = true;
  hasDragged = true;
  lastMouseMove = millis();
  trail.push(createVector(mouseX, mouseY));
  if (trail.length > TRAIL_LENGTH) trail.shift();
}

function mouseDragged() {
  isDragging = true;
  lastMouseMove = millis();
  trail.push(createVector(mouseX, mouseY));
  if (trail.length > TRAIL_LENGTH) trail.shift();
}

function mouseReleased() {
  isDragging = false;
}

// --------------------------------------------------
// DRAW LOOP
// --------------------------------------------------

function draw() {
  choirMode = window.choirMode;
  dreamySwim = window.dreamySwim;
  ambientOn = window.ambientOn;

  background(0);

  drawGradientBackground();
  drawPlankton();
  drawBubbles();

  for (let k of kelp) k.display();
  for (let c of corals) c.display();
  shellObj.display();

  updateHoverState();

  let effectiveChoir = choirMode && !dreamySwim;

  if (dreamySwim) {
    for (let s of fishSwarm) s.dreamyUpdate();
    for (let c of creatures) {
      if (c instanceof Anemone || c instanceof Starfish) c.update();
      else c.dreamyUpdate();
    }
  }

  else if (effectiveChoir) {
    for (let s of fishSwarm) s.dreamyUpdate();
    for (let c of creatures) {
      if (c instanceof Anemone || c instanceof Starfish) c.update();
      else c.dreamyUpdate();
    }
  }

  else {
    updateSwarm();
    updateCreatures();
  }

  resolveCreatureOverlaps(creatures);
  resolveSwarmOverlaps(fishSwarm);
  resolveCrossOverlaps(creatures, fishSwarm);

  for (let s of fishSwarm) s.display();
  for (let c of creatures) c.display();

  drawForegroundBubbles();

  routeAudio(effectiveChoir);
}

// --------------------------------------------------
// GRADIENT BACKGROUND
// --------------------------------------------------

function drawGradientBackground() {
  for (let y = 0; y < height; y++) {
    let inter = map(y, 0, height, 0, 1);
    let c = lerpColor(topCol, bottomCol, inter);
    stroke(c);
    line(0, y, width, y);
  }
  noStroke();
}

// --------------------------------------------------
// SWARM UPDATE WRAPPER
// --------------------------------------------------

function updateSwarm() {
  if (!isDragging && hoveringCreature) {
    let target = createVector(mouseX, mouseY);
    for (let s of fishSwarm) s.updateFollowing(target);
    return;
  }

  if (isDragging) {
    let target = trail.length > 0 ? trail[trail.length - 1] : createVector(mouseX, mouseY);
    for (let s of fishSwarm) s.updateFollowing(target);
  } else {
    for (let s of fishSwarm) s.updateIdle(hasDragged);
  }
}

// --------------------------------------------------
// CREATURE UPDATE WRAPPER
// --------------------------------------------------

function updateCreatures() {
  for (let c of creatures) {
    if (c instanceof Anemone || c instanceof Starfish) {
      c.update();
    } else {
      c.update();
      c.avoidKelp(kelp);
      c.stayInPaddedFrame();
      c.idleBop();
    }
  }
}

// --------------------------------------------------
// FOREGROUND BUBBLES
// --------------------------------------------------

function drawForegroundBubbles() {
  fill(255, 60);
  ellipse(width * 0.2, height * 0.3, 40);
  ellipse(width * 0.8, height * 0.6, 30);
}

// --------------------------------------------------
// AUDIO ROUTING
// --------------------------------------------------

let nextChordNoteTime = 0;

function routeAudio(effectiveChoir) {
  let hovering = hoveringCreature !== null;

  if (ambientOn && !hovering && !effectiveChoir && !dreamySwim && !currentSongKey) {
    if (currentMode === "day") {
      if (!dayAmbient.isPlaying()) dayAmbient.play();
      nightAmbient.stop();
    } else {
      if (!nightAmbient.isPlaying()) nightAmbient.play();
      dayAmbient.stop();
    }
  } else {
    dayAmbient.stop();
    nightAmbient.stop();
  }

  if (hovering && currentChordFreqs.length === 4) {
    let cls = hoveringCreature.constructor.name;
    let freq = creatureNoteMap[cls];
    if (freq) {
      creatureSynth.freq(freq);
      creatureSynth.amp(0.22, 0.05);
    }
  } else {
    creatureSynth.amp(0, 0.2);
  }

  let now = millis();

  if (effectiveChoir && !hovering && !dreamySwim && currentChordFreqs.length === 4) {
    if (now > nextChordNoteTime) {
      let baseNote = random(currentChordFreqs);
      let detune = random([-3, 0, 2]);
      let note = baseNote * pow(2, detune / 12);

      if (currentMode === "day") {
        dayMelodySynth.freq(note);
        dayMelodySynth.amp(0.2, 1.4);
        dayMelodySynth.amp(0, 3.2);
      } else {
        nightMelodySynth.freq(note);
        nightMelodySynth.amp(0.16, 2.0);
        nightMelodySynth.amp(0, 4.5);
      }

      nextChordNoteTime = now + random(1400, 2800);
    }
  } else {
    dayMelodySynth.amp(0, 1);
    nightMelodySynth.amp(0, 1);
  }
}

// --------------------------------------------------
// COLLISION RESOLUTION — CREATURE ↔ CREATURE
// --------------------------------------------------

function resolveCreatureOverlaps(list) {
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      let a = list[i];
      let b = list[j];

      let minDist = (a.size * 42) + (b.size * 42);
      let d = dist(a.pos.x, a.pos.y, b.pos.x, b.pos.y);

      if (d < minDist && d > 0.1) {
        let overlap = (minDist - d) * 0.5;
        let push = p5.Vector.sub(a.pos, b.pos).normalize().mult(overlap);

        a.pos.add(push);
        b.pos.sub(push);

        a.vel.add(push.copy().mult(0.02));
        b.vel.sub(push.copy().mult(0.02));

        a.stayInPaddedFrame();
        b.stayInPaddedFrame();
      }
    }
  }
}

// --------------------------------------------------
// COLLISION RESOLUTION — SWARM ↔ SWARM
// --------------------------------------------------

function resolveSwarmOverlaps(list) {
  let desiredDist = 26;

  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      let a = list[i];
      let b = list[j];

      let d = dist(a.pos.x, a.pos.y, b.pos.x, b.pos.y);

      if (d < desiredDist && d > 0) {
        let push = p5.Vector.sub(a.pos, b.pos)
          .normalize()
          .mult((desiredDist - d) * 0.14);

        a.pos.add(push);
        b.pos.sub(push);

        a.vel.add(push.copy().mult(0.02));
        b.vel.sub(push.copy().mult(0.02));

        a.stayInPaddedFrame();
        b.stayInPaddedFrame();
      }
    }
  }
}
// --------------------------------------------------
// COLLISION RESOLUTION — CREATURE ↔ SWARM
// --------------------------------------------------

function resolveCrossOverlaps(creatureList, swarmList) {
  for (let c of creatureList) {
    for (let s of swarmList) {
      let minDist = (c.size * 42) + 20;
      let d = dist(c.pos.x, c.pos.y, s.pos.x, s.pos.y);

      if (d < minDist && d > 0) {
        let push = p5.Vector.sub(c.pos, s.pos)
          .normalize()
          .mult((minDist - d) * 0.12);

        c.pos.add(push);
        s.pos.sub(push);

        c.vel.add(push.copy().mult(0.02));
        s.vel.sub(push.copy().mult(0.02));

        c.stayInPaddedFrame();
        s.stayInPaddedFrame();
      }
    }
  }
}

// --------------------------------------------------
// UTILITIES
// --------------------------------------------------

function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

// --------------------------------------------------
// DRAWING HELPERS (Exercise‑3)
// --------------------------------------------------

function skFishBody(c) { 
  fill(c); 
  ellipse(0,0,70,35); 
}

function skFishFin() { 
  fill(255,180); 
  triangle(-20,0,-40,-10,-40,10); 
}

function skFishEye() { 
  fill(255); 
  ellipse(15,-5,10,10); 
  fill(0); 
  ellipse(15,-5,4,4); 
}

function skHorseBody(c){
  fill(c);
  beginShape();
  curveVertex(0,-25); curveVertex(0,-25);
  curveVertex(20,-5); curveVertex(15,25);
  curveVertex(0,45); curveVertex(-10,55);
  curveVertex(-15,45); curveVertex(-5,20);
  curveVertex(0,-25); curveVertex(0,-25);
  endShape();
  noFill();
  stroke(c);
  strokeWeight(4);
  arc(0,65,50,70,120,330);
  noStroke();
}

function skHorseSnout(){ 
  fill(255,200); 
  rect(10,-15,22,8,4); 
}

function skHorseFin(){ 
  fill(255,150); 
  triangle(-10,5,-30,-5,-30,15); 
}

function skHorseEye(){ 
  fill(255); 
  ellipse(5,-20,12,12); 
  fill(0); 
  ellipse(5,-20,5,5); 
}

function skOctoHead(c){ 
  fill(c); 
  ellipse(0,0,80,70); 
}

function skOctoEye(x,y){ 
  fill(255); 
  ellipse(x,y,15,15); 
  fill(0); 
  ellipse(x,y,6,6); 
}

function skTentacle(angle){
  push();
  rotate(radians(angle));
  fill(200,150);
  rect(0,40,15,60,10);
  pop();
}

function skAnemoneBase(c){ 
  fill(c); 
  ellipse(0,20,80,40); 
}

function skAnemoneTentacle(angle){
  push();
  rotate(radians(angle));
  fill(255,180);
  rect(0,-20,10,60,10);
  pop();
}
