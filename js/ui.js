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
    startBackgroundMusic();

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

    let panelW = 460;
    let panelH = 310;
    if (gameState === "menu") {
        const panelSizes = {
            main: [430, 390],
            levels: [520, 400],
            how_to_play: [600, 410],
            settings: [520, 360]
        };
        [panelW, panelH] = panelSizes[menuScreen] || panelSizes.main;
    }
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
    } else if (gameState === "menu" && menuScreen === "main") {
        ctx.fillStyle = "#FFD21F";
        ctx.font = "bold 36px Arial";
        ctx.fillText("TAXI RUSH", canvas.width / 2, panelY + 52);
        ctx.fillStyle = "#A5D6A7";
        ctx.font = "14px Arial";
        ctx.fillText("CITY CAB DRIVER  •  PICK UP. RACE. DELIVER.", canvas.width / 2, panelY + 88);
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(`BEST SCORE: ${bestScore}`, canvas.width / 2, panelY + 111);

        drawButton(panelX + 75, panelY + 135, panelW - 150, 42, "PLAY GAME", "#00E676", "#172033", startNewGame);
        drawButton(panelX + 75, panelY + 188, panelW - 150, 42, "LEVEL SELECTION", "#FFD21F", "#172033", () => {
            menuScreen = "levels";
        });
        drawButton(panelX + 75, panelY + 241, panelW - 150, 42, "HOW TO PLAY", "#4FC3F7", "#172033", () => {
            menuScreen = "how_to_play";
        });
        drawButton(panelX + 75, panelY + 294, panelW - 150, 42, "SETTINGS", "#7799B8", "#172033", () => {
            menuScreen = "settings";
        });
    } else if (gameState === "menu" && menuScreen === "levels") {
        ctx.fillStyle = "#FFD21F";
        ctx.font = "bold 28px Arial";
        ctx.fillText("SELECT A LEVEL", canvas.width / 2, panelY + 42);
        ctx.fillStyle = "#DDD";
        ctx.font = "14px Arial";
        ctx.fillText(`Best Score: ${bestScore}  •  Complete a level to unlock the next`, canvas.width / 2, panelY + 75);

        for (let i = 0; i < LEVEL_LAYOUTS.length; i++) {
            const locked = i > unlockedLevel;
            const btnY = panelY + 100 + i * 38;
            const status = locked ? "LOCKED" : "UNLOCKED";
            const label = `Level ${i + 1}: ${LEVEL_NAMES[i]} (${status})`;
            drawButton(
                panelX + 40,
                btnY,
                panelW - 80,
                30,
                label,
                "#FFD21F",
                "#172033",
                () => selectLevel(i),
                locked
            );
        }
        drawButton(panelX + 150, panelY + 340, 220, 38, "BACK TO MAIN MENU", "#4FC3F7", "#172033", () => {
            menuScreen = "main";
        });
    } else if (gameState === "menu" && menuScreen === "how_to_play") {
        ctx.fillStyle = "#FFD21F";
        ctx.font = "bold 28px Arial";
        ctx.textAlign = "center";
        ctx.fillText("HOW TO PLAY", canvas.width / 2, panelY + 45);

        const instructions = [
            "Drive with Arrow Keys or WASD; hold Space to brake.",
            "Pick up a waving passenger by driving close and pressing E.",
            "Follow the green navigation arrow to the passenger's destination.",
            "Stop inside the green marker and press E to complete the delivery.",
            "Deliver before the fare countdown expires; Level 5 also has a 180-second overall timer.",
            "Earn points for deliveries. Fast, collision-free Level 5 fares earn extra bonuses.",
            "Avoid moving traffic and orange barriers. Level 5 collisions cost points and fare time."
        ];
        ctx.textAlign = "left";
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "14px Arial";
        for (let i = 0; i < instructions.length; i++) {
            ctx.fillText(instructions[i], panelX + 34, panelY + 105 + i * 34);
        }
        drawButton(panelX + 190, panelY + 350, 220, 38, "BACK TO MAIN MENU", "#4FC3F7", "#172033", () => {
            menuScreen = "main";
        });
    } else if (gameState === "menu" && menuScreen === "settings") {
        ctx.fillStyle = "#FFD21F";
        ctx.font = "bold 28px Arial";
        ctx.fillText("SETTINGS", canvas.width / 2, panelY + 48);
        ctx.fillStyle = "#DDD";
        ctx.font = "14px Arial";
        ctx.fillText("Music and sound effects can be muted independently.", canvas.width / 2, panelY + 82);
        drawButton(
            panelX + 70,
            panelY + 125,
            panelW - 140,
            42,
            `BACKGROUND MUSIC: ${musicMuted ? "OFF" : "ON"}`,
            "#FFD21F",
            "#172033",
            () => toggleMusicMuted()
        );
        drawButton(
            panelX + 70,
            panelY + 185,
            panelW - 140,
            42,
            `SOUND EFFECTS: ${soundEffectsMuted ? "OFF" : "ON"}`,
            "#4FC3F7",
            "#172033",
            () => toggleSoundEffectsMuted()
        );
        drawButton(panelX + 150, panelY + 270, 220, 38, "BACK TO MAIN MENU", "#7799B8", "#172033", () => {
            menuScreen = "main";
        });
    }

    ctx.restore();
}
