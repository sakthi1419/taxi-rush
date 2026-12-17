const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let currentLevel = 0;

function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawCity(currentLevel);
    updatePlayer();
    drawTaxi();

    requestAnimationFrame(gameLoop);
}

function initGame() {
    resetPlayer(400, 250, 0);
    console.log("Taxi Rush initialized!");
    gameLoop();
}

initGame();
