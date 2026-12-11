import type { Outcome, ResultColor } from "@/data/results";
import { seededRandom } from "@/lib/pattern";

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1350;

const COLOR_HSL: Record<ResultColor, string> = {
  "mystic-blue": "hsl(215, 100%, 62%)",
  "slime-green": "hsl(110, 75%, 50%)",
  "neon-purple": "hsl(285, 100%, 65%)",
  "rage-orange": "hsl(18, 100%, 55%)",
  "toxic-red": "hsl(355, 95%, 55%)",
};

const STICKERS = ["☠️", "💀", "💩", "🤬", "😈", "😡", "🫪"] as const;

const STAT_NAMES = [
  "🐛 BUG DENSITY",
  "🚨 PROD DANGER",
  "🤖 AI DEPENDENCY",
  "📋 COPY-PASTE",
  "😈 EGO",
] as const;

const HEADLINE_FONT = "Impact, 'Arial Black', sans-serif";
const BODY_FONT = "'Comic Sans MS', 'Fredoka', 'Arial Rounded MT Bold', sans-serif";

export interface CardStat {
  readonly name: string;
  readonly value: number;
}

/** Deterministic, joke "stats": same answers always give the same card. */
export function cardStats(outcome: Outcome, score: number, maxScore: number): CardStat[] {
  const rand = seededRandom(outcome.seed);
  const base = maxScore > 0 ? score / maxScore : 0.5;
  return STAT_NAMES.map((name) => ({
    name,
    value: Math.max(3, Math.min(100, Math.round(base * 60 + rand() * 45))),
  }));
}

export function rarityFor(outcome: Outcome): string {
  if (outcome.boss) return "👑 FINAL BOSS";
  if (outcome.secret) return "🫪 MYTHIC";
  if (outcome.drop) return "☠️ CURSED";
  if (outcome.result.color === "mystic-blue") return "🪄 LEGENDARY";
  if (outcome.result.color === "toxic-red") return "🔥 EPIC FAIL";
  return "💩 COMMON TRASH";
}

export interface ProfileCardInput {
  readonly name: string;
  readonly outcome: Outcome;
  readonly score: number;
  readonly maxScore: number;
  /** Selfie data URL, used as the avatar when present. */
  readonly avatar?: string | null;
  readonly site: string;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    } else {
      line = next;
    }
  }
  if (lines.length < maxLines && line) lines.push(line);
  if (lines.length === maxLines && lines.join(" ").length < text.length) {
    let last = lines[maxLines - 1];
    while (ctx.measureText(`${last}…`).width > maxWidth && last.length > 0) last = last.slice(0, -1);
    lines[maxLines - 1] = `${last}…`;
  }
  return lines;
}

/** Draw the shareable "Sh*tty Coder ID" card. */
export async function renderProfileCard(input: ProfileCardInput): Promise<HTMLCanvasElement> {
  const { outcome, score, maxScore } = input;
  const color = COLOR_HSL[outcome.result.color];
  const rand = seededRandom(outcome.seed ^ 0x5eed);

  const canvas = document.createElement("canvas");
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported");

  // Background + hazard stripes.
  ctx.fillStyle = "#0b0b0b";
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.strokeStyle = color;
  ctx.lineWidth = 36;
  for (let x = -CARD_HEIGHT; x < CARD_WIDTH; x += 110) {
    ctx.beginPath();
    ctx.moveTo(x, CARD_HEIGHT);
    ctx.lineTo(x + CARD_HEIGHT, 0);
    ctx.stroke();
  }
  ctx.restore();

  // Thick border with a hard offset shadow.
  ctx.fillStyle = "#000";
  ctx.fillRect(52, 52, CARD_WIDTH - 80, CARD_HEIGHT - 80);
  ctx.fillStyle = "#141414";
  ctx.fillRect(36, 36, CARD_WIDTH - 80, CARD_HEIGHT - 80);
  ctx.lineWidth = 14;
  ctx.strokeStyle = color;
  ctx.strokeRect(36, 36, CARD_WIDTH - 80, CARD_HEIGHT - 80);

  // Header strip.
  ctx.save();
  ctx.translate(CARD_WIDTH / 2, 120);
  ctx.rotate(-0.025);
  ctx.fillStyle = color;
  ctx.fillRect(-470, -50, 940, 100);
  ctx.fillStyle = "#000";
  ctx.font = `64px ${HEADLINE_FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("☠️ SH*TTY CODER ID ☠️", 0, 4);
  ctx.restore();

  // Avatar.
  const avatarY = 370;
  const radius = 170;
  ctx.save();
  ctx.beginPath();
  ctx.arc(CARD_WIDTH / 2, avatarY, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = "#222";
  ctx.fill();
  ctx.clip();
  let drewSelfie = false;
  if (input.avatar) {
    try {
      const img = await loadImage(input.avatar);
      // Crop the top of the selfie (above the text strip) to a square.
      const side = Math.min(img.width, img.height - 120);
      const sx = (img.width - side) / 2;
      ctx.drawImage(img, sx, 0, side, side, CARD_WIDTH / 2 - radius, avatarY - radius, radius * 2, radius * 2);
      drewSelfie = true;
    } catch {
      drewSelfie = false;
    }
  }
  if (!drewSelfie) {
    ctx.font = `210px ${BODY_FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(outcome.result.emoji, CARD_WIDTH / 2, avatarY + 12);
  }
  ctx.restore();
  ctx.lineWidth = 12;
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.arc(CARD_WIDTH / 2, avatarY, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Rarity sticker on the avatar.
  ctx.save();
  ctx.translate(CARD_WIDTH / 2 + 170, avatarY - 150);
  ctx.rotate(0.22);
  ctx.font = `36px ${HEADLINE_FONT}`;
  const rarity = rarityFor(outcome);
  const half = ctx.measureText(rarity).width / 2 + 24;
  ctx.fillStyle = "#ffe14d";
  ctx.fillRect(-half, -34, half * 2, 68);
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 6;
  ctx.strokeRect(-half, -34, half * 2, 68);
  ctx.fillStyle = "#000";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(rarity, 0, 3);
  ctx.restore();

  // Name, title, score.
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#fff";
  ctx.font = `bold 54px ${BODY_FONT}`;
  ctx.fillText(input.name.toUpperCase(), CARD_WIDTH / 2, 620);

  ctx.font = `72px ${HEADLINE_FONT}`;
  const title = outcome.result.title.toUpperCase();
  ctx.fillStyle = "#000";
  ctx.fillText(title, CARD_WIDTH / 2 + 5, 715, 960);
  ctx.fillStyle = color;
  ctx.fillText(title, CARD_WIDTH / 2, 710, 960);

  ctx.font = `bold 44px ${BODY_FONT}`;
  ctx.fillStyle = "#fff";
  ctx.fillText(
    outcome.boss ? `👑 ${score} / ${maxScore} · 100% COMPLETE 👑` : `💀 SCORE ${score} / ${maxScore} 💀`,
    CARD_WIDTH / 2,
    780,
    900,
  );

  // Stat bars.
  const stats = cardStats(outcome, score, maxScore);
  const barX = 440;
  const barW = 530;
  stats.forEach((stat, i) => {
    const y = 840 + i * 58;
    ctx.textAlign = "left";
    ctx.fillStyle = "#ddd";
    ctx.font = `bold 26px ${BODY_FONT}`;
    ctx.fillText(stat.name, 100, y + 30, barX - 115);
    ctx.fillStyle = "#2a2a2a";
    ctx.fillRect(barX, y + 6, barW, 32);
    ctx.fillStyle = stat.value > 80 ? "hsl(0, 100%, 55%)" : color;
    ctx.fillRect(barX, y + 6, (barW * stat.value) / 100, 32);
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 4;
    ctx.strokeRect(barX, y + 6, barW, 32);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "right";
    ctx.font = `28px ${HEADLINE_FONT}`;
    ctx.fillText(`${stat.value}%`, barX + barW - 10, y + 32);
  });

  // Roast (or cursed drop).
  ctx.textAlign = "center";
  ctx.font = `bold 27px ${BODY_FONT}`;
  const roastLines = wrapLines(ctx, `“${outcome.roast}”`, 900, outcome.drop ? 2 : 3);
  ctx.fillStyle = "#f5f5f5";
  roastLines.forEach((l, i) => ctx.fillText(l, CARD_WIDTH / 2, 1150 + i * 36));
  if (outcome.drop) {
    ctx.fillStyle = "hsl(0, 100%, 60%)";
    ctx.font = `bold 26px ${BODY_FONT}`;
    wrapLines(ctx, outcome.drop, 900, 1).forEach((l) => ctx.fillText(l, CARD_WIDTH / 2, 1150 + roastLines.length * 36));
  }

  // Footer: fake ID + barcode.
  const id = outcome.seed.toString(16).toUpperCase().padStart(8, "0");
  ctx.textAlign = "left";
  ctx.fillStyle = "#999";
  ctx.font = `24px ${HEADLINE_FONT}`;
  ctx.fillText(`DEV #${id} · ${outcome.pattern}`, 90, 1272);
  ctx.textAlign = "right";
  ctx.fillText(input.site, CARD_WIDTH - 90, 1272);
  let bx = 90;
  ctx.fillStyle = "#ccc";
  while (bx < CARD_WIDTH - 90) {
    const w = 2 + Math.floor(rand() * 6);
    ctx.fillRect(bx, 1282, w, 22);
    bx += w + 2 + Math.floor(rand() * 5);
  }

  // Scattered stickers.
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const spots = [
    [110, 260], [970, 260], [120, 520], [960, 560], [100, 770], [980, 770], [540, 1000],
  ] as const;
  spots.forEach(([x, y], i) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rand() * 2 - 1) * 0.6);
    ctx.globalAlpha = i === 6 ? 0.08 : 0.9;
    ctx.font = `${i === 6 ? 300 : 64 + rand() * 30}px ${BODY_FONT}`;
    ctx.fillText(STICKERS[i % STICKERS.length], 0, 0);
    ctx.restore();
  });

  return canvas;
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("toBlob failed"))), "image/png"),
  );
}
