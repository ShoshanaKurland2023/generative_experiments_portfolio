// ------------------------------------------------------------
// EXERCISE 3 — Underwater Creatures
// FINAL VERSION — Exercise 4 shapes + Exercise 3 curly seahorse
// No escaping • No overlap • Balanced movement
// ------------------------------------------------------------

let creatures = [];
let plankton = [];
let bubbles = [];
let kelp = [];
let corals = [];
let shellObj;

let kelpTopY;
let numPlankton = 120;

// Water + kelp colors to match Exercise 4
let topCol, bottomCol;
let kelpGreens = [
  [110, 130, 70],
  [130, 150, 80],
  [90, 110, 60]
];

// ------------------------------------------------------------
// SETUP
// ------------------------------------------------------------

function setup() {
  let c = createCanvas(800, 600);
  c.parent("sketch-holder");

  kelpTopY = height - 120;

  // Gradient water colors (Exercise 4)
  topCol = color(120, 210, 215);
  bottomCol = color(30, 100, 140);

  // Plankton
  for (let i = 0; i < numPlankton; i++) {
    plankton.push({
      x: random(width),
      y: random(height),
      n: random(1000),
      size: random(1, 3),
      c: color(
        random([200, 255, 180]),
        random([220, 180, 150]),
        random([240, 200, 255]),
        150
      )
    });
  }

  // Background bubbles
  for (let i = 0; i < 40; i++) {
    bubbles.push({
      x: random(width),
      y: random(height),
      r: random(5, 25),
      speed: random(0.2, 1),
      wobble: random(0.5, 1.5)
    });
  }

  // Kelp
  let kelpCount = 8;
  let margin = 60;
  for (let i = 0; i < kelpCount; i++) {
    let x = map(i, 0, kelpCount - 1, margin, width - margin);
    kelp.push(new Kelp(x));
  }

  // Coral
  for (let i = 1; i < kelp.length; i += 3) {
    let xMid = (kelp[i - 1].x + kelp[i].x) / 2;
    corals.push(new Coral(xMid, height - 18));
  }

  // Shell + Anemone + Starfish placement
  let gapAIndex = 5;
  let gapA_X = (kelp[gapAIndex].x + kelp[gapAIndex + 1].x) / 2;

  let floorOffset = 48;
  let anemoneY = kelpTopY + floorOffset + 26;
  let shellY   = kelpTopY + floorOffset + 32;
  let starY    = kelpTopY + floorOffset + 30;

  let safeLeft  = 80;
  let safeRight = width - 80;

  let anemoneX = constrain(gapA_X - 40, safeLeft, safeRight);
  let shellX   = constrain(gapA_X + 12, safeLeft, safeRight);

  let lastCoral = corals[corals.length - 1];
  let starX = constrain(lastCoral.x + 60, safeLeft, safeRight);

  shellObj = new Shell(shellX, shellY);

  // Main creatures
  creatures.push(new Fish());
  creatures.push(new Seahorse());
  creatures.push(new Octopus());
  creatures.push(new Anemone(anemoneX, anemoneY));
  creatures.push(new Starfish(starX, starY + 10));
}

// ------------------------------------------------------------
// DRAW LOOP
// ------------------------------------------------------------

function draw() {
  drawGradientBackground();

  drawPlankton();
  drawBubbles();

  for (let k of kelp) k.display();
  for (let c of corals) c.display();
  shellObj.display();

  updateCreatures();
  resolveCreatureOverlaps(creatures);

  for (let c of creatures) c.display();
}
// ------------------------------------------------------------
// GRADIENT BACKGROUND
// ------------------------------------------------------------

function drawGradientBackground() {
  for (let y = 0; y < height; y++) {
    let inter = map(y, 0, height, 0, 1);
    let c = lerpColor(topCol, bottomCol, inter);
    stroke(c);
    line(0, y, width, y);
  }
  noStroke();
}

// ------------------------------------------------------------
// PLANKTON
// ------------------------------------------------------------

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

// ------------------------------------------------------------
// BACKGROUND BUBBLES
// ------------------------------------------------------------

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

// ------------------------------------------------------------
// KELP
// ------------------------------------------------------------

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

// ------------------------------------------------------------
// CORAL
// ------------------------------------------------------------

class Coral {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
  display() {
    push();
    translate(this.x, this.y);
    noStroke();
    fill(255, 180, 190);
    beginShape();
    curveVertex(-10, 0); curveVertex(-10, 0);
    curveVertex(-25, -40); curveVertex(-10, -80);
    curveVertex(5, -50); curveVertex(15, -90);
    curveVertex(25, -50); curveVertex(10, 0); curveVertex(10, 0);
    endShape(CLOSE);
    pop();
  }
}

// ------------------------------------------------------------
// SHELL
// ------------------------------------------------------------

class Shell {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
  display() {
    push();
    translate(this.x, this.y);
    noStroke();
    fill(255, 220, 190);
    ellipse(0, 0, 50, 38);
    fill(255, 205, 175);
    arc(0, 0, 50, 38, PI, TWO_PI);
    stroke(255, 190, 160);
    strokeWeight(2);
    for (let i = -2; i <= 2; i++) {
      let x = i * 6;
      line(x, -5, x, -15);
    }
    pop();
  }
}

// ------------------------------------------------------------
// CREATURE BASE CLASS — with stronger movement + anti-edge drift
// ------------------------------------------------------------

class Creature {
  constructor() {
    this.pos = createVector(
      random(140, width - 140),
      random(140, kelpTopY - 140)
    );
    this.vel = p5.Vector.random2D().mult(random(0.8, 1.6));
    this.size = 1;
  }

  wander(strength = 0.12) {
    // Stronger symmetric jitter
    this.vel.x += random(-0.12, 0.12);
    this.vel.y += random(-0.12, 0.12);

    // Gentle center pull
    let center = createVector(width / 2, height / 2);
    let toCenter = p5.Vector.sub(center, this.pos).mult(0.0012);
    this.vel.add(toCenter);

    // Random wander force
    let angle = random(TWO_PI);
    let wanderForce = p5.Vector.fromAngle(angle).mult(strength);
    this.vel.add(wanderForce);

    this.vel.limit(2.4);
  }

  stayInFrame() {
    let left = 120;
    let right = width - 120;
    let top = 120;
    let bottom = kelpTopY - 80;

    if (this.pos.x < left) { this.pos.x = left; this.vel.x = abs(this.vel.x); }
    if (this.pos.x > right) { this.pos.x = right; this.vel.x = -abs(this.vel.x); }
    if (this.pos.y < top) { this.pos.y = top; this.vel.y = abs(this.vel.y); }
    if (this.pos.y > bottom) { this.pos.y = bottom; this.vel.y = -abs(this.vel.y); }

    // Stronger anti-edge drift
    if (this.pos.x < left + 40) this.vel.x += 0.2;
    if (this.pos.x > right - 40) this.vel.x -= 0.2;
    if (this.pos.y < top + 40) this.vel.y += 0.2;
    if (this.pos.y > bottom - 40) this.vel.y -= 0.2;
  }

  update() {
    this.wander(0.12);
    this.pos.add(this.vel);
    this.stayInFrame();
  }

  display() {}
}

// ------------------------------------------------------------
// FISH (Exercise 4 shape)
// ------------------------------------------------------------

class Fish extends Creature {
  constructor() {
    super();
    this.size = 1.2;
    this.bodyCol = color(76, 187, 23);
    this.waveOffset = random(1000);
  }

  update() {
    super.update();
    this.pos.y += sin((frameCount * 0.05) + this.waveOffset) * 1.2;
  }

  display() {
    push();
    translate(this.pos.x, this.pos.y);
    scale(this.size);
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

// ------------------------------------------------------------
// SEAHORSE — Exercise 3 tight curly tail
// ------------------------------------------------------------

class Seahorse extends Creature {
  constructor() {
    super();
    this.size = 1.4;
    this.bodyCol = color(255, 180, 120);
  }

  update() {
    super.update();
    this.pos.y = constrain(this.pos.y, 140, kelpTopY - 140);
    this.pos.y += sin(frameCount * 0.03 + this.pos.x * 0.01) * 0.4;
  }

  display() {
    push();
    translate(this.pos.x, this.pos.y);
    scale(this.size);

    // BODY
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

    // SNOUT
    fill(255, 220);
    rect(12, -25, 26, 10, 4);

    // DORSAL FIN
    fill(255, 150);
    beginShape();
    curveVertex(-8, -5);
    curveVertex(-20, -15);
    curveVertex(-28, 0);
    curveVertex(-20, 15);
    curveVertex(-8, 5);
    endShape(CLOSE);

    // TIGHT CURL TAIL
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

    // EYE
    fill(255);
    ellipse(8, -30, 14, 14);
    fill(0);
    ellipse(8, -30, 6, 6);

    pop();
  }
}
// ------------------------------------------------------------
// OCTOPUS (Exercise 4 shape)
// ------------------------------------------------------------

class Octopus extends Creature {
  constructor() {
    super();
    this.size = 1.4;
    this.bodyCol = color(180, 120, 200);
    this.spinAngle = random(TWO_PI);
  }

  update() {
    super.update();
    this.spinAngle += 0.02;
  }

  display() {
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.spinAngle);
    scale(this.size);

    // Head
    fill(this.bodyCol);
    ellipse(0, 0, 80, 70);

    // Eyes
    fill(255);
    ellipse(-10, -10, 15, 15);
    ellipse(10, -10, 15, 15);
    fill(0);
    ellipse(-10, -10, 6, 6);
    ellipse(10, -10, 6, 6);

    // Tentacles
    for (let i = 0; i < 8; i++) {
      push();
      rotate(radians(i * 45));
      fill(200, 150);
      rect(0, 40, 15, 60, 10);
      pop();
    }

    pop();
  }
}

// ------------------------------------------------------------
// ANEMONE (Exercise 4 shape)
// ------------------------------------------------------------

class Anemone extends Creature {
  constructor(x, y) {
    super();
    this.pos = createVector(x, y);
    this.size = 0.95;
    this.bodyCol = color(255, 160, 200);
  }

  update() {} // stationary

  display() {
    push();
    translate(this.pos.x, this.pos.y);
    scale(this.size);

    fill(this.bodyCol);
    ellipse(0, 20, 80, 40);

    for (let i = 0; i < 10; i++) {
      push();
      rotate(radians(i * 36 + sin(frameCount * 0.05 + i) * 10));
      fill(255, 180);
      rect(0, -20, 10, 60, 10);
      pop();
    }

    pop();
  }
}

// ------------------------------------------------------------
// STARFISH (Exercise 4 shape)
// ------------------------------------------------------------

class Starfish extends Creature {
  constructor(x, y) {
    super();
    this.pos = createVector(x, y + 10);
    this.vel = createVector(random(-0.05, 0.05), 0);
    this.size = 1.0;
    this.col = color(255, 240, 150);
  }

  update() {
    this.pos.add(this.vel);
    this.pos.y = constrain(this.pos.y, kelpTopY + 20, height - 20);
    this.pos.x = constrain(this.pos.x, 60, width - 60);
  }

  display() {
    push();
    translate(this.pos.x, this.pos.y);
    scale(this.size);

    fill(this.col);
    let outerR = 26, innerR = 12;

    beginShape();
    for (let i = 0; i < 10; i++) {
      let angle = radians(i * 36 - 18);
      let r = (i % 2 === 0) ? outerR : innerR;
      vertex(cos(angle) * r, sin(angle) * r);
    }
    endShape(CLOSE);

    pop();
  }
}

// ------------------------------------------------------------
// CREATURE UPDATE WRAPPER
// ------------------------------------------------------------

function updateCreatures() {
  for (let c of creatures) {
    c.update();
  }
}

// ------------------------------------------------------------
// COLLISION RESOLUTION — NO OVERLAP
// ------------------------------------------------------------

function resolveCreatureOverlaps(list) {
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {

      let a = list[i];
      let b = list[j];

      // Larger spacing for big creatures
      let minDist = (a.size * 70) + (b.size * 70);
      let d = dist(a.pos.x, a.pos.y, b.pos.x, b.pos.y);

      if (d < minDist && d > 0.1) {
        let overlap = (minDist - d) * 0.6;
        let push = p5.Vector.sub(a.pos, b.pos).normalize().mult(overlap);

        // Push positions apart
        a.pos.add(push);
        b.pos.sub(push);

        // Also separate velocities so they don't re-collide
        a.vel.add(push.copy().mult(0.02));
        b.vel.sub(push.copy().mult(0.02));
      }
    }
  }
}
