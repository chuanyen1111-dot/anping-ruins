import * as THREE from 'three';
import { createExplorerModel } from './player.js';

export const SYMBOLS = ['太陽', '船隻', '星星', '月亮'];
const SOLUTION = [0, 1, 2, 3]; // 太陽 -> 船隻 -> 星星 -> 月亮
const INITIAL_DISCS = [2, 0, 1, 2]; // 初始為 星星、太陽、船隻、星星

/**
 * 繪製 17 世紀荷蘭黃金時代海景油畫（三桅帆船破浪圖）
 */
function createNoonSeascapeCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');

  // 正午晴空漸層
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 220);
  skyGrad.addColorStop(0, '#2a6cb5');
  skyGrad.addColorStop(0.6, '#7cb7e8');
  skyGrad.addColorStop(1, '#f4dfaa');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, 512, 220);

  // 正午烈日
  const sunGrad = ctx.createRadialGradient(395, 72, 6, 395, 72, 65);
  sunGrad.addColorStop(0, '#fffce0');
  sunGrad.addColorStop(0.3, '#ffe078');
  sunGrad.addColorStop(1, 'rgba(255, 224, 120, 0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(395, 72, 65, 0, Math.PI * 2);
  ctx.fill();

  // 雲層（明暗對比）
  ctx.fillStyle = 'rgba(255, 250, 238, 0.72)';
  for (const [cx, cy, r] of [
    [95, 78, 32],
    [130, 72, 40],
    [165, 82, 28],
    [290, 54, 24],
    [318, 50, 28],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 深藍海面與浪濤
  const seaGrad = ctx.createLinearGradient(0, 200, 0, 360);
  seaGrad.addColorStop(0, '#1c4d6e');
  seaGrad.addColorStop(0.5, '#123652');
  seaGrad.addColorStop(1, '#0b2236');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, 200, 512, 160);

  // 繪製三桅帆船
  ctx.save();
  ctx.translate(230, 212);
  ctx.rotate(-0.04);

  // 船身
  ctx.fillStyle = '#3b2214';
  ctx.beginPath();
  ctx.moveTo(-95, -6);
  ctx.lineTo(92, -10);
  ctx.lineTo(70, 24);
  ctx.lineTo(-75, 24);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#d4a348';
  ctx.fillRect(-75, 0, 148, 4);

  // 斜桅
  ctx.strokeStyle = '#4f301b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(85, -8);
  ctx.lineTo(132, -26);
  ctx.stroke();

  // 三根主桅與風帆
  const masts = [
    { x: -55, h: 108, w: 38 },
    { x: 0, h: 132, w: 46 },
    { x: 52, h: 112, w: 38 },
  ];
  for (const m of masts) {
    ctx.strokeStyle = '#3b2214';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(m.x, -6);
    ctx.lineTo(m.x, -m.h);
    ctx.stroke();

    // 鼓起的主帆
    ctx.fillStyle = '#efe3c6';
    ctx.beginPath();
    ctx.moveTo(m.x - m.w * 0.5, -m.h * 0.85);
    ctx.quadraticCurveTo(m.x + m.w * 0.7, -m.h * 0.52, m.x - m.w * 0.45, -m.h * 0.25);
    ctx.lineTo(m.x + m.w * 0.45, -m.h * 0.25);
    ctx.quadraticCurveTo(m.x + m.w * 0.78, -m.h * 0.55, m.x + m.w * 0.48, -m.h * 0.85);
    ctx.closePath();
    ctx.fill();

    // 旗幟
    ctx.fillStyle = '#c84b31';
    ctx.fillRect(m.x, -m.h, 16, 7);
  }
  ctx.restore();

  // 前景白色浪花
  ctx.strokeStyle = 'rgba(235, 248, 255, 0.78)';
  ctx.lineWidth = 3;
  for (let row = 0; row < 5; row++) {
    const y = 232 + row * 26;
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 32) {
      const wy = y + Math.sin(x * 0.04 + row) * 6;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  }

  return canvas;
}

/**
 * 繪製 17 世紀荷蘭黃金時代風格海景油畫（深沉寫實偏暗調、筆觸與明暗對比，無文字與箭頭）
 */
function createDutchOilPaintingCanvas(theme) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');

  // 輔助繪製油畫厚塗雲霧筆觸
  const paintCloudBrush = (cx, cy, rx, ry, color) => {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // 輔助繪製古典帆船剪影
  const paintShip = (x, y, scale, hullColor, sailColor) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.fillStyle = hullColor;
    ctx.beginPath();
    ctx.moveTo(-68, -4);
    ctx.lineTo(66, -7);
    ctx.lineTo(50, 20);
    ctx.lineTo(-54, 20);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = hullColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(60, -6);
    ctx.lineTo(92, -20);
    ctx.stroke();

    for (const [mx, mh, sw] of [
      [-40, 82, 28],
      [0, 102, 36],
      [38, 86, 28],
    ]) {
      ctx.beginPath();
      ctx.moveTo(mx, -4);
      ctx.lineTo(mx, -mh);
      ctx.stroke();

      ctx.fillStyle = sailColor;
      ctx.beginPath();
      ctx.moveTo(mx - sw * 0.48, -mh * 0.84);
      ctx.quadraticCurveTo(mx + sw * 0.65, -mh * 0.52, mx - sw * 0.42, -mh * 0.24);
      ctx.lineTo(mx + sw * 0.44, -mh * 0.24);
      ctx.quadraticCurveTo(mx + sw * 0.72, -mh * 0.54, mx + sw * 0.46, -mh * 0.84);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  };

  if (theme === 'dawn') {
    // 1. 晨光出海：厚重深褐雲層透出破曉金曦，港灣待航商船
    const sky = ctx.createLinearGradient(0, 0, 0, 225);
    sky.addColorStop(0, '#1b1719');
    sky.addColorStop(0.55, '#463229');
    sky.addColorStop(0.85, '#8c5a32');
    sky.addColorStop(1, '#cfa15a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 225);

    const sunGlow = ctx.createRadialGradient(175, 205, 8, 175, 205, 115);
    sunGlow.addColorStop(0, '#fff2c2');
    sunGlow.addColorStop(0.28, 'rgba(232, 166, 78, 0.72)');
    sunGlow.addColorStop(1, 'rgba(140, 90, 50, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(40, 80, 270, 150);

    paintCloudBrush(120, 72, 110, 34, 'rgba(28, 22, 20, 0.72)');
    paintCloudBrush(340, 88, 130, 42, 'rgba(34, 26, 22, 0.68)');
    paintCloudBrush(230, 128, 95, 24, 'rgba(92, 62, 40, 0.45)');

    const sea = ctx.createLinearGradient(0, 220, 0, 360);
    sea.addColorStop(0, '#2a2826');
    sea.addColorStop(0.5, '#1b1f22');
    sea.addColorStop(1, '#0e1114');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 220, 512, 140);

    // 港灣堤岸剪影與商船
    ctx.fillStyle = '#141210';
    ctx.fillRect(0, 212, 115, 22);
    paintShip(330, 218, 0.85, '#19130f', '#7f694b');

    // 金色晨光水面波紋
    ctx.strokeStyle = 'rgba(235, 182, 98, 0.45)';
    ctx.lineWidth = 2.5;
    for (let y = 232; y < 340; y += 14) {
      ctx.beginPath();
      ctx.moveTo(130 + (y % 20), y);
      ctx.lineTo(225 - (y % 18), y);
      ctx.stroke();
    }
  } else if (theme === 'voyage') {
    // 2. 帆船破浪：深暗雲海透出斜射天光，三桅帆船乘風破浪
    const sky = ctx.createLinearGradient(0, 0, 0, 220);
    sky.addColorStop(0, '#131b24');
    sky.addColorStop(0.55, '#293949');
    sky.addColorStop(1, '#58676e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 220);

    // 斜射天光束
    ctx.save();
    const beam = ctx.createLinearGradient(390, 20, 220, 230);
    beam.addColorStop(0, 'rgba(236, 218, 174, 0.35)');
    beam.addColorStop(1, 'rgba(236, 218, 174, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(350, 0);
    ctx.lineTo(460, 0);
    ctx.lineTo(295, 240);
    ctx.lineTo(175, 240);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    paintCloudBrush(110, 66, 125, 42, 'rgba(18, 22, 28, 0.78)');
    paintCloudBrush(395, 92, 110, 38, 'rgba(22, 26, 32, 0.65)');

    const sea = ctx.createLinearGradient(0, 212, 0, 360);
    sea.addColorStop(0, '#1b313d');
    sea.addColorStop(0.5, '#11222b');
    sea.addColorStop(1, '#091217');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 212, 512, 148);

    paintShip(245, 218, 1.15, '#21150e', '#b5a282');

    // 暗海白沫浪濤
    ctx.strokeStyle = 'rgba(205, 218, 224, 0.42)';
    ctx.lineWidth = 2.5;
    for (let r = 0; r < 6; r++) {
      const y = 235 + r * 22;
      ctx.beginPath();
      for (let x = 0; x <= 512; x += 28) {
        const wy = y + Math.sin(x * 0.035 + r * 1.3) * 7;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
  } else if (theme === 'stars') {
    // 3. 夜空星辰：深邃星夜大洋，繁星與星座閃耀於厚雲之上
    const sky = ctx.createLinearGradient(0, 0, 0, 235);
    sky.addColorStop(0, '#070b16');
    sky.addColorStop(0.6, '#10192e');
    sky.addColorStop(1, '#1a273d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 235);

    // 繁密微星
    for (let i = 0; i < 95; i++) {
      const sx = (Math.abs(Math.sin(i * 19.7)) * 512) % 512;
      const sy = (Math.abs(Math.cos(i * 31.3)) * 185) % 185;
      const r = i % 7 === 0 ? 2.1 : 1.1;
      ctx.fillStyle = i % 5 === 0 ? 'rgba(255, 238, 185, 0.85)' : 'rgba(215, 232, 255, 0.7)';
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 亮星群（北極星與導航星芒）
    const constellation = [
      [185, 76],
      [230, 58],
      [278, 74],
      [310, 44],
      [264, 114],
    ];
    ctx.strokeStyle = 'rgba(170, 206, 255, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    constellation.forEach(([sx, sy], idx) => {
      if (idx === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.stroke();
    for (const [sx, sy] of constellation) {
      const glow = ctx.createRadialGradient(sx, sy, 1, sx, sy, 10);
      glow.addColorStop(0, '#fff9db');
      glow.addColorStop(1, 'rgba(255, 249, 219, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, sy, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    paintCloudBrush(95, 165, 120, 32, 'rgba(10, 14, 22, 0.72)');
    paintCloudBrush(415, 155, 130, 34, 'rgba(10, 14, 22, 0.68)');

    const sea = ctx.createLinearGradient(0, 232, 0, 360);
    sea.addColorStop(0, '#0e1928');
    sea.addColorStop(1, '#060b12');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 232, 512, 128);

    paintShip(265, 232, 0.78, '#0c0e14', '#2c3547');
  } else {
    // 4. 月夜海面：高懸明月映照銀白海波與遠方港灣要塞剪影
    const sky = ctx.createLinearGradient(0, 0, 0, 230);
    sky.addColorStop(0, '#090d16');
    sky.addColorStop(0.55, '#171f2e');
    sky.addColorStop(1, '#263142');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 230);

    // 月暈與明月
    const moonGlow = ctx.createRadialGradient(345, 86, 12, 345, 86, 78);
    moonGlow.addColorStop(0, '#f4f6fc');
    moonGlow.addColorStop(0.32, 'rgba(202, 218, 245, 0.42)');
    moonGlow.addColorStop(1, 'rgba(38, 49, 66, 0)');
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(345, 86, 78, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#eef2fa';
    ctx.beginPath();
    ctx.arc(345, 86, 22, 0, Math.PI * 2);
    ctx.fill();

    paintCloudBrush(165, 92, 135, 38, 'rgba(12, 16, 24, 0.74)');
    paintCloudBrush(425, 118, 100, 30, 'rgba(14, 18, 26, 0.65)');

    const sea = ctx.createLinearGradient(0, 228, 0, 360);
    sea.addColorStop(0, '#131d2b');
    sea.addColorStop(1, '#070b12');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 228, 512, 132);

    // 遠方石砌港灣要塞剪影與微弱燈火
    ctx.fillStyle = '#0d1016';
    ctx.fillRect(42, 198, 118, 32);
    ctx.fillRect(58, 184, 34, 16);
    ctx.fillStyle = 'rgba(224, 172, 86, 0.72)';
    ctx.fillRect(72, 208, 6, 8);
    ctx.fillRect(114, 212, 5, 7);

    paintShip(215, 228, 0.72, '#0c0f14', '#394354');

    // 海面銀白月光碎波反光
    ctx.strokeStyle = 'rgba(222, 234, 255, 0.48)';
    ctx.lineWidth = 2.5;
    for (let y = 236; y < 346; y += 11) {
      const span = 18 + ((y - 236) * 0.42);
      ctx.beginPath();
      ctx.moveTo(345 - span + Math.sin(y) * 8, y);
      ctx.lineTo(345 + span + Math.cos(y) * 8, y);
      ctx.stroke();
    }
  }

  // 古典油畫暗角與畫布細紋
  const vignette = ctx.createRadialGradient(256, 180, 110, 256, 180, 320);
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(8, 6, 4, 0.56)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, 512, 360);

  ctx.strokeStyle = 'rgba(20, 14, 10, 0.25)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 65; i++) {
    const x = (i * 53) % 512;
    const y = (i * 37) % 360;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 18, y + ((i % 3) - 1) * 4);
    ctx.stroke();
  }

  return canvas;
}

/**
 * 繪製古代金幣浮雕貼圖
 */
function createCoinTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#d49d35';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#ffdf88';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 112, 0, Math.PI * 2);
  ctx.stroke();

  // 太陽浮雕
  ctx.fillStyle = '#ffe9a3';
  ctx.beginPath();
  ctx.arc(128, 118, 36, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.strokeStyle = '#ffe9a3';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * 44, 118 + Math.sin(a) * 44);
    ctx.lineTo(128 + Math.cos(a) * 66, 118 + Math.sin(a) * 66);
    ctx.stroke();
  }

  ctx.fillStyle = '#734d0f';
  ctx.font = 'bold 28px serif';
  ctx.textAlign = 'center';
  ctx.fillText('VOC 1642', 128, 212);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 繪製航海指南針盤面貼圖
 */
function createCompassTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#192233';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#d9b25f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(128, 128, 114, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(128, 128, 86, 0, Math.PI * 2);
  ctx.stroke();

  // 星象刻紋
  ctx.fillStyle = '#ffe89c';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const x = 128 + Math.cos(a) * 100;
    const y = 128 + Math.sin(a) * 100;
    ctx.beginPath();
    ctx.arc(x, y, i % 2 === 0 ? 5 : 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // 中央羅盤星芒
  ctx.fillStyle = '#e5b85c';
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate((i * Math.PI) / 2);
    ctx.beginPath();
    ctx.moveTo(0, -64);
    ctx.lineTo(12, 0);
    ctx.lineTo(-12, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 繪製可旋轉石盤正面貼圖（12點鐘=太陽、9點鐘=船隻、6點鐘=星星、3點鐘=月亮）
 * 順時針旋轉 90° 時，會依序切換為：太陽 -> 船隻 -> 星星 -> 月亮
 */
function createStoneDiscTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // 石盤底色
  ctx.fillStyle = '#4a453f';
  ctx.fillRect(0, 0, 512, 512);

  // 內外雕刻圓環
  ctx.strokeStyle = '#26221e';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 256, 240, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#756b5e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(256, 256, 212, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(256, 256, 76, 0, Math.PI * 2);
  ctx.stroke();

  // 十字分隔線
  ctx.strokeStyle = '#2d2823';
  ctx.lineWidth = 5;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * 76, 256 + Math.sin(a) * 76);
    ctx.lineTo(256 + Math.cos(a) * 212, 256 + Math.sin(a) * 212);
    ctx.stroke();
  }

  // 1) 12 點鐘 (256, 108) -> 太陽
  ctx.save();
  ctx.translate(256, 108);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 5;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 27, Math.sin(a) * 27);
    ctx.lineTo(Math.cos(a) * 40, Math.sin(a) * 40);
    ctx.stroke();
  }
  ctx.restore();

  // 2) 9 點鐘 (108, 256) -> 船隻（轉為 -90° 朝向盤心上方以便辨識）
  ctx.save();
  ctx.translate(108, 256);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#e6c79c';
  ctx.beginPath();
  ctx.moveTo(-34, 8);
  ctx.lineTo(34, 8);
  ctx.lineTo(22, 26);
  ctx.lineTo(-22, 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff3dc';
  ctx.beginPath();
  ctx.moveTo(-4, 6);
  ctx.lineTo(-4, -34);
  ctx.lineTo(24, -4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-10, 6);
  ctx.lineTo(-10, -24);
  ctx.lineTo(-28, 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 3) 6 點鐘 (256, 404) -> 星星
  ctx.save();
  ctx.translate(256, 404);
  ctx.fillStyle = '#aee2ff';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 36 : 15;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 4) 3 點鐘 (404, 256) -> 月亮
  ctx.save();
  ctx.translate(404, 256);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = '#e8edf5';
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a453f';
  ctx.beginPath();
  ctx.arc(13, -6, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 繪製月亮表面紋理
 */
function createMoonTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#edf3ff';
  ctx.fillRect(0, 0, 256, 256);

  const craters = [
    [82, 74, 24],
    [156, 98, 32],
    [118, 168, 28],
    [66, 152, 16],
    [188, 174, 20],
    [134, 52, 14],
  ];
  for (const [cx, cy, r] of craters) {
    ctx.fillStyle = 'rgba(155, 172, 204, 0.42)';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 繪製月亮光暈貼圖
 */
function createGlowSpriteTexture(innerColor = 'rgba(225, 238, 255, 0.9)', outerColor = 'rgba(120, 165, 235, 0)') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 126);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.38, 'rgba(195, 218, 255, 0.32)');
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 建立出海過場的三桅帆船、星夜星群、明月海面與主角掌舵場景
 */
function createSailingCutsceneGroup() {
  const group = new THREE.Group();
  group.name = 'SailingCutscene';
  group.visible = false;

  // 清冷月光主光源（營造海面月光反光）
  const moonLight = new THREE.DirectionalLight(0xcbe0ff, 3.2);
  moonLight.position.set(12, 28, -125);
  group.add(moonLight);

  const seaHemi = new THREE.HemisphereLight(0x5273a8, 0x091422, 0.95);
  group.add(seaHemi);

  // 高懸夜空的明月與柔光暈
  const moonTex = createMoonTexture();
  const moonSphere = new THREE.Mesh(
    new THREE.SphereGeometry(6.4, 28, 28),
    new THREE.MeshBasicMaterial({ map: moonTex, color: 0xf4f8ff })
  );
  moonSphere.position.set(12, 26, -125);
  group.add(moonSphere);

  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowSpriteTexture(),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  moonHalo.position.copy(moonSphere.position);
  moonHalo.scale.set(34, 34, 1);
  group.add(moonHalo);

  // 遠處海面月光反光補光
  const moonGlintLight = new THREE.PointLight(0xa8cbff, 4.2, 110, 1.1);
  moonGlintLight.position.set(10, 4.2, -72);
  group.add(moonGlintLight);

  // 繁密夜空星海
  const starCount = 680;
  const starPositions = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  const palette = [
    new THREE.Color(0xffffff),
    new THREE.Color(0xd2e6ff),
    new THREE.Color(0xfff0c2),
  ];

  for (let i = 0; i < starCount; i++) {
    const theta = ((i * 137.508) % 360) * (Math.PI / 180);
    const phi = Math.acos(0.08 + ((i * 0.6180339) % 0.9)); // 上半球分布
    const r = 128 + (i % 19);
    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.cos(phi) + 4;
    starPositions[i * 3 + 2] = -Math.abs(r * Math.sin(phi) * Math.sin(theta)) - 15;

    const c = palette[i % palette.length];
    starColors[i * 3] = c.r;
    starColors[i * 3 + 1] = c.g;
    starColors[i * 3 + 2] = c.b;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  const starMat = new THREE.PointsMaterial({
    size: 1.05,
    vertexColors: true,
    transparent: true,
    opacity: 0.92,
  });
  const starField = new THREE.Points(starGeo, starMat);
  group.add(starField);

  // 三組夜空星座（連線與亮星）
  const constellations = [
    [
      [-42, 26, -112],
      [-32, 31, -114],
      [-23, 28, -115],
      [-16, 35, -113],
      [-8, 33, -116],
      [-14, 41, -112],
    ],
    [
      [28, 34, -115],
      [37, 39, -113],
      [44, 32, -114],
      [35, 25, -112],
      [28, 34, -115],
    ],
    [
      [-6, 44, -118],
      [2, 48, -119],
      [9, 43, -118],
      [1, 38, -117],
    ],
  ];

  const lineVerts = [];
  const majorStarVerts = [];
  for (const chain of constellations) {
    for (let i = 0; i < chain.length; i++) {
      majorStarVerts.push(...chain[i]);
      if (i < chain.length - 1) {
        lineVerts.push(...chain[i], ...chain[i + 1]);
      }
    }
  }

  const constLineGeo = new THREE.BufferGeometry();
  constLineGeo.setAttribute('position', new THREE.Float32BufferAttribute(lineVerts, 3));
  const constLines = new THREE.LineSegments(
    constLineGeo,
    new THREE.LineBasicMaterial({ color: 0x8db9ff, transparent: true, opacity: 0.34 })
  );
  group.add(constLines);

  const majorStarGeo = new THREE.BufferGeometry();
  majorStarGeo.setAttribute('position', new THREE.Float32BufferAttribute(majorStarVerts, 3));
  const majorStars = new THREE.Points(
    majorStarGeo,
    new THREE.PointsMaterial({ color: 0xfff3c4, size: 2.1 })
  );
  group.add(majorStars);

  // 海面（低粗糙度帶動月光水面波光反射）
  const oceanGeo = new THREE.PlaneGeometry(260, 260, 56, 56);
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanMat = new THREE.MeshStandardMaterial({
    color: 0x0b2238,
    roughness: 0.14,
    metalness: 0.52,
  });
  const ocean = new THREE.Mesh(oceanGeo, oceanMat);
  group.add(ocean);

  // 古老三桅帆船模型
  const ship = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x4d2e1b, roughness: 0.78 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x351e10, roughness: 0.82 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xd4a448, roughness: 0.4, metalness: 0.6 });
  const sailMat = new THREE.MeshStandardMaterial({ color: 0xede3c9, roughness: 0.85, side: THREE.DoubleSide });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.8, 10.5), hullMat);
  hull.position.y = 0.7;
  ship.add(hull);

  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.85, 3.8, 4), hullMat);
  bow.rotation.x = -Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.position.set(0, 0.85, -6.9);
  ship.add(bow);

  const deckTrim = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.18, 10.6), trimMat);
  deckTrim.position.y = 1.62;
  ship.add(deckTrim);

  // 船尾加高後甲板（Quarterdeck）與護欄
  const quarterDeck = new THREE.Mesh(new THREE.BoxGeometry(3.18, 0.56, 3.2), darkWoodMat);
  quarterDeck.position.set(0, 1.98, 3.65);
  ship.add(quarterDeck);

  const sternTrim = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.12, 3.28), trimMat);
  sternTrim.position.set(0, 2.28, 3.65);
  ship.add(sternTrim);

  for (const rx of [-1.52, 1.52]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, 3.1), darkWoodMat);
    rail.position.set(rx, 2.55, 3.65);
    ship.add(rail);
  }
  const sternBackRail = new THREE.Mesh(new THREE.BoxGeometry(3.14, 0.45, 0.1), darkWoodMat);
  sternBackRail.position.set(0, 2.55, 5.2);
  ship.add(sternBackRail);

  // 船尾暖黃航海提燈
  const sternLantern = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.34, 0.24),
    new THREE.MeshBasicMaterial({ color: 0xffcf70 })
  );
  sternLantern.position.set(0, 3.02, 5.28);
  ship.add(sternLantern);
  const sternLight = new THREE.PointLight(0xffb954, 2.8, 9, 1.5);
  sternLight.position.set(0, 3.25, 4.9);
  ship.add(sternLight);

  // 船尾舵輪與舵柱
  const helmPost = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.92, 0.24), darkWoodMat);
  helmPost.position.set(0, 2.74, 3.92);
  ship.add(helmPost);

  const wheelGroup = new THREE.Group();
  wheelGroup.position.set(0, 3.22, 4.08);
  const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.045, 10, 20), trimMat);
  wheelGroup.add(wheelRim);
  const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.12, 12), trimMat);
  wheelHub.rotation.x = Math.PI / 2;
  wheelGroup.add(wheelHub);
  for (let i = 0; i < 8; i++) {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.92, 6), darkWoodMat);
    spoke.rotation.z = (i * Math.PI) / 4;
    wheelGroup.add(spoke);
  }
  ship.add(wheelGroup);

  // 探險者主角模型站立於船尾舵輪後方掌舵（面向 -Z 航行方向）
  const captain = createExplorerModel({ withHeadlamp: false });
  captain.root.position.set(0, 2.34, 4.58);
  captain.root.rotation.y = Math.PI;
  captain.leftArmPivot.rotation.x = -1.18;
  captain.rightArmPivot.rotation.x = -1.18;
  captain.leftArmPivot.rotation.z = -0.14;
  captain.rightArmPivot.rotation.z = 0.14;
  ship.add(captain.root);

  const bowsprit = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 4.2, 8), hullMat);
  bowsprit.rotation.x = Math.PI / 2 - 0.28;
  bowsprit.position.set(0, 2.0, -7.8);
  ship.add(bowsprit);

  // 三根桅杆與風帆（微鼓弧形風帆）
  for (const [mz, mh, sw] of [
    [-2.8, 7.2, 3.8],
    [0.2, 8.8, 4.6],
    [3.0, 6.6, 3.3],
  ]) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, mh, 10), hullMat);
    mast.position.set(0, 1.6 + mh / 2, mz);
    ship.add(mast);

    const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, sw + 0.6, 8), hullMat);
    yard.rotation.z = Math.PI / 2;
    yard.position.set(0, 1.6 + mh * 0.76, mz);
    ship.add(yard);

    const sailGeo = new THREE.PlaneGeometry(sw, mh * 0.52, 8, 6);
    const sPos = sailGeo.attributes.position;
    for (let i = 0; i < sPos.count; i++) {
      const sx = sPos.getX(i) / (sw / 2);
      const sy = sPos.getY(i) / ((mh * 0.52) / 2);
      const billow = (1 - sx * sx * 0.65) * (1 - sy * sy * 0.75) * 0.55;
      sPos.setZ(i, -billow);
    }
    sailGeo.computeVertexNormals();
    const sail = new THREE.Mesh(sailGeo, sailMat);
    sail.position.set(0, 1.6 + mh * 0.5, mz - 0.15);
    ship.add(sail);
  }

  ship.position.set(0, 0.1, 0);
  group.add(ship);

  return {
    group,
    ship,
    oceanGeo,
    update(elapsed, progress) {
      // 船隻朝遠方月夜海平線 (-Z) 航行
      ship.position.z = -progress * 26;
      ship.rotation.z = Math.sin(elapsed * 1.9) * 0.04;
      ship.rotation.x = Math.cos(elapsed * 1.4) * 0.025;
      ship.position.y = Math.sin(elapsed * 2.1) * 0.14;

      // 舵輪轉動與主角微幅掌舵動作
      const steerAngle = Math.sin(elapsed * 0.95) * 0.24;
      wheelGroup.rotation.z = steerAngle;
      captain.leftArmPivot.rotation.x = -1.18 + steerAngle * 0.25;
      captain.rightArmPivot.rotation.x = -1.18 - steerAngle * 0.25;

      // 星海微幅閃爍
      starMat.opacity = 0.82 + Math.sin(elapsed * 2.2) * 0.12;

      // 海浪起伏
      const pos = oceanGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vz = pos.getZ(i);
        pos.setY(i, Math.sin(vx * 0.18 + elapsed * 2.2) * 0.26 + Math.cos(vz * 0.14 + elapsed * 1.7) * 0.2);
      }
      pos.needsUpdate = true;
      oceanGeo.computeVertexNormals();
    },
  };
}

/**
 * 集中管理遺跡所有解謎互動、道具收集、背包與過場動畫
 */
export function createPuzzleSystem(scene, world, player, camera, callbacks) {
  const {
    onPlaySfx,
    onFeedback,
    onStateChange,
    onOpenClueModal,
    onVictory,
  } = callbacks;

  const group = new THREE.Group();
  scene.add(group);

  const seascapeCanvas = createNoonSeascapeCanvas();
  const seascapeDataUrl = seascapeCanvas.toDataURL('image/png');

  const wallPaintingThemes = [
    {
      id: 'wallPaintDawn',
      theme: 'dawn',
      x: -8.36,
      y: 2.25,
      z: -14.0,
      rotY: Math.PI / 2,
      ix: -7.5,
      iz: -14.0,
      badge: '儲藏室油畫 I（不計入收集進度）',
      title: '壁畫《破曉晨曦之港》',
      story:
        '一幅 17 世紀荷蘭黃金時代油畫。厚重深褐雲層在破曉時分裂開一線金芒，港灣商船正於微亮晨光中整備待發。',
      quote: '「曙光初露之時，遠航的序章才正要揭幕。」',
    },
    {
      id: 'wallPaintVoyage',
      theme: 'voyage',
      x: -5.6,
      y: 2.25,
      z: -19.72,
      rotY: 0,
      ix: -5.6,
      iz: -18.8,
      badge: '儲藏室油畫 II（不計入收集進度）',
      title: '壁畫《狂濤破浪之舟》',
      story:
        '一幅 17 世紀荷蘭黃金時代海景油畫。深沉墨藍巨浪翻湧，一束天光穿雲照亮乘風破浪的三桅帆船，展現遠渡重洋的航行景致。',
      quote: '「既已離岸，唯有鼓滿風帆、無畏巨浪前行。」',
    },
    {
      id: 'wallPaintStars',
      theme: 'stars',
      x: 5.6,
      y: 2.25,
      z: -19.72,
      rotY: 0,
      ix: 5.6,
      iz: -18.8,
      badge: '儲藏室油畫 III（不計入收集進度）',
      title: '壁畫《星辰指引之夜》',
      story:
        '一幅 17 世紀荷蘭黃金時代夜海油畫。白晝消逝、夜色籠罩無邊洋面，唯見厚重雲隙間閃耀著指引航向的璀璨星群。',
      quote: '「失去陸標之後，抬頭仰望便能看見不滅的航標。」',
    },
    {
      id: 'wallPaintMoon',
      theme: 'moon',
      x: 8.36,
      y: 2.25,
      z: -14.0,
      rotY: -Math.PI / 2,
      ix: 7.5,
      iz: -14.0,
      badge: '儲藏室油畫 IV（不計入收集進度）',
      title: '壁畫《銀月歸航之灣》',
      story:
        '一幅 17 世紀荷蘭黃金時代月夜海景油畫。清冷明月高懸於深邃夜空，銀白月影鋪展於波面，照亮遠方守望港灣的石砌要塞。',
      quote: '「當銀月映照歸途與石門，漫長航程終將迎來終點。」',
    },
  ];

  const wallPaintingCanvases = {};
  const wallPaintingDataUrls = {};
  for (const wp of wallPaintingThemes) {
    const c = createDutchOilPaintingCanvas(wp.theme);
    wallPaintingCanvases[wp.id] = c;
    wallPaintingDataUrls[wp.id] = c.toDataURL('image/png');
  }

  // 所有線索與道具資料定義
  const CLUE_DATA = {
    stele: {
      id: 'stele',
      badge: '入口石碑（月亮線索・不計入收集進度）',
      title: '入口石碑｜守衛者銘文',
      story:
        '石碑上刻著古老航海者的銘文，講述守衛者在深沉夜色中守護秘寶，直到月亮升起，才允許探險者開啟最後一道鎖。',
      quote: '「黑夜降臨，唯有月亮照亮守衛者沉睡的石門。」',
      imageUrl: null,
      countsTowardProgress: false,
    },
    coin: {
      id: 'coin',
      badge: '線索道具 1 / 3（太陽）',
      title: '太陽｜古代錢幣',
      story:
        '一枚鑄有荷蘭東印度公司（VOC）印記的古老金幣，幣面浮雕著破曉晨曦、旭日初升的景象。過去商隊總在白天晨光初現時於岸上整裝，敲定啟航與行動順序的第一步。',
      quote: '「白天晨曦初現，商隊於晴晝敲定啟航順序——第一步始於太陽。」',
      imageUrl: null,
      countsTowardProgress: true,
    },
    painting: {
      id: 'painting',
      badge: '線索道具 2 / 3（船隻）',
      title: '船隻｜正午破浪海景油畫',
      story:
        '一幅 17 世紀荷蘭黃金時代風格的海景油畫。畫作使用深色厚重木框，採用鮮明明暗對比與細膩寫實筆觸，描繪正午烈日高照的海面上，一艘三桅帆船乘風破浪駛向遠洋。',
      quote: '「油畫描繪正午烈陽高照、帆船乘風破浪的貿易航景——破浪前行的是船隻。」',
      imageUrl: seascapeDataUrl,
      countsTowardProgress: true,
    },
    compass: {
      id: 'compass',
      badge: '線索道具 3 / 3（星星）',
      title: '星星｜航海指南針',
      story:
        '一只銅製航海指南針，盤面旁刻著夜航定位的星象記號。當白晝消逝、進入沒有陸標的茫茫夜海時，領航員必須仰望星辰辨明方向。',
      quote: '「羅盤邊緣刻著夜航星圖——指引航向的是星星。」',
      imageUrl: null,
      countsTowardProgress: true,
    },
  };

  for (const wp of wallPaintingThemes) {
    CLUE_DATA[wp.id] = {
      id: wp.id,
      badge: wp.badge,
      title: wp.title,
      story: wp.story,
      quote: wp.quote,
      imageUrl: wallPaintingDataUrls[wp.id],
      countsTowardProgress: false,
    };
  }

  // 狀態集中管理
  const state = {
    steleRead: false,
    wallPaintingsRead: {
      wallPaintDawn: false,
      wallPaintVoyage: false,
      wallPaintStars: false,
      wallPaintMoon: false,
    },
    collected: {
      coin: false,
      painting: false,
      compass: false,
    },
    discIndices: [...INITIAL_DISCS],
    puzzleSolved: false,
    doorOpen: false,
    chestOpened: false,
    chartObtained: false,
    cutsceneActive: false,
    cutsceneElapsed: 0,
    cutsceneCaptionShown: false,
  };

  // =========================================================
  // 1. 入口石碑（地下入口下層前廳）
  // =========================================================
  const steleGroup = new THREE.Group();
  steleGroup.position.set(-3.8, 0, 7.2);
  steleGroup.rotation.y = 0.45;
  group.add(steleGroup);

  const steleBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.35, 0.8),
    new THREE.MeshStandardMaterial({ color: 0x3b3732, roughness: 0.9 })
  );
  steleBase.position.y = 0.175;
  steleBase.castShadow = true;
  steleGroup.add(steleBase);

  const steleBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 2.0, 0.36),
    new THREE.MeshStandardMaterial({ color: 0x524c44, roughness: 0.85 })
  );
  steleBody.position.y = 1.3;
  steleBody.castShadow = true;
  steleGroup.add(steleBody);

  // 石碑月亮徽記
  const steleMoonRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.2, 0.04, 8, 24),
    new THREE.MeshStandardMaterial({ color: 0xd9e3f0, emissive: 0x304560, roughness: 0.4 })
  );
  steleMoonRing.position.set(0, 1.9, 0.19);
  steleGroup.add(steleMoonRing);

  world.addCollider({
    active: true,
    minX: -4.5,
    maxX: -3.1,
    minY: 0,
    maxY: 2.3,
    minZ: 6.6,
    maxZ: 7.8,
  });

  // =========================================================
  // 2. 可收集道具 1：太陽｜古代錢幣（走廊東側壁龕）
  // =========================================================
  const coinTex = createCoinTexture();
  const coinMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.06, 24),
    new THREE.MeshStandardMaterial({
      map: coinTex,
      color: 0xffd56b,
      metalness: 0.82,
      roughness: 0.25,
      emissive: 0x4a3100,
    })
  );
  coinMesh.rotation.x = Math.PI / 2;
  coinMesh.position.set(4.9, 1.35, -2.0);
  coinMesh.castShadow = true;
  group.add(coinMesh);

  const coinLight = new THREE.PointLight(0xffcb57, 1.8, 4.5);
  coinLight.position.set(4.9, 1.55, -2.0);
  group.add(coinLight);

  // =========================================================
  // 3. 可收集道具 2：船隻｜正午破浪海景油畫（儲藏室西側畫架）
  // =========================================================
  const paintingGroup = new THREE.Group();
  paintingGroup.position.set(-5.4, 1.48, -14.0);
  paintingGroup.rotation.y = 0.55;
  group.add(paintingGroup);

  const frameMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.16, 0.86, 0.09),
    new THREE.MeshStandardMaterial({ color: 0x362012, roughness: 0.72 })
  );
  frameMesh.castShadow = true;
  paintingGroup.add(frameMesh);

  const seascapeTex = new THREE.CanvasTexture(seascapeCanvas);
  seascapeTex.colorSpace = THREE.SRGBColorSpace;
  const artMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.98, 0.68),
    new THREE.MeshStandardMaterial({ map: seascapeTex, roughness: 0.55 })
  );
  artMesh.position.z = 0.05;
  paintingGroup.add(artMesh);

  const paintingLight = new THREE.PointLight(0xffe6b3, 1.6, 5.0);
  paintingLight.position.set(-5.0, 2.0, -13.4);
  group.add(paintingLight);

  // =========================================================
  // 4. 可收集道具 3：星星｜航海指南針（儲藏室東側石台）
  // =========================================================
  const compassGroup = new THREE.Group();
  compassGroup.position.set(5.4, 1.15, -14.0);
  group.add(compassGroup);

  const compassCase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.34, 0.1, 24),
    new THREE.MeshStandardMaterial({ color: 0xc5923c, metalness: 0.8, roughness: 0.3 })
  );
  compassGroup.add(compassCase);

  const compassTex = createCompassTexture();
  const compassDial = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.26, 0.11, 24),
    new THREE.MeshStandardMaterial({ map: compassTex, roughness: 0.35 })
  );
  compassGroup.add(compassDial);

  const compassNeedle = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.02, 0.36),
    new THREE.MeshStandardMaterial({ color: 0xe63946, metalness: 0.4, roughness: 0.3 })
  );
  compassNeedle.position.y = 0.07;
  compassGroup.add(compassNeedle);

  const compassLight = new THREE.PointLight(0x9ed8ff, 1.5, 4.5);
  compassLight.position.set(5.4, 1.65, -14.0);
  group.add(compassLight);

  // =========================================================
  // 5. 儲藏室牆面多幅 17 世紀荷蘭黃金時代海景油畫（不計入收集進度）
  // =========================================================
  const darkFrameMat = new THREE.MeshStandardMaterial({ color: 0x26160c, roughness: 0.72 });
  const innerGiltMat = new THREE.MeshStandardMaterial({ color: 0x7d5e2d, metalness: 0.55, roughness: 0.4 });

  for (const wp of wallPaintingThemes) {
    const wpGroup = new THREE.Group();
    wpGroup.position.set(wp.x, wp.y, wp.z);
    wpGroup.rotation.y = wp.rotY;
    group.add(wpGroup);

    const outerFrame = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.65, 0.12), darkFrameMat);
    outerFrame.castShadow = true;
    wpGroup.add(outerFrame);

    const innerTrim = new THREE.Mesh(new THREE.BoxGeometry(2.08, 1.42, 0.13), innerGiltMat);
    wpGroup.add(innerTrim);

    const tex = new THREE.CanvasTexture(wallPaintingCanvases[wp.id]);
    tex.colorSpace = THREE.SRGBColorSpace;
    const artPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.96, 1.3),
      new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.12,
        roughness: 0.58,
      })
    );
    artPlane.position.z = 0.07;
    wpGroup.add(artPlane);
  }

  // =========================================================
  // 6. 中央機關室：四枚獨立可旋轉圓形石盤
  // =========================================================
  const discTexture = createStoneDiscTexture();
  const discs = [];
  const discXPositions = [-3.45, -1.15, 1.15, 3.45];
  const discZ = -30.7;

  for (let i = 0; i < 4; i++) {
    const x = discXPositions[i];
    const pedestalGroup = new THREE.Group();
    pedestalGroup.position.set(x, 0.25, discZ);
    group.add(pedestalGroup);

    // 石座底座
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.85, 1.0),
      new THREE.MeshStandardMaterial({ color: 0x45403a, roughness: 0.88 })
    );
    base.position.y = 0.425;
    base.castShadow = true;
    base.receiveShadow = true;
    pedestalGroup.add(base);

    // 傾斜座架（朝 +Z 面向玩家，傾斜 38 度方便閱讀）
    const holder = new THREE.Group();
    holder.position.set(0, 1.15, 0.05);
    holder.rotation.x = -0.58;
    pedestalGroup.add(holder);

    // 外圈發光環
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x6b6154,
      emissive: 0x000000,
      emissiveIntensity: 1.0,
      metalness: 0.45,
      roughness: 0.45,
    });
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.06, 12, 36), ringMat);
    holder.add(outerRing);

    // 石盤本體（正面朝 +Z，順時針旋轉即減少 rotation.z）
    const discBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.64, 0.64, 0.12, 36),
      new THREE.MeshStandardMaterial({ color: 0x3b3630, roughness: 0.85 })
    );
    discBody.rotation.x = Math.PI / 2;

    const discFaceMat = new THREE.MeshStandardMaterial({
      map: discTexture,
      roughness: 0.72,
      emissive: 0x000000,
    });
    const discFace = new THREE.Mesh(new THREE.CircleGeometry(0.63, 36), discFaceMat);
    discFace.position.z = 0.065;

    const discRotor = new THREE.Group();
    discRotor.add(discBody);
    discRotor.add(discFace);
    holder.add(discRotor);

    // 頂部金色指標刻痕（固定在 12 點鐘方向）
    const pointerMat = new THREE.MeshStandardMaterial({
      color: 0xffd166,
      emissive: 0x614400,
      metalness: 0.85,
      roughness: 0.25,
    });
    const pointer = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 4), pointerMat);
    pointer.rotation.z = Math.PI;
    pointer.position.set(0, 0.77, 0.07);
    holder.add(pointer);

    // 碰撞箱（避免角色穿過石盤基座）
    world.addCollider({
      active: true,
      minX: x - 0.68,
      maxX: x + 0.68,
      minY: 0,
      maxY: 1.8,
      minZ: discZ - 0.55,
      maxZ: discZ + 0.55,
    });

    const initialIndex = INITIAL_DISCS[i];
    const initialAngle = -initialIndex * (Math.PI / 2);
    discRotor.rotation.z = initialAngle;

    discs.push({
      slot: i,
      x,
      z: discZ,
      rotor: discRotor,
      ringMat,
      faceMat: discFaceMat,
      index: initialIndex,
      currentAngle: initialAngle,
      targetAngle: initialAngle,
      rotating: false,
      pendingCheck: false,
    });
  }

  // =========================================================
  // 7. 巨型石門（通往最終寶藏室 Z = -37.0）
  // =========================================================
  const doorMesh = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 4.2, 0.55),
    new THREE.MeshStandardMaterial({ color: 0x3b3630, roughness: 0.88 })
  );
  doorMesh.position.set(0, 2.1, -37.0);
  doorMesh.castShadow = true;
  doorMesh.receiveShadow = true;
  group.add(doorMesh);

  const doorTrim = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 3.6, 0.62),
    new THREE.MeshStandardMaterial({ color: 0x5c4b32, metalness: 0.35, roughness: 0.6 })
  );
  doorMesh.add(doorTrim);

  const doorCollider = {
    id: 'stone-door',
    active: true,
    minX: -2.2,
    maxX: 2.2,
    minY: 0,
    maxY: 4.2,
    minZ: -37.3,
    maxZ: -36.7,
  };
  world.addCollider(doorCollider);
  world.addCameraObstacle(doorMesh);

  // =========================================================
  // 8. 最終寶藏室：古代航海寶箱與失落的航海圖
  // =========================================================
  const chestGroup = new THREE.Group();
  chestGroup.position.set(0, 0.35, -44.6);
  group.add(chestGroup);

  const chestWoodMat = new THREE.MeshStandardMaterial({ color: 0x4a2c16, roughness: 0.72 });
  const chestGoldMat = new THREE.MeshStandardMaterial({
    color: 0xe6b44c,
    metalness: 0.82,
    roughness: 0.25,
    emissive: 0x382400,
  });

  const chestBody = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.75, 1.0), chestWoodMat);
  chestBody.position.y = 0.375;
  chestBody.castShadow = true;
  chestGroup.add(chestBody);

  const chestBand = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.14, 1.04), chestGoldMat);
  chestBand.position.y = 0.68;
  chestGroup.add(chestBand);

  const chestLidPivot = new THREE.Group();
  chestLidPivot.position.set(0, 0.75, -0.5);
  chestGroup.add(chestLidPivot);

  const chestLid = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.36, 1.02), chestWoodMat);
  chestLid.position.set(0, 0.18, 0.5);
  chestLid.castShadow = true;
  chestLidPivot.add(chestLid);

  const chestLock = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.08), chestGoldMat);
  chestLock.position.set(0, 0.02, 1.03);
  chestLidPivot.add(chestLock);

  // 寶箱內發光的失落航海圖捲軸
  const chartMesh = new THREE.Group();
  chartMesh.position.set(0, 0.62, 0);
  const parchmentMat = new THREE.MeshStandardMaterial({
    color: 0xf4e3b8,
    emissive: 0x755210,
    roughness: 0.65,
  });
  const scrollBody = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.78, 12), parchmentMat);
  scrollBody.rotation.z = Math.PI / 2;
  chartMesh.add(scrollBody);
  const scrollRibbon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.1, 12),
    new THREE.MeshStandardMaterial({ color: 0xa62c2b })
  );
  scrollRibbon.rotation.z = Math.PI / 2;
  chartMesh.add(scrollRibbon);
  chestGroup.add(chartMesh);

  // 主角過場手持展開的 3D 航海圖
  const unfurledChart = new THREE.Mesh(
    new THREE.PlaneGeometry(0.75, 0.52),
    new THREE.MeshStandardMaterial({
      color: 0xf7e7c1,
      emissive: 0x5c3d0e,
      side: THREE.DoubleSide,
      roughness: 0.7,
    })
  );
  unfurledChart.visible = false;
  scene.add(unfurledChart);

  const chestLight = new THREE.PointLight(0xffd269, 0, 8.0);
  chestLight.position.set(0, 1.4, -44.6);
  group.add(chestLight);

  world.addCollider({
    active: true,
    minX: -0.85,
    maxX: 0.85,
    minY: 0,
    maxY: 1.5,
    minZ: -45.2,
    maxZ: -44.0,
  });

  // =========================================================
  // 9. 出海結局 3D 過場群組
  // =========================================================
  const sailingCutscene = createSailingCutsceneGroup();
  scene.add(sailingCutscene.group);

  const fadeEl = document.getElementById('cutscene-fade');
  const captionEl = document.getElementById('cutscene-caption');
  const cutsceneOverlay = document.getElementById('cutscene-overlay');

  /**
   * 取得收集數量 (0..3)
   */
  function getCollectedCount() {
    let count = 0;
    if (state.collected.coin) count++;
    if (state.collected.painting) count++;
    if (state.collected.compass) count++;
    return count;
  }

  /**
   * 取得當前主線任務提示
   */
  function getCurrentQuestText() {
    if (state.chartObtained) return '航海圖已取得！啟航前往新旅程';
    if (state.doorOpen) return '進入最終寶藏室，按 E 開啟古代航海寶箱';
    if (state.puzzleSolved) return '石門已開啟！前往北側最終寶藏室';
    const count = getCollectedCount();
    if (!state.steleRead) return '探索地下入口並按 E 閱讀入口石碑';
    if (count < 3) return `搜尋石磚走廊與古代儲藏室，收集線索（${count}/3）`;
    return '前往中央機關室，依線索推敲順序並轉動四枚石盤';
  }

  function notifyState() {
    if (onStateChange) {
      onStateChange({
        ...state,
        collectedCount: getCollectedCount(),
        questText: getCurrentQuestText(),
      });
    }
  }

  /**
   * 檢查 4 枚石盤是否符合解答
   */
  function evaluateDiscs() {
    const solved = discs.every((d, idx) => d.index === SOLUTION[idx]);
    if (solved) {
      state.puzzleSolved = true;
      state.doorOpen = true;
      doorCollider.active = false;
      onPlaySfx('solve');
      setTimeout(() => onPlaySfx('door'), 350);
      onFeedback('機關已成功啟動！', 'success');
      notifyState();
    } else {
      onFeedback('航程順序似乎不正確，請重新確認線索。', 'error');
    }
  }

  /**
   * 偵測玩家面前最優先的可互動物件
   */
  function getNearestInteractable() {
    if (state.cutsceneActive || state.chartObtained) return null;
    const p = player.getPosition();

    // 入口石碑
    if (Math.hypot(p.x - (-3.8), p.z - 7.2) < 2.6 && p.y < 1.2) {
      return {
        type: 'stele',
        prompt: '閱讀入口石碑',
      };
    }

    // 道具 1：太陽錢幣
    if (!state.collected.coin && Math.hypot(p.x - 4.9, p.z - (-2.0)) < 2.4) {
      return {
        type: 'coin',
        prompt: '拾取「古代錢幣」',
      };
    }

    // 道具 2：船隻海景油畫
    if (!state.collected.painting && Math.hypot(p.x - (-5.4), p.z - (-14.0)) < 2.6) {
      return {
        type: 'painting',
        prompt: '檢視並收集「正午破浪海景油畫」線索',
      };
    }

    // 道具 3：星星指南針
    if (!state.collected.compass && Math.hypot(p.x - 5.4, p.z - (-14.0)) < 2.5) {
      return {
        type: 'compass',
        prompt: '拾取「航海指南針」',
      };
    }

    // 儲藏室牆面多幅荷蘭黃金時代海景油畫（取距離最近者）
    let bestWallPainting = null;
    let bestWpDist = 2.45;
    for (const wp of wallPaintingThemes) {
      const dist = Math.hypot(p.x - wp.ix, p.z - wp.iz);
      if (dist < bestWpDist) {
        bestWpDist = dist;
        bestWallPainting = wp;
      }
    }
    if (bestWallPainting) {
      return {
        type: 'wallPainting',
        wallPainting: bestWallPainting,
        prompt: `檢視${bestWallPainting.title}`,
      };
    }

    // 中央四枚石盤（未破解時可選中最近的一枚）
    if (!state.puzzleSolved) {
      let bestDisc = null;
      let bestDist = 2.5;
      for (const d of discs) {
        const dist = Math.hypot(p.x - d.x, p.z - d.z);
        if (dist < bestDist) {
          bestDist = dist;
          bestDisc = d;
        }
      }
      if (bestDisc) {
        return {
          type: 'disc',
          disc: bestDisc,
          prompt: `轉動第 ${bestDisc.slot + 1} 枚石盤（目前：${SYMBOLS[bestDisc.index]}）`,
        };
      }
    }

    // 最終寶藏箱
    if (state.doorOpen && !state.chestOpened && Math.hypot(p.x - 0, p.z - (-44.6)) < 2.8) {
      return {
        type: 'chest',
        prompt: '開啟古代航海寶箱',
      };
    }

    return null;
  }

  /**
   * 玩家按下 E 執行互動
   */
  function interact() {
    const target = getNearestInteractable();
    if (!target) return false;

    switch (target.type) {
      case 'stele': {
        state.steleRead = true;
        onPlaySfx('clue');
        onOpenClueModal(CLUE_DATA.stele);
        notifyState();
        return true;
      }
      case 'coin': {
        state.collected.coin = true;
        coinMesh.visible = false;
        coinLight.intensity = 0;
        onPlaySfx('pickup');
        onOpenClueModal(CLUE_DATA.coin);
        notifyState();
        return true;
      }
      case 'painting': {
        state.collected.painting = true;
        paintingGroup.visible = false;
        paintingLight.intensity = 0;
        onPlaySfx('pickup');
        onOpenClueModal(CLUE_DATA.painting);
        notifyState();
        return true;
      }
      case 'compass': {
        state.collected.compass = true;
        compassGroup.visible = false;
        compassLight.intensity = 0;
        onPlaySfx('pickup');
        onOpenClueModal(CLUE_DATA.compass);
        notifyState();
        return true;
      }
      case 'wallPainting': {
        const wp = target.wallPainting;
        state.wallPaintingsRead[wp.id] = true;
        onPlaySfx('clue');
        onOpenClueModal(CLUE_DATA[wp.id]);
        notifyState();
        return true;
      }
      case 'disc': {
        const d = target.disc;
        if (d.rotating) return false;
        d.index = (d.index + 1) % 4;
        d.targetAngle -= Math.PI / 2; // 順時針 90 度
        d.rotating = true;
        d.pendingCheck = true;
        onPlaySfx('disc');
        return true;
      }
      case 'chest': {
        state.chestOpened = true;
        state.chartObtained = true;
        state.cutsceneActive = true;
        state.cutsceneElapsed = 0;
        state.cutsceneCaptionShown = false;
        player.setControlEnabled(false);
        onPlaySfx('chest');
        cutsceneOverlay.classList.remove('hidden');
        fadeEl.style.opacity = '0';
        captionEl.classList.add('hidden');
        notifyState();
        return true;
      }
      default:
        return false;
    }
  }

  /**
   * 推進出海結尾動畫
   */
  function updateCutscene(dt, elapsed) {
    state.cutsceneElapsed += dt;
    const t = state.cutsceneElapsed;

    // 階段 1 (0 ~ 1.4s)：主角走向寶箱並開啟寶箱
    if (t < 1.4) {
      const k = Math.min(1, t / 1.1);
      const startZ = -42.4;
      const endZ = -43.35;
      const pz = THREE.MathUtils.lerp(startZ, endZ, k);
      player.setCutscenePose(0, 0.35, pz, Math.PI, k < 1 ? 0.9 : 0, dt, elapsed);
      camera.position.set(2.3, 2.2, -41.6);
      camera.lookAt(0, 1.0, -44.2);
      return;
    }

    // 階段 2 (1.4 ~ 3.4s)：主角拿起並展開航海圖
    if (t < 3.4) {
      chartMesh.visible = false;
      unfurledChart.visible = true;
      unfurledChart.position.set(0, 1.42, -43.75);
      unfurledChart.rotation.set(-0.35, 0, 0);
      player.setCutscenePose(0, 0.35, -43.35, Math.PI, 0, dt, elapsed);
      camera.position.set(1.1, 1.75, -45.1);
      camera.lookAt(0, 1.38, -43.55);
      return;
    }

    // 階段 3 (3.4 ~ 4.5s)：畫面變暗
    if (t < 4.5) {
      fadeEl.style.opacity = '1';
      return;
    }

    // 階段 4 (4.5 ~ 9.6s)：切換至星夜明月帆船出海場景（主角掌舵）
    if (t < 9.6) {
      world.root.visible = false;
      group.visible = false;
      unfurledChart.visible = false;
      player.setVisible(false);
      sailingCutscene.group.visible = true;

      scene.background = new THREE.Color(0x040814);
      scene.fog = new THREE.FogExp2(0x071022, 0.0045);

      fadeEl.style.opacity = '0';

      const sailProgress = THREE.MathUtils.clamp((t - 4.5) / 5.0, 0, 1);
      sailingCutscene.update(elapsed, sailProgress);

      const shipZ = sailingCutscene.ship.position.z;
      camera.position.set(4.8 - sailProgress * 1.4, 4.4, shipZ + 8.8);
      camera.lookAt(1.2, 4.6, shipZ - 12);

      if (t >= 6.0 && !state.cutsceneCaptionShown) {
        state.cutsceneCaptionShown = true;
        captionEl.classList.remove('hidden');
        onPlaySfx('victory');
      }
      return;
    }

    // 階段 5 (>= 9.6s)：進入通關結算畫面
    state.cutsceneActive = false;
    captionEl.classList.add('hidden');
    cutsceneOverlay.classList.add('hidden');
    if (onVictory) onVictory();
  }

  /**
   * 每幀更新道具浮動、石盤平滑旋轉、石門升起與過場
   */
  function update(dt, elapsed) {
    // 未拾取道具的微幅浮動動畫
    if (!state.collected.coin) {
      coinMesh.position.y = 1.35 + Math.sin(elapsed * 2.4) * 0.06;
      coinMesh.rotation.z = elapsed * 1.4;
    }
    if (!state.collected.compass) {
      compassNeedle.rotation.y = Math.sin(elapsed * 1.6) * 0.25;
      compassGroup.position.y = 1.15 + Math.sin(elapsed * 2.0 + 1) * 0.03;
    }

    // 四枚石盤獨立動畫與發光提示
    const nearest = getNearestInteractable();
    const hoveredSlot = nearest && nearest.type === 'disc' ? nearest.disc.slot : -1;

    for (const d of discs) {
      if (d.rotating) {
        const diff = d.targetAngle - d.currentAngle;
        const maxStep = dt * 5.5;
        if (Math.abs(diff) <= maxStep) {
          d.currentAngle = d.targetAngle;
          d.rotating = false;
          d.rotor.rotation.z = d.currentAngle;
          if (d.pendingCheck) {
            d.pendingCheck = false;
            evaluateDiscs();
          }
        } else {
          d.currentAngle += Math.sign(diff) * maxStep;
          d.rotor.rotation.z = d.currentAngle;
        }
      }

      if (state.puzzleSolved) {
        const pulse = 0.65 + Math.sin(elapsed * 4.5 + d.slot) * 0.35;
        d.ringMat.emissive.setHex(0xd49b27);
        d.ringMat.emissiveIntensity = 1.4 * pulse;
        d.faceMat.emissive.setHex(0x3a2804);
      } else if (d.slot === hoveredSlot) {
        d.ringMat.emissive.setHex(0xffb742);
        d.ringMat.emissiveIntensity = 1.1;
        d.faceMat.emissive.setHex(0x140e04);
      } else {
        d.ringMat.emissive.setHex(0x000000);
        d.ringMat.emissiveIntensity = 0;
        d.faceMat.emissive.setHex(0x000000);
      }
    }

    // 石門緩慢升起
    if (state.doorOpen && doorMesh.position.y < 6.1) {
      doorMesh.position.y = Math.min(6.1, doorMesh.position.y + dt * 1.35);
    }

    // 寶箱打開動畫
    if (state.chestOpened) {
      chestLidPivot.rotation.x = THREE.MathUtils.lerp(chestLidPivot.rotation.x, -1.75, Math.min(1, dt * 5));
      chestLight.intensity = THREE.MathUtils.lerp(chestLight.intensity, 4.5, Math.min(1, dt * 4));
      chartMesh.position.y = THREE.MathUtils.lerp(chartMesh.position.y, 1.12, Math.min(1, dt * 3));
    }

    if (state.cutsceneActive) {
      updateCutscene(dt, elapsed);
    }
  }

  /**
   * 完整重置所有解謎狀態
   */
  function reset() {
    state.steleRead = false;
    state.wallPaintingsRead.wallPaintDawn = false;
    state.wallPaintingsRead.wallPaintVoyage = false;
    state.wallPaintingsRead.wallPaintStars = false;
    state.wallPaintingsRead.wallPaintMoon = false;
    state.collected.coin = false;
    state.collected.painting = false;
    state.collected.compass = false;
    state.puzzleSolved = false;
    state.doorOpen = false;
    state.chestOpened = false;
    state.chartObtained = false;
    state.cutsceneActive = false;
    state.cutsceneElapsed = 0;
    state.cutsceneCaptionShown = false;

    // 恢復場景物件顯示
    world.root.visible = true;
    group.visible = true;
    sailingCutscene.group.visible = false;
    player.setVisible(true);
    scene.background = new THREE.Color(0x0a0d13);
    scene.fog = new THREE.Fog(0x0a0d13, 14, 42);

    coinMesh.visible = true;
    coinLight.intensity = 1.8;
    paintingGroup.visible = true;
    paintingLight.intensity = 1.6;
    compassGroup.visible = true;
    compassLight.intensity = 1.5;

    // 重置石盤角度與狀態
    for (let i = 0; i < discs.length; i++) {
      const d = discs[i];
      d.index = INITIAL_DISCS[i];
      d.currentAngle = -d.index * (Math.PI / 2);
      d.targetAngle = d.currentAngle;
      d.rotor.rotation.z = d.currentAngle;
      d.rotating = false;
      d.pendingCheck = false;
      d.ringMat.emissive.setHex(0x000000);
      d.faceMat.emissive.setHex(0x000000);
    }

    // 關閉石門並恢復碰撞
    doorMesh.position.set(0, 2.1, -37.0);
    doorCollider.active = true;

    // 關閉寶箱與航海圖
    chestLidPivot.rotation.x = 0;
    chestLight.intensity = 0;
    chartMesh.visible = true;
    chartMesh.position.set(0, 0.62, 0);
    unfurledChart.visible = false;

    // 重置過場 UI
    fadeEl.style.opacity = '0';
    captionEl.classList.add('hidden');
    cutsceneOverlay.classList.add('hidden');

    notifyState();
  }

  function getSnapshot() {
    return {
      ...state,
      wallPaintingsRead: { ...state.wallPaintingsRead },
      collected: { ...state.collected },
      discIndices: discs.map((d) => d.index),
      collectedCount: getCollectedCount(),
      questText: getCurrentQuestText(),
    };
  }

  function getClueData() {
    return CLUE_DATA;
  }

  return {
    update,
    interact,
    reset,
    getNearestInteractable,
    getSnapshot,
    getClueData,
  };
}
