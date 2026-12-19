function drawHUD() {
    ctx.save();

    // Compact top HUD bar (38px) so it doesn't obstruct the city
    ctx.fillStyle = "rgba(23, 32, 51, 0.88)";
    ctx.fillRect(0, 0, canvas.width, 38);
    ctx.strokeStyle = "#FFD21F";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 38);
    ctx.lineTo(canvas.width, 38);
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
