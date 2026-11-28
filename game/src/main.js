// Main Game Loop, Boot & State Orchestration
import { WorldManager } from './world.js';
import { ShadowProjector } from './shadows.js';
import { VoxelRenderer } from './render.js';
import { PlayerController } from './player.js';
import { InputManager } from './input.js';
import { stageScreenshotScene } from './shots.js';

const canvas = document.getElementById('game');
const params = new URLSearchParams(window.location.search);
const shotMode = params.get('shot');
const seed = parseInt(params.get('seed') || '12345', 10);

const world = new WorldManager(seed);
const shadowProjector = new ShadowProjector(world);
shadowProjector.updateShadows();

const renderer = new VoxelRenderer(canvas, world, shadowProjector);
renderer.rebuildScene();

const player = new PlayerController(renderer.camera, world, shadowProjector);
const input = new InputManager();

let gameTime = 0;
let isStarted = false;

// HUD Elements
const screenTitle = document.getElementById('screen-title');
const screenWin = document.getElementById('screen-win');
const screenFall = document.getElementById('screen-fall');
const gemCountEl = document.getElementById('gem-count');
const timeValEl = document.getElementById('time-val');
const btnPlay = document.getElementById('btn-play');
const btnRestart = document.getElementById('btn-restart');
const btnRetry = document.getElementById('btn-retry');

if (btnPlay) {
  btnPlay.addEventListener('click', () => {
    screenTitle.classList.add('hidden');
    isStarted = true;
    if (player.controls) player.controls.lock();
  });
}

function restartGame() {
  world.initIslands();
  shadowProjector.updateShadows();
  renderer.rebuildScene();
  player.position.set(0, 10, 0);
  player.velocity.set(0, 0, 0);
  player.gemsCollected = 0;
  player.isDead = false;
  gameTime = 0;
  screenWin.classList.add('hidden');
  screenFall.classList.add('hidden');
  isStarted = true;
  if (player.controls) player.controls.lock();
}

if (btnRestart) btnRestart.addEventListener('click', restartGame);
if (btnRetry) btnRetry.addEventListener('click', restartGame);

// Screenshot staging mode
if (shotMode) {
  stageScreenshotScene(shotMode, world, shadowProjector, player, renderer);
  let frames = 0;
  function shotLoop() {
    renderer.render();
    frames++;
    if (frames >= 3) {
      window.__shotReady = true;
    } else {
      requestAnimationFrame(shotLoop);
    }
  }
  requestAnimationFrame(shotLoop);
} else {
  // Active Interactive Gameplay Loop
  let lastTime = performance.now();

  function animate(now) {
    requestAnimationFrame(animate);
    const delta = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    if (isStarted && !player.isDead && player.gemsCollected < 6) {
      gameTime += delta;
      if (timeValEl) timeValEl.innerText = gameTime.toFixed(1) + 's';
      if (gemCountEl) gemCountEl.innerText = player.gemsCollected;

      player.update(delta, input.keys);

      // Raycast selection
      const hit = player.raycast(6);
      if (hit) {
        renderer.setSelection(hit.blockPos);
      } else {
        renderer.setSelection(null);
      }

      // Handle mining & building clicks
      const clicks = input.consumeClicks();
      if (clicks.left && hit) {
        // Mine block
        world.setBlock(hit.blockPos.x, hit.blockPos.y, hit.blockPos.z, 0);
        shadowProjector.updateShadows();
        renderer.rebuildScene();
      } else if (clicks.right && hit) {
        // Place block
        world.setBlock(hit.placePos.x, hit.placePos.y, hit.placePos.z, input.slot);
        shadowProjector.updateShadows();
        renderer.rebuildScene();
      }

      // Check win or death
      if (player.gemsCollected >= 6) {
        screenWin.classList.remove('hidden');
        document.getElementById('final-time').innerText = gameTime.toFixed(1) + 's';
        if (player.controls) player.controls.unlock();
      } else if (player.isDead) {
        screenFall.classList.remove('hidden');
        if (player.controls) player.controls.unlock();
      }
    }

    renderer.render();
  }

  requestAnimationFrame(animate);
}
