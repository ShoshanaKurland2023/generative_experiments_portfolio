// ------------------------------------------------------
// Exercise 4 — SK_Fish Swarm (Instance Mode for Project 3)
// Mandala start • Trail following • Inertia • Reset on RETURN
// ------------------------------------------------------

const ex4Project3 = (p) => {

  let fishSwarm = [];
  let trail = [];
  const TRAIL_LENGTH = 70;

  let dissolve = 0;
  let dissolveSpeed = 0.005;

  let isDragging = false;
  let lastMouseMove = 0;
  let hasDragged = false;

  let plankton = [];
  let bubbles = [];
  let kelp = [];
  let corals = [];

  let numPlankton = 120;

  let topCol, bottomCol;
  let kelpGreens = [
    [110, 130, 70],
    [130, 150, 80],
    [90, 110, 60]
  ];

  const PAD = { left: 50, right: 50, top: 60, bottom: 120 };
  let kelpTopY;

  let palette = [];

  p.setup = () => {
    let c = p.createCanvas(800, 600);
    c.parent("sketch-holder-4");
    p.noStroke();

    topCol = p.color(120, 210, 215);
    bottomCol = p.color(30, 100, 140);

    kelpTopY = p.height - PAD.bottom;

    palette = [
      p.color(144, 238, 144),
      p.color(255, 160, 140),
      p.color(255, 240, 150),
      p.color(180, 120, 200),
      p.color(255, 170, 120)
    ];

    // PLANKTON
    for (let i = 0; i < numPlankton; i++) {
      plankton.push({
        x: p.random(p.width),
        y: p.random(p.height),
        n: p.random(1000),
        size: p.random(1, 3),
        c: p.color(
          p.random([200, 255, 180]),
          p.random([220, 180, 150]),
          p.random([240, 200, 255]),
          150
        )
      });
    }

    // BUBBLES
    for (let i = 0; i < 40; i++) {
      bubbles.push({
        x: p.random(p.width),
        y: p.random(p.height),
        r: p.random(5, 25),
        speed: p.random(0.2, 1),
        wobble: p.random(0.5, 1.5)
      });
    }

    // KELP
    let kelpCount = 8;
    let margin = 60;
    for (let i = 0; i < kelpCount; i++) {
      let x = p.map(i, 0, kelpCount - 1, margin, p.width - margin);
      kelp.push(new Kelp(x));
    }

    // CORAL
    for (let i = 1; i < kelp.length; i += 3) {
      let xMid = (kelp[i - 1].x + kelp[i].x) / 2;
      corals.push(new Coral(xMid, p.height - 18));
    }

    // FISH SWARM
    let rings = 3;
    let perRing = 14;
    let total = rings * perRing;

    for (let i = 0; i < total; i++) {
      fishSwarm.push(new SK_Fish(i, rings, perRing));
    }
  };

  // DRAW LOOP
  p.draw = () => {
    drawGradientBackground();
    drawPlankton();
    drawBubbles();

    kelp.forEach(k => k.display());
    corals.forEach(c => c.display());

    if (p.mouseIsPressed) {
      isDragging = true;
      hasDragged = true;
      lastMouseMove = p.millis();

      trail.push(p.createVector(p.mouseX, p.mouseY));
      if (trail.length > TRAIL_LENGTH) trail.shift();
      dissolve = p.min(1, dissolve + dissolveSpeed);
    }

    if (p.millis() - lastMouseMove > 150) {
      isDragging = false;
    }

    applySeparation(fishSwarm);

    fishSwarm.forEach(f => {
      f.update(isDragging, hasDragged);
      f.display(isDragging, hasDragged);
    });

    drawForegroundBubbles();
  };

  // RESET
  p.keyPressed = () => {
    if (p.keyCode === p.ENTER || p.keyCode === p.RETURN) {
      dissolve = 0;
      trail = [];
      hasDragged = false;
      fishSwarm.forEach(f => f.resetToMandala());
    }
  };

  // ------------------------------------------------------
  // SEPARATION FORCE
  // ------------------------------------------------------
  function applySeparation(list) {
    let desiredDist = 28;

    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        let a = list[i];
        let b = list[j];

        let d = p.dist(a.pos.x, a.pos.y, b.pos.x, b.pos.y);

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

  // ------------------------------------------------------
  // SK_Fish CLASS
  // ------------------------------------------------------
  class SK_Fish {
    constructor(index, rings, perRing) {
      this.index = index;

      let ring = p.floor(index / perRing);
      let angle = p.TWO_PI * (index % perRing) / perRing;

      // ORIGINAL MANDELA MATH — UNCHANGED
      let radius = 35 + 75 * ring;

      this.mandalaPos = p.createVector(
        p.width / 2 + p.cos(angle) * radius,
        (p.height / 2 - 55) + p.sin(angle) * radius
      );

      this.pos = this.mandalaPos.copy();
      this.vel = p5.Vector.random2D().mult(0.5);

      this.scale = 0.38;

      // ⭐ NEW COLOR PATTERN — ONLY CHANGE YOU ASKED FOR
      if (ring === 0) {
        this.bodyCol = (index % 2 === 0)
          ? p.color(144, 238, 144)   // pastel green
          : p.color(180, 120, 200);  // purple
      }
      else if (ring === 1) {
        this.bodyCol = (index % 2 === 0)
          ? p.color(255, 170, 120)   // orange
          : p.color(255, 240, 150);  // yellow
      }
      else if (ring === 2) {
        this.bodyCol = (index % 2 === 0)
          ? p.color(144, 238, 144)   // pastel green
          : p.color(180, 120, 200);  // purple
      }

      this.stopFriction = p.random(0.88, 0.97);
      this.dir = this.vel.heading();
    }

    resetToMandala() {
      this.pos = this.mandalaPos.copy();
      this.vel = p5.Vector.random2D().mult(0.5);
      this.dir = this.vel.heading();
    }

    update(isDragging, hasDragged) {
      if (isDragging) {
        let target;

        if (trail.length > 5) {
          let tIndex = p.floor(
            p.map(this.index, 0, fishSwarm.length, 0, trail.length - 1)
          );
          tIndex = p.constrain(tIndex, 0, trail.length - 1);
          target = trail[tIndex];
        } else {
          target = this.mandalaPos;
        }

        let desired = p5.Vector.sub(target, this.pos).mult(0.08);
        this.vel.add(desired);
        this.vel.limit(3);

        let mandalaPull = p5.Vector.sub(this.mandalaPos, this.pos)
          .mult(0.02 * (1 - dissolve));
        this.vel.add(mandalaPull);

        this.pos.add(this.vel);
        this.dir = this.vel.heading();

      } else {
        if (!hasDragged) {
          this.pos = this.mandalaPos.copy();
          this.vel.mult(0);
          this.dir = 0;
        } else {
          this.vel.mult(this.stopFriction);
          let toMandala = p5.Vector.sub(this.mandalaPos, this.pos).mult(0.003);
          this.vel.add(toMandala);
          this.pos.add(this.vel);

          if (this.vel.magSq() > 0.0001) {
            this.dir = this.vel.heading();
          }
        }
      }
    }

    display(isDragging, hasDragged) {
      p.push();

      let vibX = 0;
      let vibY = 0;

      if (!isDragging && !hasDragged) {
        vibX = Math.sin(p.frameCount * 0.05 + this.index) * 0.4;
        vibY = Math.cos(p.frameCount * 0.05 + this.index) * 0.4;
      }

      p.translate(this.pos.x + vibX, this.pos.y + vibY);

      if (isDragging || (hasDragged && this.vel.magSq() > 0.0001)) {
        p.rotate(this.dir);
      }

      p.scale(this.scale);

      p.fill(this.bodyCol);
      p.ellipse(0, 0, 70, 35);

      p.fill(255, 180);
      p.triangle(-20, 0, -40, -10, -40, 10);

      p.fill(255);
      p.ellipse(15, -5, 10, 10);
      p.fill(0);
      p.ellipse(15, -5, 4, 4);

      p.pop();
    }
  }

  // ------------------------------------------------------
  // DECOR CLASSES
  // ------------------------------------------------------

  class Kelp {
    constructor(x) {
      this.x = x;
      this.baseY = p.height;
      this.h = p.random(140, 260);
      this.offset = p.random(1000);
      this.opacity = p.random(130, 210);
    }
    display() {
      p.push();
      p.translate(this.x, this.baseY);
      let segments = 10;
      let segLen = this.h / segments;
      for (let i = 0; i < segments; i++) {
        let sway = p.sin(p.frameCount * 0.18 + this.offset + i * 5) * (12 - i * 0.6);
        let g = kelpGreens[i % kelpGreens.length];
        p.fill(g[0], g[1], g[2], this.opacity - i * 10);
        p.noStroke();
        p.ellipse(sway, -i * segLen, 44 - i * 1.5, segLen + 16);
      }
      p.pop();
    }
  }

  class Coral {
    constructor(x, y) {
      this.x = x;
      this.y = y;
    }
    display() {
      p.push();
      p.translate(this.x, this.y);
      p.noStroke();
      p.fill(255, 180, 190);
      p.beginShape();
      p.curveVertex(-10, 0); p.curveVertex(-10, 0);
      p.curveVertex(-25, -40); p.curveVertex(-10, -80);
      p.curveVertex(5, -50); p.curveVertex(15, -90);
      p.curveVertex(25, -50); p.curveVertex(10, 0); p.curveVertex(10, 0);
      p.endShape(p.CLOSE);
      p.pop();
    }
  }

  // ------------------------------------------------------
  // DECOR DRAWING FUNCTIONS
  // ------------------------------------------------------

  function drawPlankton() {
    plankton.forEach(pl => {
      pl.x += p.map(p.noise(pl.n), 0, 1, -0.3, 0.3);
      pl.y += p.map(p.noise(pl.n + 100), 0, 1, -0.2, 0.2);
      pl.n += 0.01;

      if (pl.x < 0) pl.x = p.width;
      if (pl.x > p.width) pl.x = 0;
      if (pl.y < 0) pl.y = p.height;
      if (pl.y > p.height) pl.y = 0;

      p.fill(pl.c);
      p.ellipse(pl.x, pl.y, pl.size);
    });
  }

  function drawBubbles() {
    bubbles.forEach(b => {
      b.y -= b.speed;
      b.x += p.sin(p.frameCount * 0.01) * b.wobble;
      if (b.y < -20) {
        b.y = p.height + 20;
        b.x = p.random(p.width);
      }
      p.fill(255, 80);
      p.ellipse(b.x, b.y, b.r);
    });
  }

  function drawForegroundBubbles() {
    p.fill(255, 60);
    p.ellipse(p.width * 0.2, p.height * 0.3, 40);
    p.ellipse(p.width * 0.8, p.height * 0.6, 30);
  }

  function drawGradientBackground() {
    for (let y = 0; y < p.height; y++) {
      let inter = p.map(y, 0, p.height, 0, 1);
      let c = p.lerpColor(topCol, bottomCol, inter);
      p.stroke(c);
      p.line(0, y, p.width, y);
    }
    p.noStroke();
  }
};

new p5(ex4Project3);















