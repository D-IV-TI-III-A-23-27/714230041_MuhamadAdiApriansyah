// script.js
// Q-Learning logic and UI for GridWorld 5x5

// Configuration
const ROWS = 5;
const COLS = 5;
const SIZE = ROWS * COLS;
const ACTIONS = 4; // up, right, down, left

// Environment setup
let startState = 0; // top-left
let goalState = 24; // bottom-right
let obstacles = [7, 12, 17]; // three obstacles (can be 3-4 as requested)
let showPolicy = false;

// Q-table and state
let Q = [];
let episode = 0;
let stepCount = 0;
let running = false;
let timer = null;

// DOM refs
const gridEl = document.getElementById('grid');
const qtableEl = document.getElementById('qtable');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const epEl = document.getElementById('episode');
const stepEl = document.getElementById('step');

// Parameter inputs
const alphaInput = document.getElementById('alpha');
const gammaInput = document.getElementById('gamma');
const epsilonInput = document.getElementById('epsilon');
const speedInput = document.getElementById('speed');
const randomBtn = document.getElementById('randomBtn');
const resetQBtn = document.getElementById('resetQBtn');
const showPolicyChk = document.getElementById('showPolicy');

// Utility
function idx(r, c) { return r * COLS + c; }
function rc(i) { return [Math.floor(i / COLS), i % COLS]; }

function init() {
  // init Q-table
  Q = Array.from({length: SIZE}, () => Array(ACTIONS).fill(0));
  episode = 0;
  stepCount = 0;
  running = false;
  clearInterval(timer);
  timer = null;
  renderGrid(startState = 0);
  renderQTable();
  updateStats();
}

function renderGrid(agentState) {
  gridEl.innerHTML = '';
  for (let i = 0; i < SIZE; i++) {
    const cell = document.createElement('div');
    cell.className = 'cell h-20 md:h-16 flex items-center justify-center bg-white rounded-lg border shadow-sm relative';
    if (i === agentState) {
      cell.classList.add('bg-blue-500', 'text-white');
      cell.innerHTML = '<div class="font-semibold">🤖</div>';
    } else if (i === goalState) {
      cell.classList.add('bg-green-500', 'text-white');
      cell.innerHTML = '<div class="font-semibold">🏁</div>';
    } else if (obstacles.includes(i)) {
      cell.classList.add('bg-gray-800', 'text-white');
      cell.innerHTML = '<div class="font-semibold">✖</div>';
    } else {
      cell.innerText = '';
    }
    // policy overlay
    const policyEl = document.createElement('div');
    policyEl.className = 'absolute text-xs text-gray-700 opacity-80';
    policyEl.style.pointerEvents = 'none';
    policyEl.style.top = '6px';
    policyEl.style.left = '6px';
    if (showPolicy && !obstacles.includes(i) && i !== goalState) {
      const best = argmax(Q[i]);
      const arrows = ['↑','→','↓','←'];
      policyEl.innerText = arrows[best];
    }
    cell.appendChild(policyEl);
    gridEl.appendChild(cell);
  }
}

function renderQTable() {
  qtableEl.innerHTML = '';
  for (let s = 0; s < SIZE; s++) {
    const box = document.createElement('div');
    box.className = 'p-2 border rounded bg-gray-50';
    const header = document.createElement('div');
    const [r,c] = rc(s);
    header.innerHTML = `<strong>State (${r},${c})</strong>`;
    box.appendChild(header);

    const grid = document.createElement('div');
    grid.className = 'grid grid-cols-2 gap-1 text-xs mt-2';
    const labels = ['↑','→','↓','←'];
    for (let a = 0; a < ACTIONS; a++) {
      const cell = document.createElement('div');
      cell.className = 'p-1 bg-white rounded border text-center';
      const val = Q[s][a];
      cell.innerText = `${labels[a]}: ${val.toFixed(2)}`;
      // subtle color based on value
      const shade = Math.max(0, Math.min(200, Math.round(100 + val * 5)));
      // avoid negative color values, use inline style for subtle tint
      if (!isNaN(shade)) cell.style.backgroundColor = `rgba(59,130,246,${Math.min(0.45, Math.abs(val)/50)})`;
      grid.appendChild(cell);
    }
    box.appendChild(grid);
    qtableEl.appendChild(box);
  }
}

function argmax(arr){
  let best = 0;
  for (let i=1;i<arr.length;i++) if (arr[i] > arr[best]) best = i;
  return best;
}

function updateStats() {
  epEl.innerText = episode;
  stepEl.innerText = stepCount;
}

// Q-Learning core
function chooseAction(state, epsilon) {
  if (Math.random() < epsilon) {
    return Math.floor(Math.random() * ACTIONS);
  }
  const vals = Q[state];
  let best = 0;
  for (let a = 1; a < ACTIONS; a++) if (vals[a] > vals[best]) best = a;
  return best;
}

function step(state, action) {
  const [r,c] = rc(state);
  let nr = r, nc = c;
  if (action === 0) nr = Math.max(0, r - 1);
  if (action === 1) nc = Math.min(COLS - 1, c + 1);
  if (action === 2) nr = Math.min(ROWS - 1, r + 1);
  if (action === 3) nc = Math.max(0, c - 1);
  const ns = idx(nr, nc);
  // reward
  if (ns === goalState) return {next: ns, reward: 100, done: true};
  if (obstacles.includes(ns)) return {next: ns, reward: -100, done: true};
  return {next: ns, reward: -1, done: false};
}

function qUpdate(s, a, r, ns, alpha, gamma) {
  const maxNext = Math.max(...Q[ns]);
  Q[s][a] = Q[s][a] + alpha * (r + gamma * maxNext - Q[s][a]);
}

// Training loop: run episodes asynchronously and animate steps
function startTraining() {
  if (running) return;
  running = true;
  const speedEl = () => Math.max(20, Number(speedInput.value) || 200);
  const alpha = () => Number(alphaInput.value) || 0.1;
  const gamma = () => Number(gammaInput.value) || 0.9;
  const epsilon = () => Number(epsilonInput.value) || 0.2;

  let currentState = startState;
  let localStep = 0;
  let localDone = false;

  function runEpisode() {
    currentState = startState;
    localStep = 0;
    localDone = false;
    const maxSteps = 200;

    timer = setInterval(() => {
      if (!running) return;
      const eps = epsilon();
      const a = chooseAction(currentState, eps);
      const {next, reward, done} = step(currentState, a);
      qUpdate(currentState, a, reward, next, alpha(), gamma());
      stepCount++;
      localStep++;
      renderGrid(next);
      renderQTable();
      updateStats();
      currentState = next;
      if (done || localStep >= maxSteps) {
        episode++;
        updateStats();
        clearInterval(timer);
        // small pause before next episode
        setTimeout(() => { if (running) runEpisode(); }, 200);
      }
    }, speedEl());
  }

  runEpisode();
}

function pauseTraining() {
  running = false;
  clearInterval(timer);
  timer = null;
}

function resetAll() {
  init();
}

function randomizeObstacles() {
  const count = 3 + Math.floor(Math.random()*2); // 3 or 4
  const pool = [...Array(SIZE).keys()].filter(i=>i!==startState && i!==goalState);
  // shuffle
  for (let i=pool.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1)); [pool[i],pool[j]]=[pool[j],pool[i]];
  }
  obstacles = pool.slice(0,count);
  renderGrid(startState);
  renderQTable();
}

function resetQTable() {
  Q = Array.from({length: SIZE}, () => Array(ACTIONS).fill(0));
  renderQTable();
}

// Event handlers
startBtn.addEventListener('click', () => {
  if (!running) startTraining();
});
pauseBtn.addEventListener('click', () => {
  pauseTraining();
});
resetBtn.addEventListener('click', () => {
  pauseTraining();
  // reset Q and stats
  Q = Array.from({length: SIZE}, () => Array(ACTIONS).fill(0));
  episode = 0; stepCount = 0; updateStats(); renderQTable(); renderGrid(startState);
});
randomBtn.addEventListener('click', () => { randomizeObstacles(); });
resetQBtn.addEventListener('click', () => { resetQTable(); });
showPolicyChk.addEventListener('change', (e) => { showPolicy = e.target.checked; renderGrid(startState); });

// initialize on load
window.addEventListener('load', () => {
  // ensure obstacles and special states are valid
  obstacles = obstacles.filter(i => i >= 0 && i < SIZE && i !== startState && i !== goalState);
  init();
});

// Expose for debugging
window._Q = () => Q;
