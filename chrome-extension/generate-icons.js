// generate-icons.js — Run with Node.js to generate PNG icons
// Usage: node generate-icons.js
// Requires: npm install canvas

const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

const sizes = [16, 48, 128];

function generateIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#6c63ff');
  grad.addColorStop(1, '#3b82f6');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(0, 0, size, size, size * 0.2);
  ctx.fill();

  // Microphone icon
  ctx.fillStyle = 'white';
  const cx = size / 2;
  const cy = size / 2;
  const r  = size * 0.18;
  const h  = size * 0.28;

  // Mic body
  ctx.beginPath();
  ctx.roundRect(cx - r, cy - h, r * 2, h * 1.6, r);
  ctx.fill();

  // Mic stand
  ctx.strokeStyle = 'white';
  ctx.lineWidth = size * 0.08;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy + h * 0.3, h * 0.6, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, cy + h * 0.9);
  ctx.lineTo(cx, cy + h * 1.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - h * 0.4, cy + h * 1.2);
  ctx.lineTo(cx + h * 0.4, cy + h * 1.2);
  ctx.stroke();

  return canvas.toBuffer('image/png');
}

const iconsDir = path.join(__dirname, 'icons');
if (!fs.existsSync(iconsDir)) fs.mkdirSync(iconsDir);

for (const size of sizes) {
  const buffer = generateIcon(size);
  fs.writeFileSync(path.join(iconsDir, `icon${size}.png`), buffer);
  console.log(`✅ Generated icon${size}.png`);
}

console.log('Icons generated successfully!');
