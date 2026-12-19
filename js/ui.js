function drawHUD() {
    ctx.save();
    const isUltimateRush = currentLevel === 4;
    const hudHeight = isUltimateRush ? 64 : 38;

    ctx.fillStyle = "rgba(23, 32, 51, 0.88)";
    ctx.fillRect(0, 0, canvas.width, hudHeight);
    ctx.strokeStyle = "#FFD21F";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, hudHeight);
    ctx.lineTo(canvas.width, hudHeight);
    ctx.stroke();

    ctx.font = "bold 13px Arial";
    ctx.textBaseline = "middle";

    // Left: Level & Mission progress
    ctx.fillStyle = "#FFD21F";
    ctx.textAlign = "left";
    const levelLabel = typeof LEVEL_NAMES !== "undefined" ? LEVEL_NAMES[currentLevel] : `Level ${currentLevel + 1}`;
    ctx.fillText(`LVL ${currentLevel + 1}: ${levelLabel.toUpperCase()}`, 14, 19);

    // Center: Passenger, Destination & Countdown Timer
    ctx.textAlign = "center";
    if (levelComplete) {
        ctx.fillStyle = "#00E676";
        ctx.fillText("LEVEL COMPLETE! PRESS N FOR NEXT LEVEL", canvas.width / 2 + 25, 19);
    } else if (isUltimateRush) {
        ctx.fillStyle = "#4FC3F7";
        ctx.fillText(`SIX FARES: ${levelDeliveriesCompleted}/6 DELIVERED`, canvas.width / 2, 19);
    } else if (activePassenger && activeDestination) {
        const secs = Math.ceil(deliveryTimeLeft);
        const isUrgent = secs <= 7;
        ctx.fillStyle = "#4FC3F7";
        ctx.fillText(
            `#${activePassenger.id} → ${activeDestination.label.toUpperCase()}`,
            canvas.width / 2 - 5,
            19
        );

        ctx.fillStyle = isUrgent ? "#FF5252" : "#FFD21F";
        ctx.fillText(`⏱ ${secs}s`, canvas.width / 2 + 95, 19);
    } else {
        ctx.fillStyle = "#A5D6A7";
        ctx.fillText(
            `MISSION: ${levelDeliveriesCompleted}/${levelTargetDeliveries} DELIVERED`,
            canvas.width / 2 + 25,
            19
        );
    }

    // Right: Score & Total Deliveries
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "right";
    ctx.fillText(`SCORE: ${score}`, canvas.width - 14, 19);

    if (isUltimateRush) {
        const passengerStatus = activePassenger
            ? `ON BOARD: ${activePassenger.label.toUpperCase()}`
            : (nearbyPassenger
                ? `PICK UP: ${nearbyPassenger.label.toUpperCase()}`
                : "PASSENGER: WAITING");
        const deadline = activePassenger ? `${Math.ceil(deliveryTimeLeft)}s` : "--";

        ctx.font = "bold 11px Arial";
        ctx.textBaseline = "middle";
        ctx.fillStyle = Math.ceil(deliveryTimeLeft) <= 5 && activePassenger ? "#FF5252" : "#FFFFFF";
        ctx.textAlign = "left";
        ctx.fillText(`FARE DEADLINE: ${deadline}`, 14, 51);
        ctx.textAlign = "center";
        ctx.fillStyle = "#A5D6A7";
        ctx.fillText(passengerStatus, canvas.width / 2, 51);
        ctx.textAlign = "right";
        ctx.fillStyle = levelTimeLeft <= 30 ? "#FF5252" : "#FFD21F";
        ctx.fillText(`RUSH TIMER: ${Math.ceil(levelTimeLeft)}s`, canvas.width - 14, 51);
    }

    ctx.restore();

    if (currentLevel === 0) {
        drawTutorialBanner();
    }
}

function drawTutorialBanner() {
    let stepText = "";
    if (levelComplete) {
        stepText = "Training Complete! Press N to advance to Level 2.";
    } else if (!hasDriven) {
        stepText = "Step 1: Drive with WASD or Arrow Keys (Space to Brake).";
    } else if (activePassenger === null) {
        stepText = `Step 2: Drive to a waiting passenger (!) and press E to Pick Up (${levelDeliveriesCompleted}/${levelTargetDeliveries}).`;
    } else {
        stepText = "Step 3: Follow the green arrow to the Destination and press E to Drop Off.";
    }

    ctx.save();
    ctx.fillStyle = "rgba(23, 32, 51, 0.85)";
    ctx.fillRect(90, canvas.height - 34, canvas.width - 180, 26);
    ctx.strokeStyle = "#FFD21F";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(90, canvas.height - 34, canvas.width - 180, 26);

    ctx.fillStyle = "#FFD21F";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(stepText, canvas.width / 2, canvas.height - 21);
    ctx.restore();
}

let uiButtons = [];

canvas.addEventListener("click", (e) => {
    if (gameState === "playing") return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    for (const btn of uiButtons) {
        if (
            !btn.disabled &&
            mx >= btn.x &&
            mx <= btn.x + btn.width &&
            my >= btn.y &&
            my <= btn.y + btn.height
        ) {
            btn.onClick();
            break;
        }
    }
});

function drawButton(x, y, width, height, label, bgColor, textColor, onClick, disabled = false) {
    uiButtons.push({ x, y, width, height, onClick, disabled });

    ctx.save();
    ctx.fillStyle = disabled ? "#3A3E45" : bgColor;
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = disabled ? "#666666" : "#FFFFFF";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, width, height);

    ctx.fillStyle = disabled ? "#888888" : textColor;
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x + width / 2, y + height / 2);
    ctx.restore();
}

function drawOverlayScreen() {
    uiButtons = [];
    if (gameState === "playing") return;

    ctx.save();
    ctx.fillStyle = "rgba(15, 22, 36, 0.85)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const panelW = 460;
    const panelH = 310;
    const panelX = (canvas.width - panelW) / 2;
    const panelY = (canvas.height - panelH) / 2;

    ctx.fillStyle = "#172033";
    ctx.fillRect(panelX, panelY, panelW, panelH);
    ctx.strokeStyle = gameState === "game_over" ? "#FF5252" : "#FFD21F";
    ctx.lineWidth = 3;
    ctx.strokeRect(panelX, panelY, panelW, panelH);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (gameState === "level_complete") {
        const finalLevelComplete = currentLevel === LEVEL_LAYOUTS.length - 1;
        ctx.fillStyle = "#00E676";
        ctx.font = "bold 26px Arial";
        ctx.fillText(
            finalLevelComplete ? "ULTIMATE TAXI RUSH CONQUERED!" : `LEVEL ${currentLevel + 1} COMPLETE!`,
            canvas.width / 2,
            panelY + 45
        );

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "16px Arial";
        ctx.fillText(`Final Score: ${score}   |   Best Score: ${bestScore}`, canvas.width / 2, panelY + 100);
        ctx.fillText(`Completed Deliveries: ${deliveriesCompleted}`, canvas.width / 2, panelY + 132);
        ctx.fillText(
            `Mission: ${levelDeliveriesCompleted}/${levelTargetDeliveries} Passengers Served`,
            canvas.width / 2,
            panelY + 164
        );

        if (finalLevelComplete) {
            drawButton(panelX + 85, panelY + 225, 135, 42, "PLAY AGAIN", "#FFD21F", "#172033", restartLevel);
            drawButton(panelX + 240, panelY + 225, 135, 42, "MAIN MENU", "#4FC3F7", "#172033", goToMainMenu);
        } else {
            drawButton(panelX + 30, panelY + 225, 125, 42, "CONTINUE", "#00E676", "#172033", continueToNextLevel);
            drawButton(panelX + 168, panelY + 225, 125, 42, "RESTART", "#FFD21F", "#172033", restartLevel);
            drawButton(panelX + 306, panelY + 225, 125, 42, "MAIN MENU", "#4FC3F7", "#172033", goToMainMenu);
        }
    } else if (gameState === "game_over") {
        ctx.fillStyle = "#FF5252";
        ctx.font = "bold 26px Arial";
        ctx.fillText(gameOverReason || "GAME OVER - TIME EXPIRED!", canvas.width / 2, panelY + 45);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "16px Arial";
        ctx.fillText(`Final Score: ${score}   |   Best Score: ${bestScore}`, canvas.width / 2, panelY + 100);
        ctx.fillText(`Completed Deliveries: ${deliveriesCompleted}`, canvas.width / 2, panelY + 132);
        ctx.fillText(
            `Mission: ${levelDeliveriesCompleted}/${levelTargetDeliveries} Passengers Served`,
            canvas.width / 2,
            panelY + 164
        );

        drawButton(panelX + 85, panelY + 225, 135, 42, "RESTART", "#FFD21F", "#172033", restartLevel);
        drawButton(panelX + 240, panelY + 225, 135, 42, "MAIN MENU", "#4FC3F7", "#172033", goToMainMenu);
    } else if (gameState === "menu") {
        ctx.fillStyle = "#FFD21F";
        ctx.font = "bold 28px Arial";
        ctx.fillText("TAXI RUSH", canvas.width / 2, panelY + 40);

        ctx.fillStyle = "#DDD";
        ctx.font = "14px Arial";
        ctx.fillText(`Select a Level (Best Score: ${bestScore})`, canvas.width / 2, panelY + 75);

        for (let i = 0; i < LEVEL_LAYOUTS.length; i++) {
            const locked = i > unlockedLevel;
            const btnY = panelY + 100 + i * 38;
            const label = locked
                ? `Level ${i + 1}: ${LEVEL_NAMES[i]} (LOCKED)`
                : `Level ${i + 1}: ${LEVEL_NAMES[i]}`;
            drawButton(
                panelX + 60,
                btnY,
                panelW - 120,
                30,
                label,
                "#FFD21F",
                "#172033",
                () => startLevel(i),
                locked
            );
        }
    }

    ctx.restore();
}
