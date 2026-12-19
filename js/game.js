const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
let currentLevel = 0;

const LEVEL_PASSENGER_CONFIG = [
    // Level 1: Classic Crossroads
    {
        count: 3,
        spawnPoints: [
            { x: 120, y: 175, label: "Cafe" },
            { x: 640, y: 175, label: "Hotel" },
            { x: 120, y: 325, label: "Shop" },
            { x: 640, y: 325, label: "Bank" }
        ]
    },
    // Level 2: Twin Avenues (Traffic Challenge)
    {
        count: 4,
        spawnPoints: [
            { x: 110, y: 150, label: "Diner" },
            { x: 650, y: 150, label: "Mall" },
            { x: 110, y: 360, label: "Park" },
            { x: 650, y: 360, label: "Cinema" },
            { x: 260, y: 215, label: "Plaza" }
        ]
    },
    // Level 3: Downtown Grid (City Rush)
    {
        count: 5,
        spawnPoints: [
            { x: 90, y: 182, label: "Bakery" },
            { x: 400, y: 182, label: "Station" },
            { x: 700, y: 182, label: "Bank" },
            { x: 90, y: 318, label: "Shop" },
            { x: 700, y: 318, label: "Hotel" }
        ]
    },
    // Level 4: Harbor Loop (Highway Rush)
    {
        count: 5,
        spawnPoints: [
            { x: 265, y: 180, label: "Harbor" },
            { x: 530, y: 180, label: "Market" },
            { x: 265, y: 320, label: "Pier" },
            { x: 530, y: 320, label: "Plaza" },
            { x: 400, y: 180, label: "Rest Stop" }
        ]
    },
    // Level 5: Ultimate Taxi Rush
    {
        count: 6,
        spawnPoints: [
            { x: 90, y: 145, label: "Tower" },
            { x: 400, y: 145, label: "Plaza" },
            { x: 710, y: 145, label: "Hotel" },
            { x: 90, y: 355, label: "Mall" },
            { x: 400, y: 355, label: "Arena" },
            { x: 710, y: 355, label: "Airport" }
        ]
    }
];

const SHIRT_COLORS = ["#E53935", "#1E88E5", "#43A047", "#FB8C00", "#8E24AA"];
const HAIR_COLORS = ["#2C1B18", "#5D4037", "#D7A86E", "#1C1C1C"];

const LEVEL_NAMES = [
    "Taxi Training",
    "Traffic Challenge",
    "City Rush",
    "Highway Rush",
    "Ultimate Taxi Rush"
];

let passengers = [];
let passengerAnimTime = 0;
let activePassenger = null;
let nearbyPassenger = null;
let activeDestination = null;
let nearDestination = false;
let deliveryParticles = [];
let score = 0;
let deliveriesCompleted = 0;
let levelDeliveriesCompleted = 0;
let levelTargetDeliveries = 3;
let deliveryTimeLeft = 0;
let levelTimeLeft = 0;
let missionHadCollision = false;
let deliveryNotification = null;
let levelComplete = false;
let hasDriven = false;
let gameState = "menu"; // "playing", "level_complete", "game_over", "menu"
let menuScreen = "main";
let gameOverReason = "";
const storedUnlockedLevel = Number.parseInt(localStorage.getItem("taxiRushUnlockedLevel") || "0", 10);
const storedBestScore = Number.parseInt(localStorage.getItem("taxiRushBestScore") || "0", 10);
let unlockedLevel = Number.isFinite(storedUnlockedLevel)
    ? Math.max(0, Math.min(LEVEL_LAYOUTS.length - 1, storedUnlockedLevel))
    : 0;
let bestScore = Number.isFinite(storedBestScore) ? Math.max(0, storedBestScore) : 0;
const PICKUP_RADIUS = 55;
const DROP_OFF_RADIUS = 55;
const DELIVERY_TIME_LIMIT = 25;
const TRAINING_TIME_LIMIT = 35;
const LEVEL_FIVE_TOTAL_TIME = 180;
const LEVEL_FIVE_DELIVERY_DEADLINES = [24, 22, 20, 18, 16, 14];

const LEVEL_DESTINATION_CONFIG = [
    // Level 1: Classic Crossroads
    [
        { x: 640, y: 205, label: "Hotel" },
        { x: 120, y: 295, label: "Shop" },
        { x: 400, y: 60, label: "North Ave" },
        { x: 400, y: 440, label: "South Ave" }
    ],
    // Level 2: Twin Avenues
    [
        { x: 650, y: 155, label: "Mall" },
        { x: 110, y: 360, label: "Park" },
        { x: 650, y: 360, label: "Cinema" },
        { x: 400, y: 55, label: "Diner" }
    ],
    // Level 3: Downtown Grid
    [
        { x: 90, y: 250, label: "Bakery" },
        { x: 400, y: 250, label: "Station" },
        { x: 700, y: 250, label: "Bank" },
        { x: 232, y: 430, label: "Clinic" }
    ],
    // Level 4: Harbor Loop
    [
        { x: 130, y: 122, label: "North Pier" },
        { x: 670, y: 122, label: "Market" },
        { x: 130, y: 377, label: "Harbor" },
        { x: 670, y: 377, label: "Plaza" }
    ],
    // Level 5: Ultimate Taxi Rush
    [
        { x: 90, y: 120, label: "Tower" },
        { x: 400, y: 170, label: "Plaza" },
        { x: 710, y: 120, label: "Hotel" },
        { x: 90, y: 380, label: "Mall" },
        { x: 400, y: 330, label: "Arena" },
        { x: 710, y: 380, label: "Airport" }
    ]
];

window.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();
    if ((key === "escape" || key === "p") && !e.repeat) {
        e.preventDefault();
        if (gameState === "playing") {
            pauseGame();
        } else if (gameState === "paused") {
            resumeGame();
        }
    } else if (key === "e" && !e.repeat && gameState === "playing") {
        if (activePassenger && activeDestination && nearDestination) {
            completeDelivery();
        } else {
            tryPickupPassenger();
        }
    } else if (key === "n" && !e.repeat && levelComplete && gameState === "level_complete") {
        nextLevel();
    }
});

const LEVEL_START_POSITIONS = [
    { x: 400, y: 250, angle: 0 },
    { x: 400, y: 158, angle: Math.PI / 2 },
    { x: 232, y: 250, angle: 0 },
    { x: 400, y: 122, angle: Math.PI / 2 },
    { x: 218, y: 145, angle: 0 }
];

function saveProgression() {
    if (score > bestScore) {
        bestScore = score;
        localStorage.setItem("taxiRushBestScore", String(bestScore));
    }
    localStorage.setItem("taxiRushUnlockedLevel", String(unlockedLevel));
}

function startLevel(levelIndex = 0) {
    if (
        !Number.isInteger(levelIndex) ||
        levelIndex < 0 ||
        levelIndex >= LEVEL_LAYOUTS.length ||
        levelIndex > unlockedLevel
    ) {
        return false;
    }

    currentLevel = levelIndex;
    gameState = "playing";
    const start = LEVEL_START_POSITIONS[currentLevel];
    resetPlayer(start.x, start.y, start.angle);
    spawnPassengers(currentLevel);
    spawnTraffic(currentLevel);
    return true;
}

function restartLevel() {
    score = 0;
    deliveriesCompleted = 0;
    startLevel(currentLevel);
}

function pauseGame() {
    if (gameState === "playing") {
        gameState = "paused";
    }
}

function resumeGame() {
    if (gameState === "paused") {
        gameState = "playing";
    }
}

function startNewGame() {
    score = 0;
    deliveriesCompleted = 0;
    return startLevel(0);
}

function selectLevel(levelIndex) {
    score = 0;
    deliveriesCompleted = 0;
    return startLevel(levelIndex);
}

function continueToNextLevel() {
    if (currentLevel >= LEVEL_LAYOUTS.length - 1) {
        gameState = "menu";
        menuScreen = "main";
        return;
    }
    startLevel(currentLevel + 1);
}

function goToMainMenu() {
    gameState = "menu";
    menuScreen = "main";
}

function nextLevel() {
    continueToNextLevel();
}

function completeDelivery() {
    if (!activePassenger || !activeDestination || !nearDestination) return;

    playDeliverySuccessSound();
    spawnDeliveryBurst(activeDestination.x, activeDestination.y);
    activePassenger.state = "delivered";
    const timeBonus = Math.ceil(deliveryTimeLeft) * 5;
    const points = currentLevel === 4
        ? 150 + Math.ceil(deliveryTimeLeft) * 10 + (missionHadCollision ? 0 : 75)
        : 100 + timeBonus;
    score += points;
    deliveriesCompleted += 1;
    levelDeliveriesCompleted += 1;
    saveProgression();

    deliveryNotification = {
        text: currentLevel === 4 && !missionHadCollision
            ? `+${points} CLEAN & FAST!`
            : `+${points} DELIVERED!`,
        color: "#00E676",
        timer: 1.8,
        maxTimer: 1.8,
        x: activeDestination.x,
        y: activeDestination.y - 20
    };

    activePassenger = null;
    activeDestination = null;
    nearDestination = false;
    deliveryTimeLeft = 0;
    missionHadCollision = false;

    if (levelDeliveriesCompleted >= levelTargetDeliveries) {
        levelComplete = true;
        gameState = "level_complete";
        const nextUnlock = Math.min(LEVEL_LAYOUTS.length - 1, currentLevel + 1);
        if (nextUnlock > unlockedLevel) {
            unlockedLevel = nextUnlock;
        }
        saveProgression();
    }
}

function spawnDeliveryBurst(x, y) {
    const colors = ["#00E676", "#FFD21F", "#FFFFFF"];
    for (let i = 0; i < 18; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 45 + Math.random() * 105;
        deliveryParticles.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 0.75 + Math.random() * 0.35,
            maxLife: 1.1,
            radius: 2 + Math.random() * 2,
            color: colors[i % colors.length]
        });
    }
}

function updateDeliveryEffects(dt) {
    for (const particle of deliveryParticles) {
        particle.life -= dt;
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.vy += 35 * dt;
    }
    deliveryParticles = deliveryParticles.filter((particle) => particle.life > 0);
}

function drawDeliveryEffects() {
    for (const particle of deliveryParticles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

function assignDestination(levelIndex = 0) {
    const options = LEVEL_DESTINATION_CONFIG[levelIndex % LEVEL_DESTINATION_CONFIG.length];
    const farOptions = options.filter(
        (d) => Math.hypot(d.x - player.x, d.y - player.y) > 120
    );
    const pool = farOptions.length > 0 ? farOptions : options;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    activeDestination = { x: chosen.x, y: chosen.y, label: chosen.label };
}

function tryPickupPassenger() {
    if (activePassenger !== null || nearbyPassenger === null) return;

    playPassengerPickupSound();
    nearbyPassenger.state = "picked_up";
    activePassenger = nearbyPassenger;
    nearbyPassenger = null;
    const lvl = typeof currentLevel !== "undefined" ? currentLevel : 0;
    deliveryTimeLeft = lvl === 0
        ? TRAINING_TIME_LIMIT
        : (lvl === 4
            ? LEVEL_FIVE_DELIVERY_DEADLINES[levelDeliveriesCompleted]
            : (lvl === 1 ? 22 : (lvl === 2 ? 20 : (lvl === 3 ? 18 : DELIVERY_TIME_LIMIT))));
    missionHadCollision = false;
    assignDestination(lvl);
}

function isPointClearOfObstacles(x, y, size, obstacles) {
    const box = { x: x - size / 2, y: y - size / 2, width: size, height: size };
    for (const obs of obstacles) {
        if (checkRectOverlap(box, obs)) {
            return false;
        }
    }
    return true;
}

function spawnPassengers(levelIndex = 0) {
    passengers = [];
    activePassenger = null;
    nearbyPassenger = null;
    activeDestination = null;
    nearDestination = false;
    deliveryTimeLeft = 0;
    levelDeliveriesCompleted = 0;
    levelComplete = false;
    missionHadCollision = false;
    gameOverReason = "";
    levelTimeLeft = levelIndex === 4 ? LEVEL_FIVE_TOTAL_TIME : 0;
    const config = LEVEL_PASSENGER_CONFIG[levelIndex % LEVEL_PASSENGER_CONFIG.length];
    levelTargetDeliveries = config.count;
    const obstacles = getLevelObstacles(levelIndex);

    // Filter out any point that would overlap an obstacle
    const validPoints = config.spawnPoints.filter((pt) =>
        isPointClearOfObstacles(pt.x, pt.y, 24, obstacles)
    );

    // Shuffle valid points and pick up to config.count
    const shuffled = [...validPoints].sort(() => Math.random() - 0.5);
    const count = Math.min(config.count, shuffled.length);

    for (let i = 0; i < count; i++) {
        const pt = shuffled[i];
        passengers.push({
            id: i + 1,
            x: pt.x,
            y: pt.y,
            width: 22,
            height: 22,
            label: pt.label,
            shirtColor: SHIRT_COLORS[i % SHIRT_COLORS.length],
            hairColor: HAIR_COLORS[i % HAIR_COLORS.length],
            state: "waiting",
            bobOffset: i * 1.2
        });
    }
}

function updatePassengers(dt) {
    passengerAnimTime += dt;
    if (player.moving) hasDriven = true;

    if (currentLevel === 4) {
        levelTimeLeft = Math.max(0, levelTimeLeft - dt);
        if (levelTimeLeft <= 0) {
            gameOverReason = "OVERALL RUSH TIMER EXPIRED";
            gameState = "game_over";
            saveProgression();
            return;
        }
    }

    if (deliveryNotification) {
        deliveryNotification.timer -= dt;
        deliveryNotification.y -= 18 * dt;
        if (deliveryNotification.timer <= 0) {
            deliveryNotification = null;
        }
    }

    nearbyPassenger = null;
    nearDestination = false;

    if (activePassenger !== null && activeDestination !== null) {
        deliveryTimeLeft = Math.max(0, deliveryTimeLeft - dt);
        if (deliveryTimeLeft <= 0) {
            deliveryNotification = {
                text: "TIME UP! FARE MISSED",
                color: "#FF5252",
                timer: 2.0,
                maxTimer: 2.0,
                x: player.x,
                y: player.y - 30
            };
            activePassenger.state = "missed";
            activePassenger = null;
            activeDestination = null;
            nearDestination = false;
            gameOverReason = "DELIVERY DEADLINE MISSED";
            gameState = "game_over";
            saveProgression();
            return;
        }

        const distToDest = Math.hypot(player.x - activeDestination.x, player.y - activeDestination.y);
        nearDestination = distToDest <= DROP_OFF_RADIUS;
        return;
    }

    let closestDist = PICKUP_RADIUS;
    for (const p of passengers) {
        if (p.state !== "waiting") continue;
        const dist = Math.hypot(player.x - p.x, player.y - p.y);
        if (dist <= closestDist) {
            closestDist = dist;
            nearbyPassenger = p;
        }
    }
}

function drawPassengers() {
    for (const p of passengers) {
        if (p.state !== "waiting") continue;

        const pulse = 0.5 + 0.5 * Math.sin(passengerAnimTime * 4 + p.bobOffset);
        const bob = Math.sin(passengerAnimTime * 5 + p.bobOffset) * 2.5;

        // Pickup zone ring
        ctx.save();
        ctx.strokeStyle = `rgba(255, 210, 31, ${0.45 + pulse * 0.45})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 16 + pulse * 4, 0, Math.PI * 2);
        ctx.stroke();

        // Shadow
        ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 8, 8, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Waving arm
        const waveY = Math.sin(passengerAnimTime * 8 + p.bobOffset) * 3;
        ctx.strokeStyle = "#F5CBA7";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(p.x + 6, p.y);
        ctx.lineTo(p.x + 12, p.y - 6 + waveY);
        ctx.stroke();

        // Body / shirt
        ctx.fillStyle = p.shirtColor;
        ctx.fillRect(p.x - 6, p.y - 3, 12, 11);

        // Head
        ctx.fillStyle = "#F5CBA7";
        ctx.beginPath();
        ctx.arc(p.x, p.y - 7, 5.5, 0, Math.PI * 2);
        ctx.fill();

        // Hair
        ctx.fillStyle = p.hairColor;
        ctx.beginPath();
        ctx.arc(p.x, p.y - 9, 5, Math.PI, Math.PI * 2);
        ctx.fill();

        // Floating pickup indicator badge
        const badgeY = p.y - 24 + bob;
        ctx.fillStyle = "#FFD21F";
        ctx.fillRect(p.x - 9, badgeY - 8, 18, 13);
        ctx.strokeStyle = "#222222";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(p.x - 9, badgeY - 8, 18, 13);

        ctx.fillStyle = "#222222";
        ctx.font = "bold 10px Arial";
        ctx.textAlign = "center";
        ctx.fillText("!", p.x, badgeY + 2);

        ctx.restore();
    }

    if (nearbyPassenger && activePassenger === null) {
        drawPickupPrompt(nearbyPassenger.x, nearbyPassenger.y - 44);
    }
}

function drawPickupPrompt(x, y, text = "Press E to Pick Up", accentColor = "#FFD21F") {
    ctx.save();
    ctx.font = "bold 12px Arial";
    const textWidth = ctx.measureText(text).width;
    const boxW = textWidth + 16;
    const boxH = 22;
    const clampedX = Math.max(boxW / 2 + 6, Math.min(canvas.width - boxW / 2 - 6, x));
    const clampedY = Math.max(boxH + 6, y);

    ctx.fillStyle = "rgba(23, 32, 51, 0.9)";
    ctx.fillRect(clampedX - boxW / 2, clampedY - boxH / 2, boxW, boxH);
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(clampedX - boxW / 2, clampedY - boxH / 2, boxW, boxH);

    ctx.fillStyle = accentColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, clampedX, clampedY);
    ctx.restore();
}

function drawDestination() {
    if (deliveryNotification) {
        const alpha = Math.max(0, deliveryNotification.timer / deliveryNotification.maxTimer);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = "bold 16px Arial";
        ctx.textAlign = "center";
        ctx.fillStyle = deliveryNotification ? deliveryNotification.color : "#00E676";
        ctx.strokeStyle = "#172033";
        ctx.lineWidth = 3;
        ctx.strokeText(deliveryNotification.text, deliveryNotification.x, deliveryNotification.y);
        ctx.fillText(deliveryNotification.text, deliveryNotification.x, deliveryNotification.y);
        ctx.restore();
    }

    if (!activePassenger || !activeDestination) return;

    const pulse = 0.5 + 0.5 * Math.sin(passengerAnimTime * 5);
    const { x, y, label } = activeDestination;

    ctx.save();

    // Pulsing destination zone
    ctx.fillStyle = `rgba(76, 175, 80, ${0.22 + pulse * 0.18})`;
    ctx.beginPath();
    ctx.arc(x, y, 24 + pulse * 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#00E676";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.stroke();

    // Floating DROP OFF label
    ctx.fillStyle = "#172033";
    ctx.fillRect(x - 36, y - 38, 72, 18);
    ctx.strokeStyle = "#00E676";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x - 36, y - 38, 72, 18);

    ctx.fillStyle = "#00E676";
    ctx.font = "bold 10px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label.toUpperCase(), x, y - 29);

    // Directional navigation arrow around the taxi
    const dx = x - player.x;
    const dy = y - player.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 45) {
        const angle = Math.atan2(dy, dx);
        const arrowDist = 48;
        const ax = player.x + Math.cos(angle) * arrowDist;
        const ay = player.y + Math.sin(angle) * arrowDist;

        ctx.translate(ax, ay);
        ctx.rotate(angle);

        ctx.fillStyle = "#00E676";
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(-6, -6);
        ctx.lineTo(-3, 0);
        ctx.lineTo(-6, 6);
        ctx.closePath();
        ctx.fill();
    }

    ctx.restore();

    if (nearDestination) {
        drawPickupPrompt(x, y - 58, "Press E to Drop Off", "#00E676");
    }
}

const LEVEL_TRAFFIC_CONFIG = [
    // Level 1: No traffic (Training)
    [],
    // Level 2: Moderate traffic (Cars & Vans)
    [
        { x: 100, y: 135, vx: 110, vy: 0, angle: Math.PI / 2, type: "car", color: "#E53935" },
        { x: 700, y: 180, vx: -130, vy: 0, angle: -Math.PI / 2, type: "van", color: "#1E88E5" },
        { x: 200, y: 340, vx: 120, vy: 0, angle: Math.PI / 2, type: "car", color: "#43A047" },
        { x: 600, y: 385, vx: -105, vy: 0, angle: -Math.PI / 2, type: "van", color: "#FB8C00" },
        { x: 375, y: 80, vx: 0, vy: 115, angle: Math.PI, type: "car", color: "#8E24AA" }
    ],
    // Level 3: City Rush (Faster & denser traffic)
    [
        { x: 80, y: 222, vx: 155, vy: 0, angle: Math.PI / 2, type: "car", color: "#E53935" },
        { x: 460, y: 222, vx: 155, vy: 0, angle: Math.PI / 2, type: "van", color: "#1E88E5" },
        { x: 720, y: 278, vx: -165, vy: 0, angle: -Math.PI / 2, type: "car", color: "#43A047" },
        { x: 300, y: 278, vx: -165, vy: 0, angle: -Math.PI / 2, type: "van", color: "#FB8C00" },
        { x: 210, y: 70, vx: 0, vy: 150, angle: Math.PI, type: "car", color: "#8E24AA" },
        { x: 545, y: 420, vx: 0, vy: -155, angle: 0, type: "van", color: "#00ACC1" },
        { x: 590, y: 120, vx: 0, vy: 145, angle: Math.PI, type: "car", color: "#F4511E" }
    ],
    // Level 4: Highway Rush (Fast multi-lane traffic)
    [
        { x: 140, y: 100, vx: 195, vy: 0, angle: Math.PI / 2, type: "car", color: "#E53935" },
        { x: 480, y: 100, vx: 195, vy: 0, angle: Math.PI / 2, type: "van", color: "#1E88E5" },
        { x: 650, y: 145, vx: -205, vy: 0, angle: -Math.PI / 2, type: "car", color: "#43A047" },
        { x: 160, y: 355, vx: 190, vy: 0, angle: Math.PI / 2, type: "van", color: "#FB8C00" },
        { x: 620, y: 400, vx: -210, vy: 0, angle: -Math.PI / 2, type: "car", color: "#8E24AA" },
        { x: 115, y: 180, vx: 0, vy: 185, angle: Math.PI, type: "car", color: "#00ACC1" },
        { x: 655, y: 320, vx: 0, vy: -185, angle: 0, type: "van", color: "#F4511E" }
    ],
    // Level 5: dense, multi-lane rush-hour traffic
    [
        { x: 70, y: 122, vx: 175, vy: 0, angle: Math.PI / 2, type: "car", color: "#E53935" },
        { x: 390, y: 122, vx: 190, vy: 0, angle: Math.PI / 2, type: "van", color: "#1E88E5" },
        { x: 735, y: 165, vx: -185, vy: 0, angle: -Math.PI / 2, type: "car", color: "#43A047" },
        { x: 440, y: 165, vx: -170, vy: 0, angle: -Math.PI / 2, type: "car", color: "#FB8C00" },
        { x: 50, y: 332, vx: 190, vy: 0, angle: Math.PI / 2, type: "van", color: "#8E24AA" },
        { x: 455, y: 332, vx: 175, vy: 0, angle: Math.PI / 2, type: "car", color: "#00ACC1" },
        { x: 750, y: 378, vx: -195, vy: 0, angle: -Math.PI / 2, type: "car", color: "#F4511E" },
        { x: 345, y: 378, vx: -180, vy: 0, angle: -Math.PI / 2, type: "van", color: "#5C6BC0" },
        { x: 195, y: 35, vx: 0, vy: 170, angle: Math.PI, type: "car", color: "#EC407A" },
        { x: 235, y: 455, vx: 0, vy: -180, angle: 0, type: "van", color: "#7CB342" },
        { x: 560, y: 35, vx: 0, vy: 185, angle: Math.PI, type: "van", color: "#FFB300" },
        { x: 600, y: 455, vx: 0, vy: -175, angle: 0, type: "car", color: "#26A69A" }
    ]
];

let trafficVehicles = [];
let trafficHitCooldown = 0;
let trafficTime = 0;

function spawnTraffic(levelIndex = 0) {
    trafficVehicles = [];
    trafficHitCooldown = 0;
    trafficTime = 0;
    const config = LEVEL_TRAFFIC_CONFIG[levelIndex % LEVEL_TRAFFIC_CONFIG.length] || [];
    for (let i = 0; i < config.length; i++) {
        const v = config[i];
        const isVan = v.type === "van";
        trafficVehicles.push({
            x: v.x,
            y: v.y,
            width: isVan ? 44 : 38,
            height: isVan ? 68 : 56,
            vx: v.vx,
            vy: v.vy,
            baseVx: v.vx,
            baseVy: v.vy,
            phase: i * 0.9,
            angle: v.angle,
            type: v.type,
            color: v.color
        });
    }
}

function updateTraffic(dt) {
    trafficTime += dt;
    if (trafficHitCooldown > 0) {
        trafficHitCooldown -= dt;
    }

    const lvl = typeof currentLevel !== "undefined" ? currentLevel : 0;
    const hazards = LEVEL_HAZARDS_CONFIG[lvl % LEVEL_HAZARDS_CONFIG.length] || [];
    for (const h of hazards) {
        if (checkEntityCollision(player, h)) {
            const dx = player.x - h.x;
            const dy = player.y - h.y;
            const dist = Math.hypot(dx, dy) || 1;
            player.x += (dx / dist) * 8;
            player.y += (dy / dist) * 8;
            player.speed = -player.speed * 0.3;
            checkPlayerBounds();
            if (lvl === 4) {
                registerLevelFiveCollision();
            }
        }
    }

    for (const v of trafficVehicles) {
        const speedFactor = lvl === 4
            ? 0.78 + 0.22 * Math.sin(trafficTime * 1.7 + v.phase)
            : 1;
        v.vx = v.baseVx * speedFactor;
        v.vy = v.baseVy * speedFactor;
        v.x += v.vx * dt;
        v.y += v.vy * dt;

        // Wrap around screen edges
        if (v.vx > 0 && v.x > canvas.width + 50) v.x = -50;
        if (v.vx < 0 && v.x < -50) v.x = canvas.width + 50;
        if (v.vy > 0 && v.y > canvas.height + 50) v.y = -50;
        if (v.vy < 0 && v.y < -50) v.y = canvas.height + 50;

        // Check collision with player taxi
        if (checkEntityCollision(player, v)) {
            const dx = player.x - v.x;
            const dy = player.y - v.y;
            const dist = Math.hypot(dx, dy) || 1;
            player.x += (dx / dist) * 10;
            player.y += (dy / dist) * 10;
            player.speed = -player.speed * 0.4;
            checkPlayerBounds();

            if (lvl === 4 && activePassenger) {
                missionHadCollision = true;
            }
            if (trafficHitCooldown <= 0) {
                trafficHitCooldown = 1.0;
                playTrafficCollisionSound();
                const isHighway = lvl >= 3;
                if (isHighway) {
                    score = Math.max(0, score - 25);
                    if (activePassenger) {
                        deliveryTimeLeft = Math.max(0, deliveryTimeLeft - 3);
                    }
                }
                deliveryNotification = {
                    text: lvl === 4
                        ? "COLLISION! -25 PTS / -3s"
                        : (isHighway ? "-25 PTS / -3s! TRAFFIC HIT!" : "TRAFFIC HIT!"),
                    color: "#FF5252",
                    timer: 1.0,
                    maxTimer: 1.0,
                    x: player.x,
                    y: player.y - 30
                };
            }
        }
    }
}

const LEVEL_HAZARDS_CONFIG = [
    [], [], [],
    // Level 4: Highway Rush road barriers
    [
        { x: 350, y: 122, width: 36, height: 14 },
        { x: 450, y: 377, width: 36, height: 14 },
        { x: 130, y: 250, width: 14, height: 36 },
        { x: 670, y: 250, width: 14, height: 36 }
    ],
    // Level 5: movable road barriers at the outer lanes
    [
        { x: 315, y: 122, width: 34, height: 14 },
        { x: 485, y: 378, width: 34, height: 14 },
        { x: 195, y: 265, width: 14, height: 34 },
        { x: 600, y: 245, width: 14, height: 34 }
    ]
];

function registerLevelFiveCollision() {
    if (currentLevel !== 4) return;
    if (activePassenger) {
        missionHadCollision = true;
    }
    if (trafficHitCooldown > 0) return;

    trafficHitCooldown = 1;
    score = Math.max(0, score - 25);
    if (activePassenger) {
        deliveryTimeLeft = Math.max(0, deliveryTimeLeft - 3);
    }
    playTrafficCollisionSound();
    deliveryNotification = {
        text: "COLLISION! -25 PTS / -3s",
        color: "#FF5252",
        timer: 1.0,
        maxTimer: 1.0,
        x: player.x,
        y: player.y - 30
    };
}

function drawTraffic() {
    const lvl = typeof currentLevel !== "undefined" ? currentLevel : 0;
    const hazards = LEVEL_HAZARDS_CONFIG[lvl % LEVEL_HAZARDS_CONFIG.length] || [];

    // Dangerous traffic area indicators on Level 4+
    if (lvl >= 3) {
        const pulse = 0.35 + 0.25 * Math.sin(passengerAnimTime * 6);
        ctx.save();
        ctx.strokeStyle = `rgba(255, 82, 82, ${pulse})`;
        ctx.lineWidth = 3;
        ctx.setLineDash([12, 10]);
        if (lvl === 4) {
            ctx.strokeRect(0, 100, 800, 90);
            ctx.strokeRect(0, 310, 800, 90);
            ctx.strokeRect(170, 0, 95, 500);
            ctx.strokeRect(535, 0, 95, 500);
        } else {
            ctx.strokeRect(84, 79, 632, 87);
            ctx.strokeRect(84, 334, 632, 87);
        }
        ctx.setLineDash([]);

        ctx.fillStyle = "rgba(255, 82, 82, 0.85)";
        ctx.font = "bold 10px Arial";
        ctx.textAlign = "center";
        ctx.fillText(lvl === 4 ? "⚠ ULTIMATE RUSH: WATCH ALL LANES" : "⚠ HIGH-SPEED TRAFFIC ZONE", 400, 68);
        ctx.restore();
    }

    // Road barriers
    for (const h of hazards) {
        ctx.save();
        ctx.fillStyle = "#FF6D00";
        ctx.fillRect(h.x - h.width / 2, h.y - h.height / 2, h.width, h.height);
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2;
        ctx.strokeRect(h.x - h.width / 2, h.y - h.height / 2, h.width, h.height);
        ctx.restore();
    }
    for (const v of trafficVehicles) {
        ctx.save();
        ctx.translate(v.x, v.y);
        ctx.rotate(v.angle);

        const hw = v.width / 2;
        const hh = v.height / 2;

        // Wheels
        ctx.fillStyle = "#171717";
        ctx.fillRect(-hw - 3, -hh + 8, 5, 14);
        ctx.fillRect(hw - 2, -hh + 8, 5, 14);
        ctx.fillRect(-hw - 3, hh - 22, 5, 14);
        ctx.fillRect(hw - 2, hh - 22, 5, 14);

        // Vehicle body
        ctx.fillStyle = v.color;
        ctx.fillRect(-hw + 2, -hh + 2, v.width - 4, v.height - 4);
        ctx.strokeStyle = "#222222";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-hw + 2, -hh + 2, v.width - 4, v.height - 4);

        // Windshield
        ctx.fillStyle = "#B3E5FC";
        ctx.fillRect(-hw + 6, -hh + 10, v.width - 12, v.type === "van" ? 12 : 14);

        // Headlights
        ctx.fillStyle = "#FFF6A0";
        ctx.fillRect(-hw + 5, -hh + 1, 6, 3);
        ctx.fillRect(hw - 11, -hh + 1, 6, 3);

        ctx.restore();
    }
}
