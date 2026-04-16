const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreLabel = document.getElementById('scoreLabel');
const livesLabel = document.getElementById('livesLabel');
const startBtn = document.getElementById('startBtn');
const winPopup = document.getElementById('winPopup');
const playAgainBtn = document.getElementById('playAgainBtn');

const game = {
  width: canvas.width,
  height: canvas.height,
  running: false,
  score: 0,
  lives: 3,
  paddleSpeed: 7,
  keys: {
    ArrowLeft: false,
    ArrowRight: false,
    Space: false
  }
};

const paddle = {
  width: 110,
  height: 14,
  x: 0,
  y: game.height - 32,
  color: '#8ab4f8',
  speed: game.paddleSpeed
};

const ball = {
  radius: 8,
  x: game.width / 2,
  y: game.height / 2,
  dx: 4,
  dy: -4,
  color: '#f6ce5e',
  active: false
};

const bricks = {
  rows: 5,
  cols: 10,
  width: 56,
  height: 18,
  padding: 8,
  offsetTop: 40,
  offsetLeft: 24,
  grid: []
};

function initBricks() {
  bricks.grid = [];
  for (let row = 0; row < bricks.rows; row++) {
    bricks.grid[row] = [];
    for (let col = 0; col < bricks.cols; col++) {
      bricks.grid[row][col] = { x: 0, y: 0, status: 1 };
    }
  }
}

function resetGame() {
  game.score = 0;
  game.lives = 3;
  ball.active = false;
  ball.x = game.width / 2;
  ball.y = game.height / 2;
  ball.dx = 4;
  ball.dy = -4;
  paddle.x = (game.width - paddle.width) / 2;
  updateLabels();
  initBricks();
}

function updateLabels() {
  scoreLabel.textContent = `Rezultat: ${game.score}`;
  livesLabel.textContent = `Življenja: ${game.lives}`;
}

function drawRetroRect(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

function drawBricks() {
  for (let row = 0; row < bricks.rows; row++) {
    for (let col = 0; col < bricks.cols; col++) {
      const brick = bricks.grid[row][col];
      if (brick.status === 1) {
        const brickX = col * (bricks.width + bricks.padding) + bricks.offsetLeft;
        const brickY = row * (bricks.height + bricks.padding) + bricks.offsetTop;
        brick.x = brickX;
        brick.y = brickY;
        const hue = 200 - row * 20;
        drawRetroRect(brickX, brickY, bricks.width, bricks.height, `hsl(${hue}, 85%, 55%)`);
      }
    }
  }
}

function drawPaddle() {
  drawRetroRect(paddle.x, paddle.y, paddle.width, paddle.height, paddle.color);
}

function drawBall() {
  ctx.beginPath();
  ctx.fillStyle = ball.color;
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.stroke();
}

function movePaddle() {
  if (game.keys.ArrowLeft && paddle.x > 0) {
    paddle.x -= paddle.speed;
  }
  if (game.keys.ArrowRight && paddle.x + paddle.width < game.width) {
    paddle.x += paddle.speed;
  }
}

function launchBall() {
  if (!ball.active) {
    ball.active = true;
  }
}

function resetBall() {
  ball.active = false;
  ball.x = paddle.x + paddle.width / 2;
  ball.y = paddle.y - ball.radius - 2;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(value, max));
}

function detectBrickCollision(brick) {
  const nearestX = clamp(ball.x, brick.x, brick.x + bricks.width);
  const nearestY = clamp(ball.y, brick.y, brick.y + bricks.height);
  const deltaX = ball.x - nearestX;
  const deltaY = ball.y - nearestY;
  if (deltaX * deltaX + deltaY * deltaY < ball.radius * ball.radius) {
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      ball.dx = -ball.dx;
    } else {
      ball.dy = -ball.dy;
    }
    return true;
  }
  return false;
}

function collisionDetection() {
  for (let row = 0; row < bricks.rows; row++) {
    for (let col = 0; col < bricks.cols; col++) {
      const brick = bricks.grid[row][col];
      if (brick.status === 1) {
        const brickX = col * (bricks.width + bricks.padding) + bricks.offsetLeft;
        const brickY = row * (bricks.height + bricks.padding) + bricks.offsetTop;
        brick.x = brickX;
        brick.y = brickY;
        if (detectBrickCollision(brick)) {
          brick.status = 0;
          game.score += 10;
          updateLabels();
          if (game.score === bricks.rows * bricks.cols * 10) {
            game.running = false;
            ball.active = false;
            startBtn.textContent = 'Znova';
            showWinPopup();
          }
          return;
        }
      }
    }
  }
}

function updateBall() {
  if (!ball.active) {
    resetBall();
    return;
  }
  ball.x += ball.dx;
  ball.y += ball.dy;

  if (ball.x + ball.radius > game.width || ball.x - ball.radius < 0) {
    ball.dx = -ball.dx;
  }
  if (ball.y - ball.radius < 0) {
    ball.dy = -ball.dy;
  }
  if (ball.y + ball.radius > game.height) {
    game.lives -= 1;
    updateLabels();
    if (game.lives <= 0) {
      resetGame();
      startBtn.textContent = 'Igra teče';
      startGame();
      return;
    } else {
      resetBall();
    }
  }

  if (
    ball.y + ball.radius > paddle.y &&
    ball.x > paddle.x &&
    ball.x < paddle.x + paddle.width
  ) {
    const collidePoint = ball.x - (paddle.x + paddle.width / 2);
    const normalized = collidePoint / (paddle.width / 2);
    const angle = normalized * (Math.PI / 3);
    ball.dx = 5 * Math.sin(angle);
    ball.dy = -5 * Math.cos(angle);
  }

  collisionDetection();
}

function draw() {
  ctx.clearRect(0, 0, game.width, game.height);
  ctx.fillStyle = '#0d0d14';
  ctx.fillRect(0, 0, game.width, game.height);
  drawBricks();
  drawPaddle();
  drawBall();
}

function showWinPopup() {
  winPopup.classList.remove('hidden');
}

function hideWinPopup() {
  winPopup.classList.add('hidden');
}

function gameLoop() {
  if (!game.running) return;
  movePaddle();
  updateBall();
  draw();
  requestAnimationFrame(gameLoop);
}

function startGame() {
  hideWinPopup();
  if (!game.running) {
    game.running = true;
    if (!ball.active) {
      ball.active = true;
    }
    startBtn.textContent = 'Igra teče';
    gameLoop();
  }
}

window.addEventListener('keydown', (event) => {
  if (event.code === 'ArrowLeft' || event.code === 'ArrowRight' || event.code === 'Space') {
    event.preventDefault();
  }
  if (event.code === 'ArrowLeft') game.keys.ArrowLeft = true;
  if (event.code === 'ArrowRight') game.keys.ArrowRight = true;
  if (event.code === 'Space') {
    launchBall();
    startGame();
  }
});

playAgainBtn.addEventListener('click', () => {
  hideWinPopup();
  resetGame();
  startGame();
});

window.addEventListener('keyup', (event) => {
  if (event.code === 'ArrowLeft') game.keys.ArrowLeft = false;
  if (event.code === 'ArrowRight') game.keys.ArrowRight = false;
});

canvas.addEventListener('mousemove', (event) => {
  const rect = canvas.getBoundingClientRect();
  const pointerX = event.clientX - rect.left;
  paddle.x = Math.max(0, Math.min(pointerX - paddle.width / 2, game.width - paddle.width));
});

startBtn.addEventListener('click', () => {
  if (game.lives <= 0 || game.score === bricks.rows * bricks.cols * 10) {
    resetGame();
  }
  startGame();
});

resetGame();
updateLabels();
requestAnimationFrame(draw);
