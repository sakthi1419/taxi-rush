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
    ctx.fillText(`LVL ${currentLevel + 1}/${LEVEL_LAYOUTS.length}`, 14, 19);

    ctx.fillStyle = "#A5D6A7";
    ctx.fillText(`MISSION ${levelDeliveriesCompleted}/${levelTargetDeliveries}`, 82, 19);

    // Center: Passenger, Destination & Countdown Timer
    ctx.textAlign = "center";
    if (activePassenger && activeDestination) {
        const secs = Math.ceil(deliveryTimeLeft);
        const isUrgent = secs <= 7;
        ctx.fillStyle = "#4FC3F7";
        ctx.fillText(
            `PASSENGER #${activePassenger.id} → ${activeDestination.label.toUpperCase()}`,
            canvas.width / 2 - 35,
            19
        );

        ctx.fillStyle = isUrgent ? "#FF5252" : "#FFD21F";
        ctx.fillText(`⏱ ${secs}s`, canvas.width / 2 + 125, 19);
    } else {
        const waitingCount = passengers.filter((p) => p.state === "waiting").length;
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(
            waitingCount > 0 ? `FIND A PASSENGER (${waitingCount} WAITING)` : "ALL PASSENGERS SERVED",
            canvas.width / 2,
            19
        );
    }

    // Right: Score & Total Deliveries
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "right";
    ctx.fillText(`SCORE: ${score}  |  DELIVERED: ${deliveriesCompleted}`, canvas.width - 14, 19);

    ctx.restore();
}
