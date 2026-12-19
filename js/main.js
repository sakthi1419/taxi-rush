const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let currentLevel = 0;
let lastTime = 0;

function gameLoop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawCity(currentLevel);
    if (gameState === "playing") {
        updatePassengers(dt);
        if (gameState === "playing") {
            updateTraffic(dt);
            updatePlayer(dt);
        }
    }
    drawPassengers();
    drawDestination();
    drawTraffic();
    drawTaxi();
    drawHUD();
    drawOverlayScreen();

    requestAnimationFrame(gameLoop);
}

function initGame() {
    resetPlayer(400, 250, 0);
    spawnPassengers(currentLevel);
    spawnTraffic(currentLevel);
    console.log("Taxi Rush initialized!");
    requestAnimationFrame(gameLoop);
}

initGame();
