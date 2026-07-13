// -----------------------------------------------------
// GLOBALS
// -----------------------------------------------------
let img1, img2, myFont;
let gSize = 50;

// false = img1, true = img2
let gridState = [
  [false, false, false],
  [false, false, false],
  [false, false, false]
];

// track whether a cell has ever been clicked
let gridClicked = [
  [false, false, false],
  [false, false, false],
  [false, false, false]
];

let cellW, cellH;

// 8 possible tic-tac-toe lines
// rows: 0,1,2  cols: 3,4,5  diags: 6,7
let lineWinsCurrent = [false, false, false, false, false, false, false, false];
let lineWinsEver    = [false, false, false, false, false, false, false, false];

let winMessage = "";
let totalWinsEver = 0;
let gameOverTriggered = false;

// reset timing
let resetTimerActive = false;
let resetStartTime = 0;

// -----------------------------------------------------
// PRELOAD
// -----------------------------------------------------
function preload() {
  img1 = loadImage("data/pic1.png");
  img2 = loadImage("data/pic2.png");
  myFont = loadFont("data/myFont.ttf");
}

// -----------------------------------------------------
// SETUP
// -----------------------------------------------------
function setup() {
  let c = createCanvas(800, 800);
  c.parent("sketch-holder");   // ⭐ THIS IS THE ONLY CHANGE ⭐

  colorMode(HSB);
  textFont(myFont);
  textSize(48);
  noStroke();

  cellW = width / 3;
  cellH = height / 3;
}

// -----------------------------------------------------
// HEART FUNCTION
// -----------------------------------------------------
function drawHeart(x, y, s) {
  push();
  translate(x, y);
  scale(s);
  fill(330, 80, 90);
  beginShape();
  vertex(0, -20);
  bezierVertex(30, -60, 80, -20, 0, 60);
  bezierVertex(-80, -20, -30, -60, 0, -20);
  endShape(CLOSE);
  pop();
}

// -----------------------------------------------------
// CHECK IF 3 CELLS FORM A WIN
// -----------------------------------------------------
function threeMatch(r0, c0, r1, c1, r2, c2) {
  if (!gridClicked[r0][c0] || !gridClicked[r1][c1] || !gridClicked[r2][c2]) return false;

  let v0 = gridState[r0][c0];
  let v1 = gridState[r1][c1];
  let v2 = gridState[r2][c2];

  return (v0 === v1 && v1 === v2);
}

// -----------------------------------------------------
// CHECK ALL 8 POSSIBLE WINS
// (at most ONE new win counted per click)
// -----------------------------------------------------
function checkAllWins() {
  let wins = [
    threeMatch(0,0, 0,1, 0,2), // row 0
    threeMatch(1,0, 1,1, 1,2), // row 1
    threeMatch(2,0, 2,1, 2,2), // row 2

    threeMatch(0,0, 1,0, 2,0), // col 0
    threeMatch(0,1, 1,1, 2,1), // col 1
    threeMatch(0,2, 1,2, 2,2), // col 2

    threeMatch(0,0, 1,1, 2,2), // diag TL-BR
    threeMatch(0,2, 1,1, 2,0)  // diag TR-BL
  ];

  let anyCurrentWin = false;

  // update current wins
  for (let i = 0; i < 8; i++) {
    if (wins[i]) {
      anyCurrentWin = true;
      lineWinsCurrent[i] = true;
    } else {
      lineWinsCurrent[i] = false;
    }
  }

  // find at most ONE new win to count this click
  let newWinIndex = -1;
  for (let i = 0; i < 8; i++) {
    if (wins[i] && !lineWinsEver[i]) {
      newWinIndex = i;
      break; // only count the first new line
    }
  }

  if (newWinIndex !== -1) {
    lineWinsEver[newWinIndex] = true;
    totalWinsEver++;

    if (totalWinsEver === 1) {
      winMessage = "Three in a row!";
    } else if (totalWinsEver === 2) {
      winMessage = "You did it again!";
    } else if (totalWinsEver === 3) {
      winMessage = "Game over!";
      gameOverTriggered = true;
      resetTimerActive = true;
      resetStartTime = millis();
    }
  }

  // if no current wins and we haven't hit game over, clear message
  if (!anyCurrentWin && !gameOverTriggered) {
    winMessage = "";
  }
}

// -----------------------------------------------------
// RESET THE BOARD AFTER GAME OVER
// -----------------------------------------------------
function resetBoard() {
  gridState = [
    [false, false, false],
    [false, false, false],
    [false, false, false]
  ];

  gridClicked = [
    [false, false, false],
    [false, false, false],
    [false, false, false]
  ];

  lineWinsCurrent = [false, false, false, false, false, false, false, false];
  lineWinsEver    = [false, false, false, false, false, false, false, false];

  winMessage = "";
  totalWinsEver = 0;
  gameOverTriggered = false;
  resetTimerActive = false;
}

// -----------------------------------------------------
// DRAW
// -----------------------------------------------------
function draw() {
  background(205, 30, 70); // dusty mid-tone ocean blue

  // flickering grid only if not game over
  if (!gameOverTriggered) {
    for (let i = 0; i < height; i += gSize) {
      for (let j = 0; j < width; j += gSize) {
        fill(0, 0, 100, random(20, 60));
        rect(j, i, gSize - 4, gSize - 4);
      }
    }
  } else {
    // solid ocean blue when game over
    fill(205, 30, 70);
    rect(0, 0, width, height);
  }

  // draw 3×3 image grid (only if not game over)
  if (!gameOverTriggered) {
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        let x = c * cellW;
        let y = r * cellH;

        if (gridState[r][c]) {
          image(img2, x, y, cellW, cellH);
        } else {
          image(img1, x, y, cellW, cellH);
        }
      }
    }
  }

  // heart scroll feature
  if (mouseX > width/2 && mouseY < height/2) {
    drawHeart(mouseX, mouseY, 0.4);
  }

  // win message
  if (winMessage !== "") {
    if (winMessage === "Game over!") {
      fill(55, 20, 100); // pale sun yellow
      textSize(90);
    } else {
      fill(25, 60, 30); // deep beach brown
      textSize(48);
    }

    textAlign(CENTER, CENTER);
    text(winMessage, width/2, height/2);
  }

  // handle timed reset after Game Over
  if (resetTimerActive && millis() - resetStartTime > 1500) {
    resetBoard();
  }
}

// -----------------------------------------------------
// CLICK EVENT
// -----------------------------------------------------
function mousePressed() {
  let c = floor(mouseX / cellW);
  let r = floor(mouseY / cellH);

  if (r >= 0 && r < 3 && c >= 0 && c < 3) {
    gridState[r][c] = !gridState[r][c];
    gridClicked[r][c] = true;

    checkAllWins();
  }
}




