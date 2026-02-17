const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game variables
const potato = {
    x: canvas.width / 2,
    y: canvas.height - 60,
    width: 40,
    height: 40,
    speed: 5,
    dx: 0
};

let obstacles = [];
let bonuses = [];
let speedBoosts = [];
let floatingPoints = [];
let score = 0;
let lives = 2;
let gameRunning = true;
let spawnRate = 0.02;
let bonusSpawnRate = 0.005;
let speedBoostSpawnRate = 0.002;
let gameStartTime = Date.now();
let speedMultiplier = 1.0;
let lastSpeedUpTime = 0;
let potatoSpeedBoost = 1.0;
let potatoBoostEndTime = 0;

// Active boosts during gameplay
let shieldActive = false;
let doublePointsActive = false;
let magnetActive = false;
let slowdownActive = false;
let slowdownEndTime = 0;

// Shop and Skins system
let coins = 0;
let currentSkin = 'default';
let unlockedSkins = ['default'];

const skins = {
    default: {
        name: 'Tavaaeg Kartul',
        color: '#CD853F',
        cost: 0,
        description: 'Originaalsel kartul',
        bonusLives: 0
    },
    gold: {
        name: 'Kuldne Kartul',
        color: '#FFD700',
        cost: 200,
        description: 'Särav ja luksuslik!',
        bonusLives: 3
    },
    red: {
        name: 'Punane Kartul',
        color: '#FF4444',
        cost: 150,
        description: 'Sooja värvi kartul',
        bonusLives: 2
    },
    blue: {
        name: 'Sinine Kartul',
        color: '#4169E1',
        cost: 150,
        description: 'Külm ja rahulik',
        bonusLives: 2
    },
    purple: {
        name: 'Violetne Kartul',
        color: '#9370DB',
        cost: 250,
        description: 'Salapärane ja võimas',
        bonusLives: 4
    },
    green: {
        name: 'Roheline Kartul',
        color: '#32CD32',
        cost: 150,
        description: 'Looduse jõud',
        bonusLives: 2
    },
    rainbow: {
        name: 'Vikerkaarelne Kartul',
        color: '#FF1493',
        cost: 500,
        description: 'Kõige haruldasemal!',
        bonusLives: 5
    },
    vampire: {
        name: 'Vampiir Kartul',
        color: '#2C1810',
        cost: 300,
        description: 'Pime ja mysteeriumiline',
        bonusLives: 4
    },
    pirate: {
        name: 'Piraadi Kartul',
        color: '#8B4513',
        cost: 250,
        description: 'Merelaste kuningas!',
        bonusLives: 3
    },
    fire: {
        name: 'Tulepall Kartul',
        color: '#FF4500',
        cost: 280,
        description: 'Põletav soojus!',
        bonusLives: 3
    },
    ice: {
        name: 'Jää Kartul',
        color: '#00CED1',
        cost: 280,
        description: 'Külmutav külm',
        bonusLives: 3
    },
    robot: {
        name: 'Roboti Kartul',
        color: '#696969',
        cost: 350,
        description: 'Tuleviku kartul',
        bonusLives: 4
    },
    cosmic: {
        name: 'Kosmilne Kartul',
        color: '#4B0082',
        cost: 400,
        description: 'Universumi võim',
        bonusLives: 5
    },
    forest: {
        name: 'Metsast Kartul',
        color: '#228B22',
        cost: 200,
        description: 'Looduse laps',
        bonusLives: 2
    },
    sunset: {
        name: 'Päikeseloojang Kartul',
        color: '#FF6347',
        cost: 280,
        description: 'Kaunis õhtu',
        bonusLives: 2
    },
    ocean: {
        name: 'Ookeani Kartul',
        color: '#1E90FF',
        cost: 270,
        description: 'Sügava mere salajane',
        bonusLives: 3
    },
    shadow: {
        name: 'Varju Kartul',
        color: '#1C1C1C',
        cost: 320,
        description: 'Vaimulik ja salajane',
        bonusLives: 4
    },
    emerald: {
        name: 'Smaragdi Kartul',
        color: '#50C878',
        cost: 350,
        description: 'Diaparanna helendus',
        bonusLives: 5
    }
};

// Boosts system
let boostInventory = {};
let activeBoosts = {};

const boosts = {
    shield: {
        name: 'Kilp',
        emoji: '🛡️',
        cost: 100,
        duration: 0,
        description: 'Kaitseb ühe tabamuse eest',
        effect: 'Kaitseb ühest tabamuse'
    },
    speedBoost: {
        name: 'Kiirus Boost',
        emoji: '⚡',
        cost: 80,
        duration: 8000,
        description: 'Kartul liigub 2x kiiremini',
        effect: 'Kartul on 2x kiirem (8 sek)'
    },
    doublePoints: {
        name: 'Kahekordne Punktid',
        emoji: '2️⃣',
        cost: 120,
        duration: 10000,
        description: 'Teenid 2x rohkem punkte',
        effect: 'Punktid x2 (10 sek)'
    },
    magnet: {
        name: 'Magnet',
        emoji: '🧲',
        cost: 150,
        duration: 12000,
        description: 'Tõmbab bonuseid sulle',
        effect: 'Tõmbab bonuseid (12 sek)'
    },
    slowdown: {
        name: 'Aeglustumine',
        emoji: '🐢',
        cost: 60,
        duration: 8000,
        description: 'Takistused liiguvad aeglasemalt',
        effect: 'Takistused on 0.5x aeglasemad (8 sek)'
    }
};

// Level system
let currentLevel = 1;
let levelScore = 0;
let levelThresholds = {
    1: 500,
    2: 1200,
    3: 2000,
    4: 3000,
    5: 4200,
    6: 5500,
    7: 7000,
    8: 8500,
    9: 10000,
    10: Infinity
};

// Load saved game data
function loadGameData() {
    const saved = localStorage.getItem('potatoGameData');
    if (saved) {
        const data = JSON.parse(saved);
        coins = data.coins || 0;
        currentSkin = data.currentSkin || 'default';
        unlockedSkins = data.unlockedSkins || ['default'];
        boostInventory = data.boostInventory || {};
    }
    // Initialize boost inventory if empty
    for (const boostKey in boosts) {
        if (!boostInventory[boostKey]) {
            boostInventory[boostKey] = 0;
        }
    }
}

// Save game data
function saveGameData() {
    const data = {
        coins: coins,
        currentSkin: currentSkin,
        unlockedSkins: unlockedSkins,
        boostInventory: boostInventory
    };
    localStorage.setItem('potatoGameData', JSON.stringify(data));
}

const keys = {
    ArrowLeft: false,
    ArrowRight: false,
    a: false,
    d: false
};

// Event listeners
document.addEventListener('keydown', (e) => {
    if (e.key in keys || e.key.toLowerCase() in keys) {
        keys[e.key.toLowerCase() === 'a' ? 'a' : e.key.toLowerCase() === 'd' ? 'd' : e.key] = true;
        e.preventDefault();
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key in keys || e.key.toLowerCase() in keys) {
        keys[e.key.toLowerCase() === 'a' ? 'a' : e.key.toLowerCase() === 'd' ? 'd' : e.key] = false;
        e.preventDefault();
    }
});

// Draw potato (kartul)
function drawPotato() {
    // Check if speed boost is active
    const boostActive = Date.now() < potatoBoostEndTime;

    // Speed boost aura
    if (boostActive) {
        ctx.fillStyle = 'rgba(255, 140, 0, 0.2)';
        ctx.beginPath();
        ctx.ellipse(potato.x, potato.y, potato.width / 2 + 15, potato.height / 2 + 12, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    // Main body (brown oval) - use skin color
    ctx.fillStyle = skins[currentSkin].color;
    ctx.beginPath();
    ctx.ellipse(potato.x, potato.y, potato.width / 2 + 5, potato.height / 2 + 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Potato bumps/texture
    ctx.fillStyle = ctx.fillStyle === '#CD853F' ? '#B8860B' : 'rgba(0, 0, 0, 0.2)';
    
    // Add bumps around the potato
    const bumps = [
        {x: -8, y: -10, size: 3},
        {x: 8, y: -8, size: 2.5},
        {x: -10, y: 2, size: 3},
        {x: 12, y: 3, size: 2.5},
        {x: -6, y: 10, size: 2},
        {x: 5, y: 9, size: 2.5}
    ];
    
    bumps.forEach(bump => {
        ctx.beginPath();
        ctx.arc(potato.x + bump.x, potato.y + bump.y, bump.size, 0, Math.PI * 2);
        ctx.fill();
    });

    // Eyes with shine
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(potato.x - 10, potato.y - 5, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(potato.x + 10, potato.y - 5, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Eye shine
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(potato.x - 8, potato.y - 7, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(potato.x + 12, potato.y - 7, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Mouth (smile)
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(potato.x, potato.y + 5, 8, 0, Math.PI, false);
    ctx.stroke();
}

// Draw obstacles
function drawObstacles() {
    obstacles.forEach(obstacle => {
        switch(obstacle.type) {
            case 'block':
                // Nugget obstacle - rounded square with texture
                ctx.fillStyle = '#D4A574';
                ctx.beginPath();
                ctx.roundRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height, 8);
                ctx.fill();
                
                // Nugget texture/spots
                ctx.fillStyle = '#C49070';
                for (let i = 0; i < 3; i++) {
                    const spotX = obstacle.x + Math.random() * obstacle.width;
                    const spotY = obstacle.y + Math.random() * obstacle.height;
                    ctx.beginPath();
                    ctx.arc(spotX, spotY, 3, 0, Math.PI * 2);
                    ctx.fill();
                }
                
                // Nugget shine
                ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
                ctx.beginPath();
                ctx.roundRect(obstacle.x + 2, obstacle.y + 2, obstacle.width - 4, obstacle.height / 3, 5);
                ctx.fill();
                break;

            case 'spike':
                // French fries - thin rectangles standing up
                ctx.fillStyle = '#DAA520';
                for (let i = 0; i < 3; i++) {
                    const friesX = obstacle.x + i * 15;
                    // Draw individual fry with golden color
                    ctx.fillRect(friesX + 3, obstacle.y, 8, obstacle.height);
                    
                    // Fry texture lines
                    ctx.strokeStyle = '#B8860B';
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(friesX + 5, obstacle.y);
                    ctx.lineTo(friesX + 5, obstacle.y + obstacle.height);
                    ctx.stroke();
                }
                break;

            case 'moving':
                // Moving nugget with motion effect
                ctx.fillStyle = '#D4A574';
                ctx.beginPath();
                ctx.roundRect(obstacle.x + obstacle.movementOffset, obstacle.y, obstacle.width, obstacle.height, 8);
                ctx.fill();
                
                // Motion lines to show movement
                ctx.strokeStyle = 'rgba(212, 165, 116, 0.5)';
                ctx.lineWidth = 2;
                for (let i = 0; i < 2; i++) {
                    ctx.beginPath();
                    ctx.moveTo(obstacle.x + obstacle.movementOffset - 10 - i * 5, obstacle.y + obstacle.height / 2);
                    ctx.lineTo(obstacle.x + obstacle.movementOffset - 5 - i * 5, obstacle.y + obstacle.height / 2);
                    ctx.stroke();
                }
                
                // Nugget shine
                ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
                ctx.beginPath();
                ctx.roundRect(obstacle.x + obstacle.movementOffset + 2, obstacle.y + 2, obstacle.width - 4, obstacle.height / 3, 5);
                ctx.fill();
                break;

            case 'double':
                // Double fries obstacle - two stacks of fries
                for (let stack = 0; stack < 2; stack++) {
                    const stackX = obstacle.x + stack * obstacle.offset;
                    
                    // Draw 2-3 fries in each stack
                    ctx.fillStyle = '#DAA520';
                    for (let fry = 0; fry < 2; fry++) {
                        ctx.fillRect(stackX + fry * 12, obstacle.y, 10, obstacle.height);
                        
                        // Fry texture
                        ctx.strokeStyle = '#B8860B';
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(stackX + fry * 12 + 5, obstacle.y);
                        ctx.lineTo(stackX + fry * 12 + 5, obstacle.y + obstacle.height);
                        ctx.stroke();
                    }
                }
                
                // Gap indicator (red zone)
                ctx.fillStyle = 'rgba(255, 0, 0, 0.2)';
                ctx.fillRect(obstacle.x + obstacle.width, obstacle.y, obstacle.offset - obstacle.width, obstacle.height);
                break;
        }
    });
}

// Draw bonuses
function drawBonuses() {
    bonuses.forEach(bonus => {
        ctx.fillStyle = '#4CAF50';
        ctx.beginPath();
        ctx.arc(bonus.x, bonus.y, bonus.size, 0, Math.PI * 2);
        ctx.fill();

        // Star effect
        ctx.fillStyle = '#90EE90';
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('★', bonus.x, bonus.y);
    });
}

// Draw floating points
function drawFloatingPoints() {
    floatingPoints.forEach((fp, index) => {
        ctx.fillStyle = fp.color;
        ctx.globalAlpha = fp.alpha;
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const sign = fp.isNegative ? '-' : '+';
        ctx.fillText(sign + fp.points, fp.x, fp.y);
        ctx.globalAlpha = 1.0;
    });
}

// Draw speed boosts
function drawSpeedBoosts() {
    speedBoosts.forEach(boost => {
        // Outer glow
        ctx.fillStyle = 'rgba(255, 140, 0, 0.3)';
        ctx.beginPath();
        ctx.arc(boost.x, boost.y, boost.size + 8, 0, Math.PI * 2);
        ctx.fill();

        // Main boost circle
        ctx.fillStyle = '#FF8C00';
        ctx.beginPath();
        ctx.arc(boost.x, boost.y, boost.size, 0, Math.PI * 2);
        ctx.fill();

        // Lightning bolt symbol
        ctx.fillStyle = '#FFFF00';
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚡', boost.x, boost.y);

        // Rotation animation
        boost.rotation = (boost.rotation || 0) + 0.05;
    });
}

// Update game
function update() {
    // Check if 30 seconds have passed for speed increase
    const currentTime = Date.now();
    const elapsedTime = currentTime - gameStartTime;
    const secondsElapsed = Math.floor(elapsedTime / 1000);
    
    // Check for level up
    const newLevel = getLevel(score);
    if (newLevel !== currentLevel) {
        currentLevel = newLevel;
        document.getElementById('level').textContent = currentLevel;
        // Increase difficulty on level up
        speedMultiplier += 0.10;
        spawnRate = Math.min(0.15, spawnRate + 0.010);
        bonusSpawnRate = Math.min(0.02, bonusSpawnRate + 0.003);
    }
    
    // Increase speed every 30 seconds
    if (secondsElapsed > 0 && secondsElapsed % 30 === 0 && secondsElapsed !== lastSpeedUpTime) {
        lastSpeedUpTime = secondsElapsed;
        speedMultiplier += 0.12;
        spawnRate = Math.min(0.15, spawnRate + 0.006);
    }

    // Move potato
    if (keys['ArrowLeft'] || keys['a']) {
        potato.dx = -potato.speed * potatoSpeedBoost;
    } else if (keys['ArrowRight'] || keys['d']) {
        potato.dx = potato.speed * potatoSpeedBoost;
    } else {
        potato.dx = 0;
    }

    potato.x += potato.dx;

    // Boundary check
    if (potato.x - potato.width / 2 < 0) {
        potato.x = potato.width / 2;
    }
    if (potato.x + potato.width / 2 > canvas.width) {
        potato.x = canvas.width - potato.width / 2;
    }

    // Spawn obstacles
    if (Math.random() < spawnRate) {
        const obstacleType = Math.floor(Math.random() * 4);
        let newObstacle;

        switch(obstacleType) {
            case 0: // Regular block
                const width = 50 + Math.random() * 30;
                newObstacle = {
                    x: Math.random() * (canvas.width - width),
                    y: -50,
                    width: width,
                    height: 30,
                    speed: (3 + score / 500) * speedMultiplier,
                    type: 'block',
                    color: '#ff6b6b'
                };
                break;
            case 1: // Spike obstacle
                newObstacle = {
                    x: Math.random() * (canvas.width - 40),
                    y: -60,
                    width: 40,
                    height: 50,
                    speed: (2.5 + score / 600) * speedMultiplier,
                    type: 'spike',
                    color: '#e74c3c'
                };
                break;
            case 2: // Moving obstacle (left-right)
                newObstacle = {
                    x: Math.random() * (canvas.width - 50),
                    y: -50,
                    width: 50,
                    height: 25,
                    speed: (3.5 + score / 500) * speedMultiplier,
                    type: 'moving',
                    color: '#c0392b',
                    movementOffset: 0,
                    movementSpeed: 2
                };
                break;
            case 3: // Double obstacle
                newObstacle = {
                    x: Math.random() * (canvas.width - 60),
                    y: -50,
                    width: 30,
                    height: 30,
                    speed: (3 + score / 500) * speedMultiplier,
                    type: 'double',
                    color: '#ff9999',
                    offset: 50
                };
                break;
        }

        obstacles.push(newObstacle);
    }

    // Spawn bonuses
    if (Math.random() < bonusSpawnRate) {
        bonuses.push({
            x: Math.random() * (canvas.width - 20) + 10,
            y: -20,
            size: 12,
            speed: 2
        });
    }

    // Spawn speed boosts
    if (Math.random() < speedBoostSpawnRate) {
        speedBoosts.push({
            x: Math.random() * (canvas.width - 30) + 15,
            y: -30,
            size: 15,
            speed: 2.5,
            rotation: 0
        });
    }

    // Update obstacles
    obstacles.forEach((obstacle, index) => {
        let obstacleSpeed = obstacle.speed;
        
        // Check if slowdown is active
        if (slowdownActive && Date.now() < slowdownEndTime) {
            obstacleSpeed *= 0.5;
        } else if (slowdownActive && Date.now() >= slowdownEndTime) {
            slowdownActive = false;
        }
        
        obstacle.y += obstacleSpeed;

        // Update moving obstacle animation
        if (obstacle.type === 'moving') {
            obstacle.movementOffset += obstacle.movementSpeed;
            if (obstacle.movementOffset > 30 || obstacle.movementOffset < -30) {
                obstacle.movementSpeed *= -1;
            }
        }

        // Check collision
        if (checkCollision(potato, obstacle)) {
            // Check if shield is active
            if (shieldActive) {
                shieldActive = false;
                floatingPoints.push({
                    x: potato.x,
                    y: potato.y - 40,
                    points: 'Kilp aktiveeritud!',
                    color: '#00FFFF',
                    alpha: 1.0,
                    life: 1.0
                });
                obstacles.splice(index, 1);
                return;
            }
            
            lives--;
            document.getElementById('lives').textContent = lives;
            
            // Lose points
            const pointsLost = 25;
            score = Math.max(0, score - pointsLost);
            document.getElementById('score').textContent = score;
            
            // Add floating points (red, negative)
            floatingPoints.push({
                x: obstacle.x + obstacle.width / 2,
                y: obstacle.y,
                points: pointsLost,
                color: '#FF0000',
                alpha: 1.0,
                life: 1.0,
                isNegative: true
            });
            
            obstacles.splice(index, 1);

            if (lives <= 0) {
                gameRunning = false;
                endGame();
            }
        }

        // Remove off-screen obstacles
        if (obstacle.y > canvas.height) {
            obstacles.splice(index, 1);
            score += 10;
            coins += 5;
            document.getElementById('score').textContent = score;
            document.getElementById('coins').textContent = coins;
            saveGameData();
            // Add floating points
            floatingPoints.push({
                x: potato.x,
                y: potato.y - 40,
                points: 10,
                color: '#FFD700',
                alpha: 1.0,
                life: 1.0
            });
            spawnRate = Math.min(0.15, spawnRate + 0.001);
        }
    });

    // Update bonuses
    bonuses.forEach((bonus, index) => {
        // Magnet effect
        if (magnetActive) {
            const dx = potato.x - bonus.x;
            const dy = potato.y - bonus.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < 200) {
                bonus.x += (dx / distance) * 3;
                bonus.y += (dy / distance) * 3;
            }
        }
        
        bonus.y += bonus.speed;

        // Check collision
        if (checkCollisionBonus(potato, bonus)) {
            let pointsGained = 50;
            if (doublePointsActive) {
                pointsGained *= 2;
            }
            score += pointsGained;
            coins += 25;
            document.getElementById('score').textContent = score;
            document.getElementById('coins').textContent = coins;
            saveGameData();
            // Add floating points
            floatingPoints.push({
                x: bonus.x,
                y: bonus.y - 30,
                points: 50,
                color: '#00FF00',
                alpha: 1.0,
                life: 1.0
            });
            bonuses.splice(index, 1);
        }

        // Remove off-screen bonuses
        if (bonus.y > canvas.height) {
            bonuses.splice(index, 1);
        }
    });

    // Update floating points
    floatingPoints.forEach((fp, index) => {
        fp.y -= 2; // Move up
        fp.life -= 0.02;
        fp.alpha = fp.life;

        // Remove when faded out
        if (fp.alpha <= 0) {
            floatingPoints.splice(index, 1);
        }
    });

    // Update speed boosts
    speedBoosts.forEach((boost, index) => {
        boost.y += boost.speed;

        // Check collision
        if (checkCollisionBonus(potato, boost)) {
            potatoSpeedBoost = 2.0;
            potatoBoostEndTime = Date.now() + 5000; // 5 second boost
            floatingPoints.push({
                x: boost.x,
                y: boost.y - 30,
                points: 'BOOST!',
                color: '#FF8C00',
                alpha: 1.0,
                life: 1.0
            });
            speedBoosts.splice(index, 1);
        }

        // Remove off-screen boosts
        if (boost.y > canvas.height) {
            speedBoosts.splice(index, 1);
        }
    });

    // Update potato speed boost
    if (Date.now() > potatoBoostEndTime) {
        potatoSpeedBoost = 1.0;
    }
}

function checkCollision(rect1, rect2) {
    return rect1.x - rect1.width / 2 < rect2.x + rect2.width &&
           rect1.x + rect1.width / 2 > rect2.x &&
           rect1.y - rect1.height / 2 < rect2.y + rect2.height &&
           rect1.y + rect1.height / 2 > rect2.y;
}

function checkCollisionBonus(rect1, bonus) {
    const dx = rect1.x - bonus.x;
    const dy = rect1.y - bonus.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < rect1.width / 2 + bonus.size;
}

// Get current level based on score
function getLevel(currentScore) {
    for (let level = 10; level >= 1; level--) {
        if (currentScore >= levelThresholds[level - 1]) {
            return level;
        }
    }
    return 1;
}

// Get progress to next level
function getLevelProgress(currentScore) {
    const currentLevelThreshold = currentLevel === 1 ? 0 : levelThresholds[currentLevel - 1];
    const nextLevelThreshold = levelThresholds[currentLevel];
    const progress = currentScore - currentLevelThreshold;
    const needed = nextLevelThreshold - currentLevelThreshold;
    return (progress / needed) * 100;
}

function endGame() {
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOverScreen').style.display = 'block';
}

// Draw game
function draw() {
    // Clear canvas
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw background potatoes
    drawBackgroundPotatoes();

    // Draw game elements
    if (gameRunning) {
        drawPotato();
        drawObstacles();
        drawBonuses();
        drawSpeedBoosts();
        drawFloatingPoints();
    }
}

// Draw background potatoes
function drawBackgroundPotatoes() {
    ctx.globalAlpha = 0.15;
    for (let x = -50; x < canvas.width; x += 150) {
        for (let y = -50; y < canvas.height; y += 150) {
            // Draw small potato
            ctx.fillStyle = '#CD853F';
            ctx.beginPath();
            ctx.ellipse(x + 25, y + 25, 35, 25, Math.PI / 6, 0, Math.PI * 2);
            ctx.fill();

            // Eyes
            ctx.fillStyle = '#4a4a4a';
            ctx.beginPath();
            ctx.arc(x + 15, y + 20, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(x + 35, y + 20, 3, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    ctx.globalAlpha = 1.0;
}

// Shop functions
function openShop() {
    document.getElementById('shopModal').style.display = 'block';
    showShopTab('skins');
}

function closeShop() {
    document.getElementById('shopModal').style.display = 'none';
}

function showShopTab(tab) {
    // Hide all tabs
    document.getElementById('skinsTab').style.display = 'none';
    document.getElementById('boostsTab').style.display = 'none';
    
    // Show selected tab
    if (tab === 'skins') {
        document.getElementById('skinsTab').style.display = 'block';
        updateShopDisplay();
    } else if (tab === 'boosts') {
        document.getElementById('boostsTab').style.display = 'block';
        updateBoostsDisplay();
    }
    
    // Update button styles
    document.querySelectorAll('.shop-tab-button').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
}

function updateShopDisplay() {
    document.getElementById('coinCount').textContent = coins;
    
    const shopItemsContainer = document.getElementById('shopItems');
    shopItemsContainer.innerHTML = '';
    
    for (const [skinKey, skinData] of Object.entries(skins)) {
        const isUnlocked = unlockedSkins.includes(skinKey);
        const isSelected = currentSkin === skinKey;
        
        const itemDiv = document.createElement('div');
        itemDiv.className = 'shop-item';
        itemDiv.style.borderColor = skinData.color;
        if (isSelected) {
            itemDiv.classList.add('selected');
        }
        
        let buttonHTML = '';
        if (skinKey === 'default') {
            buttonHTML = '<button class="skin-button" onclick="selectSkin(\'' + skinKey + '\')">Kasuta</button>';
        } else if (isUnlocked) {
            buttonHTML = '<button class="skin-button" onclick="selectSkin(\'' + skinKey + '\')">Kasuta</button>';
        } else {
            const canAfford = coins >= skinData.cost;
            buttonHTML = '<button class="skin-button ' + (canAfford ? '' : 'disabled') + '" onclick="' + (canAfford ? 'buySkin(\'' + skinKey + '\')' : '') + '">' + skinData.cost + ' 💰</button>';
        }
        
        itemDiv.innerHTML = `
            <div class="skin-color" style="background-color: ${skinData.color}"></div>
            <div class="skin-info">
                <h3>${skinData.name}</h3>
                <p>${skinData.description}</p>
                <p class="bonus-lives">+${skinData.bonusLives} elu ❤️</p>
            </div>
            ${buttonHTML}
        `;
        shopItemsContainer.appendChild(itemDiv);
    }
}

function buySkin(skinKey) {
    const skinData = skins[skinKey];
    if (coins >= skinData.cost && !unlockedSkins.includes(skinKey)) {
        coins -= skinData.cost;
        unlockedSkins.push(skinKey);
        currentSkin = skinKey;
        
        // Give bonus lives when buying a skin
        lives += skinData.bonusLives;
        document.getElementById('lives').textContent = lives;
        
        // Add floating notification
        floatingPoints.push({
            x: canvas.width / 2,
            y: canvas.height / 2,
            points: '+' + skinData.bonusLives + ' elu',
            color: '#00FF00',
            alpha: 1.0,
            life: 1.0,
            isNegative: false
        });
        
        // Save progress
        saveGameData();
        updateShopDisplay();
    }
}

function selectSkin(skinKey) {
    if (unlockedSkins.includes(skinKey)) {
        currentSkin = skinKey;
        saveGameData();
        updateShopDisplay();
    }
}

function updateBoostsDisplay() {
    document.getElementById('coinCount').textContent = coins;
    
    const boostsContainer = document.getElementById('boostsList');
    boostsContainer.innerHTML = '';
    
    for (const [boostKey, boostData] of Object.entries(boosts)) {
        const count = boostInventory[boostKey] || 0;
        const canAfford = coins >= boostData.cost;
        
        const boostDiv = document.createElement('div');
        boostDiv.className = 'boost-item';
        
        const buttonHTML = '<button class="boost-button ' + (canAfford ? '' : 'disabled') + '" onclick="' + (canAfford ? 'buyBoost(\'' + boostKey + '\')' : '') + '">Osta 1x (' + boostData.cost + ' 💰)</button>';
        
        boostDiv.innerHTML = `
            <div class="boost-header">
                <span class="boost-emoji">${boostData.emoji}</span>
                <div class="boost-info">
                    <h3>${boostData.name}</h3>
                    <p>${boostData.description}</p>
                </div>
                <span class="boost-count">x${count}</span>
            </div>
            <p class="boost-effect">${boostData.effect}</p>
            ${buttonHTML}
        `;
        boostsContainer.appendChild(boostDiv);
    }
}

function buyBoost(boostKey) {
    const boostData = boosts[boostKey];
    if (coins >= boostData.cost) {
        coins -= boostData.cost;
        boostInventory[boostKey] = (boostInventory[boostKey] || 0) + 1;
        document.getElementById('coins').textContent = coins;
        saveGameData();
        updateBoostsDisplay();
    }
}

function useBoost(boostKey) {
    if (gameRunning && boostInventory[boostKey] > 0) {
        const boostData = boosts[boostKey];
        boostInventory[boostKey]--;
        
        switch(boostKey) {
            case 'shield':
                shieldActive = true;
                break;
            case 'speedBoost':
                potatoSpeedBoost = 2.0;
                potatoBoostEndTime = Date.now() + boostData.duration;
                break;
            case 'doublePoints':
                doublePointsActive = true;
                setTimeout(() => { doublePointsActive = false; }, boostData.duration);
                break;
            case 'magnet':
                magnetActive = true;
                setTimeout(() => { magnetActive = false; }, boostData.duration);
                break;
            case 'slowdown':
                slowdownActive = true;
                slowdownEndTime = Date.now() + boostData.duration;
                break;
        }
        
        saveGameData();
        updateBoostBar();
    }
}

function selectSkin(skinKey) {
    if (unlockedSkins.includes(skinKey)) {
        currentSkin = skinKey;
        saveGameData();
        updateShopDisplay();
    }
}

// Game loop
function gameLoop() {
    if (gameRunning) {
        update();
        // Update level progress bar
        const progress = getLevelProgress(score);
        document.getElementById('levelProgress').style.width = progress + '%';
    }
    draw();
    requestAnimationFrame(gameLoop);
}

// Start game
loadGameData();
gameLoop();
