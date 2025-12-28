const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game Constants
const SCREEN_WIDTH = 1024; // Increased from 800
const SCREEN_HEIGHT = 600; // Increased from 450
const GRAVITY = 0.6;
const JUMP_FORCE = -16;
const GROUND_HEIGHT = 50;

// Game State
let gameState = 'START';
let score = 0;
let frameCount = 0;
let gameSpeed = 3;
let currentNickname = '';

// Assets
const charImage = new Image();
charImage.src = 'assets/character.png';
const obsImage = new Image();
obsImage.src = 'assets/obstacle.png';
const giftImage = new Image();
giftImage.src = 'assets/gift.png';

// Setup Canvas
canvas.width = SCREEN_WIDTH;
canvas.height = SCREEN_HEIGHT;

// Objects
const player = {
    x: 100,
    y: SCREEN_HEIGHT - GROUND_HEIGHT - 100,
    width: 50,  // Smaller character (was 60)
    height: 66, // Smaller character (relative scale)
    dy: 0,
    isJumping: false,

    draw() {
        if (charImage.complete) {
            ctx.drawImage(charImage, this.x, this.y, this.width, this.height);
        } else {
            ctx.fillStyle = '#ff6b6b';
            ctx.fillRect(this.x, this.y, this.width, this.height);
        }
    },

    update() {
        this.dy += GRAVITY;
        this.y += this.dy;

        if (this.y + this.height > SCREEN_HEIGHT - GROUND_HEIGHT) {
            this.y = SCREEN_HEIGHT - GROUND_HEIGHT - this.height;
            this.dy = 0;
            this.isJumping = false;
        }
    },

    jump() {
        if (!this.isJumping) {
            this.dy = JUMP_FORCE;
            this.isJumping = true;
        }
    }
};

let obstacles = [];
let gifts = [];
let particles = [];

class Obstacle {
    constructor() {
        this.width = 30; // Smaller tree (was 40)
        this.height = 50; // Smaller tree (was 60)
        this.x = SCREEN_WIDTH;
        this.y = SCREEN_HEIGHT - GROUND_HEIGHT - this.height;
        this.markedForDeletion = false;
    }

    update() {
        this.x -= gameSpeed;
        if (this.x + this.width < 0) this.markedForDeletion = true;
    }

    draw() {
        if (obsImage.complete) {
            ctx.drawImage(obsImage, this.x, this.y, this.width, this.height);
        } else {
            ctx.fillStyle = '#2ecc71';
            ctx.fillRect(this.x, this.y, this.width, this.height);
        }
    }
}

class Gift {
    constructor(x, y) {
        this.width = 40;
        this.height = 40;
        this.x = x;
        this.y = y;
        this.markedForDeletion = false;
    }

    update() {
        this.x -= gameSpeed;
        if (this.x + this.width < 0) this.markedForDeletion = true;
    }

    draw() {
        if (giftImage.complete) {
            ctx.drawImage(giftImage, this.x, this.y, this.width, this.height);
        } else {
            ctx.fillStyle = '#f1c40f';
            ctx.fillRect(this.x, this.y, this.width, this.height);
        }
    }
}

class Particle {
    constructor() {
        this.x = Math.random() * SCREEN_WIDTH;
        this.y = 0;
        this.size = Math.random() * 3 + 1;
        this.speedY = Math.random() * 2 + 1;
        this.speedX = Math.random() * 1 - 0.5;
    }

    update() {
        this.y += this.speedY;
        this.x += this.speedX;

        if (this.y > SCREEN_HEIGHT) {
            this.y = 0;
            this.x = Math.random() * SCREEN_WIDTH;
        }
    }

    draw() {
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

for (let i = 0; i < 50; i++) {
    particles.push(new Particle());
}

function handleInput() {
    if (gameState === 'PLAYING') {
        player.jump();
    }
}

window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        if (gameState === 'PLAYING') player.jump();
    }
    if (e.code === 'Enter') {
        if (gameState === 'START') {
            const input = document.getElementById('nickname-input');
            if (input && document.activeElement === input) {
                startWithNickname();
            }
        } else if (gameState === 'GAMEOVER') {
            startWithNickname();
        }
    }
});

window.addEventListener('mousedown', (e) => {
    if (gameState === 'PLAYING') {
        handleInput();
    }
});

document.getElementById('start-btn').addEventListener('click', () => {
    startWithNickname();
});
document.getElementById('restart-same-btn').addEventListener('click', () => {
    startWithNickname();
});
document.getElementById('restart-new-btn').addEventListener('click', () => {
    resetToStartScreen();
});

function startWithNickname() {
    const input = document.getElementById('nickname-input');
    const name = input.value.trim();

    if (gameState === 'START') {
        if (!name) {
            alert('닉네임을 입력해주세요!');
            return;
        }
        currentNickname = name;
    }

    startGame();
}

function resetToStartScreen() {
    gameState = 'START';
    currentNickname = '';
    document.getElementById('nickname-input').value = '';
    document.getElementById('start-screen').classList.remove('hidden');
    document.getElementById('game-over-screen').classList.add('hidden');
    document.getElementById('nickname-display').innerText = ''; // Clear display
    initialDraw();
}

function startGame() {
    gameState = 'PLAYING';
    score = 0;
    obstacles = [];
    gifts = [];
    gameSpeed = 3;
    player.y = SCREEN_HEIGHT - GROUND_HEIGHT - player.height;
    player.dy = 0;

    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('game-over-screen').classList.add('hidden');
    document.getElementById('nickname-display').innerText = currentNickname; // Display Nickname

    const bgm = document.getElementById('bgm');
    if (bgm) {
        bgm.volume = 0.5;
        bgm.play().catch(e => console.log('Audio play failed:', e));
    }

    gameLoop();
}

function handleObstacles() {
    // Spawn Obstacles
    if (frameCount % 120 === 0) {
        obstacles.push(new Obstacle());
    }

    obstacles.forEach(obs => {
        obs.update();
        obs.draw();

        if (
            player.x < obs.x + obs.width &&
            player.x + player.width > obs.x &&
            player.y < obs.y + obs.height &&
            player.y + player.height > obs.y
        ) {
            gameOver();
        }
    });

    obstacles = obstacles.filter(obs => !obs.markedForDeletion);
}

function handleGifts() {
    // Random Gift Spawning
    // Frequency: High (e.g., 2% per frame)
    if (Math.random() < 0.02) {
        const giftX = SCREEN_WIDTH;
        let giftY = SCREEN_HEIGHT - GROUND_HEIGHT - 40; // Default Ground Level (Gift Height 40)

        // Randomly choose: Ground or Top of Obstacle
        const spawnOnObstacle = Math.random() < 0.5;

        // Check for overlap with existing obstacles at spawning X
        const overlappingObstacle = obstacles.find(obs => Math.abs(obs.x - giftX) < 100);

        if (overlappingObstacle) {
            // If obstacle is there, place ON TOP to avoid overlap collision
            giftY = overlappingObstacle.y - 50; // 40 height + 10 margin
        } else if (spawnOnObstacle) {
            // If intended high but no obstacle, float high anyway
            giftY = SCREEN_HEIGHT - GROUND_HEIGHT - 100;
        }

        gifts.push(new Gift(giftX, giftY));
    }

    gifts.forEach(gift => {
        gift.update();
        gift.draw();

        if (
            player.x < gift.x + gift.width &&
            player.x + player.width > gift.x &&
            player.y < gift.y + gift.height &&
            player.y + player.height > gift.y
        ) {
            score += 100;
            gift.markedForDeletion = true;
            // Play Coin Sound
            const coinSound = document.getElementById('coin-sound');
            if (coinSound) {
                coinSound.currentTime = 0;
                coinSound.play().catch(e => console.log('Coin sound failed', e));
            }
        }
    });

    gifts = gifts.filter(gift => !gift.markedForDeletion);
}

// Leaderboard...
const LEADERBOARD_KEY = 'winterRunnerScores';

function saveScore(nickname, score) {
    let scores = JSON.parse(localStorage.getItem(LEADERBOARD_KEY)) || [];
    scores.push({ nickname, score, date: new Date().toISOString() });
    scores.sort((a, b) => b.score - a.score);
    scores = scores.slice(0, 10);
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(scores));
    return scores;
}

function renderLeaderboard(scores) {
    const list = document.getElementById('leaderboard-list');
    list.innerHTML = '';

    scores.forEach((entry, index) => {
        const li = document.createElement('li');
        li.innerHTML = `<span>${index + 1}. ${entry.nickname}</span> <span>${entry.score}</span>`;
        list.appendChild(li);
    });
}

function gameOver() {
    gameState = 'GAMEOVER';
    document.getElementById('final-score').innerText = score;

    const topScores = saveScore(currentNickname, score);
    renderLeaderboard(topScores);

    document.getElementById('game-over-screen').classList.remove('hidden');
}

function gameLoop() {
    if (gameState !== 'PLAYING') return;

    ctx.clearRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

    ctx.fillStyle = '#fff';
    ctx.fillRect(0, SCREEN_HEIGHT - GROUND_HEIGHT, SCREEN_WIDTH, GROUND_HEIGHT);

    particles.forEach(p => {
        p.update();
        p.draw();
    });

    player.update();
    player.draw();

    handleObstacles();
    handleGifts();

    frameCount++;
    if (frameCount % 10 === 0) score++;
    document.getElementById('score').innerText = `점수: ${score}`;

    requestAnimationFrame(gameLoop);
}

function initialDraw() {
    ctx.clearRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, SCREEN_HEIGHT - GROUND_HEIGHT, SCREEN_WIDTH, GROUND_HEIGHT);
    player.draw();
}

charImage.onload = () => {
    initialDraw();
};
