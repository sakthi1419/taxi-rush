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
    // Level 2: Twin Avenues
    {
        count: 3,
        spawnPoints: [
            { x: 110, y: 98, label: "Diner" },
            { x: 650, y: 98, label: "Mall" },
            { x: 110, y: 302, label: "Park" },
            { x: 650, y: 418, label: "Cinema" }
        ]
    },
    // Level 3: Downtown Grid
    {
        count: 4,
        spawnPoints: [
            { x: 90, y: 182, label: "Bakery" },
            { x: 400, y: 182, label: "Station" },
            { x: 700, y: 182, label: "Bank" },
            { x: 90, y: 318, label: "Shop" },
            { x: 700, y: 318, label: "Hotel" }
        ]
    },
    // Level 4: Harbor Loop
    {
        count: 4,
        spawnPoints: [
            { x: 265, y: 180, label: "Harbor" },
            { x: 530, y: 180, label: "Market" },
            { x: 265, y: 320, label: "Pier" },
            { x: 530, y: 320, label: "Plaza" }
        ]
    },
    // Level 5: Rush Hour Plaza
    {
        count: 5,
        spawnPoints: [
            { x: 85, y: 88, label: "Tower" },
            { x: 400, y: 88, label: "Plaza" },
            { x: 715, y: 88, label: "Hotel" },
            { x: 85, y: 408, label: "Mall" },
            { x: 400, y: 408, label: "Arena" },
            { x: 715, y: 408, label: "Airport" }
        ]
    }
];

const SHIRT_COLORS = ["#E53935", "#1E88E5", "#43A047", "#FB8C00", "#8E24AA"];
const HAIR_COLORS = ["#2C1B18", "#5D4037", "#D7A86E", "#1C1C1C"];

let passengers = [];
let passengerAnimTime = 0;
let activePassenger = null;
let nearbyPassenger = null;
const PICKUP_RADIUS = 55;

window.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() === "e" && !e.repeat) {
        tryPickupPassenger();
    }
});

function tryPickupPassenger() {
    if (activePassenger !== null || nearbyPassenger === null) return;

    nearbyPassenger.state = "picked_up";
    activePassenger = nearbyPassenger;
    nearbyPassenger = null;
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
    const config = LEVEL_PASSENGER_CONFIG[levelIndex % LEVEL_PASSENGER_CONFIG.length];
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

    nearbyPassenger = null;
    if (activePassenger !== null) return;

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

function drawPickupPrompt(x, y) {
    const text = "Press E to Pick Up";
    ctx.save();
    ctx.font = "bold 12px Arial";
    const textWidth = ctx.measureText(text).width;
    const boxW = textWidth + 16;
    const boxH = 22;
    const clampedX = Math.max(boxW / 2 + 6, Math.min(canvas.width - boxW / 2 - 6, x));
    const clampedY = Math.max(boxH + 6, y);

    ctx.fillStyle = "rgba(23, 32, 51, 0.9)";
    ctx.fillRect(clampedX - boxW / 2, clampedY - boxH / 2, boxW, boxH);
    ctx.strokeStyle = "#FFD21F";
    ctx.lineWidth = 2;
    ctx.strokeRect(clampedX - boxW / 2, clampedY - boxH / 2, boxW, boxH);

    ctx.fillStyle = "#FFD21F";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, clampedX, clampedY);
    ctx.restore();
}
