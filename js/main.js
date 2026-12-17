const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Draw city background
function drawCity() {
    // Green city ground
    ctx.fillStyle = "#57965A";
    ctx.fillRect(0, 0, 800, 500);

    // Sidewalks
    ctx.fillStyle = "#BDBDBD";
    ctx.fillRect(0, 165, 800, 170);
    ctx.fillRect(285, 0, 230, 500);

    // Main roads
    ctx.fillStyle = "#44484F";
    ctx.fillRect(0, 180, 800, 140);
    ctx.fillRect(300, 0, 200, 500);

    // Road borders
    ctx.strokeStyle = "#E6E6E6";
    ctx.lineWidth = 3;

    ctx.strokeRect(0, 180, 800, 140);
    ctx.strokeRect(300, 0, 200, 500);

    // Horizontal road markings
    ctx.setLineDash([25, 20]);
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(0, 250);
    ctx.lineTo(800, 250);
    ctx.stroke();

    // Vertical road markings
    ctx.beginPath();
    ctx.moveTo(400, 0);
    ctx.lineTo(400, 500);
    ctx.stroke();

    ctx.setLineDash([]);

    // Crosswalks
    for (let i = 0; i < 5; i++) {
        ctx.fillStyle = "#FFFFFF";

        ctx.fillRect(270, 190 + i * 15, 25, 8);
        ctx.fillRect(505, 190 + i * 15, 25, 8);

        ctx.fillRect(320 + i * 30, 150, 18, 25);
        ctx.fillRect(320 + i * 30, 325, 18, 25);
    }

    // City buildings
    drawBuilding(35, 35, 180, 95, "#C77B55", "CAFE");
    drawBuilding(550, 35, 190, 95, "#7799B8", "HOTEL");
    drawBuilding(35, 365, 180, 95, "#B58A65", "SHOP");
    drawBuilding(550, 365, 190, 95, "#9B85B8", "BANK");

    // Trees
    drawTree(250, 85);
    drawTree(525, 85);
    drawTree(250, 420);
    drawTree(525, 420);
}

// Draw individual building
function drawBuilding(x, y, width, height, color, name) {
    ctx.fillStyle = "#333333";
    ctx.fillRect(x + 5, y + 5, width, height);

    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);

    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, width, height);

    // Building windows
    ctx.fillStyle = "#DDF2FF";

    for (let i = 0; i < 3; i++) {
        ctx.fillRect(x + 20 + i * 45, y + 18, 25, 20);
        ctx.fillRect(x + 20 + i * 45, y + 55, 25, 20);
    }

    // Building name
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";
    ctx.fillText(name, x + width / 2, y + height - 5);
}

// Draw city trees
function drawTree(x, y) {
    ctx.fillStyle = "#754C24";
    ctx.fillRect(x - 4, y, 8, 18);

    ctx.fillStyle = "#176B36";
    ctx.beginPath();
    ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#36A852";
    ctx.beginPath();
    ctx.arc(x - 5, y - 5, 9, 0, Math.PI * 2);
    ctx.fill();
}

function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawCity();
    updatePlayer();
    drawTaxi();

    requestAnimationFrame(gameLoop);
}

function initGame() {
    console.log("Taxi Rush initialized!");
    gameLoop();
}

initGame();
