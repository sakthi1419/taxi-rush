function checkPlayerBounds() {
    const halfWidth = player.width / 2;
    const halfHeight = player.height / 2;

    player.x = Math.max(
        halfWidth,
        Math.min(canvas.width - halfWidth, player.x)
    );

    player.y = Math.max(
        halfHeight,
        Math.min(canvas.height - halfHeight, player.y)
    );
}

function checkCollision(a, b) {
    return (
        a.x - a.width / 2 < b.x + b.width / 2 &&
        a.x + a.width / 2 > b.x - b.width / 2 &&
        a.y - a.height / 2 < b.y + b.height / 2 &&
        a.y + a.height / 2 > b.y - b.height / 2
    );
}
