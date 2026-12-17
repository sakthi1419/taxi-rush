const player = {
    x: 400,
    y: 250,
    width: 42,
    height: 62,
    angle: 0,
    speed: 0,
    maxSpeed: 3.5,
    acceleration: 0.25,
    friction: 0.9,
    vx: 0,
    vy: 0,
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
    player.vx = 0;
    player.vy = 0;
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

function updatePlayer() {
    let dx = 0;
    let dy = 0;

    if (keys["arrowup"] || keys["w"]) dy -= 1;
    if (keys["arrowdown"] || keys["s"]) dy += 1;
    if (keys["arrowleft"] || keys["a"]) dx -= 1;
    if (keys["arrowright"] || keys["d"]) dx += 1;

    player.moving = dx !== 0 || dy !== 0;

    if (player.moving) {
        const length = Math.hypot(dx, dy);
        dx /= length;
        dy /= length;

        player.vx += dx * player.acceleration;
        player.vy += dy * player.acceleration;

        const currentSpeed = Math.hypot(player.vx, player.vy);
        if (currentSpeed > player.maxSpeed) {
            player.vx = (player.vx / currentSpeed) * player.maxSpeed;
            player.vy = (player.vy / currentSpeed) * player.maxSpeed;
        }

        player.angle = Math.atan2(dy, dx) + Math.PI / 2;
    } else {
        player.vx *= player.friction;
        player.vy *= player.friction;
        if (Math.hypot(player.vx, player.vy) < 0.05) {
            player.vx = 0;
            player.vy = 0;
        }
    }

    player.speed = Math.hypot(player.vx, player.vy);
    player.x += player.vx;
    player.y += player.vy;

    checkPlayerBounds();
}
