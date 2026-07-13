// -----------------------------------------------------
// FIXED TOP OF FILE (matches Exercise 2 fix)
// -----------------------------------------------------

let faceX = 300;
let faceY = 260;

// Seagull positions & speeds
let gull1 = { x: 200, y: 120, speed: -0.8 };
let gull2 = { x: 300, y: 90, speed: 0.9 };
let gull3 = { x: 360, y: 140, speed: 0.7 };

function setup() {
  let canvas = createCanvas(600, 700);
  canvas.parent("sketch-holder");   // ⭐ REQUIRED FIX
  noStroke();
}

function draw() {
  background(0);

  // ----------------------------------------------------
  // 1. BEACH BACKGROUND — SOFT SUNSET
  // ----------------------------------------------------
  for (let y = 0; y < 300; y++) {
    let inter = map(y, 0, 300, 0, 1);
    let c = lerpColor(color(255, 170, 120), color(255, 210, 160), inter);
    stroke(c);
    line(0, y, width, y);
  }
  noStroke();

  // CLOUDS — SOLID WHITE
  fill(255);
  ellipse(150, 80, 120, 50);
  ellipse(200, 90, 150, 60);
  ellipse(400, 70, 180, 70);
  ellipse(450, 90, 140, 50);

  // Ocean
  fill(80, 130, 170);
  rect(0, 300, width, 150);

  // Sand
  fill(230, 210, 150);
  rect(0, 450, width, 250);

  // Grainy sand texture
  for (let i = 0; i < 900; i++) {
    fill(200 + random(-30, 30));
    let x = random(width);
    let y = random(450, 700);
    rect(x, y, 2, 2);
  }

  // Reeds blowing in the wind
  stroke(120, 100, 60);
  strokeWeight(3);
  for (let i = 0; i < width; i += 20) {
    let h = random(60, 110);
    let sway = random(-25, 25);
    line(i, 450, i + sway, 450 - h);
  }
  noStroke();

  // Flowers
  drawFlower(220, 520);
  drawFlower(240, 540);
  drawFlower(380, 530);
  drawFlower(360, 550);

  // ----------------------------------------------------
  // 2. SEAGULLS — BEHIND FACE
  // ----------------------------------------------------
  updateGull(gull1);
  updateGull(gull2);
  updateGull(gull3);

  drawGull(gull1);
  drawGull(gull2);
  drawGull(gull3);

  noStroke();

  // ----------------------------------------------------
  // 3. FLICKERING WHITE SQUARES
  // ----------------------------------------------------
  for (let i = 0; i < width; i += 40) {
    for (let j = 0; j < height; j += 40) {
      let rand = random(15);
      fill(255, rand);
      rect(i, j, 20, 20);
    }
  }

  // ----------------------------------------------------
  // 4. HAIR — DIRTY BLONDE BUN
  // ----------------------------------------------------
  push();
  fill(220, 200, 120);
  ellipse(faceX, faceY - 20, 240, 300);

  fill(230, 210, 140);
  ellipse(faceX, faceY - 150, 140, 140);

  fill(225, 205, 130);
  ellipse(faceX - 55, faceY + 10, 35, 140);
  ellipse(faceX + 55, faceY + 10, 35, 140);
  pop();

  // ----------------------------------------------------
  // 5. FACE
  // ----------------------------------------------------
  fill(255, 220, 180);
  ellipse(faceX, faceY, 180, 240);

  // Blush
  fill(255, 80, 100, 60);
  ellipse(faceX - 55, faceY + 25, 50, 28);
  ellipse(faceX + 55, faceY + 25, 50, 28);

  // Eyebrows + lashes
  stroke(160, 140, 80);
  strokeWeight(3);
  noFill();
  arc(faceX - 40, faceY - 45, 50, 20, PI, TWO_PI);
  arc(faceX + 40, faceY - 45, 50, 20, PI, TWO_PI);

  strokeWeight(4);
  for (let i = -55; i <= -15; i += 6) {
    line(faceX + i, faceY - 25, faceX + i - 12, faceY - 45);
  }
  for (let i = 55; i >= 15; i -= 6) {
    line(faceX + i, faceY - 25, faceX + i + 12, faceY - 45);
  }
  noStroke();

  // Eyes
  let eyeOffsetX = 40;
  let eyeY = faceY - 25;

  fill(255);
  ellipse(faceX - eyeOffsetX, eyeY, 50, 28);
  ellipse(faceX + eyeOffsetX, eyeY, 50, 28);

  fill(165, 120, 60);
  ellipse(faceX - eyeOffsetX, eyeY, 26, 20);
  ellipse(faceX + eyeOffsetX, eyeY, 26, 20);

  fill(0);
  ellipse(faceX - eyeOffsetX, eyeY, 10, 10);
  ellipse(faceX + eyeOffsetX, eyeY, 10, 10);

  // Nose
  fill(240, 200, 160);
  triangle(faceX, faceY - 5, faceX - 10, faceY + 25, faceX + 10, faceY + 25);

  // Lips
  fill(180, 80, 100);
  ellipse(faceX, faceY + 55, 32, 12);
  ellipse(faceX, faceY + 62, 46, 16);

  fill(255, 200);
  ellipse(faceX - 10, faceY + 58, 12, 5);
  ellipse(faceX + 10, faceY + 60, 10, 4);

  // Neck + shirt
  fill(255, 220, 180);
  rect(faceX - 25, faceY + 100, 50, 70, 20);

  fill(40);
  rect(faceX - 120, faceY + 150, 240, 200, 40);

  fill(255, 60, 150);
  for (let y = faceY + 160; y < faceY + 330; y += 25) {
    rect(faceX - 120, y, 240, 4);
  }

  fill(255, 220, 180);
  ellipse(faceX - 120, faceY + 200, 60, 120);
  ellipse(faceX + 120, faceY + 200, 60, 120);

  // Heart rollover
  if (mouseX > faceX - 50 && mouseX < faceX + 50 &&
      mouseY > faceY + 150 && mouseY < faceY + 250) {
    fill(180, 80, 100, 200);
    drawHeart(faceX, faceY + 200, 45);
  }
}

// -----------------------------------------------------
// SEAGULL FUNCTIONS
// -----------------------------------------------------
function drawGull(g) {
  stroke(255);
  strokeWeight(3);
  noFill();
  line(g.x - 10, g.y, g.x, g.y - 5);
  line(g.x, g.y - 5, g.x + 10, g.y);
}

function updateGull(g) {
  g.x += g.speed;
  if (g.speed < 0 && g.x < -20) g.x = width + 20;
  if (g.speed > 0 && g.x > width + 20) g.x = -20;
}

// -----------------------------------------------------
// HEART + FLOWER HELPERS
// -----------------------------------------------------
function drawHeart(x, y, size) {
  beginShape();
  vertex(x, y + size / 4);
  bezierVertex(x - size, y - size / 2, x - size, y + size, x, y + size);
  bezierVertex(x + size, y + size, x + size, y - size / 2, x, y + size / 4);
  endShape(CLOSE);
}

function drawFlower(x, y) {
  fill(255);
  ellipse(x - 5, y, 8, 8);
  ellipse(x + 5, y, 8, 8);
  ellipse(x, y - 5, 8, 8);
  ellipse(x, y + 5, 8, 8);
  fill(255, 220, 100);
  ellipse(x, y, 6, 6);
}


