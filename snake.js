const canvas = document.querySelector('#board');
const ctx = canvas.getContext('2d');
const scoreEl = document.querySelector('#score');
const highScoreEl = document.querySelector('#high-score');
const statusEl = document.querySelector('#status');

const tileCount = 24;
const tileSize = canvas.width / tileCount;
const initialSpeed = 120;

let snake;
let direction;
let pendingDirection;
let food;
let score;
let highScore;
let loopId;
let isStarted;
let isGameOver;

function loadHighScore() {
  const value = Number(localStorage.getItem('snake-high-score'));
  return Number.isFinite(value) ? value : 0;
}

function saveHighScore(value) {
  localStorage.setItem('snake-high-score', String(value));
}

function resetGameState() {
  snake = [
    { x: 5, y: 12 },
    { x: 4, y: 12 },
    { x: 3, y: 12 },
  ];
  direction = { x: 1, y: 0 };
  pendingDirection = direction;
  score = 0;
  isStarted = false;
  isGameOver = false;
  food = placeFood();

  scoreEl.textContent = String(score);
  statusEl.textContent = 'Press any arrow key to start.';
  statusEl.classList.remove('game-over');
  draw();
}

function placeFood() {
  while (true) {
    const nextFood = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount),
    };
    const overlapsSnake = snake?.some(
      (segment) => segment.x === nextFood.x && segment.y === nextFood.y,
    );
    if (!overlapsSnake) {
      return nextFood;
    }
  }
}

function setDirection(next) {
  if (isGameOver) {
    return;
  }

  const isOpposite = direction.x + next.x === 0 && direction.y + next.y === 0;
  if (!isOpposite) {
    pendingDirection = next;
  }
  isStarted = true;
  statusEl.textContent = '';
}

function handleInput(event) {
  const key = event.key.toLowerCase();

  if (key === ' ' && isGameOver) {
    resetGameState();
    return;
  }

  if (key === 'arrowup' || key === 'w') setDirection({ x: 0, y: -1 });
  if (key === 'arrowdown' || key === 's') setDirection({ x: 0, y: 1 });
  if (key === 'arrowleft' || key === 'a') setDirection({ x: -1, y: 0 });
  if (key === 'arrowright' || key === 'd') setDirection({ x: 1, y: 0 });
}

function tick() {
  if (!isStarted || isGameOver) {
    draw();
    return;
  }

  direction = pendingDirection;

  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y,
  };

  const hitWall =
    head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount;
  const hitSelf = snake.some(
    (segment) => segment.x === head.x && segment.y === head.y,
  );

  if (hitWall || hitSelf) {
    isGameOver = true;
    statusEl.textContent = 'Game over! Press Space to restart.';
    statusEl.classList.add('game-over');
    draw();
    return;
  }

  snake.unshift(head);

  const ateFood = head.x === food.x && head.y === food.y;
  if (ateFood) {
    score += 1;
    scoreEl.textContent = String(score);
    food = placeFood();

    if (score > highScore) {
      highScore = score;
      highScoreEl.textContent = String(highScore);
      saveHighScore(highScore);
    }
  } else {
    snake.pop();
  }

  draw();
}

function drawGrid() {
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= tileCount; i += 1) {
    const p = i * tileSize;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(canvas.width, p);
    ctx.stroke();
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid();

  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(food.x * tileSize, food.y * tileSize, tileSize, tileSize);

  snake.forEach((segment, index) => {
    ctx.fillStyle = index === 0 ? '#22c55e' : '#16a34a';
    const inset = index === 0 ? 1 : 2;
    ctx.fillRect(
      segment.x * tileSize + inset,
      segment.y * tileSize + inset,
      tileSize - inset * 2,
      tileSize - inset * 2,
    );
  });
}

function startLoop() {
  if (loopId) {
    clearInterval(loopId);
  }
  loopId = setInterval(tick, initialSpeed);
}

window.addEventListener('keydown', handleInput);

highScore = loadHighScore();
highScoreEl.textContent = String(highScore);
resetGameState();
startLoop();
