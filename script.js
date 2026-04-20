// =============CANVAS SET UP=====================
const canvas = document.createElement("canvas");
document.body.appendChild(canvas);

canvas.style.cursor = "none";

const ctx = canvas.getContext("2d");

document.body.style.margin = "0";
document.body.style.overflow = "hidden";

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// ============= INPUT HANDLER =========
class inputHandler {
  constructor() {
    this.mouse = { x: canvas.width / 2, y: canvas.height / 2 };

    document.addEventListener("mousemove", (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });
  }
}

const input = new inputHandler();

// ============SNAKE SEGMENT==============
class Segment {
  constructor(x, y, length) {
    this.x = x;
    this.y = y;
    this.length = length;
    this.angle = 0;
  }

  follow(targetX, targetY) {
    const dx = targetX - this.x;
    const dy = targetY - this.y;

    this.angle = Math.atan2(dy, dx);

    this.x = targetX - Math.cos(this.angle) * this.length;
    this.y = targetY - Math.sin(this.angle) * this.length;
  }

  draw(nextX, nextY) {
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(nextX, nextY);
    ctx.stroke();
  }
}

// =========SNAKE===========
class Snake {
  constructor(x, y, segments = 40) {
    this.x = x;
    this.y = y;
    this.speed = 3;
    this.body = [];

    const segmentLength = 10;

    for (let i = 0; i < segments; i++) {
      this.body.push(new Segment(x, y, segmentLength));
    }
  }

  update(targetX, targetY) {
    const dx = targetX - this.x;
    const dy = targetY - this.y;

    const angle = Math.atan2(dy, dx);

    this.x += Math.cos(angle) * this.speed;
    this.y += Math.sin(angle) * this.speed;

    let tx = this.x;
    let ty = this.y;

    for (let segment of this.body) {
      segment.follow(tx, ty);
      tx = segment.x;
      ty = segment.y;
    }
  }

  draw() {
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#00f7ff";
    ctx.shadowColor = "#00f7ff";
    ctx.shadowBlur = 12;

    let prevX = this.x;
    let prevY = this.y;

    for (let segment of this.body) {
      segment.draw(prevX, prevY);
      prevX = segment.x;
      prevY = segment.y;
    }

    ctx.shadowBlur = 0;

    ctx.beginPath();
    ctx.arc(this.x, this.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#00f7ff";
    ctx.fill();
  }

  grow() {
    const last = this.body[this.body.length - 1];
    this.body.push(new Segment(last.x, last.y, last.length));
  }
}

// ============ FRUIT=============
class Fruit {
  constructor() {
    this.respawn();
  }

  respawn() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
  }

  draw() {
    ctx.font = "24px Arial";
    ctx.fillText("🍎", this.x, this.y);
  }
}

// ==============GAME SETUP==============
const snake = new Snake(canvas.width / 2, canvas.height / 2);
const fruit = new Fruit();

//==============COLLISION DETECTION==========
function checkFruitCollision() {
  const dx = snake.x - fruit.x;
  const dy = snake.y - fruit.y;

  const distance = Math.sqrt(dx * dx + dy * dy);

  if (distance < 20) {
    fruit.respawn();
    snake.grow();
  }
}

// ============ANIMATION LOOP==============
function animate() {
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  snake.update(input.mouse.x, input.mouse.y);

  snake.draw();
  fruit.draw();

  checkFruitCollision();

  requestAnimationFrame(animate);
}

animate();
