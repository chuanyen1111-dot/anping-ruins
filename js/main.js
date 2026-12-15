import * as THREE from 'three';
import { createWorld } from './world.js';
import { createPlayer } from './player.js';
import { createPuzzleSystem } from './puzzle.js';

/**
 * 程式化 Web Audio 音效系統（免外部音檔依賴）
 */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.ambientGain = null;
    this.ambientStarted = false;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  startAmbient() {
    try {
      const ctx = this.ensureContext();
      if (!ctx || this.ambientStarted) return;
      this.ambientStarted = true;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.value = 55;
      osc2.type = 'triangle';
      osc2.frequency.value = 82.4;

      filter.type = 'lowpass';
      filter.frequency.value = 180;
      gain.gain.value = 0.035;

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();
      this.ambientGain = gain;
    } catch {
      // 忽略無音訊裝置環境
    }
  }

  setAmbientActive(active) {
    if (!this.ambientGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.ambientGain.gain.setTargetAtTime(active ? 0.035 : 0.0, now, 0.25);
  }

  playTone(freq, duration, type = 'sine', volume = 0.12, delay = 0, endFreq = null) {
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // 忽略音訊錯誤
    }
  }

  play(name, extra = false) {
    switch (name) {
      case 'step':
        this.playTone(extra ? 145 : 120, 0.07, 'triangle', extra ? 0.06 : 0.04, 0, 65);
        break;
      case 'pickup':
        this.playTone(523.25, 0.16, 'sine', 0.12, 0);
        this.playTone(659.25, 0.18, 'sine', 0.12, 0.09);
        this.playTone(783.99, 0.28, 'sine', 0.14, 0.18);
        break;
      case 'clue':
        this.playTone(392, 0.22, 'triangle', 0.09, 0);
        this.playTone(523.25, 0.28, 'sine', 0.09, 0.1);
        break;
      case 'disc':
        this.playTone(130, 0.22, 'sawtooth', 0.09, 0, 88);
        this.playTone(220, 0.14, 'triangle', 0.07, 0.08, 175);
        break;
      case 'solve':
        this.playTone(261.63, 0.7, 'sine', 0.14, 0);
        this.playTone(329.63, 0.7, 'sine', 0.12, 0.08);
        this.playTone(392.0, 0.8, 'sine', 0.12, 0.16);
        this.playTone(523.25, 1.0, 'triangle', 0.14, 0.24);
        break;
      case 'door':
        this.playTone(72, 1.6, 'sawtooth', 0.11, 0, 48);
        break;
      case 'chest':
        this.playTone(220, 0.35, 'triangle', 0.11, 0, 310);
        this.playTone(587.33, 0.45, 'sine', 0.12, 0.18);
        this.playTone(880.0, 0.6, 'sine', 0.13, 0.3);
        break;
      case 'victory':
        this.playTone(392.0, 0.45, 'triangle', 0.12, 0);
        this.playTone(493.88, 0.45, 'triangle', 0.12, 0.15);
        this.playTone(587.33, 0.55, 'triangle', 0.13, 0.3);
        this.playTone(783.99, 1.1, 'sine', 0.15, 0.48);
        break;
      default:
        break;
    }
  }
}

// =========================================================
// 初始化 Three.js 渲染器、場景與攝影機
// =========================================================
const canvas = document.getElementById('game-canvas');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0d13);
scene.fog = new THREE.Fog(0x0a0d13, 14, 42);

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  180
);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const sfx = new SoundEngine();
const world = createWorld(scene);
const player = createPlayer(scene, camera, renderer.domElement, world, (isRunning) => {
  sfx.play('step', isRunning);
});

// =========================================================
// DOM 元素參照
// =========================================================
const startScreen = document.getElementById('start-screen');
const pauseScreen = document.getElementById('pause-screen');
const pauseControls = document.getElementById('pause-controls');
const hudEl = document.getElementById('hud');
const hudAreaEl = document.getElementById('hud-area');
const hudQuestEl = document.getElementById('hud-quest');
const hudProgressEl = document.getElementById('hud-progress');
const hudTimerEl = document.getElementById('hud-timer');
const hudFeedbackEl = document.getElementById('hud-feedback');
const interactPromptEl = document.getElementById('interact-prompt');
const interactTextEl = document.getElementById('interact-text');

const backpackModal = document.getElementById('backpack-modal');
const bpProgressEl = document.getElementById('bp-progress');
const bpItemsEl = document.getElementById('bp-items');
const bpNotesEl = document.getElementById('bp-notes');
const bpDetailEl = document.getElementById('bp-detail');

const clueModal = document.getElementById('clue-modal');
const clueBadgeEl = document.getElementById('clue-badge');
const clueTitleEl = document.getElementById('clue-title');
const clueVisualEl = document.getElementById('clue-visual');
const clueStoryEl = document.getElementById('clue-story');
const clueQuoteEl = document.getElementById('clue-quote');

const victoryScreen = document.getElementById('victory-screen');
const victoryTimeEl = document.getElementById('victory-time');
const victoryCluesEl = document.getElementById('victory-clues');

// =========================================================
// 遊戲狀態管理
// =========================================================
const gameState = {
  mode: 'start', // start | playing | paused | clue | backpack | cutscene | victory
  elapsedPlayTime: 0,
  currentArea: '地下入口與石階',
  feedbackTimer: 0,
};

function formatTime(sec) {
  const total = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(total / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function showFeedback(text, kind = '') {
  hudFeedbackEl.textContent = text;
  hudFeedbackEl.className = 'hud-feedback';
  if (kind) hudFeedbackEl.classList.add(kind);
  hudFeedbackEl.classList.remove('hidden');
  gameState.feedbackTimer = 3.2;
}

const puzzle = createPuzzleSystem(scene, world, player, camera, {
  onPlaySfx: (name) => sfx.play(name),
  onFeedback: (msg, kind) => showFeedback(msg, kind),
  onStateChange: (snap) => {
    hudQuestEl.textContent = snap.questText;
    hudProgressEl.textContent = `${snap.collectedCount}/3`;
    bpProgressEl.textContent = `${snap.collectedCount}/3`;
    if (snap.cutsceneActive) {
      gameState.mode = 'cutscene';
      hudEl.classList.add('hidden');
      interactPromptEl.classList.add('hidden');
    }
  },
  onOpenClueModal: (clue) => openClueModal(clue),
  onVictory: () => showVictoryScreen(),
});

function openClueModal(clue) {
  gameState.mode = 'clue';
  player.setControlEnabled(false);

  clueBadgeEl.textContent = clue.badge;
  clueTitleEl.textContent = clue.title;
  clueStoryEl.textContent = clue.story;
  clueQuoteEl.textContent = clue.quote;

  clueVisualEl.innerHTML = '';
  if (clue.imageUrl) {
    const img = document.createElement('img');
    img.src = clue.imageUrl;
    img.alt = clue.title;
    clueVisualEl.appendChild(img);
    clueVisualEl.classList.remove('hidden');
  } else {
    clueVisualEl.classList.add('hidden');
  }

  clueModal.classList.remove('hidden');
}

function closeClueModal() {
  if (gameState.mode !== 'clue') return;
  clueModal.classList.add('hidden');
  gameState.mode = 'playing';
  player.setControlEnabled(true);
}

function renderBackpack() {
  const snap = puzzle.getSnapshot();
  const clues = puzzle.getClueData();
  bpProgressEl.textContent = `${snap.collectedCount}/3`;
  bpDetailEl.innerHTML = '<div class="bp-detail-placeholder">點擊左側已獲得的道具或線索，即可查看詳細故事與內容。</div>';

  const itemEntries = [
    { key: 'coin', label: '☀ 古代錢幣（太陽）', unlocked: snap.collected.coin, clue: clues.coin },
    { key: 'painting', label: '⛵ 正午破浪海景油畫（船隻）', unlocked: snap.collected.painting, clue: clues.painting },
    { key: 'compass', label: '✦ 航海指南針（星星）', unlocked: snap.collected.compass, clue: clues.compass },
  ];

  const noteEntries = [
    { key: 'stele', label: '☾ 入口石碑銘文（月亮）', unlocked: snap.steleRead, clue: clues.stele },
    { key: 'wallPaintDawn', label: '🖼 壁畫《破曉晨曦之港》', unlocked: snap.wallPaintingsRead.wallPaintDawn, clue: clues.wallPaintDawn },
    { key: 'wallPaintVoyage', label: '🖼 壁畫《狂濤破浪之舟》', unlocked: snap.wallPaintingsRead.wallPaintVoyage, clue: clues.wallPaintVoyage },
    { key: 'wallPaintStars', label: '🖼 壁畫《星辰指引之夜》', unlocked: snap.wallPaintingsRead.wallPaintStars, clue: clues.wallPaintStars },
    { key: 'wallPaintMoon', label: '🖼 壁畫《銀月歸航之灣》', unlocked: snap.wallPaintingsRead.wallPaintMoon, clue: clues.wallPaintMoon },
  ];

  function buildButtons(container, list, missingLabel) {
    container.innerHTML = '';
    for (const entry of list) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `bp-item-btn ${entry.unlocked ? '' : 'locked'}`;
      btn.innerHTML = `
        <span>${entry.label}</span>
        <span class="bp-status ${entry.unlocked ? 'found' : 'missing'}">${entry.unlocked ? '已取得' : missingLabel}</span>
      `;
      btn.addEventListener('click', () => {
        backpackModal.querySelectorAll('.bp-item-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        if (!entry.unlocked) {
          bpDetailEl.innerHTML = `<div class="bp-detail-placeholder">此項目尚未收集或探索，請繼續在地下遺跡中搜尋線索。</div>`;
          return;
        }
        bpDetailEl.innerHTML = `
          <h4>${entry.clue.title}</h4>
          <p>${entry.clue.story}</p>
          <blockquote class="clue-quote">${entry.clue.quote}</blockquote>
        `;
        if (entry.clue.imageUrl) {
          const img = document.createElement('img');
          img.src = entry.clue.imageUrl;
          img.alt = entry.clue.title;
          img.style.maxHeight = '160px';
          img.style.objectFit = 'contain';
          img.style.borderRadius = '6px';
          bpDetailEl.appendChild(img);
        }
      });
      container.appendChild(btn);
    }
  }

  buildButtons(bpItemsEl, itemEntries, '未收集');
  buildButtons(bpNotesEl, noteEntries, '未閱讀');
}

function openBackpack() {
  if (gameState.mode !== 'playing') return;
  gameState.mode = 'backpack';
  player.setControlEnabled(false);
  renderBackpack();
  backpackModal.classList.remove('hidden');
}

function closeBackpack() {
  if (gameState.mode !== 'backpack') return;
  backpackModal.classList.add('hidden');
  gameState.mode = 'playing';
  player.setControlEnabled(true);
}

function pauseGame() {
  if (gameState.mode !== 'playing') return;
  gameState.mode = 'paused';
  player.setControlEnabled(false);
  sfx.setAmbientActive(false);
  pauseControls.classList.add('hidden');
  pauseScreen.classList.remove('hidden');
}

function resumeGame() {
  if (gameState.mode !== 'paused') return;
  pauseScreen.classList.add('hidden');
  gameState.mode = 'playing';
  player.setControlEnabled(true);
  sfx.setAmbientActive(true);
}

function showVictoryScreen() {
  const snap = puzzle.getSnapshot();
  gameState.mode = 'victory';
  sfx.setAmbientActive(false);
  victoryTimeEl.textContent = formatTime(gameState.elapsedPlayTime);
  victoryCluesEl.textContent = `${snap.collectedCount}/3`;
  victoryScreen.classList.remove('hidden');
}

function resetGame({ startImmediately = true } = {}) {
  gameState.elapsedPlayTime = 0;
  gameState.feedbackTimer = 0;
  hudFeedbackEl.classList.add('hidden');
  hudTimerEl.textContent = '00:00';

  puzzle.reset();
  player.reset();

  pauseScreen.classList.add('hidden');
  backpackModal.classList.add('hidden');
  clueModal.classList.add('hidden');
  victoryScreen.classList.add('hidden');

  if (startImmediately) {
    startScreen.classList.add('hidden');
    hudEl.classList.remove('hidden');
    gameState.mode = 'playing';
    player.setControlEnabled(true);
    sfx.startAmbient();
    sfx.setAmbientActive(true);
  } else {
    startScreen.classList.remove('hidden');
    hudEl.classList.add('hidden');
    gameState.mode = 'start';
    player.setControlEnabled(false);
    sfx.setAmbientActive(false);
  }
}

// =========================================================
// 按鈕與鍵盤事件綁定
// =========================================================
document.getElementById('btn-start').addEventListener('click', () => {
  resetGame({ startImmediately: true });
});

document.getElementById('btn-backpack').addEventListener('click', () => {
  if (gameState.mode === 'playing') openBackpack();
  else if (gameState.mode === 'backpack') closeBackpack();
});

document.getElementById('btn-pause').addEventListener('click', () => pauseGame());
document.getElementById('btn-resume').addEventListener('click', () => resumeGame());
document.getElementById('btn-toggle-help').addEventListener('click', () => {
  pauseControls.classList.toggle('hidden');
});
document.getElementById('btn-restart-pause').addEventListener('click', () => {
  resetGame({ startImmediately: true });
});
document.getElementById('btn-main-menu').addEventListener('click', () => {
  resetGame({ startImmediately: false });
});

document.getElementById('btn-close-backpack').addEventListener('click', () => closeBackpack());
document.getElementById('btn-close-clue').addEventListener('click', () => closeClueModal());
document.getElementById('btn-confirm-clue').addEventListener('click', () => closeClueModal());

document.getElementById('btn-replay').addEventListener('click', () => {
  resetGame({ startImmediately: true });
});
document.getElementById('btn-victory-menu').addEventListener('click', () => {
  resetGame({ startImmediately: false });
});

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;

  if (e.code === 'KeyE') {
    if (gameState.mode === 'clue') {
      closeClueModal();
    } else if (gameState.mode === 'playing') {
      puzzle.interact();
    }
    return;
  }

  if (e.code === 'KeyB') {
    if (gameState.mode === 'playing') openBackpack();
    else if (gameState.mode === 'backpack') closeBackpack();
    return;
  }

  if (e.code === 'Escape') {
    if (gameState.mode === 'clue') {
      closeClueModal();
    } else if (gameState.mode === 'backpack') {
      closeBackpack();
    } else if (gameState.mode === 'playing') {
      pauseGame();
    } else if (gameState.mode === 'paused') {
      resumeGame();
    }
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// =========================================================
// 主迴圈
// =========================================================
const clock = new THREE.Clock();
player.setControlEnabled(false);

function animate() {
  requestAnimationFrame(animate);
  const rawDt = clock.getDelta();
  const dt = Math.min(rawDt, 0.05);
  const elapsed = clock.elapsedTime;

  world.updateWorld(elapsed);

  if (gameState.mode === 'playing') {
    gameState.elapsedPlayTime += dt;
    hudTimerEl.textContent = formatTime(gameState.elapsedPlayTime);

    player.update(dt, elapsed);
    puzzle.update(dt, elapsed);

    const pos = player.getPosition();
    const areaName = world.getAreaName(pos.z);
    if (areaName !== gameState.currentArea) {
      gameState.currentArea = areaName;
      hudAreaEl.textContent = areaName;
    }

    const nearest = puzzle.getNearestInteractable();
    if (nearest) {
      interactTextEl.textContent = nearest.prompt;
      interactPromptEl.classList.remove('hidden');
    } else {
      interactPromptEl.classList.add('hidden');
    }

    if (gameState.feedbackTimer > 0) {
      gameState.feedbackTimer -= dt;
      if (gameState.feedbackTimer <= 0) {
        hudFeedbackEl.classList.add('hidden');
      }
    }
  } else if (gameState.mode === 'cutscene') {
    puzzle.update(Math.min(rawDt, 0.25), elapsed);
  } else if (gameState.mode === 'start') {
    // 主畫面背景慢速巡弋鏡頭
    camera.position.set(Math.sin(elapsed * 0.2) * 2.5, 4.6, 17.5 + Math.cos(elapsed * 0.2) * 1.5);
    camera.lookAt(0, 1.8, 7.0);
  }

  renderer.render(scene, camera);
}

animate();

// 提供唯讀狀態查詢介面以便進行自動化實機測試
window.__ANPING_DEBUG__ = () => ({
  mode: gameState.mode,
  elapsedPlayTime: gameState.elapsedPlayTime,
  area: gameState.currentArea,
  playerPos: {
    x: player.getPosition().x,
    y: player.getPosition().y,
    z: player.getPosition().z,
  },
  camPos: {
    x: camera.position.x,
    y: camera.position.y,
    z: camera.position.z,
  },
  nearest: puzzle.getNearestInteractable()?.type || null,
  puzzle: puzzle.getSnapshot(),
});

