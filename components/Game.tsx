"use client";
import { useRef, useEffect, useState, useCallback } from "react";

// ============================================================ TYPES
interface HeroCol { suit: string; suit2: string; trim: string; skin: string; hair: string; acc: string; }
interface HeroFeat { cape?: string; sword?: boolean; spiky?: boolean; ponytail?: boolean; horn?: string; horns?: string; wings?: string; firewings?: string; tail?: boolean; fins?: string; glide?: boolean; big?: boolean; emblem?: string; }
interface HeroSp { name: string; cost: number; kind: string; dmg: number; shape: string; color: string; pierce?: number; speed?: number; homing?: boolean; }
interface Hero { id: string; name: string; role: string; hp: number; speed: number; jump: number; power: number; col: HeroCol; feat: HeroFeat; sp: HeroSp; desc: string; }
interface Enemy { x: number; y: number; vx: number; vy: number; w: number; h: number; hp: number; maxhp: number; dmg: number; score: number; spd: number; type: string; dir: number; onGround: boolean; hitT: number; flash: number; t: number; dead: boolean; baseY?: number; }
interface Crystal { x: number; y: number; t: number; got: boolean; vy?: number; }
interface Projectile { x: number; y: number; vx: number; vy: number; w: number; h: number; owner: string; life: number; dmg: number; color: string; shape: string; pierce?: number; hit: Set<object>; t: number; homing?: boolean; explode?: boolean; }
interface Particle { x: number; y: number; vx: number; vy: number; life: number; col: string; g?: number; sz: number; }
interface FloatText { x: number; y: number; txt: string; col: string; life: number; sz: number; ring?: number; }
interface Boss { x: number; y: number; vx: number; vy: number; w: number; h: number; hp: number; maxhp: number; dir: number; onGround: boolean; state: string; timer: number; phase: number; attackCD: number; hitT: number; flash: number; t: number; jump: number; dead: boolean; }
interface Tile2D { [r: number]: number[] }
interface Level { cols: number; tiles: Tile2D; ents: { enemies: Enemy[]; crystals: Crystal[]; boss?: { x: number; y: number }; plats: unknown[] }; goalX: number | null; theme: number; time: number; boss: boolean; pixW: number; groundTop?: number; }
type ScreenName = "title" | "select" | "pause" | "win" | "lose" | "none";

// ============================================================ HEROES  (visual bible: 01_identity + 04_visual_bible)
const HEROES: Hero[] = [
  { id:"paladin", name:"Paladin", role:"Team Leader", hp:110, speed:104, jump:420, power:18,
    // Black-silver armor with blue highlights, gold trim — knightly tactical silhouette
    col:{ suit:"#22375c", suit2:"#111827", trim:"#ffd23f", skin:"#e7b48a", hair:"#5b3a1f", acc:"#60a5fa" },
    feat:{ cape:"#c81d1d", sword:true, emblem:"shield" },
    sp:{ name:"Compass Slash", cost:30, kind:"arc", dmg:30, shape:"orb", color:"#ffe87a" },
    desc:"Superior reflexes & celestial access. Powerful short-range energy slash." },

  { id:"voltage", name:"Voltage", role:"Speedster", hp:84, speed:138, jump:445, power:12,
    // Blue-yellow spandex with lightning bolt, spiky black hair, electric energy
    col:{ suit:"#1f5fcc", suit2:"#123e9c", trim:"#ffe93f", skin:"#e7b48a", hair:"#101018", acc:"#ffe93f" },
    feat:{ spiky:true, emblem:"bolt" },
    sp:{ name:"Split Bolt", cost:16, kind:"bolt", dmg:16, shape:"bolt", color:"#fff36a", pierce:2, speed:340 },
    desc:"Electrically fast. Cheap piercing lightning bolt. Extra-fast sprint." },

  { id:"astral", name:"Lady Astral", role:"Cosmic Fighter", hp:96, speed:108, jump:410, power:16,
    // White-silver-pink neon armor, pink-purple hair with long ponytail, glowing horn
    col:{ suit:"#eef0ff", suit2:"#c0c4e8", trim:"#ff6ec7", skin:"#f0c9b0", hair:"#c046d6", acc:"#ff8fe0" },
    feat:{ cape:"#9b5cff", horn:"#ff8fe0", ponytail:true, emblem:"star" },
    sp:{ name:"Astral Ray", cost:28, kind:"beam", dmg:14, shape:"beam", color:"#ff8fe0", pierce:9, speed:380 },
    desc:"Cosmic princess with double jump & hover. Piercing beam hits entire rows." },

  { id:"dragon", name:"Dragon Fighter", role:"Heavy Brawler", hp:120, speed:92, jump:400, power:26,
    // Green skin, blue hair, red horns — orange kung-fu armor with jade (teal) accents
    col:{ suit:"#e07a20", suit2:"#b05510", trim:"#2bd6a8", skin:"#2fa048", hair:"#2b6cff", acc:"#d23b3b" },
    feat:{ horns:"#d23b3b", tail:true, emblem:"scale" },
    sp:{ name:"Dragon Breath", cost:34, kind:"breath", dmg:11, shape:"flame", color:"#ff8a1a" },
    desc:"Humanoid dragon & kung-fu master. Short-range fire breath crushes groups." },

  { id:"mariposa", name:"Mariposa", role:"Agile Fairy", hp:88, speed:112, jump:390, power:14,
    // Short red dress, wavy blonde hair, green gloves/boots, cyan butterfly wings
    col:{ suit:"#e83030", suit2:"#aa1828", trim:"#2bbf4a", skin:"#f3c79f", hair:"#ffd86b", acc:"#36d6e0" },
    feat:{ wings:"#5fd8e6", glide:true, emblem:"fly" },
    sp:{ name:"Fairy Dust", cost:24, kind:"spark", dmg:18, shape:"star", color:"#9af0ff", homing:true, speed:170 },
    desc:"Fairy with wings: double jump + soft glide. Homing fairy-dust magic." },

  { id:"gigantic", name:"Gigantic", role:"Tank Giant", hp:150, speed:80, jump:380, power:30,
    // Muscular giant — green-red tank top, jeans feel, gold belt
    col:{ suit:"#27a844", suit2:"#c43030", trim:"#ffd23f", skin:"#d89060", hair:"#3a2a18", acc:"#2b4a8f" },
    feat:{ big:true, emblem:"fist" },
    sp:{ name:"Earthquake", cost:40, kind:"pound", dmg:34, shape:"orb", color:"#ffd23f" },
    desc:"Kind giant, powerful and resilient. Ground pound sends shockwaves everywhere." },

  { id:"tsunami", name:"Tsunami", role:"Water Master", hp:98, speed:110, jump:405, power:16,
    // Cyan skin, blue wavy hair, dark cyan swimwear with shell accents, gills/fins
    col:{ suit:"#0c5e82", suit2:"#083850", trim:"#7fe0ff", skin:"#5acce0", hair:"#2055cc", acc:"#bff3ff" },
    feat:{ fins:"#9be8ff", emblem:"wave" },
    sp:{ name:"Giant Wave", cost:30, kind:"wave", dmg:22, shape:"wave", color:"#5fd0ff", speed:200 },
    desc:"Mermaid from the Sub-Aquatic Republic. Wide wave sweeps everything in its path." },

  { id:"phoenix", name:"Capt. Phoenix", role:"Fire & Rebirth", hp:100, speed:106, jump:405, power:18,
    // Orange-gold fire wings, red-orange suit — rises from the ashes once
    col:{ suit:"#e06010", suit2:"#a81818", trim:"#ffd23f", skin:"#e7b48a", hair:"#cc3010", acc:"#ffce4a" },
    feat:{ firewings:"#ff8a1a", glide:true, emblem:"flame" },
    sp:{ name:"Fireball", cost:28, kind:"fireball", dmg:24, shape:"fireball", color:"#ff7a1a", speed:240 },
    desc:"Fire control + rebirth: revives once! Exploding fireball." },
];

// ============================================================ THEMES / STAGES
const THEMES = [
  { sky:["#7ec8f0","#a9e0f5","#cdeeff"], hill1:"#5aa66a", hill2:"#3f7d52", grass:"#5dcc5d", grassD:"#2e8b3a", dirt:"#8a5a32", dirtD:"#5e3b1f", sun:"#fff4b0", name:"Emerald Valley" },
  { sky:["#ff9a5a","#ffb56b","#ffd28a"], hill1:"#a8643c", hill2:"#7d472a", grass:"#d99a4a", grassD:"#a86a2a", dirt:"#9a5a2a", dirtD:"#6a3a18", sun:"#fff0c0", name:"Sunset Dunes" },
  { sky:["#241a40","#3a2360","#5a2a6a"], hill1:"#3a2150", hill2:"#26143a", grass:"#6a3a8a", grassD:"#3a1f4a", dirt:"#3a2440", dirtD:"#241430", sun:"#ffe27a", name:"Obsidian Lair" },
];
const STAGES = [
  { theme:0, len:120, time:95,  boss:false },
  { theme:1, len:130, time:95,  boss:false },
  { theme:2, len:44,  time:120, boss:true  },
];

// ============================================================ PRNG
function mulberry32(a: number) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ============================================================ COMIC DRAW HELPERS
type Ctx = CanvasRenderingContext2D;

/** Fill current path then stroke with black outline */
function cFill(g: Ctx, color: string, lw = 1.5) {
  g.fillStyle = color; g.fill();
  g.strokeStyle = "#111"; g.lineWidth = lw; g.stroke();
}

// ---- per-hero costume overlay (called after base body is drawn) ----
function drawCostumeDetails(
  g: Ctx, heroId: string, col: HeroCol,
  bodyTop: number, bw: number, bh: number, bob: number, t: number
) {
  switch (heroId) {
    case "paladin": {
      // Tactical shoulder pads
      for (const s of [-1, 1]) {
        g.beginPath();
        g.roundRect(s > 0 ? bw/2-1 : -bw/2-3.5, bodyTop+1.5+bob, 4.5, 5.5, 1.5);
        cFill(g, col.suit2, 0.9);
      }
      // Vertical chest armor panel line
      g.strokeStyle = col.suit2; g.lineWidth = 0.8;
      g.beginPath(); g.moveTo(0, bodyTop+2+bob); g.lineTo(0, bodyTop+bh-5+bob); g.stroke();
      // Diagonal highlight (metal sheen on left side)
      g.strokeStyle = "rgba(140,180,255,0.4)"; g.lineWidth = 0.6;
      g.beginPath(); g.moveTo(-bw/2+2, bodyTop+2+bob); g.lineTo(-bw/2+2, bodyTop+bh-4+bob); g.stroke();
      break;
    }
    case "voltage": {
      // Lightning bolt stripe across chest
      g.beginPath();
      g.moveTo(1.5, bodyTop+2.5+bob);
      g.lineTo(-2,  bodyTop+bh*0.40+bob);
      g.lineTo(0.5, bodyTop+bh*0.40+bob);
      g.lineTo(-2,  bodyTop+bh-5+bob);
      g.strokeStyle = col.trim; g.lineWidth = 1.8; g.lineJoin = "round"; g.stroke();
      // Electricity crackle sparks on body edges (animated)
      const ph = Math.floor(t * 10) % 3;
      if (ph < 2) {
        g.save(); g.globalAlpha = 0.65; g.strokeStyle = col.trim; g.lineWidth = 0.9;
        for (const [px, py, dx] of [
          [-bw/2-2, bodyTop+4+bob,  -1.5],
          [ bw/2+2, bodyTop+8+bob,   1.5],
          [-bw/2-1, bodyTop+10+bob, -1.5],
        ] as [number,number,number][]) {
          g.beginPath(); g.moveTo(px,py); g.lineTo(px+dx, py-2); g.stroke();
        }
        g.restore();
      }
      break;
    }
    case "astral": {
      // Orbiting cosmic sparkles around body
      g.save(); g.globalAlpha = 0.55;
      for (let i = 0; i < 3; i++) {
        const a = t * 2.2 + i * Math.PI * 2 / 3;
        const rx = Math.cos(a) * 6, ry = Math.sin(a) * 3.5;
        g.fillStyle = col.acc;
        g.beginPath(); g.arc(rx, bodyTop+bh*0.35+bob+ry, 1.1, 0, Math.PI*2); g.fill();
      }
      g.restore();
      // V-neck gem neckline
      g.strokeStyle = col.trim; g.lineWidth = 0.8;
      g.beginPath(); g.moveTo(0,bodyTop+1.5+bob); g.lineTo(-3,bodyTop+5+bob); g.moveTo(0,bodyTop+1.5+bob); g.lineTo(3,bodyTop+5+bob); g.stroke();
      break;
    }
    case "dragon": {
      // Kung-fu gi lapels (V-collar showing inner cloth)
      g.beginPath();
      g.moveTo(-1, bodyTop+1.5+bob); g.lineTo(-bw/2+1.5, bodyTop+5.5+bob);
      g.lineTo(-bw/2+1.5, bodyTop+bh*0.52+bob); g.lineTo(-1, bodyTop+bh*0.36+bob); g.closePath();
      g.fillStyle = col.suit2; g.fill();
      g.beginPath();
      g.moveTo(1, bodyTop+1.5+bob); g.lineTo(bw/2-1.5, bodyTop+5.5+bob);
      g.lineTo(bw/2-1.5, bodyTop+bh*0.52+bob); g.lineTo(1, bodyTop+bh*0.36+bob); g.closePath();
      g.fillStyle = col.suit2; g.fill();
      // Jade sash
      g.beginPath(); g.roundRect(-bw/2+1, bodyTop+bh*0.52+bob, bw-2, 3, 1);
      g.fillStyle = col.trim; g.fill();
      g.strokeStyle = "#0a2010"; g.lineWidth = 0.6; g.stroke();
      break;
    }
    case "mariposa": {
      // Flared dress hem — widens below the body base
      g.beginPath();
      g.moveTo(-bw/2-0.5, bodyTop+bh-2+bob);
      g.bezierCurveTo(-bw/2-4, bodyTop+bh+2+bob, -bw/2-6, bodyTop+bh+6+bob, -bw/2-3, bodyTop+bh+7+bob);
      g.lineTo(bw/2+3, bodyTop+bh+7+bob);
      g.bezierCurveTo(bw/2+6, bodyTop+bh+6+bob, bw/2+4, bodyTop+bh+2+bob, bw/2+0.5, bodyTop+bh-2+bob);
      g.closePath(); cFill(g, col.suit, 1.2);
      // Trim on dress bottom
      g.beginPath(); g.roundRect(-bw/2-3, bodyTop+bh+6+bob, bw+6, 2.5, 1);
      cFill(g, col.trim, 0.8);
      break;
    }
    case "gigantic": {
      // Muscle definition — pectoral curve lines
      g.strokeStyle = "rgba(0,0,0,0.2)"; g.lineWidth = 0.9;
      g.beginPath(); g.moveTo(-bw/2+2, bodyTop+3.5+bob); g.quadraticCurveTo(-1, bodyTop+8+bob, -bw/2+2, bodyTop+bh*0.55+bob); g.stroke();
      g.beginPath(); g.moveTo( bw/2-2, bodyTop+3.5+bob); g.quadraticCurveTo( 1, bodyTop+8+bob,  bw/2-2, bodyTop+bh*0.55+bob); g.stroke();
      // Wide neck indication
      g.beginPath(); g.roundRect(-3, bodyTop+bob, 6, 2.5, 1.5);
      g.fillStyle = col.skin; g.fill();
      break;
    }
    case "tsunami": {
      // Scale / wave arc pattern on suit
      g.save(); g.globalAlpha = 0.28;
      g.strokeStyle = col.trim; g.lineWidth = 0.7;
      for (let sy = bodyTop+3; sy < bodyTop+bh-2; sy += 3.5) {
        const xOff = (Math.round((sy - bodyTop) / 3.5) % 2) * 2;
        for (let sx = -bw/2+2+xOff; sx < bw/2-2; sx += 4) {
          g.beginPath(); g.arc(sx, sy+bob, 1.6, Math.PI, 0); g.stroke();
        }
      }
      g.restore();
      break;
    }
    case "phoenix": {
      // Flame detail emanating from body edges
      g.save(); g.globalAlpha = 0.4;
      const flk = Math.sin(t*12)*0.5+0.5;
      g.shadowColor = col.suit; g.shadowBlur = 5+flk*4;
      g.strokeStyle = col.trim; g.lineWidth = 0.9;
      for (const [px, py, dx] of [
        [-bw/2+3, bodyTop+bh-3+bob, -1],
        [ bw/2-3, bodyTop+bh-3+bob,  1],
        [0,       bodyTop+2+bob,      0],
      ] as [number,number,number][]) {
        g.beginPath(); g.moveTo(px, py);
        g.quadraticCurveTo(px+dx*2, py-2-flk*2, px+dx, py-4-flk*3); g.stroke();
      }
      g.restore();
      break;
    }
  }
}

// ---- emblem on chest ----
function drawComicEmblem(g: Ctx, type: string|undefined, x: number, y: number, c1: string, c2: string) {
  g.save(); g.translate(x, y); g.fillStyle = c1; g.strokeStyle = "#111"; g.lineWidth = 0.8;
  switch (type) {
    case "bolt":
      g.beginPath(); g.moveTo(0,-4); g.lineTo(2.5,-0.5); g.lineTo(0.5,-0.5); g.lineTo(2.5,4); g.lineTo(-2.5,-0.5); g.lineTo(0,-0.5); g.closePath(); g.fill(); g.stroke(); break;
    case "star":
      g.beginPath();
      for (let i=0;i<10;i++){const rr=i%2?1.5:3.5;const a=-Math.PI/2+i*Math.PI/5;(i?g.lineTo:g.moveTo).call(g,Math.cos(a)*rr,Math.sin(a)*rr);}
      g.closePath(); g.fill(); g.stroke(); break;
    case "shield":
      g.beginPath(); g.moveTo(-3,-3.5); g.lineTo(3,-3.5); g.lineTo(3,0.5); g.lineTo(0,4); g.lineTo(-3,0.5); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle=c2; g.lineWidth=0.6; g.beginPath(); g.moveTo(0,-3.5); g.lineTo(0,4); g.moveTo(-3,-1); g.lineTo(3,-1); g.stroke(); break;
    case "fist":
      g.beginPath(); g.roundRect(-3.5,-2.5,7,5.5,1.5); g.fill(); g.stroke();
      g.fillStyle=c2; g.fillRect(-3.5,-2.5,7,1.5); break;
    case "wave":
      g.strokeStyle=c1; g.lineWidth=1.8; g.beginPath(); g.moveTo(-3,1); g.quadraticCurveTo(-1.5,-2,0,1); g.quadraticCurveTo(1.5,4,3,1); g.stroke(); break;
    case "flame":
      g.beginPath(); g.moveTo(0,3.5); g.quadraticCurveTo(-3.5,0,0,-3.5); g.quadraticCurveTo(3.5,0,0,3.5); g.fill(); g.stroke();
      g.fillStyle=c2; g.beginPath(); g.moveTo(0,2.5); g.quadraticCurveTo(-2,0,0,-2); g.quadraticCurveTo(2,0,0,2.5); g.fill(); break;
    case "scale":
      g.beginPath(); g.arc(0,0,3.5,0.15,Math.PI-0.15); g.fill(); g.stroke();
      g.fillStyle=c2; g.beginPath(); g.arc(0,2.5,3.5,Math.PI+0.15,-0.15); g.fill(); g.stroke(); break;
    case "fly":
      for (const s of [-1,1]){g.beginPath();g.ellipse(s*2.5,0,2.5,4,0,0,Math.PI*2);g.fillStyle=c1;g.fill();g.stroke();}
      g.fillStyle=c2; g.beginPath(); g.roundRect(-0.7,-3.5,1.4,7,1); g.fill(); break;
    default:
      g.beginPath(); g.roundRect(-2.5,-2.5,5,5,1); g.fill(); g.stroke();
  }
  g.restore();
}

// ---- main hero drawing function (comic+realistic) ----
function drawHeroComicLocal(
  g: Ctx, hero: Hero, t: number,
  anim: { walk: number; atk: number; air: number; facing: number; hurt: number }
) {
  const c = hero.col, f = hero.feat || {};
  const big = f.big ? 1.2 : 1;
  const sw = Math.sin(anim.walk) * (anim.air ? 0 : 1);
  const bob = anim.air ? 0 : Math.abs(Math.cos(anim.walk)) * -1;
  const bw = 11*big, bh = 14*big, legH = 10*big, headR = 6*big;
  const bodyTop = -(legH+bh), headCy = bodyTop-headR+0.5;

  g.save();
  if (anim.hurt) g.globalAlpha = (Math.floor(t*30)%2) ? 0.3 : 1;

  // ---- BACK LAYERS ----
  if (f.cape) {
    g.beginPath(); g.moveTo(-bw/2+1, bodyTop+1);
    g.quadraticCurveTo(-bw/2-9, bodyTop+bh*0.5, -bw/2-5-sw*1.5, bodyTop+bh+9);
    g.lineTo(bw/2-3, bodyTop+bh+3); g.closePath(); cFill(g, f.cape);
  }
  if (f.wings || f.firewings) {
    const wc = (f.wings || f.firewings)!;
    const flap = Math.sin(t*12)*3;
    for (const s of [-1,1]) {
      g.beginPath(); g.moveTo(s*2, bodyTop+2);
      g.bezierCurveTo(s*16, bodyTop-8-flap, s*14, bodyTop+bh*0.6, s*12, bodyTop+bh-2);
      g.closePath(); cFill(g, wc);
      if (f.firewings) {
        g.beginPath(); g.moveTo(s*3, bodyTop+5);
        g.bezierCurveTo(s*10, bodyTop-3-flap, s*9, bodyTop+bh*0.5, s*8, bodyTop+bh-4);
        g.closePath(); cFill(g, "#ffd23f");
      }
    }
  }
  if (f.tail) {
    g.beginPath(); g.moveTo(-bw/2+1, bodyTop+bh);
    g.bezierCurveTo(-bw/2-10, bodyTop+bh+3, -bw/2-8, bodyTop+bh-8, -bw/2+1, bodyTop+bh-3);
    g.closePath(); cFill(g, c.skin);
  }

  // ---- LEGS ----
  const ll = -bw/2+1+(-sw*3), rl = bw/2-5+(sw*3);
  g.beginPath(); g.roundRect(ll, bodyTop+bh, 4.5*big, legH, [0,0,3,3]); cFill(g, c.suit2);
  g.beginPath(); g.roundRect(rl, bodyTop+bh, 4.5*big, legH, [0,0,3,3]); cFill(g, c.suit2);
  // Boots
  g.beginPath(); g.roundRect(ll-1.5, -4, 7*big, 5, [1,1,3,3]); cFill(g, c.trim);
  g.beginPath(); g.roundRect(rl-1.5, -4, 7*big, 5, [1,1,3,3]); cFill(g, c.trim);

  // ---- BODY ----
  g.beginPath(); g.roundRect(-bw/2, bodyTop+bob, bw, bh, 3); cFill(g, c.suit);
  // Cel-shadow (left side darker strip for depth)
  g.save();
  g.beginPath(); g.roundRect(-bw/2, bodyTop+bob, bw, bh, 3); g.clip();
  g.fillStyle = c.suit2; g.globalAlpha = 0.38;
  g.fillRect(-bw/2, bodyTop+bob, bw*0.42, bh);
  g.restore();
  if (anim.hurt) g.globalAlpha = (Math.floor(t*30)%2) ? 0.3 : 1;
  // Belt
  g.beginPath(); g.roundRect(-bw/2, bodyTop+bh-4+bob, bw, 3.5, 1); cFill(g, c.trim);
  drawComicEmblem(g, f.emblem, 0, bodyTop+bh*0.42+bob, c.trim, c.acc);

  // ---- COSTUME DETAILS (per-character) ----
  drawCostumeDetails(g, hero.id, c, bodyTop, bw, bh, bob, t);

  // ---- ARMS ----
  const armSwing = anim.air ? -4 : sw*4;
  const ax = bw/2-1, ay = bodyTop+1+armSwing;
  // Back arm
  g.beginPath(); g.roundRect(-bw/2-3.5, bodyTop+1-armSwing, 4, 8*big, 2); cFill(g, c.suit2);
  g.beginPath(); g.arc(-bw/2-1.5, bodyTop+1-armSwing+8*big, 2.8, 0, Math.PI*2); cFill(g, c.skin);
  // Front arm
  if (anim.atk > 0) {
    const ext = Math.sin(anim.atk*Math.PI)*11;
    g.beginPath(); g.roundRect(ax, bodyTop+1.5, 4.5+ext, 4.5, 2); cFill(g, c.suit2);
    g.beginPath(); g.arc(ax+4.5+ext, bodyTop+4, 3.2, 0, Math.PI*2); cFill(g, c.skin);
    if (f.sword) {
      g.beginPath(); g.roundRect(ax+4.5+ext, bodyTop-6, 3.5, 14, 1); cFill(g, "#e8eeff");
      g.beginPath(); g.roundRect(ax+1.5+ext, bodyTop+4, 9, 3.5, 1); cFill(g, c.trim);
    }
  } else {
    g.beginPath(); g.roundRect(ax, ay, 4, 8*big, 2); cFill(g, c.suit2);
    g.beginPath(); g.arc(ax+2, ay+8*big, 2.8, 0, Math.PI*2); cFill(g, c.skin);
    if (f.sword) {
      g.beginPath(); g.roundRect(ax+1, ay+2, 3.5, 11, 1); cFill(g, "#e8eeff");
      g.beginPath(); g.roundRect(ax-0.5, ay+9.5, 6, 3, 1); cFill(g, c.trim);
    }
  }

  // ---- HEAD ----
  g.beginPath(); g.arc(0, headCy+bob, headR, 0, Math.PI*2); cFill(g, c.skin);
  // Face cel-shadow
  g.save();
  g.beginPath(); g.arc(0, headCy+bob, headR, 0, Math.PI*2); g.clip();
  g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(-headR, headCy-headR+bob, headR*0.55, headR*2);
  g.restore();
  if (anim.hurt) g.globalAlpha = (Math.floor(t*30)%2) ? 0.3 : 1;

  // ---- HAIR ----
  if (f.spiky) {
    // Voltage: aggressive multi-directional spikes
    const spikeData = [
      [-5.5, -1.5, -6, -headR-6.5], [-2.5, -1, -2.5, -headR-7],
      [0,    -0.5,  0,  -headR-8],
      [2.5,  -1,    2.5,-headR-7], [5.5,-1.5,  6,  -headR-6],
    ];
    for (const [bx1, by1, tx, ty] of spikeData) {
      g.beginPath();
      g.moveTo(bx1-1.2, headCy+by1+bob); g.lineTo(bx1+1.2, headCy+by1+bob); g.lineTo(tx, headCy+ty+bob);
      g.closePath(); cFill(g, c.hair, 1);
    }
    g.beginPath(); g.roundRect(-headR, headCy-2+bob, headR*2, 3.5, 1); cFill(g, c.hair, 1);
  } else {
    // Standard hair cap
    g.beginPath();
    g.arc(0, headCy+bob, headR, Math.PI, 0, true);
    g.lineTo(headR, headCy+bob); g.quadraticCurveTo(0, headCy+3.5+bob, -headR, headCy+bob);
    g.closePath(); cFill(g, c.hair);
    if (f.ponytail) {
      g.beginPath();
      g.moveTo(-headR+0.5, headCy+bob);
      g.bezierCurveTo(-headR-5, headCy+4+bob, -headR-6, headCy+10+bob, -headR-3, headCy+14+bob);
      g.strokeStyle = c.hair; g.lineWidth = 3.8; g.stroke();
      g.strokeStyle = "#111"; g.lineWidth = 1; g.stroke();
    }
  }

  // Head accessories
  if (f.horn) {
    g.beginPath(); g.moveTo(-2, headCy-headR+1+bob); g.lineTo(2, headCy-headR+1+bob); g.lineTo(0, headCy-headR-8+bob); g.closePath(); cFill(g, f.horn);
    g.fillStyle = "#fff9"; g.beginPath(); g.rect(-0.5, headCy-headR-3+bob, 1, 2.5); g.fill();
  }
  if (f.horns) {
    for (const s of [-1,1]) {
      g.beginPath(); g.moveTo(s*headR*0.5, headCy-headR+1+bob); g.lineTo(s*(headR+2.5), headCy-headR-6+bob); g.lineTo(s*headR*0.9, headCy-headR+1.5+bob); g.closePath(); cFill(g, f.horns!);
    }
  }
  if (f.fins) {
    for (const s of [-1,1]) {
      g.beginPath(); g.moveTo(s*headR, headCy+bob); g.bezierCurveTo(s*(headR+7), headCy-4+bob, s*(headR+6), headCy+3+bob, s*(headR+5), headCy+5+bob); g.closePath(); cFill(g, f.fins!);
    }
  }

  // ---- EYES (expressive comic style) ----
  // Near eye — white sclera + iris + highlight
  g.beginPath(); g.ellipse(2.2, headCy-0.5+bob, 2.4, 3, 0, 0, Math.PI*2);
  g.fillStyle = "#fff"; g.fill(); g.strokeStyle = "#111"; g.lineWidth = 0.9; g.stroke();
  g.beginPath(); g.arc(2.5, headCy+0.6+bob, 1.7, 0, Math.PI*2); g.fillStyle = "#0b1020"; g.fill();
  g.beginPath(); g.arc(3.1, headCy-0.4+bob, 0.7, 0, Math.PI*2); g.fillStyle = "#fff"; g.fill();
  // Far eye — smaller
  g.beginPath(); g.ellipse(headR-2.2, headCy-0.5+bob, 1.6, 2.2, 0, 0, Math.PI*2);
  g.fillStyle = "#fff"; g.fill(); g.strokeStyle = "#111"; g.lineWidth = 0.8; g.stroke();
  g.beginPath(); g.arc(headR-1.9, headCy+0.4+bob, 1.1, 0, Math.PI*2); g.fillStyle = "#0b1020"; g.fill();
  g.beginPath(); g.arc(headR-1.5, headCy-0.3+bob, 0.5, 0, Math.PI*2); g.fillStyle = "#fff"; g.fill();

  g.restore(); g.globalAlpha = 1;
}

// ============================================================ ENEMY COMIC DRAW
function drawEnemyComic(ctx: Ctx, e: Enemy, camX: number) {
  const x = e.x - camX, y = e.y;
  const flash = e.flash > 0 && Math.floor(e.t*40)%2;
  ctx.save();
  if (e.type === "slime") {
    const col = flash ? "#fff" : "#5cbf42";
    ctx.beginPath();
    ctx.moveTo(x+1, y+e.h);
    ctx.bezierCurveTo(x-2, y+e.h*0.6, x+2, y-4+Math.sin(e.t*6)*2, x+e.w/2, y-2+Math.sin(e.t*6)*2.5);
    ctx.bezierCurveTo(x+e.w-2, y-4+Math.sin(e.t*6)*2, x+e.w+2, y+e.h*0.6, x+e.w-1, y+e.h);
    ctx.closePath(); cFill(ctx, col, 1.8);
    for (const [ex, ey] of [[x+4,y+5],[x+e.w-7,y+5]]) {
      ctx.beginPath(); ctx.ellipse(ex, ey, 2.5, 3, 0, 0, Math.PI*2);
      ctx.fillStyle = "#fff"; ctx.fill(); ctx.strokeStyle = "#111"; ctx.lineWidth = 0.8; ctx.stroke();
      ctx.beginPath(); ctx.arc(ex+0.5, ey+0.5, 1.5, 0, Math.PI*2); ctx.fillStyle = "#0c1a08"; ctx.fill();
      ctx.beginPath(); ctx.arc(ex+1, ey-0.3, 0.6, 0, Math.PI*2); ctx.fillStyle = "#fff"; ctx.fill();
    }
    ctx.strokeStyle = "#0c1a08"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(x+e.w/2, y+e.h*0.58, 3, 0.2, Math.PI-0.2); ctx.stroke();
  } else if (e.type === "bat") {
    const col = flash ? "#fff" : "#8a3cff";
    const fl = Math.sin(e.t*14)*5;
    for (const [ox,cx1,cy1,cx2,cy2] of [
      [-1, x-4, y+2-fl, x+3, y+10],
      [ 1, x+e.w+4, y+2-fl, x+e.w-3, y+10],
    ] as [number,number,number,number,number][]) {
      const bx = x + e.w/2;
      ctx.beginPath(); ctx.moveTo(bx, y+6);
      ctx.bezierCurveTo(cx1, cy1, cx2, cy2, bx, y+9); ctx.closePath(); cFill(ctx, col, 1.5);
      void ox;
    }
    ctx.beginPath(); ctx.ellipse(x+e.w/2, y+7, 5, 5.5, 0, 0, Math.PI*2); cFill(ctx, col, 1.8);
    const ec = flash ? "#fff" : "#ff3b3b";
    for (const ex2 of [x+e.w/2-3, x+e.w/2+1]) {
      ctx.beginPath(); ctx.ellipse(ex2, y+5.5, 1.5, 2, 0, 0, Math.PI*2);
      ctx.fillStyle = ec; ctx.fill(); ctx.strokeStyle = "#111"; ctx.lineWidth = 0.7; ctx.stroke();
    }
    ctx.fillStyle = "#fff"; ctx.strokeStyle = "#111"; ctx.lineWidth = 0.6;
    for (const ex2 of [x+e.w/2-2, x+e.w/2+1]) {
      ctx.beginPath(); ctx.moveTo(ex2,y+9); ctx.lineTo(ex2-0.8,y+12); ctx.lineTo(ex2+0.8,y+12); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  } else if (e.type === "brute") {
    const col = flash ? "#fff" : "#b83030";
    const fc  = flash ? "#fff" : "#e0906a";
    ctx.beginPath(); ctx.roundRect(x+1, y+8, e.w-2, e.h-8, [2,2,4,4]); cFill(ctx, col, 2);
    ctx.beginPath(); ctx.roundRect(x+4, y, e.w-8, 10, 3); cFill(ctx, fc, 2);
    ctx.beginPath(); ctx.roundRect(x+4, y+2, e.w-8, 2.5, 1); cFill(ctx, col, 0.8);
    for (const ex2 of [x+7, x+e.w-10]) {
      ctx.beginPath(); ctx.ellipse(ex2, y+5, 1.8, 2, 0, 0, Math.PI*2);
      ctx.fillStyle = "#0b1020"; ctx.fill(); ctx.strokeStyle = "#111"; ctx.lineWidth = 0.8; ctx.stroke();
      ctx.beginPath(); ctx.arc(ex2+0.6, y+4, 0.6, 0, Math.PI*2); ctx.fillStyle = "#e33"; ctx.fill();
    }
    ctx.beginPath(); ctx.roundRect(x-3,   y+10, 4, 10, 2); cFill(ctx, col, 1.5);
    ctx.beginPath(); ctx.roundRect(x+e.w-1, y+10, 4, 10, 2); cFill(ctx, col, 1.5);
    ctx.beginPath(); ctx.arc(x-1,     y+21, 3.5, 0, Math.PI*2); cFill(ctx, fc, 1.5);
    ctx.beginPath(); ctx.arc(x+e.w+1, y+21, 3.5, 0, Math.PI*2); cFill(ctx, fc, 1.5);
  }
  if (e.hp < e.maxhp) {
    ctx.fillStyle = "#000"; ctx.fillRect(x, y-6, e.w, 2.5);
    ctx.fillStyle = "#5dff8f"; ctx.fillRect(x, y-6, e.w*e.hp/e.maxhp, 2.5);
    ctx.strokeStyle = "#111"; ctx.lineWidth = 0.6; ctx.strokeRect(x, y-6, e.w, 2.5);
  }
  ctx.restore();
}

function drawBossComic(ctx: Ctx, b: Boss, camX: number) {
  const x = b.x - camX, y = b.y;
  const flash = b.flash > 0 && Math.floor(b.t*40)%2;
  ctx.save();
  if (b.dead) ctx.globalAlpha = Math.max(0, 1 + b.hp/60);
  const body = flash ? "#fff" : "#2a1540", acc = flash ? "#fff" : "#c34bff";
  // Aura
  ctx.save(); ctx.globalAlpha *= 0.22;
  ctx.beginPath(); ctx.arc(x+b.w/2, y+b.h/2, b.w*0.8, 0, Math.PI*2);
  ctx.fillStyle = "#9b00ff"; ctx.fill(); ctx.restore();
  // Cloak
  ctx.beginPath();
  ctx.moveTo(x+2, y+b.h); ctx.bezierCurveTo(x-4, y+b.h*0.6, x+b.w/2-3, y+4, x+b.w/2, y+4);
  ctx.bezierCurveTo(x+b.w/2+3, y+4, x+b.w+4, y+b.h*0.6, x+b.w-2, y+b.h);
  ctx.closePath(); cFill(ctx, body, 2.5);
  // Inner cloak
  ctx.beginPath();
  ctx.moveTo(x+8, y+b.h); ctx.bezierCurveTo(x+6, y+b.h*0.7, x+b.w/2-2, y+12, x+b.w/2, y+12);
  ctx.bezierCurveTo(x+b.w/2+2, y+12, x+b.w-6, y+b.h*0.7, x+b.w-8, y+b.h);
  ctx.closePath(); cFill(ctx, "#1a0f2a", 1.5);
  // Hood
  ctx.beginPath(); ctx.arc(x+b.w/2, y+12, 12, 0, Math.PI*2); cFill(ctx, body, 2.5);
  ctx.beginPath(); ctx.roundRect(x+b.w/2-8, y+7, 16, 10, [6,6,2,2]); cFill(ctx, "#100820", 1);
  // Glowing eyes
  const eg = flash ? "#fff" : "#ff3b8a";
  ctx.shadowColor = eg; ctx.shadowBlur = 8;
  for (const [ex2, w2] of [[x+b.w/2-7, 5],[x+b.w/2+2, 5]] as [number,number][]) {
    ctx.beginPath(); ctx.roundRect(ex2, y+10, w2, 4, 1.5); ctx.fillStyle = eg; ctx.fill();
  }
  ctx.shadowBlur = 0;
  // Shoulder spikes
  ctx.fillStyle = acc; ctx.strokeStyle = "#111"; ctx.lineWidth = 1.5;
  for (const s of [-1,1]) {
    ctx.beginPath(); ctx.moveTo(x+b.w/2+s*10, y+18); ctx.lineTo(x+b.w/2+s*19, y+11); ctx.lineTo(x+b.w/2+s*14, y+26); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.globalAlpha = 0.4;
    ctx.beginPath(); ctx.arc(x+b.w/2+s*14, y+18, 5, 0, Math.PI*2); ctx.fillStyle = acc; ctx.fill();
    ctx.restore();
  }
  if (b.state === "shoot" || b.state === "charge") {
    ctx.save(); ctx.globalAlpha = 0.75; ctx.shadowColor = "#c34bff"; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(x+b.w/2+b.dir*16, y+26, 7, 0, Math.PI*2); ctx.fillStyle = "#c34bff"; ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// ============================================================ LEVEL GEN
function mkEnemy(type: string, x: number, y: number, rnd: ()=>number): Enemy {
  const base = { x, y, vx:0, vy:0, dir:rnd()<.5?-1:1, onGround:false, hitT:0, flash:0, t:rnd()*6, dead:false };
  if (type==="slime") return {...base, type, w:16, h:13, hp:24, maxhp:24, dmg:10, score:80,  spd:26};
  if (type==="bat")   return {...base, type, w:16, h:12, hp:18, maxhp:18, dmg:12, score:110, spd:40, baseY:y-26-rnd()*30};
  if (type==="brute") return {...base, type, w:22, h:24, hp:60, maxhp:60, dmg:18, score:220, spd:34};
  return {...base, type:"slime", w:16, h:13, hp:24, maxhp:24, dmg:10, score:80, spd:26};
}
function genLevel(stage: number): Level {
  const S = STAGES[stage], rnd = mulberry32(1234+stage*97);
  const cols = S.len; const tiles: Tile2D = {};
  for (let r=0; r<17; r++) tiles[r] = new Array(cols).fill(0);
  const groundTop = 14;
  const ents: Level["ents"] = { enemies:[], crystals:[], plats:[] };
  const fillG = (c0:number,c1:number,top:number)=>{ for(let c=c0;c<c1;c++) for(let r=top;r<17;r++) tiles[r][c]=(r===top?2:1); };
  if (S.boss) {
    fillG(0,cols,groundTop);
    for (const p of [[12,groundTop-4,4],[26,groundTop-5,4],[19,groundTop-7,5]] as [number,number,number][]) for(let i=0;i<p[2];i++) tiles[p[1]][p[0]+i]=2;
    ents.boss={x:(cols-9)*16,y:(groundTop-1)*16};
    ents.crystals.push({x:19.5*16,y:(groundTop-9)*16,t:0,got:false});
    return {cols,tiles,ents,goalX:null,theme:S.theme,time:S.time,boss:true,pixW:cols*16};
  }
  let c=0; fillG(0,8,groundTop); c=8;
  while (c<cols-10) {
    const roll=rnd();
    if (roll<0.22&&c>10) {
      const gap=2+(rnd()*2|0),pr=groundTop-3-(rnd()*2|0),pl=gap+1;
      for(let i=0;i<pl;i++) tiles[pr][c+i+1]=2;
      if(rnd()<0.6) ents.crystals.push({x:(c+1)*16+pl*8-4,y:(pr-3)*16,t:0,got:false});
      if(rnd()<0.5) ents.enemies.push(mkEnemy(rnd()<.5?"bat":"slime",(c+1)*16+8,(pr-1)*16,rnd));
      c+=gap+1; fillG(c,c+3,groundTop); c+=3;
    } else if (roll<0.45) {
      const w=2+(rnd()*3|0),ph=2+(rnd()*4|0),pr=groundTop-ph;
      for(let i=0;i<w;i++) tiles[pr][c+i]=2;
      if(rnd()<0.6) ents.enemies.push(mkEnemy("slime",c*16+w*8,(pr-1)*16,rnd));
      for(let i=0;i<w;i++) if(rnd()<0.4) ents.crystals.push({x:(c+i)*16+4,y:(pr-2)*16,t:0,got:false});
      fillG(c,c+w+1,groundTop); c+=w+1;
    } else {
      const w=3+(rnd()*3|0); fillG(c,c+w,groundTop);
      if(rnd()<0.55){const tp=rnd()<0.2?"brute":(rnd()<0.5?"bat":"slime");ents.enemies.push(mkEnemy(tp,(c+1)*16+rnd()*w*16,(groundTop-1)*16,rnd));}
      if(rnd()<0.5) ents.crystals.push({x:(c+1)*16+rnd()*(w-1)*16,y:(groundTop-2)*16-rnd()*30,t:0,got:false});
      c+=w;
    }
  }
  fillG(c,cols,groundTop);
  const goalX=(cols-4)*16;
  for(let i=0;i<5;i++) ents.crystals.push({x:goalX-60+i*12,y:(groundTop-4)*16-Math.sin(i/4*Math.PI)*22,t:0,got:false});
  return {cols,tiles,ents,goalX,theme:S.theme,time:S.time,boss:false,pixW:cols*16,groundTop};
}

// ============================================================ AUDIO
let AC: AudioContext|null=null, muted=false;
function ensureAudio(){if(!AC){try{AC=new(window.AudioContext||(window as unknown as{webkitAudioContext:typeof AudioContext}).webkitAudioContext)();}catch(_){}}if(AC&&AC.state==="suspended")AC.resume();}
function tone(f:number,dur:number,type:OscillatorType="square",vol=0.18,slide=0){if(!AC||muted)return;const t=AC.currentTime;const o=AC.createOscillator(),gn=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(40,f+slide),t+dur);gn.gain.setValueAtTime(vol,t);gn.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(gn).connect(AC.destination);o.start(t);o.stop(t+dur+.02);}
function noiseSound(dur:number,vol=0.16){if(!AC||muted)return;const t=AC.currentTime;const n=AC.createBufferSource(),b=AC.createBuffer(1,AC.sampleRate*dur,AC.sampleRate);const d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);n.buffer=b;const gn=AC.createGain();gn.gain.setValueAtTime(vol,t);gn.gain.exponentialRampToValueAtTime(.001,t+dur);const fi=AC.createBiquadFilter();fi.type="highpass";fi.frequency.value=600;n.connect(fi).connect(gn).connect(AC.destination);n.start(t);}
const SFX={jump:()=>tone(330,.14,"square",.16,260),hit:()=>{noiseSound(.09,.2);tone(180,.08,"square",.1,-60);},stomp:()=>tone(160,.12,"square",.18,-80),special:()=>tone(520,.22,"sawtooth",.16,-220),coin:()=>{tone(880,.07,"square",.14);setTimeout(()=>tone(1320,.1,"square",.14),60);},hurt:()=>tone(200,.22,"sawtooth",.2,-140),ko:()=>{tone(120,.4,"sawtooth",.22,-60);noiseSound(.3,.18);},win:()=>{[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.18,"square",.16),i*120));},lose:()=>{[392,330,262,196].forEach((f,i)=>setTimeout(()=>tone(f,.24,"square",.16),i*150));},sel:()=>tone(660,.06,"square",.12),boss:()=>{tone(90,.5,"sawtooth",.2);noiseSound(.5,.12);}};

const W=480,H=272,TS=16,ROWS=17,GRAV=820;

// ============================================================ GAME COMPONENT
export default function Game() {
  const cvRef        = useRef<HTMLCanvasElement>(null);
  const hudPortRef   = useRef<HTMLCanvasElement>(null);
  const portraitRefs = useRef<(HTMLCanvasElement|null)[]>(new Array(HEROES.length).fill(null));
  const stageNoteRef = useRef<HTMLDivElement>(null);
  const stageBigRef  = useRef<HTMLDivElement>(null);
  const stageSubRef  = useRef<HTMLDivElement>(null);
  const comboRef     = useRef<HTMLDivElement>(null);
  const bossbarRef   = useRef<HTMLDivElement>(null);
  const bossFillRef  = useRef<HTMLElement>(null);
  const hpFillRef    = useRef<HTMLElement>(null);
  const enFillRef    = useRef<HTMLElement>(null);
  const hudNameRef   = useRef<HTMLDivElement>(null);
  const hScoreRef    = useRef<HTMLElement>(null);
  const hStageRef    = useRef<HTMLElement>(null);
  const timerRef     = useRef<HTMLDivElement>(null);
  const touchRef     = useRef<HTMLDivElement>(null);
  const winScoreRef  = useRef<HTMLElement>(null);
  const winStageRef  = useRef<HTMLElement>(null);
  const loseMsgRef   = useRef<HTMLDivElement>(null);
  const selInfoRef   = useRef<HTMLDivElement>(null);
  const hudDivRef    = useRef<HTMLDivElement>(null);

  const [screen, setScreen]   = useState<ScreenName>("title");
  const [selIdx,  setSelIdx]  = useState(0);

  // all mutable game state in refs — never trigger re-render
  const heroRef      = useRef<Hero>(HEROES[0]);
  const stateRef     = useRef("title");
  const stageIdxRef  = useRef(0);
  const scoreRef2    = useRef(0);
  const levelRef     = useRef<Level|null>(null);
  const themeRef     = useRef(THEMES[0]);
  const camXRef      = useRef(0);
  const shakeRef     = useRef({t:0,mag:0});
  const timeLeftRef  = useRef(0);
  const comboRef2    = useRef(0);
  const comboTRef    = useRef(0);
  const projectilesRef = useRef<Projectile[]>([]);
  const particlesRef   = useRef<Particle[]>([]);
  const floatsRef      = useRef<FloatText[]>([]);
  const enemiesRef     = useRef<Enemy[]>([]);
  const crystalsRef    = useRef<Crystal[]>([]);
  const bossRef        = useRef<Boss|null>(null);
  const goalReachedRef = useRef(false);
  const keysRef        = useRef<Record<string,boolean>>({});
  const perfTRef       = useRef(0);
  const selIdxRef      = useRef(0);
  const muteRef        = useRef(false);
  const screenRef      = useRef<ScreenName>("title");

  const player = useRef({
    x:40,y:0,vx:0,vy:0,w:11,h:26,onGround:false,facing:1,
    hp:100,maxhp:100,en:100,maxen:100,inv:0,atkT:0,atkHit:new Set<object>(),
    jumpsLeft:0,maxJumps:1,walk:0,hurtT:0,dead:false,usedRevive:false,coyote:0,jbuf:0
  }).current;

  function changeScreen(s:ScreenName){screenRef.current=s;setScreen(s);}

  // ---- physics helpers ----
  function solidAt(c:number,r:number){const lv=levelRef.current;if(!lv)return false;if(c<0)return true;if(r<0||r>=ROWS)return false;if(c>=lv.cols)return false;const v=lv.tiles[r]?.[c];return v===1||v===2;}
  function rectSolid(x:number,y:number,w:number,h:number){const c0=Math.floor(x/TS),c1=Math.floor((x+w-0.01)/TS),r0=Math.floor(y/TS),r1=Math.floor((y+h-0.01)/TS);for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)if(solidAt(c,r))return true;return false;}
  function moveBody(b:{x:number;y:number;vx:number;vy:number;w:number;h:number;onGround:boolean},dt:number){b.x+=b.vx*dt;if(rectSolid(b.x,b.y,b.w,b.h)){if(b.vx>0)b.x=Math.floor((b.x+b.w)/TS)*TS-b.w-0.01;else if(b.vx<0)b.x=Math.floor(b.x/TS)*TS+TS+0.01;b.vx=0;}b.onGround=false;b.y+=b.vy*dt;if(rectSolid(b.x,b.y,b.w,b.h)){if(b.vy>0){b.y=Math.floor((b.y+b.h)/TS)*TS-b.h-0.01;b.onGround=true;}else if(b.vy<0){b.y=Math.floor(b.y/TS)*TS+TS+0.01;}b.vy=0;}}
  function aabb(a:{x:number;y:number;w:number;h:number},b:{x:number;y:number;w:number;h:number}){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
  function pressed(k:string){if(keysRef.current[k+"_p"]){keysRef.current[k+"_p"]=false;return true;}return false;}

  // ---- effects ----
  function spark(x:number,y:number,n:number,col:string,spd=120){for(let i=0;i<n;i++){const a=Math.random()*7,s=Math.random()*spd;particlesRef.current.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-40,life:.4+Math.random()*.4,col,g:300,sz:1.5+Math.random()*2.5});}}
  function floatTxt(x:number,y:number,txt:string,col:string,sz=10){floatsRef.current.push({x,y,txt,col,life:.8,sz});}
  function shake(m:number){shakeRef.current.mag=Math.max(shakeRef.current.mag,m);shakeRef.current.t=Math.max(shakeRef.current.t,.25);}
  function addCombo(){comboRef2.current++;comboTRef.current=1.1;if(comboRef2.current>1&&comboRef.current){comboRef.current.textContent="x"+comboRef2.current+" COMBO";comboRef.current.style.opacity="1";comboRef.current.style.transform="scale(1.15)";setTimeout(()=>{if(comboRef.current)comboRef.current.style.transform="scale(1)"},60);}}
  function endCombo(){if(comboRef2.current>=4){const bonus=comboRef2.current*15;scoreRef2.current+=bonus;floatTxt(player.x,player.y-30,"+"+bonus,"#ffd23f",11);}comboRef2.current=0;if(comboRef.current)comboRef.current.style.opacity="0";}

  // ---- combat ----
  function damageEnemy(e:Enemy,dmg:number,dir:number,kb=1){e.hp-=dmg;e.hitT=.12;e.flash=.12;e.vx=dir*120*kb;e.vy=-90*kb;spark(e.x+e.w/2,e.y+e.h/2,6,"#fff");floatTxt(e.x+e.w/2,e.y-6,String(dmg|0),"#fff",9);player.en=Math.min(player.maxen,player.en+8);addCombo();if(e.hp<=0)killEnemy(e);}
  function killEnemy(e:Enemy){e.dead=true;scoreRef2.current+=e.score;SFX.ko();spark(e.x+e.w/2,e.y+e.h/2,18,"#ff7a3b",180);floatTxt(e.x+e.w/2,e.y-8,"+"+e.score,"#ffd23f",10);if(Math.random()<0.4)crystalsRef.current.push({x:e.x+e.w/2-4,y:e.y,t:0,got:false,vy:-120});}
  function damageBoss(dmg:number,dir:number){const b=bossRef.current;if(!b||b.dead)return;b.hp-=dmg;b.hitT=.1;b.flash=.1;b.vx+=dir*40;spark(b.x+b.w/2,b.y+10,8,"#fff");floatTxt(b.x+b.w/2,b.y-4,String(dmg|0),"#fff",10);player.en=Math.min(player.maxen,player.en+6);addCombo();if(b.hp<=0){b.dead=true;bossDefeated();}}
  function bossDefeated(){SFX.win();shake(10);scoreRef2.current+=2000;const b=bossRef.current!;for(let i=0;i<40;i++)particlesRef.current.push({x:b.x+b.w/2,y:b.y+b.h/2,vx:(Math.random()-.5)*300,vy:-Math.random()*260,life:1.2,col:["#ffd23f","#ff7a3b","#fff"][i%3],g:300,sz:2+Math.random()*2});floatTxt(b.x+b.w/2,b.y,"FINISH!","#ffd23f",16);setTimeout(()=>winGame(),1300);}
  function hurtPlayer(dmg:number,dir:number){if(player.inv>0||player.dead)return;player.hp-=dmg;player.inv=60;player.hurtT=.5;player.vx=dir*150;player.vy=-150;SFX.hurt();shake(4);endCombo();floatTxt(player.x+player.w/2,player.y-6,"-"+dmg,"#ff5a5a",11);if(player.hp<=0){const h=heroRef.current;if(h.id==="phoenix"&&!player.usedRevive){player.usedRevive=true;player.hp=player.maxhp*0.6;player.inv=120;floatTxt(player.x,player.y-30,"REVIVE!","#ff7a1a",13);spark(player.x+6,player.y+10,30,"#ff7a1a",200);SFX.special();return;}player.hp=0;player.dead=true;loseGame("Hero defeated!");}}
  function doAttack(){player.atkT=0.26;player.atkHit.clear();SFX.hit();}
  function attackHitbox(){const h=heroRef.current;const reach=h.feat?.sword?22:16;const hx=player.facing>0?player.x+player.w-2:player.x-reach+2;return{x:hx,y:player.y+3,w:reach,h:player.h-8};}
  function spawnSpecial(){const h=heroRef.current;const sp=h.sp;if(player.en<sp.cost){floatTxt(player.x,player.y-28,"No Energy!","#9ad",9);return;}player.en-=sp.cost;SFX.special();const dir=player.facing,cx=player.x+player.w/2,cy=player.y+player.h*0.42;const mk=(o:Partial<Projectile>)=>projectilesRef.current.push(Object.assign({x:cx,y:cy,vx:0,vy:0,w:8,h:8,owner:"p",life:1.2,dmg:sp.dmg,color:sp.color,shape:sp.shape,pierce:sp.pierce||0,hit:new Set<object>(),t:0,homing:false},o) as Projectile);switch(sp.kind){case"arc":mk({vx:dir*220,w:16,h:18,life:.32,shape:"orb"});shake(2);break;case"bolt":mk({vx:dir*(sp.speed||340),w:14,h:5,life:.7});mk({vx:dir*(sp.speed||340),vy:-40,w:12,h:4,life:.6,shape:"bolt",dmg:sp.dmg*0.6});break;case"beam":mk({vx:dir*(sp.speed||380),w:22,h:6,life:.9});break;case"breath":for(let i=0;i<6;i++)mk({vx:dir*(120+i*16),vy:(Math.random()-.5)*60,w:10,h:9,life:.3+Math.random()*.2,shape:"flame",pierce:1});shake(2);break;case"spark":mk({vx:dir*(sp.speed||170),vy:-30,w:9,h:9,life:1.6,shape:"star",homing:true});mk({vx:dir*(sp.speed||170)*.8,vy:20,w:8,h:8,life:1.6,shape:"star",homing:true});break;case"wave":mk({vx:dir*(sp.speed||200),w:18,h:26,life:1.0,shape:"wave",pierce:5});shake(3);break;case"fireball":mk({vx:dir*(sp.speed||240),vy:-30,w:11,h:11,life:1.4,shape:"fireball",explode:true});break;case"pound":if(!player.onGround){player.vy=600;floatTxt(cx,cy,"SLAM","#ffd23f",11);}else shockwave(cx,player.y+player.h,sp.dmg);break;}}
  function shockwave(x:number,y:number,dmg:number){shake(6);SFX.stomp();for(let i=0;i<16;i++)particlesRef.current.push({x,y,vx:(Math.random()-.5)*280,vy:-Math.random()*140,life:.5,col:"#ffd23f",g:400,sz:2.5});const R0=70;enemiesRef.current.forEach(e=>{if(e.onGround&&Math.abs((e.x+e.w/2)-x)<R0)damageEnemy(e,dmg,Math.sign((e.x+e.w/2)-x)||1,1);});const b=bossRef.current;if(b&&b.onGround&&Math.abs((b.x+b.w/2)-x)<R0+20)damageBoss(dmg,Math.sign((b.x+b.w/2)-x)||1);floatsRef.current.push({x,y:y-20,txt:"",col:"#ffd23f",life:.3,sz:0,ring:R0});}

  // ---- enemy / boss AI ----
  function updateEnemy(e:Enemy,dt:number){e.t+=dt;e.flash=Math.max(0,e.flash-dt);e.hitT=Math.max(0,e.hitT-dt);if(e.type==="bat"){const dx=player.x-e.x;e.dir=Math.sign(dx)||e.dir;e.vx=e.dir*e.spd;e.x+=e.vx*dt;e.y=(e.baseY||e.y)+Math.sin(e.t*3)*10;if(rectSolid(e.x,e.y,e.w,e.h)){e.x-=e.vx*dt;e.dir*=-1;}}else{e.vy+=GRAV*dt;if(e.hitT<=0){let dir=e.dir;if(e.type==="brute"){const dx=player.x-e.x;if(Math.abs(dx)<120)dir=Math.sign(dx)||dir;e.dir=dir;}e.vx=dir*e.spd;const aX=e.x+(dir>0?e.w+1:-1);if(!solidAt(Math.floor(aX/TS),Math.floor((e.y+e.h+2)/TS))||solidAt(Math.floor(aX/TS),Math.floor((e.y+e.h-2)/TS)))e.dir*=-1;}moveBody(e,dt);}if(!player.dead&&aabb(e,player)){if(player.vy>60&&player.y+player.h-10<e.y&&e.type!=="bat"){damageEnemy(e,28,player.facing,1);player.vy=-300;SFX.stomp();if(heroRef.current.feat?.big)damageEnemy(e,20,player.facing,1);}else if(player.vy>60&&player.y+player.h-8<e.y){damageEnemy(e,22,player.facing,1);player.vy=-280;SFX.stomp();}else hurtPlayer(e.dmg,Math.sign(player.x-e.x)||1);}}
  function updateBoss(b:Boss,dt:number){if(b.dead){b.vy+=GRAV*dt;b.y+=b.vy*dt;return;}b.t+=dt;b.flash=Math.max(0,b.flash-dt);b.hitT=Math.max(0,b.hitT-dt);b.vy+=GRAV*dt;const dx=player.x-b.x;b.dir=Math.sign(dx)||b.dir;b.attackCD-=dt;if(b.state==="idle"){b.vx=(Math.abs(dx)>70?b.dir*46:0);if(b.attackCD<=0){const r=Math.random();if(r<0.4){b.state="shoot";b.timer=.6;}else if(r<0.72){b.state="charge";b.timer=.5;}else{b.state="leap";b.timer=.4;}}}else if(b.state==="shoot"){b.vx*=0.8;b.timer-=dt;if(b.timer<=0){for(let i=-1;i<=1;i++)projectilesRef.current.push({x:b.x+b.w/2,y:b.y+14,vx:b.dir*150,vy:i*70-20,w:12,h:12,owner:"e",life:2.4,dmg:16,color:"#c34bff",shape:"orb",hit:new Set<object>(),t:0});SFX.special();b.state="idle";b.attackCD=1.8+Math.random();}}else if(b.state==="charge"){b.timer-=dt;if(b.timer<=0){b.vx=b.dir*240;b.state="idle";b.attackCD=2.2+Math.random();}}else if(b.state==="leap"){b.timer-=dt;if(b.timer<=0&&b.onGround){b.vy=-420;b.vx=b.dir*120;b.state="slam";}if(b.timer<=0&&!b.onGround)b.state="slam";}else if(b.state==="slam"){if(b.onGround){shockwave(b.x+b.w/2,b.y+b.h,20);for(const s of[-1,1])projectilesRef.current.push({x:b.x+b.w/2,y:b.y+b.h-8,vx:s*180,vy:-60,w:12,h:10,owner:"e",life:1.2,dmg:14,color:"#ff6a3b",shape:"flame",hit:new Set<object>(),t:0});b.state="idle";b.attackCD=2.4+Math.random();}}moveBody(b,dt);if(!player.dead&&aabb(b,player)){if(player.vy>80&&player.y+player.h-12<b.y){damageBoss(14,player.facing);player.vy=-320;SFX.stomp();}else hurtPlayer(20,Math.sign(player.x-b.x)||1);}if(bossFillRef.current)bossFillRef.current.style.width=Math.max(0,b.hp/b.maxhp*100)+"%";}
  function updateProj(pr:Projectile,dt:number){pr.t+=dt;pr.life-=dt;if(pr.homing){let tgt:Enemy|null=null,bd=1e9;const cands=[...enemiesRef.current,...(bossRef.current&&!bossRef.current.dead?[bossRef.current as unknown as Enemy]:[])];cands.forEach(e=>{const d=Math.hypot(e.x-pr.x,e.y-pr.y);if(d<bd){bd=d;tgt=e;}});if(tgt){const a=Math.atan2((tgt as Enemy).y-pr.y,(tgt as Enemy).x-pr.x);const sp=Math.hypot(pr.vx,pr.vy)||150;pr.vx+=Math.cos(a)*sp*2*dt;pr.vy+=Math.sin(a)*sp*2*dt;const s=Math.hypot(pr.vx,pr.vy);if(s>200){pr.vx*=200/s;pr.vy*=200/s;}}}pr.x+=pr.vx*dt;pr.y+=pr.vy*dt;if(pr.shape==="fireball")pr.vy+=200*dt;if(rectSolid(pr.x,pr.y,pr.w,pr.h)){if(pr.explode)explode(pr);pr.life=0;spark(pr.x,pr.y,5,pr.color,80);return;}const box={x:pr.x-pr.w/2,y:pr.y-pr.h/2,w:pr.w,h:pr.h};if(pr.owner==="p"){enemiesRef.current.forEach(e=>{if(!e.dead&&!pr.hit.has(e)&&aabb(box,e)){pr.hit.add(e);damageEnemy(e,pr.dmg,Math.sign(pr.vx)||1,1);if(pr.explode)explode(pr);if(pr.pierce!=null&&pr.pierce>0)pr.pierce--;else pr.life=0;}});const b=bossRef.current;if(b&&!b.dead&&!pr.hit.has(b)&&aabb(box,b)){pr.hit.add(b);damageBoss(pr.dmg,Math.sign(pr.vx)||1);if(pr.explode)explode(pr);if(pr.pierce!=null&&pr.pierce>0)pr.pierce--;else pr.life=0;}}else{if(!player.dead&&aabb(box,player)){hurtPlayer(pr.dmg,Math.sign(pr.vx)||1);pr.life=0;}}}
  function explode(pr:Projectile){shake(3);spark(pr.x,pr.y,16,"#ff8a1a",220);enemiesRef.current.forEach(e=>{if(!e.dead&&Math.hypot((e.x+e.w/2)-pr.x,(e.y+e.h/2)-pr.y)<28)damageEnemy(e,pr.dmg*0.6,Math.sign(e.x-pr.x)||1,1);});const b=bossRef.current;if(b&&!b.dead&&Math.hypot((b.x+b.w/2)-pr.x,(b.y+b.h/2)-pr.y)<34)damageBoss(pr.dmg*0.6,1);}

  // ---- stage management ----
  function resetPlayerStats(){const h=heroRef.current;player.maxhp=h.hp;player.hp=h.hp;player.maxen=100;player.en=100;player.w=h.feat?.big?14:11;player.h=h.feat?.big?30:26;player.maxJumps=(h.feat?.glide||h.feat?.wings||h.feat?.firewings)?2:1;player.usedRevive=false;}
  function drawHudPortrait(){const cnv=hudPortRef.current;if(!cnv)return;const g=cnv.getContext("2d");if(!g)return;g.clearRect(0,0,38,48);g.save();g.translate(19,45);drawHeroComicLocal(g,heroRef.current,1.2,{walk:0,atk:0,air:0,facing:1,hurt:0});g.restore();}
  function makeBoss(pos:{x:number;y:number}):Boss{return{x:pos.x,y:pos.y,vx:0,vy:0,w:34,h:46,hp:340,maxhp:340,dir:-1,onGround:false,state:"idle",timer:1.2,phase:0,attackCD:2.2,hitT:0,flash:0,t:0,jump:0,dead:false};}
  function startStage(idx:number){stageIdxRef.current=idx;const lv=genLevel(idx);levelRef.current=lv;themeRef.current=THEMES[lv.theme];enemiesRef.current=lv.ents.enemies.map(e=>({...e}));crystalsRef.current=lv.ents.crystals.map(c=>({...c,t:Math.random()*6,got:false}));projectilesRef.current=[];particlesRef.current=[];floatsRef.current=[];bossRef.current=null;if(lv.boss&&lv.ents.boss){bossRef.current=makeBoss(lv.ents.boss);SFX.boss();}timeLeftRef.current=lv.time;comboRef2.current=0;comboTRef.current=0;goalReachedRef.current=false;player.x=40;player.y=(lv.groundTop??14)*TS-player.h-1;player.vx=0;player.vy=0;player.inv=60;player.dead=false;player.atkT=0;player.hurtT=0;player.jumpsLeft=player.maxJumps;player.walk=0;camXRef.current=0;if(hStageRef.current)hStageRef.current.textContent=String(idx+1);if(bossbarRef.current)bossbarRef.current.style.display=lv.boss?"block":"none";if(lv.boss){const bn=bossbarRef.current?.querySelector(".bn");if(bn)bn.textContent="ANCIENT SHADE";}const sn=stageNoteRef.current;if(stageBigRef.current)stageBigRef.current.textContent="STAGE "+(idx+1);if(stageSubRef.current)stageSubRef.current.textContent=themeRef.current.name+" · GO!";if(sn){sn.style.display="flex";setTimeout(()=>{sn.style.display="none";},1400);}stateRef.current="play";changeScreen("none");if(hudDivRef.current)hudDivRef.current.style.display="block";}
  function stageClear(){SFX.win();scoreRef2.current+=Math.floor(timeLeftRef.current)*10+300;const sn=stageNoteRef.current;if(stageBigRef.current)stageBigRef.current.textContent="STAGE CLEAR";if(stageSubRef.current)stageSubRef.current.textContent="+"+(Math.floor(timeLeftRef.current)*10)+" time · Score "+scoreRef2.current;if(sn)sn.style.display="flex";stateRef.current="clear";setTimeout(()=>{if(sn)sn.style.display="none";if(stageIdxRef.current+1<STAGES.length)startStage(stageIdxRef.current+1);else winGame();},1700);}
  function winGame(){stateRef.current="win";if(hudDivRef.current)hudDivRef.current.style.display="none";if(bossbarRef.current)bossbarRef.current.style.display="none";if(winScoreRef.current)winScoreRef.current.textContent=String(scoreRef2.current);if(winStageRef.current)winStageRef.current.textContent=String(STAGES.length);changeScreen("win");SFX.win();}
  function loseGame(msg:string){if(stateRef.current==="lose")return;stateRef.current="lose";player.dead=true;if(hudDivRef.current)hudDivRef.current.style.display="none";if(bossbarRef.current)bossbarRef.current.style.display="none";if(loseMsgRef.current)loseMsgRef.current.textContent=msg||"Defeated!";changeScreen("lose");SFX.lose();}
  function beginGame(){resetPlayerStats();scoreRef2.current=0;if(hudNameRef.current)hudNameRef.current.textContent=heroRef.current.name;drawHudPortrait();startStage(0);}
  function togglePause(){if(stateRef.current==="play"){stateRef.current="paused";changeScreen("pause");}else if(stateRef.current==="paused"){changeScreen("none");stateRef.current="play";}}
  function updateHUD(){if(hpFillRef.current)hpFillRef.current.style.width=Math.max(0,player.hp/player.maxhp*100)+"%";if(enFillRef.current)enFillRef.current.style.width=Math.max(0,player.en/player.maxen*100)+"%";if(hScoreRef.current)hScoreRef.current.textContent=String(scoreRef2.current);if(timerRef.current){const sec=Math.ceil(timeLeftRef.current);timerRef.current.textContent=String(sec);timerRef.current.classList.toggle("warn",sec<=15);}}

  // ---- render ----
  function renderFrame(ctx: Ctx) {
    const lv=levelRef.current,cam=camXRef.current,sk=shakeRef.current,theme=themeRef.current,t=perfTRef.current;
    ctx.save();
    if(sk.t>0)ctx.translate((Math.random()-.5)*sk.mag,(Math.random()-.5)*sk.mag);
    // Sky
    const bands=theme.sky;
    for(let i=0;i<bands.length;i++){ctx.fillStyle=bands[i];ctx.fillRect(0,i*H/bands.length,W,H/bands.length+1);}
    ctx.fillStyle=bands[bands.length-1];ctx.fillRect(0,(bands.length-1)*H/bands.length,W,H);
    // Halftone dots (comic atmosphere)
    ctx.fillStyle="rgba(255,255,255,0.055)";
    for(let hy=0;hy<H*0.6;hy+=9){for(let hx=(Math.floor(hy/9)%2)*4.5;hx<W;hx+=9){ctx.beginPath();ctx.arc(hx,hy,1.4,0,Math.PI*2);ctx.fill();}}
    // Sun
    const sx=W-70-cam*0.04,sy=46;
    ctx.save();ctx.shadowColor=theme.sun;ctx.shadowBlur=22;ctx.fillStyle=theme.sun;ctx.beginPath();ctx.arc(((sx)%(W+80)+W+80)%(W+80)-40,sy,13,0,Math.PI*2);ctx.fill();ctx.restore();
    // Hills
    function drawHills(col:string,par:number,y:number,amp:number){ctx.fillStyle=col;const off=cam*par;ctx.beginPath();ctx.moveTo(0,H);for(let x=-40;x<=W+40;x+=20){const wx=x+off;const hy=y-(Math.sin(wx*0.012)*.5+.5)*amp;ctx.lineTo(x,hy);}ctx.lineTo(W,H);ctx.closePath();ctx.fill();ctx.strokeStyle="rgba(0,0,0,0.15)";ctx.lineWidth=1.5;ctx.stroke();}
    drawHills(theme.hill2,0.25,H-70,40);drawHills(theme.hill1,0.45,H-54,30);
    // Clouds
    function cloud(x:number,y:number){ctx.fillStyle="rgba(255,255,255,.82)";ctx.beginPath();ctx.roundRect(x,y,24,8,4);ctx.fill();ctx.beginPath();ctx.roundRect(x+5,y-5,14,9,4);ctx.fill();ctx.beginPath();ctx.roundRect(x+13,y-3,14,7,3);ctx.fill();ctx.strokeStyle="rgba(0,0,0,0.12)";ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(x,y,24,8,4);ctx.stroke();}
    for(let i=0;i<6;i++){const cx2=((i*180-cam*.3)%(W+120)+W+120)%(W+120)-60;cloud(cx2,24+((i*53)%50));}
    if(!lv){ctx.restore();return;}
    // Tiles
    const c0=Math.max(0,Math.floor(cam/TS)-1),c1=Math.min(lv.cols-1,Math.floor((cam+W)/TS)+1);
    for(let c=c0;c<=c1;c++)for(let r=0;r<ROWS;r++){const v=lv.tiles[r]?.[c];if(!v)continue;const tx=c*TS-cam,ty=r*TS;if(v===1){ctx.fillStyle=theme.dirt;ctx.fillRect(tx,ty,TS,TS);ctx.fillStyle=theme.dirtD;ctx.fillRect(tx,ty,TS,3);ctx.fillRect(tx,ty+TS-2,TS,2);ctx.strokeStyle="rgba(0,0,0,0.2)";ctx.lineWidth=0.6;ctx.strokeRect(tx,ty,TS,TS);}else if(v===2){ctx.fillStyle=theme.dirt;ctx.fillRect(tx,ty,TS,TS);ctx.fillStyle=theme.grass;ctx.fillRect(tx,ty,TS,5);ctx.fillStyle="rgba(255,255,255,.2)";ctx.fillRect(tx,ty,TS,2);ctx.fillStyle=theme.grassD;ctx.fillRect(tx,ty+4,TS,1);ctx.fillStyle=theme.dirtD;ctx.fillRect(tx,ty+TS-2,TS,2);ctx.strokeStyle="rgba(0,0,0,0.22)";ctx.lineWidth=0.8;ctx.strokeRect(tx,ty,TS,TS);if((c*7+r)%3===0){ctx.fillStyle=theme.grass;ctx.fillRect(tx+3,ty-2,2,2);ctx.fillRect(tx+10,ty-3,2,3);}}}
    // Goal pole
    if(!lv.boss&&lv.goalX!=null){const gx=lv.goalX-cam,gy=(lv.groundTop||ROWS-3)*TS;ctx.fillStyle="#cfd6e6";ctx.fillRect(gx,gy-92,3,92);ctx.fillStyle=theme.sun;ctx.fillRect(gx-2,gy-94,7,5);ctx.strokeStyle="#888";ctx.lineWidth=1;ctx.strokeRect(gx,gy-92,3,92);ctx.fillStyle="#ff3b6a";ctx.beginPath();ctx.moveTo(gx+3,gy-90);ctx.lineTo(gx+24,gy-83);ctx.lineTo(gx+3,gy-74);ctx.fill();ctx.strokeStyle="#111";ctx.lineWidth=1;ctx.stroke();ctx.fillStyle="#fff";ctx.font="7px monospace";ctx.fillText("★",gx+9,gy-80);}
    // Crystals
    crystalsRef.current.forEach(cr=>{const crx=cr.x-cam,cry=cr.y+Math.sin(cr.t*4)*2.5;ctx.save();ctx.translate(crx+5,cry+6);ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(5,0);ctx.lineTo(0,8);ctx.lineTo(-5,0);ctx.closePath();ctx.fillStyle="#9af0ff";ctx.fill();ctx.strokeStyle="#111";ctx.lineWidth=1.2;ctx.stroke();ctx.beginPath();ctx.moveTo(-1,-4);ctx.lineTo(1,-4);ctx.lineTo(1,3);ctx.lineTo(-1,3);ctx.closePath();ctx.fillStyle="rgba(255,255,255,.6)";ctx.fill();ctx.restore();});
    // Enemies + boss
    enemiesRef.current.forEach(e=>drawEnemyComic(ctx,e,cam));
    const boss=bossRef.current;if(boss)drawBossComic(ctx,boss,cam);
    // Projectiles
    projectilesRef.current.forEach(pr=>{const px=pr.x-cam,py=pr.y;ctx.save();if(pr.shape==="bolt"){ctx.beginPath();ctx.roundRect(px-9,py-3,18,6,3);cFill(ctx,pr.color);ctx.fillStyle="#fff";ctx.fillRect(px-7,py-1,5,2);}else if(pr.shape==="beam"){ctx.beginPath();ctx.roundRect(px-12,py-4,24,8,4);cFill(ctx,pr.color);ctx.fillStyle="rgba(255,255,255,.55)";ctx.fillRect(px-10,py-1,20,2);}else if(pr.shape==="wave"){ctx.globalAlpha=.88;ctx.beginPath();ctx.ellipse(px,py,11,16,0,0,Math.PI*2);cFill(ctx,pr.color);ctx.fillStyle="#bff3ff";ctx.beginPath();ctx.ellipse(px-2,py,6,10,0,0,Math.PI*2);ctx.fill();}else if(pr.shape==="flame"){ctx.beginPath();ctx.arc(px,py,6+Math.sin(pr.t*30)*1.5,0,Math.PI*2);cFill(ctx,pr.color);ctx.beginPath();ctx.arc(px,py,3,0,Math.PI*2);ctx.fillStyle="#ffe07a";ctx.fill();}else if(pr.shape==="fireball"){ctx.beginPath();ctx.arc(px,py,7,0,Math.PI*2);ctx.fillStyle="#ffce4a";ctx.fill();ctx.beginPath();ctx.arc(px,py,5,0,Math.PI*2);cFill(ctx,pr.color);}else if(pr.shape==="star"){ctx.save();ctx.translate(px,py);ctx.rotate(pr.t*8);ctx.beginPath();for(let i=0;i<10;i++){const rr=i%2?3:6;const a=-Math.PI/2+i*Math.PI/5;(i?ctx.lineTo:ctx.moveTo).call(ctx,Math.cos(a)*rr,Math.sin(a)*rr);}ctx.closePath();cFill(ctx,"#9af0ff");ctx.restore();}else{ctx.beginPath();ctx.arc(px,py,pr.w/2+1,0,Math.PI*2);cFill(ctx,pr.color);ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(px-1.5,py-1.5,pr.w/5,0,Math.PI*2);ctx.fill();}ctx.restore();});
    // Player
    const p=player;
    if(!(p.dead&&stateRef.current!=="play")){const sx=p.x+p.w/2-cam,sy=p.y+p.h;ctx.fillStyle="rgba(0,0,0,.2)";ctx.beginPath();ctx.ellipse(sx,p.y+p.h+1,p.w*0.65,3.5,0,0,Math.PI*2);ctx.fill();ctx.save();ctx.translate(Math.round(sx),Math.round(sy));if(p.facing<0)ctx.scale(-1,1);drawHeroComicLocal(ctx,heroRef.current,t,{walk:p.walk*6,atk:p.atkT>0?1-p.atkT/0.26:0,air:p.onGround?0:1,facing:1,hurt:p.inv>0&&!p.dead?1:0});ctx.restore();if(p.atkT>0.05){const hb=attackHitbox();ctx.save();ctx.globalAlpha=.55;ctx.strokeStyle=heroRef.current.col.trim;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(hb.x+(p.facing>0?0:hb.w)-cam,hb.y+hb.h/2,hb.w,p.facing>0?-0.8:Math.PI-0.8,p.facing>0?0.8:Math.PI+0.8);ctx.stroke();ctx.restore();}}
    // Particles
    particlesRef.current.forEach(pt=>{ctx.globalAlpha=Math.min(1,pt.life*2.5);ctx.fillStyle=pt.col;ctx.beginPath();ctx.arc(pt.x-cam,pt.y,pt.sz/2,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;
    // Float texts (comic book style)
    floatsRef.current.forEach(ft=>{if(ft.ring!=null){ctx.globalAlpha=Math.max(0,ft.life*2);ctx.strokeStyle=ft.col;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(ft.x-cam,ft.y,ft.ring,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}if(ft.txt){ctx.globalAlpha=Math.min(1,ft.life*1.6);ctx.font=`bold ${ft.sz+2}px var(--font-bangers, "Impact", cursive)`;ctx.textAlign="center";ctx.strokeStyle="#111";ctx.lineWidth=3.5;ctx.strokeText(ft.txt,ft.x-cam,ft.y);ctx.fillStyle=ft.col;ctx.fillText(ft.txt,ft.x-cam,ft.y);ctx.globalAlpha=1;}});ctx.textAlign="left";
    ctx.restore();
  }

  // ---- main loop ----
  useEffect(()=>{
    const cv=cvRef.current;if(!cv)return;
    const ctx=cv.getContext("2d");if(!ctx)return;
    const renderCtx:Ctx=ctx;
    ctx.imageSmoothingEnabled=true;
    const KMAP:Record<string,string>={ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right",ArrowUp:"jump",KeyW:"jump",Space:"jump",KeyJ:"atk",KeyZ:"atk",KeyK:"sp",KeyX:"sp",KeyL:"dash",ShiftLeft:"dash",ShiftRight:"dash",KeyP:"pause",Escape:"pause"};
    const onKeyDown=(e:KeyboardEvent)=>{const k=KMAP[e.code];if(k){if(!keysRef.current[k])keysRef.current[k+"_p"]=true;keysRef.current[k]=true;if(["ArrowLeft","ArrowRight","ArrowUp","Space"].includes(e.code))e.preventDefault();}ensureAudio();if(k==="pause")togglePause();};
    const onKeyUp=(e:KeyboardEvent)=>{const k=KMAP[e.code];if(k)keysRef.current[k]=false;};
    window.addEventListener("keydown",onKeyDown);window.addEventListener("keyup",onKeyUp);
    let last=performance.now(),rafId=0;
    function loop(now:number){let dt=(now-last)/1000;last=now;if(dt>0.05)dt=0.05;perfTRef.current=now/1000;
      const st=stateRef.current;
      if(st==="play"){const p=player,keys=keysRef.current,h=heroRef.current;
        timeLeftRef.current-=dt;if(timeLeftRef.current<=0){timeLeftRef.current=0;if(!p.dead)loseGame("Time's up!");}
        if(comboTRef.current>0){comboTRef.current-=dt;if(comboTRef.current<=0)endCombo();}
        const sk=shakeRef.current;if(sk.t>0){sk.t-=dt;if(sk.t<=0)sk.mag=0;}
        if(!p.dead){const accel=h.speed,maxS=h.speed*(keys.dash?1.7:1);let mv=0;if(keys.left)mv-=1;if(keys.right)mv+=1;if(mv!==0){p.vx+=mv*accel*6*dt;p.vx=Math.max(-maxS,Math.min(maxS,p.vx));p.facing=mv;}else{p.vx*=p.onGround?0.78:0.92;if(Math.abs(p.vx)<3)p.vx=0;}if(p.onGround){p.coyote=0.1;p.jumpsLeft=p.maxJumps;}else p.coyote-=dt;if(pressed("jump"))p.jbuf=0.12;if(p.jbuf>0)p.jbuf-=dt;const cg=p.onGround||p.coyote>0;if(p.jbuf>0&&(cg||p.jumpsLeft>0)){if(!cg)p.jumpsLeft--;else p.jumpsLeft=p.maxJumps-1;p.vy=-h.jump;p.coyote=0;p.jbuf=0;SFX.jump();if(!cg)spark(p.x+p.w/2,p.y+p.h,8,"#cfe",70);}if(!keys.jump&&p.vy<-180)p.vy=-180;if(h.feat?.glide&&!p.onGround&&p.vy>0&&keys.jump)p.vy=Math.min(p.vy,70);if(pressed("atk")&&p.atkT<=0)doAttack();if(pressed("sp"))spawnSpecial();}
        p.atkT=Math.max(0,p.atkT-dt);p.vy+=GRAV*dt;if(p.vy>720)p.vy=720;moveBody(p,dt);if(p.onGround&&Math.abs(p.vx)>6)p.walk+=dt*Math.abs(p.vx)*0.06;p.inv=Math.max(0,p.inv-1);p.hurtT=Math.max(0,p.hurtT-dt);p.en=Math.min(p.maxen,p.en+14*dt);
        const lv=levelRef.current;if(p.y>H+20&&!p.dead){hurtPlayer(25,0);p.x=Math.max(20,camXRef.current+40);p.y=(lv?.groundTop??14)*TS-player.h-1;p.vy=0;p.vx=0;}
        if(p.atkT>0.05){const hb=attackHitbox();enemiesRef.current.forEach(e=>{if(!e.dead&&!p.atkHit.has(e)&&aabb(hb,e)){p.atkHit.add(e);damageEnemy(e,h.power,p.facing,1);}});const b=bossRef.current;if(b&&!b.dead&&!p.atkHit.has(b)&&aabb(hb,b)){p.atkHit.add(b);damageBoss(h.power,p.facing);}}
        enemiesRef.current.forEach(e=>updateEnemy(e,dt));enemiesRef.current=enemiesRef.current.filter(e=>!e.dead);if(bossRef.current)updateBoss(bossRef.current,dt);
        projectilesRef.current.forEach(pr=>updateProj(pr,dt));projectilesRef.current=projectilesRef.current.filter(pr=>pr.life>0);
        crystalsRef.current.forEach(cr=>{cr.t+=dt;if(cr.vy!=null){cr.vy+=GRAV*dt;cr.y+=cr.vy*dt;if(rectSolid(cr.x,cr.y+8,8,8)){cr.vy=0;cr.y=Math.floor((cr.y+8)/TS)*TS-8;}}if(!cr.got&&aabb({x:cr.x,y:cr.y,w:10,h:12},p)){cr.got=true;scoreRef2.current+=50;timeLeftRef.current+=4;p.en=Math.min(p.maxen,p.en+12);SFX.coin();floatTxt(cr.x,cr.y-6,"+4s","#5dff8f",10);spark(cr.x+4,cr.y+4,6,"#9af0ff",80);}});crystalsRef.current=crystalsRef.current.filter(cr=>!cr.got);
        particlesRef.current.forEach(pt=>{pt.vy+=(pt.g||0)*dt;pt.x+=pt.vx*dt;pt.y+=pt.vy*dt;pt.life-=dt;});particlesRef.current=particlesRef.current.filter(pt=>pt.life>0);
        floatsRef.current.forEach(ft=>{ft.y-=18*dt;ft.life-=dt;if(ft.ring!=null)ft.ring+=120*dt;});floatsRef.current=floatsRef.current.filter(ft=>ft.life>0);
        const target=Math.max(0,Math.min((lv?.pixW||W)-W,p.x+p.w/2-W*0.42));camXRef.current+=(target-camXRef.current)*Math.min(1,dt*8);
        if(lv&&!lv.boss&&!goalReachedRef.current&&lv.goalX!=null&&p.x+p.w>lv.goalX+6){goalReachedRef.current=true;stageClear();}
        updateHUD();
      }
      renderFrame(renderCtx);rafId=requestAnimationFrame(loop);
    }
    rafId=requestAnimationFrame(loop);
    return()=>{window.removeEventListener("keydown",onKeyDown);window.removeEventListener("keyup",onKeyUp);cancelAnimationFrame(rafId);};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);

  // Draw portraits when select screen is shown
  useEffect(()=>{
    if(screen!=="select")return;
    portraitRefs.current.forEach((cnv,i)=>{if(!cnv)return;const g=cnv.getContext("2d");if(!g)return;g.clearRect(0,0,60,72);g.save();g.translate(30,66);drawHeroComicLocal(g,HEROES[i],1.2,{walk:0,atk:0,air:0,facing:1,hurt:0});g.restore();});
  },[screen]);

  // Touch controls
  useEffect(()=>{
    if("ontouchstart" in window||navigator.maxTouchPoints>0){if(touchRef.current)touchRef.current.style.display="block";}
    function bindT(id:string,key:string){const el=document.getElementById(id);if(!el)return;const dn=(e:Event)=>{e.preventDefault();if(!keysRef.current[key])keysRef.current[key+"_p"]=true;keysRef.current[key]=true;ensureAudio();};const up=(e:Event)=>{e.preventDefault();keysRef.current[key]=false;};el.addEventListener("touchstart",dn,{passive:false});el.addEventListener("touchend",up,{passive:false});el.addEventListener("mousedown",dn);el.addEventListener("mouseup",up);el.addEventListener("mouseleave",up);}
    ["tLeft:left","tRight:right","tJump:jump","tAtk:atk","tSp:sp"].forEach(s=>{const[id,k]=s.split(":");bindT(id,k);});
  },[]);

  const handleSelectHero = useCallback((i:number)=>{
    setSelIdx(i);selIdxRef.current=i;heroRef.current=HEROES[i];SFX.sel();
    if(selInfoRef.current)selInfoRef.current.innerHTML=`<b style="color:#ffd23f">${HEROES[i].name}</b> · ${HEROES[i].desc}<br>Special: <b style="color:#39e6ff">${HEROES[i].sp.name}</b> (Energy ${HEROES[i].sp.cost})`;
  },[]);

  return (
    <div id="stage">
      <div id="wrap">
        <canvas ref={cvRef} width={480} height={272} />
        <div id="ui">
          {/* HUD */}
          <div id="hud" ref={hudDivRef} style={{display:"none"}}>
            <div className="hudtop">
              <div className="pcard">
                <canvas ref={hudPortRef} width={38} height={48} />
                <div className="bars">
                  <div className="pname" ref={hudNameRef}>—</div>
                  <div className="bar hp"><i ref={hpFillRef} /></div>
                  <div className="bar en"><i ref={enFillRef} /></div>
                </div>
              </div>
              <div className="center">
                <div className="tlabel arcade">TIME</div>
                <div className="timer arcade" ref={timerRef}>90</div>
              </div>
              <div className="right">
                <div>Stage <b ref={hStageRef}>1</b>/3</div>
                <div>Score <b ref={hScoreRef}>0</b></div>
              </div>
            </div>
            <div id="combo" className="comic" ref={comboRef}>x2</div>
            <div id="bossbar" ref={bossbarRef} style={{display:"none"}}>
              <div className="bn comic">BOSS</div>
              <div className="bar"><i ref={bossFillRef} /></div>
            </div>
          </div>

          {/* TITLE */}
          <div className={`screen${screen==="title"?" show":""}`} id="titleScreen">
            <div className="tag arcade">COMIC · ACTION · PLATFORM-FIGHTER</div>
            <div className="logo">
              <div className="l1">Compass Alliance</div>
              <div className="l2">HERO RUN</div>
            </div>
            <div className="sub">Inspired by <b>Super Mario</b> and the combat world of <b>Mortal Kombat</b> — run through stages, stomp monsters, chain combos and defeat the boss.<br/>All in a race against the clock. ⏱️</div>
            <button className="btn" onClick={()=>{ensureAudio();handleSelectHero(0);changeScreen("select");}}>▶ Start Game</button>
            <div className="keys">
              <span><kbd>←</kbd><kbd>→</kbd> Move</span>
              <span><kbd>↑</kbd>/<kbd>Space</kbd> Jump</span>
              <span><kbd>J</kbd> Attack</span>
              <span><kbd>K</kbd> Special</span>
              <span><kbd>L</kbd>/<kbd>Shift</kbd> Sprint</span>
            </div>
            <div className="credit">Original characters from &quot;Compass Alliance&quot; · G. Bracha · Comic Edition</div>
          </div>

          {/* SELECT */}
          <div className={`screen${screen==="select"?" show":""}`} id="selScreen" style={{justifyContent:"flex-start"}}>
            <h2>Choose Your Hero</h2>
            <div className="hint">Click a hero · Each has a unique special power</div>
            <div className="grid">
              {HEROES.map((h,i)=>(
                <div key={h.id} className={`hero${selIdx===i?" sel":""}`} onClick={()=>handleSelectHero(i)}>
                  <canvas ref={el=>{portraitRefs.current[i]=el;}} width={60} height={72} />
                  <div className="hn">{h.name}</div>
                  <div className="role">{h.role}</div>
                </div>
              ))}
            </div>
            <div className="selbar">
              <div className="selinfo" ref={selInfoRef}>—</div>
            </div>
            <button className="btn alt" onClick={()=>{ensureAudio();beginGame();}}>⚔️ Let&apos;s Go!</button>
          </div>

          {/* PAUSE */}
          <div className={`screen${screen==="pause"?" show":""}`} id="pauseScreen">
            <div className="big comic" style={{color:"#fff"}}>⏸ PAUSED</div>
            <button className="btn" onClick={()=>togglePause()}>Resume</button>
            <button className="btn gray" onClick={()=>{stateRef.current="title";if(hudDivRef.current)hudDivRef.current.style.display="none";handleSelectHero(selIdxRef.current);changeScreen("select");}}>Back to Select</button>
          </div>

          {/* WIN */}
          <div className={`screen${screen==="win"?" show":""}`} id="winScreen">
            <div className="big win comic">VICTORY!</div>
            <div className="sub">You defeated the Ancient Shade and saved the universe!</div>
            <div className="stats">
              <div>Score<br/><b ref={winScoreRef}>0</b></div>
              <div>Stages<br/><b ref={winStageRef}>3</b></div>
            </div>
            <button className="btn alt" onClick={()=>{stateRef.current="title";if(hudDivRef.current)hudDivRef.current.style.display="none";handleSelectHero(selIdxRef.current);changeScreen("select");}}>Play Again</button>
          </div>

          {/* LOSE */}
          <div className={`screen${screen==="lose"?" show":""}`} id="loseScreen">
            <div className="big lose comic">GAME OVER</div>
            <div className="sub" ref={loseMsgRef}>Time&apos;s up!</div>
            <button className="btn" onClick={()=>{resetPlayerStats();startStage(stageIdxRef.current);}}>Try Again</button>
            <button className="btn gray" onClick={()=>{stateRef.current="title";if(hudDivRef.current)hudDivRef.current.style.display="none";handleSelectHero(selIdxRef.current);changeScreen("select");}}>Choose Hero</button>
          </div>

          <div id="stageNote" ref={stageNoteRef} style={{display:"none"}}>
            <div className="s1 comic" ref={stageBigRef}>STAGE 1</div>
            <div className="s2" ref={stageSubRef}>GO!</div>
          </div>

          <div id="util">
            <button onClick={()=>{muteRef.current=!muteRef.current;muted=muteRef.current;}} title="Sound">🔊</button>
            <button onClick={()=>togglePause()} title="Pause">⏸</button>
          </div>

          <div id="touch" ref={touchRef}>
            <div className="tbtn" id="tLeft">◀</div>
            <div className="tbtn" id="tRight">▶</div>
            <div className="tbtn" id="tJump">▲</div>
            <div className="tbtn" id="tAtk">✊</div>
            <div className="tbtn" id="tSp">✦</div>
          </div>
        </div>
      </div>
    </div>
  );
}
