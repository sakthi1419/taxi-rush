const CITY_PALETTE = {
    grass: "#57965A",
    sidewalk: "#BDBDBD",
    road: "#44484F",
    roadBorder: "#E6E6E6",
    laneLine: "#FFFFFF",
    crosswalk: "#FFFFFF",
    parkingBg: "#3A3E45",
    parkingLine: "#FFD21F",
    shadow: "rgba(0, 0, 0, 0.25)",
    streetlightPole: "#2B2E33",
    streetlightGlow: "rgba(255, 230, 130, 0.28)",
    streetlightBulb: "#FFF3A1"
};

function drawRoads(roads) {
    // Sidewalks
    ctx.fillStyle = CITY_PALETTE.sidewalk;
    for (const r of roads) {
        const pad = 14;
        ctx.fillRect(r.x - pad, r.y - pad, r.width + pad * 2, r.height + pad * 2);
    }

    // Asphalt roads
    ctx.fillStyle = CITY_PALETTE.road;
    for (const r of roads) {
        ctx.fillRect(r.x, r.y, r.width, r.height);
    }

    // Road borders
    ctx.strokeStyle = CITY_PALETTE.roadBorder;
    ctx.lineWidth = 2;
    for (const r of roads) {
        ctx.strokeRect(r.x, r.y, r.width, r.height);
    }

    // Dashed center lane markings
    ctx.save();
    ctx.setLineDash([22, 18]);
    ctx.strokeStyle = CITY_PALETTE.laneLine;
    ctx.lineWidth = 3;

    for (const r of roads) {
        ctx.beginPath();
        if (r.width >= r.height) {
            const cy = r.y + r.height / 2;
            ctx.moveTo(r.x, cy);
            ctx.lineTo(r.x + r.width, cy);
        } else {
            const cx = r.x + r.width / 2;
            ctx.moveTo(cx, r.y);
            ctx.lineTo(cx, r.y + r.height);
        }
        ctx.stroke();
    }
    ctx.restore();
}

function drawIntersections(intersections) {
    for (const inter of intersections) {
        // Clear dashed lines inside intersection box
        ctx.fillStyle = CITY_PALETTE.road;
        ctx.fillRect(inter.x, inter.y, inter.width, inter.height);

        // Crosswalk stripes on all 4 sides
        ctx.fillStyle = CITY_PALETTE.crosswalk;
        const stripeCount = 4;
        const hStep = inter.width / (stripeCount * 2);
        const vStep = inter.height / (stripeCount * 2);

        for (let i = 0; i < stripeCount; i++) {
            const hx = inter.x + hStep * (i * 2 + 0.5);
            ctx.fillRect(hx, inter.y - 12, hStep, 10);
            ctx.fillRect(hx, inter.y + inter.height + 2, hStep, 10);

            const vy = inter.y + vStep * (i * 2 + 0.5);
            ctx.fillRect(inter.x - 12, vy, 10, vStep);
            ctx.fillRect(inter.x + inter.width + 2, vy, 10, vStep);
        }
    }
}

function drawParkingArea(area) {
    ctx.fillStyle = CITY_PALETTE.parkingBg;
    ctx.fillRect(area.x, area.y, area.width, area.height);

    ctx.strokeStyle = CITY_PALETTE.parkingLine;
    ctx.lineWidth = 2;
    ctx.strokeRect(area.x, area.y, area.width, area.height);

    // Parking stall lines
    const stalls = area.stalls || 3;
    const stallW = area.width / stalls;
    for (let i = 1; i < stalls; i++) {
        const sx = area.x + i * stallW;
        ctx.beginPath();
        ctx.moveTo(sx, area.y);
        ctx.lineTo(sx, area.y + area.height * 0.65);
        ctx.stroke();
    }

    // "P" marker
    ctx.fillStyle = CITY_PALETTE.parkingLine;
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";
    ctx.fillText("P", area.x + area.width / 2, area.y + area.height - 6);
}

function drawBuilding(b) {
    ctx.fillStyle = CITY_PALETTE.shadow;
    ctx.fillRect(b.x + 5, b.y + 5, b.width, b.height);

    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, b.y, b.width, b.height);

    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 3;
    ctx.strokeRect(b.x, b.y, b.width, b.height);

    // Windows
    ctx.fillStyle = "#DDF2FF";
    const cols = Math.max(2, Math.floor((b.width - 20) / 42));
    for (let i = 0; i < cols; i++) {
        const wx = b.x + 16 + i * 40;
        if (wx + 22 < b.x + b.width - 10) {
            ctx.fillRect(wx, b.y + 14, 22, 16);
            if (b.height > 75) {
                ctx.fillRect(wx, b.y + 42, 22, 16);
            }
        }
    }

    // Label
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 11px Arial";
    ctx.textAlign = "center";
    ctx.fillText(b.name, b.x + b.width / 2, b.y + b.height - 6);
}

function drawTree(x, y) {
    ctx.fillStyle = CITY_PALETTE.shadow;
    ctx.beginPath();
    ctx.arc(x + 3, y + 3, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#754C24";
    ctx.fillRect(x - 3, y + 2, 6, 14);

    ctx.fillStyle = "#176B36";
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#36A852";
    ctx.beginPath();
    ctx.arc(x - 4, y - 4, 8, 0, Math.PI * 2);
    ctx.fill();
}

function drawStreetlight(x, y) {
    ctx.fillStyle = CITY_PALETTE.streetlightGlow;
    ctx.beginPath();
    ctx.arc(x, y, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = CITY_PALETTE.streetlightPole;
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = CITY_PALETTE.streetlightBulb;
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fill();
}

function drawDecor(item) {
    if (item.type === "fountain") {
        ctx.fillStyle = "#B0BEC5";
        ctx.beginPath();
        ctx.arc(item.x, item.y, 18, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#4FC3F7";
        ctx.beginPath();
        ctx.arc(item.x, item.y, 12, 0, Math.PI * 2);
        ctx.fill();
    } else if (item.type === "bench") {
        ctx.fillStyle = "#8D6E63";
        ctx.fillRect(item.x - 12, item.y - 4, 24, 8);
    }
}

const LEVEL_LAYOUTS = [
    // Level 1: Classic Crossroads
    {
        roads: [
            { x: 0, y: 190, width: 800, height: 120 },
            { x: 340, y: 0, width: 120, height: 500 }
        ],
        intersections: [
            { x: 340, y: 190, width: 120, height: 120 }
        ],
        parkingAreas: [
            { x: 215, y: 125, width: 95, height: 48, stalls: 3 }
        ],
        buildings: [
            { x: 30, y: 30, width: 160, height: 90, color: "#C77B55", name: "CAFE" },
            { x: 560, y: 30, width: 190, height: 90, color: "#7799B8", name: "HOTEL" },
            { x: 30, y: 370, width: 160, height: 90, color: "#B58A65", name: "SHOP" },
            { x: 560, y: 370, width: 190, height: 90, color: "#9B85B8", name: "BANK" }
        ],
        trees: [
            { x: 255, y: 65 }, { x: 515, y: 65 },
            { x: 255, y: 420 }, { x: 515, y: 420 }
        ],
        streetlights: [
            { x: 325, y: 175 }, { x: 475, y: 175 },
            { x: 325, y: 325 }, { x: 475, y: 325 }
        ],
        decor: [
            { type: "bench", x: 110, y: 155 },
            { type: "bench", x: 655, y: 345 }
        ]
    },
    // Level 2: Twin Avenues
    {
        roads: [
            { x: 0, y: 110, width: 800, height: 95 },
            { x: 0, y: 315, width: 800, height: 95 },
            { x: 345, y: 0, width: 110, height: 500 }
        ],
        intersections: [
            { x: 345, y: 110, width: 110, height: 95 },
            { x: 345, y: 315, width: 110, height: 95 }
        ],
        parkingAreas: [
            { x: 520, y: 235, width: 110, height: 50, stalls: 4 }
        ],
        buildings: [
            { x: 30, y: 18, width: 150, height: 70, color: "#D4845A", name: "DINER" },
            { x: 580, y: 18, width: 170, height: 70, color: "#5F8FA8", name: "MALL" },
            { x: 40, y: 225, width: 150, height: 65, color: "#7E9F72", name: "PARK" },
            { x: 30, y: 425, width: 160, height: 60, color: "#9C7CA5", name: "OFFICE" },
            { x: 580, y: 425, width: 170, height: 60, color: "#C26D6D", name: "CINEMA" }
        ],
        trees: [
            { x: 245, y: 55 }, { x: 515, y: 55 },
            { x: 245, y: 260 }, { x: 690, y: 260 }
        ],
        streetlights: [
            { x: 330, y: 95 }, { x: 470, y: 95 },
            { x: 330, y: 300 }, { x: 470, y: 300 }
        ],
        decor: [
            { type: "fountain", x: 280, y: 260 }
        ]
    },
    // Level 3: Downtown Grid
    {
        roads: [
            { x: 0, y: 195, width: 800, height: 110 },
            { x: 180, y: 0, width: 105, height: 500 },
            { x: 515, y: 0, width: 105, height: 500 }
        ],
        intersections: [
            { x: 180, y: 195, width: 105, height: 110 },
            { x: 515, y: 195, width: 105, height: 110 }
        ],
        parkingAreas: [
            { x: 345, y: 120, width: 110, height: 48, stalls: 3 }
        ],
        buildings: [
            { x: 20, y: 30, width: 130, height: 85, color: "#C77B55", name: "BAKERY" },
            { x: 330, y: 25, width: 140, height: 75, color: "#7799B8", name: "STATION" },
            { x: 650, y: 30, width: 125, height: 85, color: "#9B85B8", name: "BANK" },
            { x: 20, y: 375, width: 130, height: 85, color: "#B58A65", name: "SHOP" },
            { x: 330, y: 375, width: 140, height: 85, color: "#6D9C8B", name: "CLINIC" },
            { x: 650, y: 375, width: 125, height: 85, color: "#C27D7D", name: "HOTEL" }
        ],
        trees: [
            { x: 85, y: 145 }, { x: 715, y: 145 },
            { x: 85, y: 345 }, { x: 715, y: 345 }
        ],
        streetlights: [
            { x: 165, y: 180 }, { x: 300, y: 180 },
            { x: 500, y: 180 }, { x: 635, y: 180 }
        ],
        decor: [
            { type: "fountain", x: 400, y: 340 }
        ]
    },
    // Level 4: Harbor Loop
    {
        roads: [
            { x: 80, y: 75, width: 640, height: 95 },
            { x: 80, y: 330, width: 640, height: 95 },
            { x: 80, y: 75, width: 100, height: 350 },
            { x: 620, y: 75, width: 100, height: 350 }
        ],
        intersections: [
            { x: 80, y: 75, width: 100, height: 95 },
            { x: 620, y: 75, width: 100, height: 95 },
            { x: 80, y: 330, width: 100, height: 95 },
            { x: 620, y: 330, width: 100, height: 95 }
        ],
        parkingAreas: [
            { x: 345, y: 225, width: 110, height: 50, stalls: 4 }
        ],
        buildings: [
            { x: 215, y: 195, width: 105, height: 110, color: "#5C8EAD", name: "HARBOR" },
            { x: 480, y: 195, width: 105, height: 110, color: "#C77B55", name: "MARKET" }
        ],
        trees: [
            { x: 35, y: 50 }, { x: 765, y: 50 },
            { x: 35, y: 450 }, { x: 765, y: 450 }
        ],
        streetlights: [
            { x: 195, y: 185 }, { x: 605, y: 185 },
            { x: 195, y: 315 }, { x: 605, y: 315 }
        ],
        decor: [
            { type: "bench", x: 400, y: 195 },
            { type: "bench", x: 400, y: 305 }
        ]
    },
    // Level 5: Rush Hour Plaza
    {
        roads: [
            { x: 0, y: 100, width: 800, height: 90 },
            { x: 0, y: 310, width: 800, height: 90 },
            { x: 170, y: 0, width: 95, height: 500 },
            { x: 535, y: 0, width: 95, height: 500 }
        ],
        intersections: [
            { x: 170, y: 100, width: 95, height: 90 },
            { x: 535, y: 100, width: 95, height: 90 },
            { x: 170, y: 310, width: 95, height: 90 },
            { x: 535, y: 310, width: 95, height: 90 }
        ],
        parkingAreas: [
            { x: 345, y: 225, width: 110, height: 50, stalls: 4 }
        ],
        buildings: [
            { x: 20, y: 15, width: 120, height: 65, color: "#7799B8", name: "TOWER" },
            { x: 330, y: 15, width: 140, height: 65, color: "#9B85B8", name: "PLAZA" },
            { x: 660, y: 15, width: 120, height: 65, color: "#C77B55", name: "HOTEL" },
            { x: 20, y: 420, width: 120, height: 65, color: "#B58A65", name: "MALL" },
            { x: 330, y: 420, width: 140, height: 65, color: "#C26D6D", name: "ARENA" },
            { x: 660, y: 420, width: 120, height: 65, color: "#6D9C8B", name: "AIRPORT" }
        ],
        trees: [
            { x: 75, y: 250 }, { x: 725, y: 250 }
        ],
        streetlights: [
            { x: 155, y: 85 }, { x: 280, y: 85 },
            { x: 520, y: 85 }, { x: 645, y: 85 },
            { x: 155, y: 415 }, { x: 645, y: 415 }
        ],
        decor: [
            { type: "fountain", x: 305, y: 250 },
            { type: "fountain", x: 495, y: 250 }
        ]
    }
];

function drawCity(levelIndex = 0) {
    const layout = LEVEL_LAYOUTS[levelIndex % LEVEL_LAYOUTS.length];

    // Grass base
    ctx.fillStyle = CITY_PALETTE.grass;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawRoads(layout.roads);
    drawIntersections(layout.intersections);

    for (const area of layout.parkingAreas) {
        drawParkingArea(area);
    }

    for (const b of layout.buildings) {
        drawBuilding(b);
    }

    for (const t of layout.trees) {
        drawTree(t.x, t.y);
    }

    for (const d of layout.decor) {
        drawDecor(d);
    }

    for (const s of layout.streetlights) {
        drawStreetlight(s.x, s.y);
    }
}
