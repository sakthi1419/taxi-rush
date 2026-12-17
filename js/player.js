const player = {
    x: 400,
    y: 250,
    width: 42,
    height: 62,
    speed: 3,
    angle: 0,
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

    // Windows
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

        player.x += dx * player.speed;
        player.y += dy * player.speed;

        player.angle = Math.atan2(dy, dx) + Math.PI / 2;
    }

    checkPlayerBounds();
}
