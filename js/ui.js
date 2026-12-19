function drawHUD() {
    ctx.save();
    const isUltimateRush = currentLevel === 4;
    const hudHeight = isUltimateRush ? 66 : 58;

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
        ctx.fillText("LEVEL COMPLETE — CONTINUE TO ADVANCE", canvas.width / 2, 19);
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
    ctx.fillText(`SCORE: ${score}`, canvas.width - 104, 19);

    const nextPassenger = passengers.find((passenger) => passenger.state === "waiting");
    const passengerStatus = activePassenger
        ? `ON BOARD: ${activePassenger.label.toUpperCase()}`
        : (nearbyPassenger
            ? `PICK UP: ${nearbyPassenger.label.toUpperCase()}`
            : (nextPassenger ? `NEXT: ${nextPassenger.label.toUpperCase()}` : "ALL PASSENGERS DELIVERED"));
    const deadline = activePassenger ? `${Math.ceil(deliveryTimeLeft)}s` : "--";

    ctx.font = "bold 11px Arial";
    ctx.textBaseline = "middle";
    ctx.fillStyle = activePassenger && deliveryTimeLeft <= 5 ? "#FF5252" : "#FFFFFF";
    ctx.textAlign = "left";
    ctx.fillText(`FARE: ${deadline}`, 14, 48);
    ctx.textAlign = "center";
    ctx.fillStyle = "#A5D6A7";
    ctx.fillText(passengerStatus, canvas.width / 2, 48);
    ctx.textAlign = "right";
    ctx.fillStyle = isUltimateRush && levelTimeLeft <= 30 ? "#FF5252" : "#FFD21F";
    ctx.fillText(
        isUltimateRush
            ? `RUSH: ${Math.ceil(levelTimeLeft)}s`
            : `DELIVERED: ${levelDeliveriesCompleted}/${levelTargetDeliveries}`,
        canvas.width - 104,
        48
    );

    ctx.restore();

    if (gameState === "playing") {
        drawTutorialBanner();
        drawPauseControl();
    }
}

function drawPauseControl() {
    ctx.save();
    ctx.fillStyle = "rgba(255, 210, 31, 0.18)";
    ctx.fillRect(718, 5, 72, 27);
    ctx.strokeStyle = "#FFD21F";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(718, 5, 72, 27);
    ctx.fillStyle = "#FFD21F";
    ctx.font = "bold 11px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Ⅱ  PAUSE", 754, 19);
    ctx.restore();
}

function drawTutorialBanner() {
    let stepText = "";
    if (currentLevel === 0 && !hasDriven) {
        stepText = "DRIVE: Arrow Keys / WASD  •  BRAKE: Space  •  PAUSE: P or Esc";
    } else if (activePassenger === null) {
        stepText = `PICK UP: find a waving passenger and press E  •  DELIVERIES: ${levelDeliveriesCompleted}/${levelTargetDeliveries}`;
    } else {
        stepText = `ON BOARD: follow the green arrow, stop at the marker, and press E  •  FARE TIME: ${Math.ceil(deliveryTimeLeft)}s`;
    }

    ctx.save();
    ctx.fillStyle = "rgba(23, 32, 51, 0.85)";
    ctx.fillRect(25, canvas.height - 38, canvas.width - 50, 30);
    ctx.strokeStyle = "#FFD21F";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(25, canvas.height - 38, canvas.width - 50, 30);

    ctx.fillStyle = "#FFD21F";
    ctx.font = "bold 11px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(stepText, canvas.width / 2, canvas.height - 23);
    ctx.restore();
}

let uiButtons = [];
let overlayFade = 0;
let lastOverlayKey = "";

canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    if (gameState === "playing") {
        if (mx >= 718 && mx <= 790 && my >= 5 && my <= 32) {
            pauseGame();
        }
        return;
    }

    startBackgroundMusic();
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
    if (gameState === "playing") {
        overlayFade = 0;
        lastOverlayKey = "playing";
        return;
    }

    const overlayKey = `${gameState}:${gameState === "menu" ? menuScreen : ""}`;
    if (overlayKey !== lastOverlayKey) {
        overlayFade = 0;
        lastOverlayKey = overlayKey;
    }
    overlayFade = Math.min(1, overlayFade + 0.12);

    ctx.save();
    ctx.globalAlpha = overlayFade;
    ctx.fillStyle = "rgba(15, 22, 36, 0.85)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let panelW = 460;
    let panelH = 310;
    if (gameState === "menu") {
        const panelSizes = {
            main: [430, 390],
            levels: [520, 400],
            how_to_play: [600, 410],
            settings: [520, 360],
            paused: [420, 290]
        };
        [panelW, panelH] = panelSizes[menuScreen] || panelSizes.main;
    } else if (gameState === "paused") {
        panelW = 420;
        panelH = 290;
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

    if (gameState === "paused") {
        ctx.fillStyle = "#FFD21F";
        ctx.font = "bold 30px Arial";
        ctx.fillText("PAUSED", canvas.width / 2, panelY + 53);
        ctx.fillStyle = "#D8E0EA";
        ctx.font = "15px Arial";
        ctx.fillText("Your taxi and mission timers are on hold.", canvas.width / 2, panelY + 85);
        drawButton(panelX + 70, panelY + 112, panelW - 140, 38, "RESUME", "#00E676", "#172033", resumeGame);
        drawButton(panelX + 70, panelY + 160, panelW - 140, 38, "RESTART LEVEL", "#FFD21F", "#172033", restartLevel);
        drawButton(panelX + 70, panelY + 208, panelW - 140, 38, "RETURN TO MAIN MENU", "#4FC3F7", "#172033", goToMainMenu);
    } else if (gameState === "level_complete") {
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
            "Drive: Arrow Keys or WASD. Hold Space to brake.",
            "Pickup: approach a waving passenger, then press E.",
            "Navigation: follow the green arrow to the destination.",
            "Delivery: stop in the green marker and press E.",
            "Deadlines: deliver before the fare countdown reaches zero.",
            "Level 5: finish all six fares within the 180-second rush timer.",
            "Scoring: fast, collision-free Level 5 fares earn bonuses.",
            "Hazards: avoid moving traffic and orange road barriers.",
            "Level 5 collisions cost points and shorten the active fare timer.",
            "Pause or resume anytime with P or Escape."
        ];
        ctx.textAlign = "left";
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "13px Arial";
        for (let i = 0; i < instructions.length; i++) {
            ctx.fillText(instructions[i], panelX + 34, panelY + 95 + i * 25);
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
