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
    if (gameState !== "paused") {
        updateDeliveryEffects(dt);
    }
    updateEngineSound(gameState === "playing" ? player.speed : 0);
    drawPassengers();
    drawDestination();
    drawTraffic();
    drawTaxi();
    drawDeliveryEffects();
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
