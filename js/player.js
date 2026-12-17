const player = {
    x: 400,
    y: 250,
    width: 42,
    height: 62,
    angle: 0,
    speed: 0,
    maxSpeed: 240,        // pixels per second
    maxReverseSpeed: -120,
    acceleration: 380,    // pixels per second^2
    brakeForce: 520,
    deceleration: 220,    // natural rolling friction
    turnSpeed: 3.2,       // radians per second
    moving: false
};

const keys = {};

window.addEventListener("keydown", (e) => {
    keys[e.key.toLowerCase()] = true;

    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
    }
});

window.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});

function resetPlayer(x = 400, y = 250, angle = 0) {
    player.x = x;
    player.y = y;
    player.angle = angle;
    player.speed = 0;
    player.moving = false;
}

function drawTaxi() {
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);

    // Wheels
    ctx.fillStyle = "#171717";
    ctx.fillRect(-23, -19, 7, 18);
    ctx.fillRect(16, -19, 7, 18);
    ctx.fillRect(-23, 4, 7, 18);
    ctx.fillRect(16, 4, 7, 18);

    // Taxi body
    ctx.fillStyle = "#FFD21F";
    ctx.fillRect(-19, -29, 38, 58);

    // Body outline
    ctx.strokeStyle = "#C99E00";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-19, -29, 38, 58);

    // Front and rear windows
    ctx.fillStyle = "#7BC8E8";
    ctx.fillRect(-14, -17, 28, 15);
    ctx.fillRect(-14, 5, 28, 12);

    // Rooftop taxi sign
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(-9, -5, 18, 10);

    ctx.fillStyle = "#222222";
    ctx.font = "bold 8px Arial";
    ctx.textAlign = "center";
    ctx.fillText("TAXI", 0, 2);

    // Headlights
    ctx.fillStyle = "#FFF6A0";
    ctx.fillRect(-15, -30, 8, 4);
    ctx.fillRect(7, -30, 8, 4);

    // Taillights
    ctx.fillStyle = "#FF4D4D";
    ctx.fillRect(-15, 26, 8, 4);
    ctx.fillRect(7, 26, 8, 4);

    ctx.restore();
}

function updatePlayer(dt) {
    const forward = keys["arrowup"] || keys["w"];
    const backward = keys["arrowdown"] || keys["s"];
    const left = keys["arrowleft"] || keys["a"];
    const right = keys["arrowright"] || keys["d"];
    const handbrake = keys[" "];

    // Acceleration, braking, and reversing
    if (handbrake) {
        if (player.speed > 0) {
            player.speed = Math.max(0, player.speed - player.brakeForce * dt);
        } else if (player.speed < 0) {
            player.speed = Math.min(0, player.speed + player.brakeForce * dt);
        }
    } else if (forward) {
        const accel = player.speed < 0 ? player.brakeForce : player.acceleration;
        player.speed = Math.min(player.maxSpeed, player.speed + accel * dt);
    } else if (backward) {
        const accel = player.speed > 0 ? player.brakeForce : player.acceleration;
        player.speed = Math.max(player.maxReverseSpeed, player.speed - accel * dt);
    } else {
        // Natural deceleration when no throttle is pressed
        if (player.speed > 0) {
            player.speed = Math.max(0, player.speed - player.deceleration * dt);
        } else if (player.speed < 0) {
            player.speed = Math.min(0, player.speed + player.deceleration * dt);
        }
    }

    // Rotation-based steering (only steer when moving)
    if (Math.abs(player.speed) > 5) {
        const turnFactor = Math.min(1, Math.abs(player.speed) / 100);
        const direction = player.speed >= 0 ? 1 : -1;

        if (left) {
            player.angle -= player.turnSpeed * turnFactor * direction * dt;
        }
        if (right) {
            player.angle += player.turnSpeed * turnFactor * direction * dt;
        }
    }

    player.moving = Math.abs(player.speed) > 1;

    const prevX = player.x;
    const prevY = player.y;

    // Move along the taxi's facing angle (0 rad = facing up)
    player.x += Math.sin(player.angle) * player.speed * dt;
    player.y -= Math.cos(player.angle) * player.speed * dt;

    resolvePlayerCollisions(prevX, prevY, typeof currentLevel !== "undefined" ? currentLevel : 0);
}
