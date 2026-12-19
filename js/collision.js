// Compute axis-aligned bounding box for a rotated entity centered at (x, y)
function getRotatedBounds(entity) {
    const angle = entity.angle || 0;
    const cos = Math.abs(Math.cos(angle));
    const sin = Math.abs(Math.sin(angle));

    const effWidth = entity.width * cos + entity.height * sin;
    const effHeight = entity.width * sin + entity.height * cos;

    return {
        x: entity.x - effWidth / 2,
        y: entity.y - effHeight / 2,
        width: effWidth,
        height: effHeight
    };
}

// Standard top-left rectangle overlap check
function checkRectOverlap(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

// Reusable collision check between two centered entities (e.g., taxi vs traffic/hazards)
function checkEntityCollision(a, b) {
    const boundsA = getRotatedBounds(a);
    const boundsB = getRotatedBounds(b);
    return checkRectOverlap(boundsA, boundsB);
}

// Collect solid environmental obstacles for the active level
function getLevelObstacles(levelIndex = 0) {
    if (typeof LEVEL_LAYOUTS === "undefined") return [];
    const layout = LEVEL_LAYOUTS[levelIndex % LEVEL_LAYOUTS.length];
    const obstacles = [];

    for (const b of layout.buildings) {
        obstacles.push({ x: b.x, y: b.y, width: b.width, height: b.height, type: "building" });
    }

    for (const t of layout.trees) {
        obstacles.push({ x: t.x - 12, y: t.y - 12, width: 24, height: 24, type: "tree" });
    }

    for (const d of layout.decor) {
        if (d.type === "fountain") {
            obstacles.push({ x: d.x - 16, y: d.y - 16, width: 32, height: 32, type: "decor" });
        }
    }

    return obstacles;
}

// Keep the rotated taxi within the 800x500 playable area
function checkPlayerBounds() {
    const bounds = getRotatedBounds(player);
    const halfW = bounds.width / 2;
    const halfH = bounds.height / 2;

    if (player.x < halfW) {
        player.x = halfW;
        player.speed *= 0.5;
    } else if (player.x > canvas.width - halfW) {
        player.x = canvas.width - halfW;
        player.speed *= 0.5;
    }

    if (player.y < halfH) {
        player.y = halfH;
        player.speed *= 0.5;
    } else if (player.y > canvas.height - halfH) {
        player.y = canvas.height - halfH;
        player.speed *= 0.5;
    }
}

// Resolve collisions against buildings, trees, and solid decor with axis sliding
function resolvePlayerCollisions(prevX, prevY, levelIndex = 0) {
    checkPlayerBounds();

    const obstacles = getLevelObstacles(levelIndex);
    let playerBounds = getRotatedBounds(player);

    for (const obs of obstacles) {
        if (checkRectOverlap(playerBounds, obs)) {
            if (levelIndex === 4 && typeof registerLevelFiveCollision === "function") {
                registerLevelFiveCollision();
            }
            const targetX = player.x;
            const targetY = player.y;

            // Try sliding along X only
            player.y = prevY;
            playerBounds = getRotatedBounds(player);
            if (!checkRectOverlap(playerBounds, obs)) {
                player.speed *= 0.7;
                continue;
            }

            // Try sliding along Y only
            player.x = prevX;
            player.y = targetY;
            playerBounds = getRotatedBounds(player);
            if (!checkRectOverlap(playerBounds, obs)) {
                player.speed *= 0.7;
                continue;
            }

            // Revert both axes and stop/bounce
            player.x = prevX;
            player.y = prevY;
            player.speed = -player.speed * 0.2;
            break;
        }
    }
}
