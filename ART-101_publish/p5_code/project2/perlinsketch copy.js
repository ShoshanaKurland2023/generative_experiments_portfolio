/* ------------------------------------------------------
   Project 2 — Early Version
   PERLIN NOISE DRIFT (no leader, no schooling)
   File: perlinsketch.js
------------------------------------------------------ */

let fish = [];
let kelp = [];
let coral = [];
let bubbles = [];
let plankton = [];

let numFish = 40;
let numPlankton = 120;

let topCol, bottomCol;
let cycleLength = 20000;
let dayLength = 10000;
let nightLength = 10000;
let fadeDuration = 3000;

let arcCenterY;

function setup() {
  let c = createCanvas(1920, 1080);
  c.parent("sketch-holder");
  noStroke();

  topCol = color(120, 210, 215);
  bottomCol = color(30, 100, 140);

  arcCenterY = height / 2;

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

  // Bubbles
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
  let kelpCount = 7;
  let margin = 120;
  for (let i = 0; i < kelpCount; i++) {
    let x = map(i, 0, kelpCount - 1, margin, width - margin);
    kelp.push(new Kelp(x));
  }

  // Coral
  let coralPositions = [width * 0.22, width * 0.50, width * 0.78];
  coralPositions.forEach(x => {
    coral.push(new Coral(x, height - 20));
  });

  // Fish
  for (let i = 0; i < numFish; i++) {
    let yOffset = sin(i * 0.25) * 80;
    fish.push(new Fish(random(width), arcCenterY + yOffset, i));
  }
}

function draw() {
  let t = millis() % cycleLength;
  let isDay = t < dayLength;

  let fade = 0;
  if (!isDay) fade = constrain((t - dayLength) / fadeDuration, 0, 1);

  drawGradientBackground(fade);
  drawPlankton();
  drawBubbles();

  kelp.forEach(k => k.display());
  coral.forEach(c => c.display());

  fish.forEach(f => {
    f.update(isDay);
    f.avoidCoralAndKelp(coral, kelp);
    f.display(isDay, fade);
  });

  drawForegroundBubbles();
}

/* ------------------------------------------------------
   Fish — Perlin Noise Drift
------------------------------------------------------ */
class Fish {
  constructor(x, y, index) {
    this.pos = createVector(x, y);
    this.index = index;
    this.scale = 0.38;

    this.nx = random(1000);
    this.ny = random(1000);

    let palette = [
      color(144, 238, 144),
      color(255, 160, 140),
      color(255, 240, 150),
      color(180, 120, 200),
      color(255, 170, 120)
    ];
    this.bodyCol = random(palette);

    this.dir = 0;
  }

  update(isDay) {
    let stepX = map(noise(this.nx), 0, 1, -1.5, 1.5);
    let stepY = map(noise(this.ny), 0, 1, -1.5, 1.5);

    this.pos.x += stepX;
    this.pos.y += stepY;

    this.nx += 0.01;
    this.ny += 0.01;

    if (this.pos.x < -40) this.pos.x = width + 40;
    if (this.pos.x > width + 40) this.pos.x = -40;
    if (this.pos.y < -40) this.pos.y = height + 40;
    if (this.pos.y > height + 40) this.pos.y = -40;

    this.dir = atan2(stepY, stepX);
  }

  avoidCoralAndKelp(coral, kelp) {
    coral.forEach(c => {
      if (dist(this.pos.x, this.pos.y, c.x, c.y) < 120) {
        let push = p5.Vector.sub(this.pos, createVector(c.x, c.y)).setMag(0.6);
        this.pos.add(push);
      }
    });

    kelp.forEach(k => {
      if (abs(this.pos.x - k.x) < 40 && this.pos.y > height - k.h) {
        let push = createVector(this.pos.x - k.x, 0).setMag(0.6);
        this.pos.add(push);
      }
    });
  }

  display(isDay, fade) {
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.dir);
    scale(this.scale);

    if (!isDay) {
      fill(
        red(this.bodyCol),
        green(this.bodyCol),
        blue(this.bodyCol),
        120 * fade
      );
      ellipse(0, 0, 90, 50);
    }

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

/* ------------------------------------------------------
   Coral / Kelp / Background / Plankton / Bubbles
   (same as your final)
------------------------------------------------------ */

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

class Kelp {
  constructor(x) {
    this.x = x;
    this.h = random(200, 320);
    this.offset = random(1000);
  }
  display() {
    push();
    translate(this.x, height);
    let segments = 10;
    let segLen = this.h / segments;
    for (let i = 0; i < segments; i++) {
      let sway = sin(frameCount * 0.18 + this.offset + i * 5) * (16 - i * 0.6);
      fill(90 + i * 2, 140 + i * 2, 70 + i * 2, 200 - i * 10);
      ellipse(sway, -i * segLen, 44 - i * 1.5, segLen + 16);
    }
    pop();
  }
}

function drawGradientBackground(fade) {
  let nightTop = color(60, 140, 150);
  let nightBottom = color(20, 60, 90);

  let cTop = lerpColor(topCol, nightTop, fade);
  let cBot = lerpColor(bottomCol, nightBottom, fade);

  for (let y = 0; y < height; y++) {
    let inter = map(y, 0, height, 0, 1);
    let c = lerpColor(cTop, cBot, inter);
    stroke(c);
    line(0, y, width, y);
  }
  noStroke();
}

function drawPlankton() {
  plankton.forEach(pl => {
    pl.x += map(noise(pl.n), 0, 1, -0.3, 0.3);
    pl.y += map(noise(pl.n + 100), 0, 1, -0.2, 0.2);
    pl.n += 0.01;

    if (pl.x < 0) pl.x = width;
    if (pl.x > width) pl.x = 0;
    if (pl.y < 0) pl.y = height;
    if (pl.y > height) pl.y = 0;

    fill(pl.c);
    ellipse(pl.x, pl.y, pl.size);
  });
}

function drawBubbles() {
  bubbles.forEach(b => {
    b.y -= b.speed;
    b.x += sin(frameCount * 0.01) * b.wobble;
    if (b.y < -20) {
      b.y = height + 20;
      b.x = random(width);
    }
    fill(255, 80);
    ellipse(b.x, b.y, b.r);
  });
}

function drawForegroundBubbles() {
  fill(255, 60);
  ellipse(width * 0.2, height * 0.3, 60);
  ellipse(width * 0.8, height * 0.6, 50);
}
