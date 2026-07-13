/* ------------------------------------------------------
   Project 2 — Algo‑mation
   NATURAL SCHOOLING VERSION (Leader S‑curve + Alignment)
   - Medium ribbon school (Option 2)
   - Alignment (Option A)
   - Leader defines direction, not target
   - No circular collapse
   - Night wandering preserved
   - No acceleration system
   - All visuals untouched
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

let leaderPos;
let leaderVel;
let leaderX;
let leaderSpeed = 1.2;

let arcCenterY;

function setup() {
  let c = createCanvas(900, 600);
  c.parent("sketch-holder");
  noStroke();
  // --- PATCH: center canvas ---
let c = createCanvas(900, 600);
c.parent("sketch-holder");
c.style("display", "block");
c.style("margin", "0 auto");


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
  let margin = 80;
  for (let i = 0; i < kelpCount; i++) {
    let x = map(i, 0, kelpCount - 1, margin, width - margin);
    kelp.push(new Kelp(x));
  }

  // Coral
  let coralPositions = [width * 0.22, width * 0.50, width * 0.78];
  coralPositions.forEach(x => {
    coral.push(new Coral(x, height - 20));
  });

  resetFishToLeft();

  leaderX = -200;
  leaderPos = createVector(leaderX, arcCenterY);
  leaderVel = createVector(1, 0);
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

  if (isDay) updateLeader();

  applySeparation(fish);

  fish.forEach(f => {
    f.update(isDay, leaderPos, leaderVel, fade);
    f.avoidCoralAndKelp(coral, kelp);
    f.display(isDay, fade);
  });

  drawForegroundBubbles();

  if (t < 50 && !isDay) resetFishToLeft();
}

function resetFishToLeft() {
  fish = [];
  for (let i = 0; i < numFish; i++) {
    let yOffset = sin(i * 0.25) * 55;
    fish.push(new Fish(-random(50, 300), arcCenterY + yOffset, i));
  }
  leaderX = -200;
}


/* ------------------------------------------------------
   TRUE S‑CURVE LEADER — NATURAL MOTION
------------------------------------------------------ */
function updateLeader() {
  leaderX += leaderSpeed;

  let s1 = sin(frameCount * 0.01) * 60;
  let s2 = sin(frameCount * 0.022 + PI / 2) * 30;
  let sCurve = s1 + s2;

  let noiseDrift = noise(frameCount * 0.008) * 50 - 25;
  let wobble = sin(frameCount * 0.017) * 10;

  let y = arcCenterY + sCurve + noiseDrift + wobble;

  let newPos = createVector(leaderX, y);
  leaderVel = p5.Vector.sub(newPos, leaderPos).limit(3);
  leaderPos = newPos;
}

/* ------------------------------------------------------
   Fish Class — NATURAL SCHOOLING
------------------------------------------------------ */
class Fish {
  constructor(x, y, index) {
    this.pos = createVector(x, y);
    this.vel = createVector(1, 0);
    this.index = index;
    this.scale = 0.38;

    let palette = [
      color(144, 238, 144),
      color(255, 160, 140),
      color(255, 240, 150),
      color(180, 120, 200),
      color(255, 170, 120)
    ];
    this.bodyCol = random(palette);

    this.stopFriction = random(0.92, 0.97);
    this.dir = this.vel.heading();
  }

  update(isDay, leaderPos, leaderVel, fade) {

    if (isDay) {
      // --- NATURAL SCHOOLING ---
      // 1. Follow leader direction (NOT position)
      let alignToLeader = leaderVel.copy().mult(0.15);

      // 2. Align with neighbors
      let neighborAlign = this.getAlignment().mult(0.25);

      // 3. Maintain spacing (handled in applySeparation)
      // 4. Add slight drift for natural motion
      let drift = p5.Vector.random2D().mult(0.02);

      this.vel.add(alignToLeader);
      this.vel.add(neighborAlign);
      this.vel.add(drift);

      this.vel.mult(this.stopFriction);
      this.vel.limit(2.8);
      this.pos.add(this.vel);

      if (this.vel.magSq() > 0.0001) {
        this.dir = this.vel.heading();
      }

    } else {
      // --- NIGHT WANDERING (unchanged) ---
      this.vel.mult(this.stopFriction);

      let wander = p5.Vector.random2D().mult(0.05);
      this.vel.add(wander);

      let bandTop = height * 0.30;
      let bandBottom = height * 0.70;
      if (this.pos.y < bandTop) this.vel.add(createVector(0, 0.04));
      if (this.pos.y > bandBottom) this.vel.add(createVector(0, -0.04));

      let center = createVector(width * 0.5, height * 0.5);
      let pull = p5.Vector.sub(center, this.pos).mult(0.004);
      this.vel.add(pull);

      this.vel.limit(2.2);
      this.pos.add(this.vel);

      if (this.vel.magSq() > 0.0001) {
        this.dir = this.vel.heading();
      }
    }

    if (this.pos.x > width + 200) this.pos.x = width + 200;
  }

  /* --------------------------------------------------
     Alignment with nearby fish (Option A)
  -------------------------------------------------- */
  getAlignment() {
    let perception = 80;
    let sum = createVector(0, 0);
    let count = 0;

    for (let other of fish) {
      if (other !== this) {
        let d = dist(this.pos.x, this.pos.y, other.pos.x, other.pos.y);
        if (d < perception) {
          sum.add(other.vel);
          count++;
        }
      }
    }

    if (count > 0) {
      sum.div(count);
      sum.setMag(1);
      return sum;
    }

    return createVector(0, 0);
  }

  avoidCoralAndKelp(coral, kelp) {
    coral.forEach(c => {
      if (dist(this.pos.x, this.pos.y, c.x, c.y) < 90) {
        let push = p5.Vector.sub(this.pos, createVector(c.x, c.y)).setMag(0.4);
        this.pos.add(push);
      }
    });

    kelp.forEach(k => {
      if (abs(this.pos.x - k.x) < 30 && this.pos.y > height - k.h) {
        let push = createVector(this.pos.x - k.x, 0).setMag(0.4);
        this.pos.add(push);
      }
    });
  }

  display(isDay, fade) {
    push();

    let vibX = sin(frameCount * 0.05 + this.index) * 0.4;
    let vibY = cos(frameCount * 0.05 + this.index) * 0.4;

    translate(this.pos.x + vibX, this.pos.y + vibY);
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
   Coral — EX3/EX4 shape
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

/* ------------------------------------------------------
   Kelp — EX3/EX4 accurate
------------------------------------------------------ */
class Kelp {
  constructor(x) {
    this.x = x;
    this.h = random(140, 260);
    this.offset = random(1000);
  }
  display() {
    push();
    translate(this.x, height);
    let segments = 10;
    let segLen = this.h / segments;
    for (let i = 0; i < segments; i++) {
      let sway = sin(frameCount * 0.18 + this.offset + i * 5) * (12 - i * 0.6);
      fill(90 + i * 2, 140 + i * 2, 70 + i * 2, 200 - i * 10);
      ellipse(sway, -i * segLen, 44 - i * 1.5, segLen + 16);
    }
    pop();
  }
}

/* ------------------------------------------------------
   Separation — EX4 accurate
------------------------------------------------------ */
function applySeparation(list) {
  let desiredDist = 28;

  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      let a = list[i];
      let b = list[j];

      let d = dist(a.pos.x, a.pos.y, b.pos.x, b.pos.y);

      if (d < desiredDist && d > 0) {
        let push = p5.Vector.sub(a.pos, b.pos)
          .normalize()
          .mult((desiredDist - d) * 0.12);

        a.vel.add(push);
        b.vel.sub(push);
      }
    }
  }
}

/* ------------------------------------------------------
   Background Gradient — EX4 accurate
------------------------------------------------------ */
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

/* ------------------------------------------------------
   Plankton — EX4 accurate
------------------------------------------------------ */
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

/* ------------------------------------------------------
   Bubbles — EX4 accurate
------------------------------------------------------ */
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
  ellipse(width * 0.2, height * 0.3, 40);
  ellipse(width * 0.8, height * 0.6, 30);
}

