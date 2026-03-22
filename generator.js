const clientIdInput = document.getElementById("clientIdInput");
const randomIdBtn = document.getElementById("randomIdBtn");
const generateBtn = document.getElementById("generateBtn");
const downloadBtn = document.getElementById("downloadBtn");
const generatorStatus = document.getElementById("generatorStatus");
const previewId = document.getElementById("previewId");
const canvas = document.getElementById("bonusCanvas");
const ctx = canvas.getContext("2d");

let lastGeneratedId = "";

function normalizeId(value = "") {
  return String(value || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "")
    .slice(0, 32);
}

function createRandomClientId() {
  const digits = String(Math.floor(Math.random() * 1000000)).padStart(6, "0");
  return `CLIENT${digits}`;
}

function wrapText(context, text, maxWidth) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";

  words.forEach((word) => {
    const candidate = current ? `${current} ${word}` : word;
    if (context.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  });

  if (current) lines.push(current);
  return lines;
}

function drawRoundedRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.lineTo(x + width - radius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + radius);
  context.lineTo(x + width, y + height - radius);
  context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  context.lineTo(x + radius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - radius);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
  context.closePath();
}

function drawImageCard(clientId) {
  const width = canvas.width;
  const height = canvas.height;

  ctx.clearRect(0, 0, width, height);

  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, "#0F172A");
  bg.addColorStop(0.55, "#1E293B");
  bg.addColorStop(1, "#7C2D12");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = "#F59E0B";
  ctx.beginPath();
  ctx.arc(170, 180, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FB7185";
  ctx.beginPath();
  ctx.arc(910, 930, 180, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, 70, 70, 940, 940, 46);
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.fill();

  drawRoundedRect(ctx, 118, 118, 844, 126, 30);
  ctx.fillStyle = "#111827";
  ctx.fill();

  ctx.fillStyle = "#F59E0B";
  ctx.font = "800 34px Manrope";
  ctx.fillText("BONUS DE BIENVENUE", 158, 194);

  ctx.fillStyle = "#1F2937";
  ctx.font = "800 60px Manrope";
  const headingLines = wrapText(
    ctx,
    `Cette image est pour obtenir le bonus de bienvenue pour le ${clientId}`,
    720
  );

  let y = 360;
  headingLines.forEach((line) => {
    ctx.fillText(line, 140, y);
    y += 78;
  });

  drawRoundedRect(ctx, 140, 670, 800, 150, 34);
  ctx.fillStyle = "#FFF7ED";
  ctx.fill();
  ctx.strokeStyle = "#FDBA74";
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = "#9A3412";
  ctx.font = "700 28px Manrope";
  ctx.fillText("ID UNIQUE", 184, 725);

  ctx.fillStyle = "#111827";
  ctx.font = "800 56px Manrope";
  ctx.fillText(clientId, 184, 790);

  ctx.fillStyle = "#475569";
  ctx.font = "500 27px Manrope";
  ctx.fillText("A envoyer au client sur WhatsApp avant la demande de bonus.", 140, 892);
}

function updateStatus(message, tone = "muted") {
  generatorStatus.textContent = message;
  generatorStatus.className = `status-text ${tone}`;
}

function generateCard() {
  const safeId = normalizeId(clientIdInput.value) || createRandomClientId();
  clientIdInput.value = safeId;
  lastGeneratedId = safeId;
  previewId.textContent = safeId;
  drawImageCard(safeId);
  updateStatus(`Image générée pour ${safeId}.`, "success");
  downloadBtn.disabled = false;
}

function downloadImage() {
  if (!lastGeneratedId) return;
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = `${lastGeneratedId.toLowerCase()}-bonus-bienvenue.png`;
  link.click();
}

randomIdBtn.addEventListener("click", () => {
  clientIdInput.value = createRandomClientId();
  updateStatus("Un nouvel ID a été généré. Clique sur Générer l'image.", "muted");
});

generateBtn.addEventListener("click", generateCard);
downloadBtn.addEventListener("click", downloadImage);

clientIdInput.value = createRandomClientId();
drawImageCard(clientIdInput.value);
lastGeneratedId = clientIdInput.value;
previewId.textContent = lastGeneratedId;
downloadBtn.disabled = false;
