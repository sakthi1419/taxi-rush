function drawHUD() {
    ctx.save();

    // Top HUD bar
    ctx.fillStyle = "rgba(23, 32, 51, 0.85)";
    ctx.fillRect(0, 0, canvas.width, 34);
    ctx.strokeStyle = "#FFD21F";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 34);
    ctx.lineTo(canvas.width, 34);
    ctx.stroke();

    ctx.font = "bold 14px Arial";
    ctx.textBaseline = "middle";

    // Level indicator
    ctx.fillStyle = "#FFD21F";
    ctx.textAlign = "left";
    ctx.fillText(`LEVEL ${currentLevel + 1} / ${LEVEL_LAYOUTS.length}`, 16, 17);

    // Active passenger & destination status
    ctx.textAlign = "center";
    if (activePassenger && activeDestination) {
        ctx.fillStyle = "#4FC3F7";
        ctx.fillText(`PASSENGER #${activePassenger.id} → DEST: ${activeDestination.label.toUpperCase()}`, canvas.width / 2, 17);
    } else if (activePassenger) {
        ctx.fillStyle = "#4FC3F7";
        ctx.fillText(`PASSENGER: #${activePassenger.id} (${activePassenger.label}) - ON BOARD`, canvas.width / 2, 17);
    } else {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText("PASSENGER: NONE (Find a waiting passenger)", canvas.width / 2, 17);
    }

    // Waiting & score/delivered stats
    const waitingCount = passengers.filter((p) => p.state === "waiting").length;
    ctx.fillStyle = "#A5D6A7";
    ctx.textAlign = "right";
    ctx.fillText(`SCORE: ${score}  |  DELIVERED: ${deliveriesCompleted}  |  WAIT: ${waitingCount}`, canvas.width - 16, 17);

    ctx.restore();
}
