const canvas = document.getElementById('game-board');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoresList = document.getElementById('high-scores-list');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const restartBtn = document.getElementById('restart-btn');

const gridSize = 20;
let snake = [{ x: 10, y: 10 }];
let food = {};
let score = 0;
let direction = 'right';
let changingDirection = false;
let gameLoop;
let gamePaused = false;
let gameOver = false;

document.addEventListener('keydown', changeDirection);
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
restartBtn.addEventListener('click', restartGame);

function startGame() {
    if (!gameLoop) {
        gameLoop = setInterval(main, 100);
        spawnFood();
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        restartBtn.disabled = false;
    }
}

function pauseGame() {
    if (!gamePaused) {
        clearInterval(gameLoop);
        gamePaused = true;
        pauseBtn.textContent = 'Resume';
    } else {
        gameLoop = setInterval(main, 100);
        gamePaused = false;
        pauseBtn.textContent = 'Pause';
    }
}

function restartGame() {
    snake = [{ x: 10, y: 10 }];
    direction = 'right';
    score = 0;
    scoreElement.textContent = score;
    gameOver = false;
    changingDirection = false;
    clearInterval(gameLoop);
    gameLoop = null;
    gamePaused = false;
    pauseBtn.textContent = 'Pause';
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    restartBtn.disabled = true;
    clearCanvas();
    drawSnake();
}

function main() {
    if (gameOver) {
        clearInterval(gameLoop);
        saveScore(score);
        alert(`Game Over! Your score: ${score}`);
        restartGame();
        return;
    }

    changingDirection = false;
    clearCanvas();
    drawFood();
    moveSnake();
    drawSnake();
}

function clearCanvas() {
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawSnake() {
    snake.forEach(part => {
        ctx.fillStyle = 'lightblue';
        ctx.strokeStyle = 'darkblue';
        ctx.fillRect(part.x * gridSize, part.y * gridSize, gridSize, gridSize);
        ctx.strokeRect(part.x * gridSize, part.y * gridSize, gridSize, gridSize);
    });
}

function moveSnake() {
    const head = { x: snake[0].x, y: snake[0].y };
    switch (direction) {
        case 'up':
            head.y--;
            break;
        case 'down':
            head.y++;
            break;
        case 'left':
            head.x--;
            break;
        case 'right':
            head.x++;
            break;
    }

    snake.unshift(head);

    // Check for collision with wall or self
    if (head.x < 0 || head.x * gridSize >= canvas.width || head.y < 0 || head.y * gridSize >= canvas.height || hasSnakeCollided()) {
        gameOver = true;
        return;
    }

    if (head.x === food.x && head.y === food.y) {
        score++;
        scoreElement.textContent = score;
        spawnFood();
    } else {
        snake.pop();
    }
}

function hasSnakeCollided() {
    for (let i = 4; i < snake.length; i++) {
        if (snake[i].x === snake[0].x && snake[i].y === snake[0].y) {
            return true;
        }
    }
    return false;
}

function changeDirection(event) {
    if (changingDirection) return;
    changingDirection = true;

    const keyPressed = event.key;
    const goingUp = direction === 'up';
    const goingDown = direction === 'down';
    const goingLeft = direction === 'left';
    const goingRight = direction === 'right';

    if (keyPressed === 'ArrowUp' && !goingDown) {
        direction = 'up';
    }
    if (keyPressed === 'ArrowDown' && !goingUp) {
        direction = 'down';
    }
    if (keyPressed === 'ArrowLeft' && !goingRight) {
        direction = 'left';
    }
    if (keyPressed === 'ArrowRight' && !goingLeft) {
        direction = 'right';
    }
}

function spawnFood() {
    food.x = Math.floor(Math.random() * (canvas.width / gridSize));
    food.y = Math.floor(Math.random() * (canvas.height / gridSize));
    snake.forEach(part => {
        if (part.x === food.x && part.y === food.y) {
            spawnFood();
        }
    });
}

function drawFood() {
    ctx.fillStyle = 'lightgreen';
    ctx.strokeStyle = 'darkgreen';
    ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize, gridSize);
    ctx.strokeRect(food.x * gridSize, food.y * gridSize, gridSize, gridSize);
}

async function saveScore(score) {
    try {
        const response = await fetch('/save-score/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCookie('csrftoken')
            },
            body: JSON.stringify({ score: score })
        });
        if (response.ok) {
            fetchHighScores();
        }
    } catch (error) {
        console.error('Error saving score:', error);
    }
}

async function fetchHighScores() {
    try {
        const response = await fetch('/high-scores/');
        const scores = await response.json();
        highScoresList.innerHTML = '';
        scores.forEach(score => {
            const li = document.createElement('li');
            li.textContent = `${score.user}: ${score.score}`;
            highScoresList.appendChild(li);
        });
    } catch (error) {
        console.error('Error fetching high scores:', error);
    }
}

function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

fetchHighScores();
