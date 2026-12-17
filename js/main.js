const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

console.log("Taxi Rush initialized!");
console.log("Canvas size:", canvas.width, "x", canvas.height);

ctx.fillStyle = "#555555";
ctx.fillRect(0, 0, canvas.width, canvas.height);

ctx.fillStyle = "#ffffff";
ctx.font = "30px Arial";
ctx.textAlign = "center";
ctx.fillText("TAXI RUSH - GAME READY!", 400, 250);
