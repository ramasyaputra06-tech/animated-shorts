// ===== Segel Naga: new cast from Eps 2 on (Bibi Rong, Perdana Menteri Gao, Kaisar, the masked archer) =====
// Same construction as the Eps 1 cast in stickmanCanvas.js (which stays untouched): long robe (robe:true), wrap collar, sash,
// details drawn into the 800x1100 outfit canvas, a 3D hat (hat3d) and fixed face traits. All designs are original.
const INK = "#2F2733";
const wrapCollar = (g, col = "#F4EFE6", edge = "#2F2733") => { g.fillStyle = col; g.beginPath(); g.moveTo(330, 430); g.lineTo(470, 600); g.lineTo(500, 590); g.lineTo(372, 430); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(470, 430); g.lineTo(400, 520); g.lineTo(380, 505); g.lineTo(428, 430); g.closePath(); g.fill(); g.strokeStyle = edge; g.lineWidth = 3; g.globalAlpha = 0.25; g.beginPath(); g.moveTo(330, 430); g.lineTo(470, 600); g.stroke(); g.globalAlpha = 1; };
const sash = (g, col, y = 640, h = 46, knot = INK) => { g.fillStyle = col; g.fillRect(0, y, 800, h); g.fillStyle = knot; g.globalAlpha = 0.35; g.fillRect(0, y + h - 6, 800, 6); g.globalAlpha = 1; };
const noHat = () => {};

export const OUTFIT_SN = {
  // Bibi Rong: the Lin family cook. Indigo work robe, cream apron with a faded tea stain, ochre sash, indigo head wrap.
  // Round eyes + lashes like Lin Xue's (a quiet clue for Eps 9), soft blush, small smile lines.
  bibirong: { traits: { eye: "round", es: 0.95, gap: 42, browW: 6, lash: true, blush: 0.28, mw: 0.9, nose: true, skin: "#F2DDCB" }, torso: "#3E5A7A", shade: "rgba(20,30,50,0.2)", robe: true, hat: noHat,
    hat3d: { type: "scarf", col: "#3E5A7A", knot: "#B5803A" },
    details(g, s, back) { if (!back) wrapCollar(g, "#E8DCC0", "#8A7A5A"); sash(g, "#B5803A", 630, 40, "#6A4A1A");
      if (!back) { g.fillStyle = "#F1ECE2"; g.beginPath(); g.moveTo(250, 670); g.lineTo(550, 670); g.lineTo(590, 1060); g.lineTo(210, 1060); g.closePath(); g.fill(); // apron
        g.strokeStyle = "rgba(120,100,70,0.35)"; g.lineWidth = 4; g.stroke(); g.fillStyle = "rgba(150,105,50,0.22)"; g.beginPath(); g.ellipse(455, 820, 34, 22, 0.4, 0, 7); g.fill(); // tea stain
        g.fillStyle = "rgba(255,255,255,0.5)"; g.fillRect(320, 720, 160, 6); g.strokeStyle = "rgba(120,100,70,0.3)"; g.setLineDash([9, 7]); g.lineWidth = 3; g.strokeRect(330, 760, 140, 110); g.setLineDash([]); } // apron pocket
      else { g.fillStyle = "#F1ECE2"; g.fillRect(380, 630, 40, 120); } } },
  // Perdana Menteri Gao: deep crimson court robe, gold mandarin square with an abstract crane, black belt with jade plaques, black winged official's cap.
  gao: { traits: { eye: "small", es: 0.9, gap: 44, browW: 8, browTilt: -4, nose: true, mw: 1.0, blush: 0.12, skin: "#EED5BC" }, torso: "#7A1F2B", shade: "rgba(40,8,12,0.25)", robe: true, hat: noHat,
    hat3d: { type: "official", col: "#1E1A22" },
    details(g, s, back) { if (!back) wrapCollar(g, "#E8DCC0", "#5A1A20"); sash(g, "#1E1A22", 640, 44);
      for (const x of [250, 330, 470, 550]) { g.fillStyle = "#3CB4A0"; g.fillRect(x - 16, 648, 32, 28); g.strokeStyle = "#E2B84A"; g.lineWidth = 3; g.strokeRect(x - 16, 648, 32, 28); }
      g.fillStyle = "#C8962E"; g.fillRect(300, 720, 200, 180); g.strokeStyle = "#F4D98A"; g.lineWidth = 8; g.strokeRect(312, 732, 176, 156); // mandarin square
      g.strokeStyle = "#F4EFE6"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(350, 850); g.quadraticCurveTo(400, 760, 452, 790); g.stroke(); // crane body + neck
      g.beginPath(); g.moveTo(370, 820); g.lineTo(330, 770); g.moveTo(400, 815); g.lineTo(430, 760); g.stroke(); g.fillStyle = "#C8302A"; g.beginPath(); g.arc(455, 786, 8, 0, 7); g.fill();
      g.strokeStyle = "rgba(226,184,74,0.45)"; g.lineWidth = 4; for (let y = 930; y < 1100; y += 40) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 800; x += 50) g.quadraticCurveTo(x + 25, y - 16, x + 50, y); g.stroke(); } } },
  // Kaisar: imperial yellow robe, blue collar, red-gold dragon roundels (abstract coils), crown with bead strings, dignified moustache.
  kaisar: { traits: { eye: "almond", es: 1.0, gap: 45, browW: 10, browTilt: 2, nose: true, mw: 1.0, skin: "#F0D8BF" }, torso: "#E9B32A", shade: "rgba(80,50,0,0.22)", robe: true, mustache: true, hat: noHat,
    hat3d: { type: "mianguan", col: "#1E1A22", gold: "#E2B84A", bead: "#C8302A" },
    details(g, s, back) { if (!back) wrapCollar(g, "#2E5A9A", "#1A3A6A"); g.fillStyle = "#2E5A9A"; g.fillRect(0, 430, 800, 18); sash(g, "#C8302A", 640, 46, "#7A1A16");
      const roundel = (x, y, r) => { g.fillStyle = "#F4D98A"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = "#C8302A"; g.lineWidth = 7; g.beginPath(); g.arc(x, y, r - 6, 0, 7); g.stroke();
        g.lineWidth = 8; g.lineCap = "round"; g.beginPath(); for (let a = 0; a < 9.5; a += 0.25) { const rr = (r - 16) * (1 - a / 12); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.stroke();
        g.fillStyle = "#2E5A9A"; g.beginPath(); g.arc(x + (r - 18) * 0.2, y - (r - 18) * 0.3, 7, 0, 7); g.fill(); };
      if (!back) { roundel(400, 790, 78); roundel(260, 940, 52); roundel(540, 940, 52); } else roundel(400, 800, 110);
      g.strokeStyle = "#2E5A9A"; g.lineWidth = 10; for (let y = 1010; y < 1100; y += 26) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 800; x += 40) g.lineTo(x + 20, y + (x / 40 % 2 ? -12 : 12)); g.stroke(); } } },
  // the masked archer on the gate roof (identity hidden on purpose): black hood and robe, dark sash, black mask over the eyes.
  archer: { traits: { eye: "round", es: 0.95, gap: 42, browW: 6, lash: true, mw: 0.85, skin: "#E8D2C0" }, torso: "#17141D", shade: "rgba(0,0,0,0.3)", robe: true, mask: true, hat: noHat,
    hat3d: { type: "hood", col: "#1B1822" },
    details(g, s, back) { sash(g, "#2A2430", 640, 40, "#000"); g.strokeStyle = "rgba(255,255,255,0.06)"; g.lineWidth = 5; for (let x = 60; x < 800; x += 90) { g.beginPath(); g.moveTo(x, 700); g.lineTo(x - 30, 1100); g.stroke(); } } },
};
