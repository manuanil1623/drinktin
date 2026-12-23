import * as THREE from "three";
import { Beer } from "@/data/beers";
import { lerp } from "@/lib/rig";

export interface PaintedLabel {
  texture: THREE.CanvasTexture;
  lineRows: {
    top: number;
    descTop: number;
    descBottom: number;
    end: number;
  };
}

function mixHex(a: string, b: string, t: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const x = p(a);
  const y = p(b);
  return (
    "#" +
    x
      .map((v, i) =>
        Math.round(lerp(v, y[i], t))
          .toString(16)
          .padStart(2, "0")
      )
      .join("")
  );
}

const SPR_CACHE = new Map<string, HTMLCanvasElement>();

function getStickerSprite(kind: string, col?: string): HTMLCanvasElement {
  const key = `${kind}:${col ?? ""}`;
  const existing = SPR_CACHE.get(key);
  if (existing) return existing;

  const c = document.createElement("canvas");
  c.width = 200;
  c.height = 200;
  const g = c.getContext("2d")!;
  g.translate(100, 100);

  let s = 7;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };

  const ball = (x: number, y: number, r: number, color: string) => {
    const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
    gr.addColorStop(0, mixHex(color, "#ffffff", 0.45));
    gr.addColorStop(0.45, color);
    gr.addColorStop(1, mixHex(color, "#000000", 0.6));
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };

  const leaf = (x: number, y: number, len: number, a: number, color = "#5ea51f") => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    const gr = g.createLinearGradient(0, -len * 0.3, 0, len * 0.3);
    gr.addColorStop(0, mixHex(color, "#ffffff", 0.3));
    gr.addColorStop(1, mixHex(color, "#000000", 0.45));
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(-len, 0);
    g.quadraticCurveTo(0, -len * 0.62, len, 0);
    g.quadraticCurveTo(0, len * 0.62, -len, 0);
    g.fill();
    g.strokeStyle = mixHex(color, "#ffffff", 0.5);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-len, 0);
    g.lineTo(len * 0.85, 0);
    for (let i = -0.5; i < 0.6; i += 0.27) {
      g.moveTo(i * len, 0);
      g.lineTo(i * len + len * 0.2, -len * 0.16);
      g.moveTo(i * len, 0);
      g.lineTo(i * len + len * 0.2, len * 0.16);
    }
    g.stroke();
    g.restore();
  };

  const grainy = (r: number) => {
    for (let i = 0; i < 260; i++) {
      const a = rnd() * Math.PI * 2;
      const d = Math.sqrt(rnd()) * r;
      g.fillStyle = rnd() < 0.5 ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.14)";
      g.fillRect(Math.cos(a) * d, Math.sin(a) * d, 2, 2);
    }
  };

  if (kind === "hop") {
    for (let row = 6; row >= 0; row--) {
      const y = -60 + row * 22;
      const n = row === 0 || row === 6 ? 1 : row === 1 || row === 5 ? 2 : 3;
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * 36;
        g.save();
        g.translate(x, y);
        const gr = g.createLinearGradient(0, -24, 0, 30);
        gr.addColorStop(0, "#c9e55a");
        gr.addColorStop(1, "#4c8416");
        g.fillStyle = gr;
        g.strokeStyle = "#3d6a10";
        g.beginPath();
        g.moveTo(-24, -14);
        g.quadraticCurveTo(0, -30, 24, -14);
        g.quadraticCurveTo(18, 18, 0, 32);
        g.quadraticCurveTo(-18, 18, -24, -14);
        g.fill();
        g.stroke();
        g.restore();
      }
    }
  } else if (kind === "leaf") {
    leaf(0, 0, 92, -0.4);
  } else if (kind === "salt") {
    g.beginPath();
    [
      [-60, 10],
      [-35, -48],
      [20, -62],
      [62, -15],
      [45, 45],
      [-20, 58],
    ].forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
    g.fillStyle = "#d98f7c";
    g.fill();
    g.save();
    g.clip();
    const cols = ["#f6c8ba99", "#a8584a88", "#ffffff66", "#e9a18f"];
    for (let i = 0; i < 14; i++) {
      g.fillStyle = cols[i % 4];
      g.beginPath();
      g.moveTo(rnd() * 140 - 70, rnd() * 140 - 70);
      g.lineTo(rnd() * 140 - 70, rnd() * 140 - 70);
      g.lineTo(rnd() * 140 - 70, rnd() * 140 - 70);
      g.fill();
    }
    g.restore();
  } else if (kind === "bean") {
    g.rotate(-0.5);
    g.scale(1, 1.35);
    ball(0, 0, 56, "#5a2c16");
    g.strokeStyle = "#1e0c04";
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(0, -52);
    g.bezierCurveTo(30, -20, -30, 20, 0, 52);
    g.stroke();
  } else if (kind === "mango") {
    g.rotate(-0.6);
    g.scale(1, 1.25);
    ball(0, 0, 66, col || "#d9541e");
    const gr = g.createRadialGradient(10, 30, 5, 10, 30, 70);
    gr.addColorStop(0, "#ffc22ecc");
    gr.addColorStop(1, "#ffc22e00");
    g.fillStyle = gr;
    g.beginPath();
    g.arc(0, 0, 66, 0, Math.PI * 2);
    g.fill();
  } else if (kind === "kokum") {
    ball(0, 12, 72, col || "#35101c");
    g.fillStyle = "#5d5a1c";
    for (let i = 0; i < 5; i++) {
      g.save();
      g.translate(0, -54);
      g.rotate(-1.3 + i * 0.65);
      g.beginPath();
      g.ellipse(0, -6, 9, 20, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    g.fillRect(-4, -84, 8, 26);
  } else {
    ball(0, 4, 76, col || "#8a9a24");
    grainy(70);
    g.fillStyle = "#4a3a10";
    g.beginPath();
    g.arc(2, -64, 7, 0, Math.PI * 2);
    g.fill();
  }

  SPR_CACHE.set(key, c);
  return c;
}

function drawBackPanelAt(
  ctx: CanvasRenderingContext2D,
  beer: Beer,
  centerX: number,
  w: number,
  h: number
): PaintedLabel["lineRows"] {
  const panelW = w * 0.34;
  const x0 = centerX - panelW * 0.5;
  const ink =
    beer.id === "golden-hour"
      ? "#241a08"
      : beer.id === "haze"
      ? "#2a0a12"
      : beer.colors.labelInk;

  ctx.save();
  ctx.fillStyle = beer.colors.can;
  ctx.fillRect(centerX - 340, 60, 680, 1190);

  ctx.fillStyle = ink;
  ctx.textAlign = "center";

  ctx.font = '900 104px "Big Shoulders Display", Impact, sans-serif';
  ctx.fillText("DRINKTIN", centerX, 180);
  ctx.font = '800 34px "Big Shoulders Display", Impact, sans-serif';
  ctx.fillText("BREWED & CANNED IN BENGALURU", centerX, 250);

  const descTopY = 390;
  ctx.textAlign = "left";
  const maxLineW = panelW - 84;
  const words = beer.description.split(" ");
  const lines: string[] = [];
  ctx.font = 'italic 54px "Instrument Serif", Georgia, serif';
  let cur = "";
  for (const word of words) {
    const test = cur ? `${cur} ${word}` : word;
    if (ctx.measureText(test).width > maxLineW && cur) {
      lines.push(cur);
      cur = word;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);

  let y = descTopY;
  const step = Math.min(68, 390 / Math.max(1, lines.length));
  lines.forEach((line, idx) => {
    const lx = x0 + 42;
    if (idx === 0) {
      const m = beer.marks[0].phrase;
      const pos = line.indexOf(m);
      if (pos >= 0) {
        const before = line.slice(0, pos);
        const after = line.slice(pos + m.length);
        const wBefore = ctx.measureText(before).width;
        ctx.fillStyle = ink;
        ctx.fillText(before, lx, y);

        ctx.font = '800 44px "Big Shoulders Display", sans-serif';
        const mw = ctx.measureText(m.toUpperCase()).width + 18;
        ctx.fillStyle = ink;
        ctx.fillRect(lx + wBefore - 4, y - 40, mw, 48);
        ctx.fillStyle = beer.colors.can;
        ctx.fillText(m.toUpperCase(), lx + wBefore + 5, y);

        ctx.font = 'italic 54px "Instrument Serif", Georgia, serif';
        ctx.fillStyle = ink;
        ctx.fillText(after, lx + wBefore + mw + 4, y);
      } else {
        ctx.fillText(line, lx, y);
      }
    } else {
      ctx.fillStyle = ink;
      ctx.fillText(line, lx, y);
    }
    y += step;
  });

  const descBottomY = y - step * 0.4;

  const specs = [
    ["ABV", beer.abv],
    ["IBU", String(beer.ibu)],
    ["SERVE", `${beer.serveTemp}°C`],
  ];
  ctx.font = '800 44px "Big Shoulders Display", Impact, sans-serif';
  specs.forEach(([k, v], i) => {
    const ry = 850 + i * 70;
    ctx.fillStyle = ink;
    ctx.fillRect(centerX - 290, ry - 52, 580, 3);
    ctx.textAlign = "left";
    ctx.fillText(k, centerX - 290, ry);
    ctx.textAlign = "right";
    ctx.fillText(v, centerX + 290, ry);
  });

  // Barcode
  ctx.fillStyle = "#f4eee2";
  ctx.fillRect(centerX - 190, 1070, 380, 150);
  ctx.fillStyle = "#111";
  let bx = centerX - 170;
  let bSeed = 5;
  const brnd = () => {
    bSeed = (bSeed * 16807) % 2147483647;
    return bSeed / 2147483647;
  };
  while (bx < centerX + 170) {
    const bw = 3 + ((brnd() * 9) | 0);
    ctx.fillRect(bx, 1085, bw, 120);
    bx += bw + 4 + ((brnd() * 6) | 0);
  }

  ctx.restore();

  return {
    top: 1 - 120 / h,
    descTop: 1 - (descTopY - 35) / h,
    descBottom: 1 - descBottomY / h,
    end: 1 - 960 / h,
  };
}

export function paintBeerLabel(beer: Beer, isMobile: boolean): PaintedLabel {
  const scale = isMobile ? 0.62 : 1;
  const w = Math.round(2048 * scale);
  const h = Math.round(1316 * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d")!;

  g.save();
  g.scale(scale, scale);

  const TW = 2048;
  const TH = 1316;

  let seed = 11 + beer.num.charCodeAt(1) * 97;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  // Base field
  g.fillStyle = beer.colors.can;
  g.fillRect(0, 0, TW, TH);

  // Sunburst rays for Ember & Golden Hour
  if (beer.id === "ember" || beer.id === "golden-hour") {
    g.fillStyle = beer.id === "ember" ? "#e8601c66" : "#fff0a077";
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      g.beginPath();
      g.moveTo(1024, 840);
      g.lineTo(1024 + Math.cos(a) * 1800, 840 + Math.sin(a) * 1800);
      g.lineTo(1024 + Math.cos(a + 0.07) * 1800, 840 + Math.sin(a + 0.07) * 1800);
      g.fill();
    }
  }

  const band = (y: number, col: string, amp: number, n: number) => {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(0, TH);
    for (let x = 0; x <= TW; x += 8) {
      g.lineTo(x, y + Math.sin((x / TW) * Math.PI * 2 * n) * amp);
    }
    g.lineTo(TW, TH);
    g.fill();
  };

  if (beer.id === "ember") {
    const flames: Array<[string, number, number]> = [
      ["#f5a41c", 1030, 0],
      ["#9e1208", 1150, 32],
    ];
    flames.forEach(([col, y, off]) => {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(0, TH);
      for (let i = 0; i <= 32; i++) {
        const x = i * 64 + off;
        g.lineTo(x - 32, y + 60);
        g.lineTo(x, y - 70 - (i % 2) * 60);
      }
      g.lineTo(TW, TH);
      g.fill();
    });
  } else if (beer.id === "tide") {
    for (let y = 600; y < 1100; y += 36) {
      for (let x = 0; x < TW; x += 32) {
        g.fillStyle = "#ffffff28";
        g.beginPath();
        g.arc(x + (y % 72 ? 16 : 0), y, 4, 0, Math.PI * 2);
        g.fill();
      }
    }
    band(1050, "#e9f0f6", 26, 8);
    band(1105, "#1147b8", 26, 8);
    band(1140, "#e9f0f6", 26, 8);
    band(1190, "#082a78", 26, 8);
  } else if (beer.id === "nightjar") {
    g.strokeStyle = "#d9ab4533";
    g.lineWidth = 3;
    for (let r = 300; r < 1100; r += 46) {
      g.beginPath();
      g.arc(1024, 830, r, 0, Math.PI * 2);
      g.stroke();
    }
    g.fillStyle = "#d9ab45";
    for (let i = 0; i < 260; i++) {
      g.beginPath();
      g.arc(rnd() * TW, rnd() * TH, rnd() * 3 + 1, 0, Math.PI * 2);
      g.fill();
    }
  } else if (beer.id === "golden-hour") {
    for (let y = 1080; y < TH; y += 48) {
      g.fillStyle = "#d2601a";
      g.fillRect(0, y, TW, 20);
    }
  } else if (beer.id === "haze") {
    g.fillStyle = "#d8246a";
    for (let y = 940; y < TH; y += 34) {
      for (let x = 0; x < TW; x += 32) {
        g.beginPath();
        g.arc(x + (y % 68 ? 16 : 0), y, 3 + (y - 940) / 40, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.beginPath();
    g.ellipse(850, 790, 190, 260, -0.4, 0, Math.PI * 2);
    g.fill();
  } else {
    g.strokeStyle = "#d2489a66";
    g.lineWidth = 7;
    for (let r = 290; r < 900; r += 44) {
      g.beginPath();
      g.arc(1024, 850, r, 0, Math.PI * 2);
      g.stroke();
    }
    band(1140, "#e27ab5", 24, 6);
    band(1190, "#3c0344", 24, 6);
  }

  // Circular Badge
  const discMap: Record<string, string> = {
    ember: "#eee0c4",
    tide: "#8cc3ee",
    nightjar: "#d9ab45",
    "golden-hour": "#f1e7c8",
    haze: "#f2b705",
    kokum: "#e04a9b",
  };
  const disc = discMap[beer.id] ?? "#eee0c4";
  g.fillStyle = disc;
  g.beginPath();
  g.arc(1024, 850, 258, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = beer.id === "nightjar" ? "#14100c" : beer.colors.can;
  g.lineWidth = 6;
  g.beginPath();
  g.arc(1024, 850, 232, 0, Math.PI * 2);
  g.stroke();

  const put = (k: string, x: number, y: number, s: number, a = 0, col?: string) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.drawImage(getStickerSprite(k, col), -s / 2, -s / 2, s, s);
    g.restore();
  };

  if (beer.id === "nightjar") {
    // Nightjar bird silhouette + coffee beans
    g.fillStyle = "#14100c";
    g.beginPath();
    g.moveTo(850, 780);
    g.quadraticCurveTo(960, 830, 1050, 840);
    g.lineTo(1190, 790);
    g.quadraticCurveTo(1170, 850, 1090, 872);
    g.quadraticCurveTo(1060, 960, 940, 1030);
    g.lineTo(1000, 890);
    g.quadraticCurveTo(900, 860, 850, 780);
    g.fill();
    [
      [880, 1140],
      [1010, 1180],
      [1150, 1120],
      [1230, 1190],
    ].forEach(([bx, by]) => put("bean", bx, by, 110, rnd()));
  } else if (beer.id === "ember") {
    put("hop", 1020, 840, 360);
    put("leaf", 1150, 870, 170);
    put("salt", 880, 1010, 190);
  } else if (beer.id === "tide") {
    g.fillStyle = "#f6e3a6";
    g.beginPath();
    g.arc(1130, 720, 60, 0, Math.PI * 2);
    g.fill();
    put("citrus", 1010, 880, 330, 0, "#8a9a24");
  } else if (beer.id === "golden-hour") {
    g.strokeStyle = "#8a6a20";
    g.lineWidth = 7;
    for (let i = -2; i < 3; i++) {
      g.beginPath();
      g.moveTo(1024 + i * 30, 1040);
      g.quadraticCurveTo(1024 + i * 50, 850, 1024 + i * 85, 700 + Math.abs(i) * 30);
      g.stroke();
      for (let j = 0; j < 6; j++) {
        g.fillStyle = "#b89030";
        g.beginPath();
        g.ellipse(
          1024 + i * (52 + j * 6) + (j % 2 ? 12 : -12),
          700 + j * 30 + Math.abs(i) * 30,
          9,
          22,
          j % 2 ? 0.5 : -0.5,
          0,
          Math.PI * 2
        );
        g.fill();
      }
    }
    put("hop", 1130, 990, 150);
  } else if (beer.id === "haze") {
    put("mango", 1020, 850, 340);
    put("leaf", 900, 990, 190, 0.7);
    put("leaf", 1160, 940, 150, -0.5);
  } else {
    put("kokum", 1050, 830, 300);
    put("kokum", 920, 990, 240, -0.3);
    put("leaf", 990, 660, 160, 1);
    put("leaf", 1100, 650, 140, -0.6);
    put("salt", 1190, 1030, 90);
  }

  // Gold sparkles
  g.fillStyle = "#f6d35a";
  for (let i = 0; i < 22; i++) {
    const x = 780 + rnd() * 500;
    const y = 490 + rnd() * 130;
    const r = 4 + rnd() * 8;
    g.beginPath();
    g.moveTo(x, y - r * 2);
    g.lineTo(x + r * 0.5, y);
    g.lineTo(x, y + r * 2);
    g.lineTo(x - r * 0.5, y);
    g.fill();
  }

  // Title & flanking rules
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  const top = beer.colors.labelInk;
  g.fillStyle = top;
  g.font = '800 58px "Big Shoulders Display", Impact, sans-serif';
  g.fillText("DRINKTIN", 1024, 190);
  g.fillRect(744, 168, 70, 6);
  g.fillRect(1234, 168, 70, 6);

  const lines = beer.name === "Golden Hour" ? ["GOLDEN", "HOUR"] : [beer.name.toUpperCase()];
  lines.forEach((t, i) => {
    const y = lines.length > 1 ? 345 + i * 150 : 390;
    let sz = lines.length > 1 ? 180 : 270;
    g.font = `900 ${sz}px "Big Shoulders Display", Impact, sans-serif`;
    const mw = g.measureText(t).width;
    if (mw > 560) {
      sz = Math.floor((sz * 560) / mw);
      g.font = `900 ${sz}px "Big Shoulders Display", Impact, sans-serif`;
    }
    g.fillStyle = beer.id === "golden-hour" ? "#e06a10" : "#00000066";
    g.fillText(t, 1036, y + 12);
    g.fillStyle = top;
    g.fillText(t, 1024, y);
  });

  // Back panel drawn twice at seam
  drawBackPanelAt(g, beer, 0, TW, TH);
  const lineRows = drawBackPanelAt(g, beer, TW, TW, TH);

  // Fine print grain
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = i % 2 ? "#ffffff12" : "#00000012";
    g.fillRect(rnd() * TW, rnd() * TH, 2, 2);
  }

  g.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 8;
  texture.needsUpdate = true;

  return { texture, lineRows };
}
