// ------------------------------------------------------------
// PROJECT 2 — Custom Paint Program (Stroke-Replay Version)
// 0 = detail | 1 = gradient | 2 = clouds | 3 = seagulls (static)
// 4 = ocean | 5 = reeds | 6 = sand | 7 = wood | 8 = leaves | 9 = eraser
// { = bigger, } = smaller | Delete clears
// Cmd/Ctrl+Z = undo | Cmd/Ctrl+Shift+Z = redo
// Photoshop-style: one stroke (press→release) per undo step
// Stroke replay: undo/redo never use get(), only stored strokes
// ------------------------------------------------------------

let currentBrush = 1;
let brushSize = 40;

let strokes = [];      // committed strokes
let redoStack = [];    // undone strokes
let currentStroke = null; // stroke being drawn right now

// ------------------------------------------------------------
// SETUP
// ------------------------------------------------------------
function setup() {
  let canvas = createCanvas(600, 450);
  canvas.parent("sketch-holder");
  background(255);
  noStroke();
}

// ------------------------------------------------------------
// DRAW LOOP (NOT USED FOR DRAWING STROKES ANYMORE)
// ------------------------------------------------------------
function draw() {
  // All drawing happens in mouseDragged via stroke replay logic
}

// ------------------------------------------------------------
// STROKE RECORDING (PRESS → DRAG → RELEASE)
// ------------------------------------------------------------
function mousePressed() {
  // Start a new stroke
  currentStroke = {
    brush: currentBrush,
    points: [] // each point: {x, y, size}
  };
  addPointToCurrentStroke(mouseX, mouseY);
}

function mouseDragged() {
  addPointToCurrentStroke(mouseX, mouseY);
}

function mouseReleased() {
  if (currentStroke && currentStroke.points.length > 0) {
    strokes.push(currentStroke);
    currentStroke = null;
    redoStack = []; // new stroke invalidates redo history
  }
}

// Add a point and draw that segment immediately
function addPointToCurrentStroke(x, y) {
  if (!currentStroke) return;

  let pt = { x: x, y: y, size: brushSize };
  let pts = currentStroke.points;
  let prevPt = pts.length > 0 ? pts[pts.length - 1] : null;

  pts.push(pt);
  applyBrush(currentStroke.brush, prevPt, pt);
}

// ------------------------------------------------------------
// SHORTCUT HELPERS
// ------------------------------------------------------------
function isCmdOrCtrlDown() {
  return keyIsDown(CONTROL) || keyIsDown(91) || keyIsDown(93) || keyIsDown(157);
}

// ------------------------------------------------------------
// KEY HANDLING
// ------------------------------------------------------------
function keyPressed() {
  // Brush switching
  if (key === '0') currentBrush = 0;
  if (key === '1') currentBrush = 1;
  if (key === '2') currentBrush = 2;
  if (key === '3') currentBrush = 3;
  if (key === '4') currentBrush = 4;
  if (key === '5') currentBrush = 5;
  if (key === '6') currentBrush = 6;
  if (key === '7') currentBrush = 7;
  if (key === '8') currentBrush = 8;
  if (key === '9') currentBrush = 9;

  // Curly brace size controls
  if (key === '{') brushSize = min(200, brushSize + 5);
  if (key === '}') brushSize = max(5, brushSize - 5);

  // Undo: Cmd/Ctrl + Z (no Shift)
  if ((key === 'z' || key === 'Z') && isCmdOrCtrlDown() && !keyIsDown(SHIFT)) {
    undoStroke();
  }

  // Redo: Cmd/Ctrl + Shift + Z
  if ((key === 'z' || key === 'Z') && isCmdOrCtrlDown() && keyIsDown(SHIFT)) {
    redoStroke();
  }

  // Clear canvas (Backspace or Delete)
  if (keyCode === 8 || keyCode === 46) {
    clearCanvasAndStrokes();
  }
}

// ------------------------------------------------------------
// UNDO / REDO (STROKE-BASED, NO SNAPSHOTS)
// ------------------------------------------------------------
function undoStroke() {
  if (currentStroke) return; // don't undo mid-stroke

  if (strokes.length > 0) {
    let last = strokes.pop();
    redoStack.push(last);
    redrawAllStrokes();
  }
}

function redoStroke() {
  if (currentStroke) return; // don't redo mid-stroke

  if (redoStack.length > 0) {
    let next = redoStack.pop();
    strokes.push(next);
    redrawAllStrokes();
  }
}

// ------------------------------------------------------------
// REDRAW ENTIRE CANVAS FROM STROKES
// ------------------------------------------------------------
function redrawAllStrokes() {
  background(255);
  noStroke();

  for (let s of strokes) {
    let pts = s.points;
    let prevPt = null;
    for (let i = 0; i < pts.length; i++) {
      let pt = pts[i];
      applyBrush(s.brush, prevPt, pt);
      prevPt = pt;
    }
  }
}

// Clear everything
function clearCanvasAndStrokes() {
  background(255);
  strokes = [];
  redoStack = [];
  currentStroke = null;
}

// ------------------------------------------------------------
// BRUSH DISPATCH
// ------------------------------------------------------------
function applyBrush(brushId, prevPt, pt) {
  let size = pt.size;
  if (brushId === 0) detailBrush(prevPt, pt, size);
  else if (brushId === 1) gradientBrush(pt, size);
  else if (brushId === 2) cloudBrush(pt, size);
  else if (brushId === 3) seagullBrush(pt, size);
  else if (brushId === 4) oceanwaterBrush(pt, size, 90, 40);
  else if (brushId === 5) reedBrush(pt, size, 120, 1.0);
  else if (brushId === 6) sandBrush(pt, size);
  else if (brushId === 7) woodBrush(pt, size);
  else if (brushId === 8) leafBrush(prevPt, pt, size);
  else if (brushId === 9) eraserBrush(prevPt, pt, size);
}

// ------------------------------------------------------------
// BRUSH IMPLEMENTATIONS
// ------------------------------------------------------------

// BRUSH 0 — DETAIL BRUSH
function detailBrush(prevPt, pt, size) {
  if (!prevPt) return;
  stroke(60, 40, 20);
  strokeWeight(max(1, size * 0.15));
  line(prevPt.x, prevPt.y, pt.x, pt.y);
}

// BRUSH 1 — SUNSET GRADIENT
function gradientBrush(pt, size) {
  let c1 = color(255, 170, 120);
  let c2 = color(255, 210, 160);

  let length = 80 + size * 2;
  let half = length / 2;

  for (let i = 0; i < size; i++) {
    let inter = map(i, 0, size, 0, 1);
    let c = lerpColor(c1, c2, inter);

    stroke(c);
    strokeWeight(size * 0.5);

    line(
      pt.x - half + random(-2, 2),
      pt.y + i + random(-2, 2),
      pt.x + half + random(-2, 2),
      pt.y + i + random(-2, 2)
    );
  }

  noStroke();
}

// BRUSH 2 — CLOUDS
function cloudBrush(pt, size) {
  let baseSize = size * 1.5;

  for (let i = 0; i < 6; i++) {
    let xOff = random(-size, size);
    let yOff = random(-size * 0.5, size * 0.5);

    noStroke();
    fill(255, 255, 255, 220);
    ellipse(pt.x + xOff, pt.y + yOff, baseSize, baseSize * 0.7);

    fill(200, 210, 230, 120);
    ellipse(
      pt.x + xOff + 5,
      pt.y + yOff + 5,
      baseSize * 0.7,
      baseSize * 0.5
    );
  }
}

// BRUSH 3 — STATIC SEAGULL (WHITE M SHAPE)
function seagullBrush(pt, size) {
  let yPos = min(pt.y, height * 0.4);

  push();
  translate(pt.x, yPos);

  noFill();
  stroke(255);              // pure white line
  strokeWeight(2);

  let w = size * 0.8;
  let h = size * 0.5;

  beginShape();
  vertex(-w, 0);
  vertex(-w * 0.5, -h);
  vertex(0, 0);
  vertex(w * 0.5, -h);
  vertex(w, 0);
  endShape();

  pop();
}

// BRUSH 4 — OCEAN WATER
function oceanwaterBrush(pt, size, alpha, shimmer) {
  let base = color(80, 130, 170, alpha);
  let shine = color(80 + shimmer, 130 + shimmer, 170 + shimmer + 40, alpha);

  let factor = size / 40;

  for (let i = 0; i < 4; i++) {
    let c = random(1) < 0.8 ? base : shine;
    stroke(c);
    strokeWeight(random(6, 12) * factor);

    let len = random(60, 160) * factor;
    let yOffset = random(-10, 10) * factor;

    let x1 = pt.x - len / 2;
    let x2 = pt.x + len / 2;
    let y = pt.y + yOffset;

    let segments = 8;
    let px = x1;
    let py = y + random(-4, 4) * factor;

    for (let s = 1; s <= segments; s++) {
      let t = s / segments;
      let nx = lerp(x1, x2, t);
      let ny = y + sin(t * PI * random(0.8, 1.4)) * random(4, 10) * factor;
      line(px, py, nx, ny);
      px = nx;
      py = ny;
    }
  }

  noStroke();
}

// BRUSH 5 — REEDS
function reedBrush(pt, size, height, bend) {
  let mid = color(120, 100, 60);
  let light = color(170, 140, 90);
  let dark = color(80, 60, 40);

  let factor = size / 40;

  for (let i = 0; i < 6; i++) {
    let shade = random([mid, light, dark]);

    stroke(shade);
    strokeWeight(3 * factor);

    let offsetX = random(-12, 12) * factor;
    let h = (height + random(-40, 40)) * factor;
    let sway = random(-25, 25) * bend * factor;

    line(pt.x + offsetX, pt.y, pt.x + offsetX + sway, pt.y - h);
  }

  noStroke();
}

// BRUSH 6 — SAND
function sandBrush(pt, size) {
  let grains = size * 4;

  for (let i = 0; i < grains; i++) {
    let xOff = random(-size, size);
    let yOff = random(-size * 0.5, size * 0.5);

    let c = random([
      color(230, 210, 170),
      color(215, 195, 155),
      color(200, 180, 140)
    ]);

    stroke(c);
    strokeWeight(random(1, 2));
    point(pt.x + xOff, pt.y + yOff);
  }

  noStroke();
}

// BRUSH 7 — WOOD (PAINT STROKE + GRAIN)
function woodBrush(pt, size) {
  let w = size * 2;
  let h = size * 0.8;

  for (let i = 0; i < 8; i++) {
    let shade = random([
      color(140, 100, 60),
      color(120, 80, 50),
      color(160, 120, 80),
      color(100, 70, 40)
    ]);

    stroke(shade);
    strokeWeight(size * 0.12);

    let yOff = random(-h / 2, h / 2);
    let wobble = random(-4, 4);

    line(
      pt.x - w / 2,
      pt.y + yOff + wobble,
      pt.x + w / 2,
      pt.y + yOff - wobble
    );
  }

  noStroke();
}

// BRUSH 8 — LEAVES
function leafBrush(prevPt, pt, size) {
  let greens = [
    color(110, 130, 70),
    color(130, 150, 80),
    color(90, 110, 60)
  ];

  let angle = 0;
  if (prevPt) {
    angle = atan2(pt.y - prevPt.y, pt.x - prevPt.x);
  }

  let leafLen = size * 0.8;
  let leafWid = size * 0.4;

  for (let i = 0; i < 5; i++) {
    let shade = random(greens);
    let dist = random(-size * 0.3, size * 0.3);
    let offsetAngle = angle + random(-0.4, 0.4);

    let lx = pt.x + cos(offsetAngle) * dist;
    let ly = pt.y + sin(offsetAngle) * dist;

    push();
    translate(lx, ly);
    rotate(offsetAngle);
    noStroke();
    fill(shade);
    ellipse(0, 0, leafLen, leafWid);
    pop();
  }
}

// BRUSH 9 — ERASER
function eraserBrush(prevPt, pt, size) {
  if (!prevPt) return;
  stroke(255);
  strokeWeight(size);
  line(prevPt.x, prevPt.y, pt.x, pt.y);
}


