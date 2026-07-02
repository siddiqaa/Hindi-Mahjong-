/* =========================================================================
   AUDIO SYNTHESIS ENGINE (Web Audio API)
   High-quality physical dual-impact clack simulating bone/lacquer tiles
   ========================================================================= */
function playTileClack() {
  try {
    const AudioContext = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    // 1. Bass Impact transient
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(420, ctx.currentTime);
    osc1.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.08);

    gain1.gain.setValueAtTime(0.35, ctx.currentTime);
    gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

    // 2. High Ceramic/Ivory Knuckle Click transient
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(1800, ctx.currentTime);
    osc2.frequency.exponentialRampToValueAtTime(750, ctx.currentTime + 0.025);

    gain2.gain.setValueAtTime(0.18, ctx.currentTime);
    gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.025);

    // 3. Medium resonance representing the heavy dense body (Bamboo back)
    const osc3 = ctx.createOscillator();
    const gain3 = ctx.createGain();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(220, ctx.currentTime);

    gain3.gain.setValueAtTime(0.28, ctx.currentTime);
    gain3.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);

    // Wire connections to destination
    osc1.connect(gain1); gain1.connect(ctx.destination);
    osc2.connect(gain2); gain2.connect(ctx.destination);
    osc3.connect(gain3); gain3.connect(ctx.destination);

    osc1.start(); osc1.stop(ctx.currentTime + 0.09);
    osc2.start(); osc2.stop(ctx.currentTime + 0.03);
    osc3.start(); osc3.stop(ctx.currentTime + 0.15);
  } catch (e) {
    // Handle blocked auto-play policies gracefully
  }
}

/**
 * Vocalize the character using Web Speech API
 */
function speakGlyph(text: string) {
  const synth = window.speechSynthesis;
  if (!synth) return;
  
  synth.cancel(); // Stop current speech
  
  const utterance = new SpeechSynthesisUtterance(text);
  
  // Try to find a Hindi voice explicitly
  const voices = synth.getVoices();
  const hindiVoice = voices.find(v => v.lang.startsWith('hi') || v.lang.includes('Hindi'));
  
  if (hindiVoice) {
    utterance.voice = hindiVoice;
  }
  
  utterance.lang = 'hi-IN';
  utterance.rate = 0.9;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  // Some browsers require the utterance to be spoken immediately in the same tick as the event
  synth.speak(utterance);
}

// Ensure voices are loaded (some browsers load them asynchronously)
if (window.speechSynthesis && window.speechSynthesis.onvoiceschanged !== undefined) {
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
  };
}

/* =========================================================================
   MATH & COLLECTION HELPERS
   ========================================================================= */
function range(a: number, b: number) {
  return Array.from({ length: b - a + 1 }, (_, i) => a + i);
}

function shuffleInPlace(arr: any[]) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

/**
 * core blocking logic: 
 * a tile is blocked if any tile is above it OR if both left and right neighbors exist on the same layer.
 */
function isBlocked(p: any, list: any[]) {
  let left = false, right = false;
  const pL = p.layer, pR = p.row, pC = p.col;

  for (let i = 0; i < list.length; i++) {
    const o = list[i];
    if (o === p || (o.uid && o.uid === p.uid)) continue;
    
    if (o.layer > pL) {
      if (Math.abs(pR - o.row) < 1 && Math.abs(pC - o.col) < 1) return { blocked: true };
    } else if (o.layer === pL && Math.abs(o.row - pR) < 1) {
      if (Math.abs(o.col - (pC - 1)) < 0.5) left = true;
      if (Math.abs(o.col - (pC + 1)) < 0.5) right = true;
      if (left && right) return { blocked: true };
    }
  }
  return { blocked: left && right };
}

/* =========================================================================
   TILE CONFIGURATION & DECK BUILDING
   Traditional chinese suits (Dots, Bamboos, characters) + winds + dragons
   ========================================================================= */
const STANDARD_COPIES = 4;

const DOT_GLYPHS  = ['अ','आ','इ','ई','उ','ऊ','ऋ','ए','ऐ'];
const BAM_GLYPHS  = ['क','ख','ग','घ','ङ','च','छ','ज','झ'];
const CHAR_GLYPHS = ['ञ','ट','ठ','ड','ढ','ण','त','थ','द'];

const WINDS = [
  { glyph: 'ध', sub: 'Dha' },
  { glyph: 'न', sub: 'Na'  },
  { glyph: 'प', sub: 'Pa'  },
  { glyph: 'फ', sub: 'Pha' },
];

const DRAGONS = [
  { id: 'drag-r', glyph: 'ब', sub: 'Ba',  color: 'red'   },
  { id: 'drag-g', glyph: 'भ', sub: 'Bha', color: 'green' },
  { id: 'drag-w', glyph: 'म', sub: 'Ma'                 },
];

const FLOWERS = [
  { id: 'f1', glyph: 'य', sub: 'Ya', color: 'red'   },
  { id: 'f2', glyph: 'र', sub: 'Ra', color: 'green' },
  { id: 'f3', glyph: 'ल', sub: 'La', color: 'green' },
  { id: 'f4', glyph: 'व', sub: 'Va', color: 'gold'  },
];

const SEASONS = [
  { id: 's1', glyph: 'श', sub: 'Sha', color: 'green' },
  { id: 's2', glyph: 'ष', sub: 'Ssh', color: 'red'   },
  { id: 's3', glyph: 'स', sub: 'Sa',  color: 'gold'  },
  { id: 's4', glyph: 'ह', sub: 'Ha',  color: 'blue'  },
];

const TILE_DEFS = [
  ...DOT_GLYPHS .map((g, i) => ({ id: `dot${i+1}`,  suit: 'dot',  glyph: g, group: `dot${i+1}`                     })),
  ...BAM_GLYPHS .map((g, i) => ({ id: `bam${i+1}`,  suit: 'bam',  glyph: g, group: `bam${i+1}`,  color: 'green'    })),
  ...CHAR_GLYPHS.map((g, i) => ({ id: `char${i+1}`, suit: 'char', glyph: g, group: `char${i+1}`, color: 'red'      })),
  ...WINDS  .map((w, i) => ({ id: `wind${i}`, suit: 'wind',   glyph: w.glyph, sub: w.sub, group: `wind${i}`, color: 'blue' })),
  ...DRAGONS.map(d        => ({ ...d,         suit: 'dragon',                                 group: d.id                  })),
];

function buildDeck() {
  const deck: any[] = [];
  for (const def of TILE_DEFS) {
    for (let i = 0; i < STANDARD_COPIES; i++) {
      deck.push({ ...def, uid: `${def.id}-${i}` });
    }
  }
  for (const f of FLOWERS) deck.push({ ...f, suit: 'flower', group: 'flowers', uid: f.id });
  for (const s of SEASONS) deck.push({ ...s, suit: 'season', group: 'seasons', uid: s.id });
  return deck;
}

/* =========================================================================
   MAHJONG TURTLE SOLITAIRE LAYOUT (144 tiles total)
   Perfect multi-layer depth mapping
   ========================================================================= */
const LAYOUT = (() => {
  const positions: any[] = [];
  const add = (layer: number, row: number, col: number) => positions.push({ layer, row, col });

  const fillRect = (layer: number, rowStart: number, rowEnd: number, colStart: number, colEnd: number) => {
    for (let r = rowStart; r <= rowEnd; r++) {
      for (let c = colStart; c <= colEnd; c++) add(layer, r, c);
    }
  };

  // Layer 0: Traditional turtle silhouette (87 tiles total)
  const layer0Rows = [
    { row: 0, cols: range(2, 11) },
    { row: 1, cols: range(3, 10) },
    { row: 2, cols: range(2, 11) },
    { row: 3, cols: range(2, 11) },
    { row: 4, cols: range(2, 11) },
    { row: 5, cols: range(2, 11) },
    { row: 6, cols: range(3, 10) },
    { row: 7, cols: range(2, 11) },
  ];
  for (const { row, cols } of layer0Rows) {
    for (const col of cols) add(0, row, col);
  }

  // Wings (moved inwards to col 2/11 and stacked higher)
  add(2, 3.5, 2);
  add(2, 3.5, 11);
  add(3, 3.5, 11);

  // Folded tiles from Col 1 and 12 onto L1
  add(1, 0, 2); add(1, 3, 2); add(1, 4, 2); add(1, 7, 2);
  add(1, 0, 11); add(1, 3, 11); add(1, 4, 11); add(1, 7, 11);

  // Central pyramid structures (57 tiles total)
  fillRect(1, 1, 6, 4, 9);   // L1: 6x6=36 (Rows 1-6, Cols 4-9)
  fillRect(2, 2, 5, 5, 8);   // L2: 4x4=16 (Rows 2-5, Cols 5-8)
  fillRect(3, 3, 4, 6, 7);   // L3: 2x2=4  (Rows 3-4, Cols 6-7)
  add(4, 3.5, 6.5);          // L4: Capstone top at exact center crack (144th tile)

  return positions;
})();

/* =========================================================================
   BOARD GEOMETRY & GLOBAL SETTINGS
   ========================================================================= */
const TILE_W = 56;
const TILE_H = 72;
const LAYER_OFFSET_X = 5;
const LAYER_OFFSET_Y = -6;
const BOARD_MARGIN = 20;

const COMBO_WINDOW_MS = 5000;
const TIME_PENALTY_PER_SEC = 1;
const COMPLETION_BONUS = 500;
const TILE_TIER_VALUE: Record<string, number> = {
  dot: 5, bam: 5, char: 5,
  wind: 10,
  dragon: 20,
  flower: 50, season: 50,
};

const TILE_REMOVE_MS = 200;
const HINT_FLASH_MS = 3600;
const TOAST_MS = 2200;

const SUIT_LABEL: Record<string, string> = { dot: 'स्वर', bam: 'व्यं' };
const SUBLABEL_SUITS = new Set(['flower', 'season', 'wind', 'dragon']);

const HISTORY_KEY = 'mahjong-solitaire-recent-v1';
const MAX_HISTORY = 10;

/* =========================================================================
   ELEMENT CACHING
   ========================================================================= */
const dom = {
  board: document.getElementById('board')!,
  boardWrap: document.getElementById('board-wrap')!,
  tilesStat: document.getElementById('stat-tiles')!,
  scoreStat: document.getElementById('stat-score')!,
  timeStat: document.getElementById('stat-time')!,
  overlay: document.getElementById('overlay')!,
  modalTitle: document.getElementById('modal-title')!,
  modalSub: document.getElementById('modal-sub')!,
  modalStats: document.getElementById('modal-stats')!,
  seal: document.getElementById('seal')!,
  infoOverlay: document.getElementById('info-overlay')!,
  infoHistory: document.getElementById('info-history')!,
  toast: document.getElementById('toast')!,
  comboStat: document.getElementById('stat-combo')!,
};

const state: any = {
  tiles: [],
  selected: null,
  pairs: 0,
  score: 0,
  combo: 0,
  maxCombo: 0,
  lastMatchTime: 0,
  startTime: null,
  timerInterval: null,
  hintTimeout: null,
};

function tileValue(def: any) {
  return TILE_TIER_VALUE[def.suit] ?? 5;
}

/* =========================================================================
   GAME INTIALIZATION & LAYOUT SHUFFLE
   ========================================================================= */
function newGame() {
  if (state.timerInterval) clearInterval(state.timerInterval);
  if (state.hintTimeout) clearTimeout(state.hintTimeout);
  
  dom.board.innerHTML = '';
  state.tiles = [];
  state.selected = null;
  state.pairs = 0;
  state.score = 0;
  state.combo = 0;
  state.maxCombo = 0;
  state.lastMatchTime = 0;
  hideOverlay();

  state.tiles = generateSolvableLayout(LAYOUT);

  renderBoard();
  updateStats();
  startTimer();
  toast("Game table prepared. ॐ");
}

function buildLayoutOnce(positions: any[]) {
  const groups: any = {};
  buildDeck().forEach(t => {
    (groups[t.group] = groups[t.group] || []).push(t);
  });

  const pairs: any[] = [];
  Object.values(groups).forEach((arr: any) => {
    for (let i = 0; i + 1 < arr.length; i += 2) {
      pairs.push([arr[i], arr[i + 1]]);
    }
  });
  shuffleInPlace(pairs);

  const placed = positions.map(pos => ({ ...pos, def: null, uid: null }));
  const remaining = new Set(placed.map((_, i) => i));
  let ok = true;

  const assign = (idx: number, tile: any) => {
    placed[idx].def = tile;
    placed[idx].uid = tile.uid;
    remaining.delete(idx);
  };

  for (const [a, b] of pairs) {
    const freeIdxs: number[] = [];
    for (const i of remaining) {
      if (isPosFree(i, placed, remaining)) {
        freeIdxs.push(i);
      }
    }
    if (freeIdxs.length < 2) {
      ok = false;
      const remArr = [...remaining];
      assign(remArr[0], a);
      assign(remArr[1], b);
      continue;
    }
    shuffleInPlace(freeIdxs);
    assign(freeIdxs[0], a);
    assign(freeIdxs[1], b);
  }
  return { tiles: placed, ok };
}

function generateSolvableLayout(positions: any[]) {
  for (let attempt = 0; attempt < 80; attempt++) {
    const { tiles, ok } = buildLayoutOnce(positions);
    if (ok) return tiles;
  }
  return buildLayoutOnce(positions).tiles;
}

function isPosFree(idx: number, placed: any[], remainingIdxs: Set<number>) {
  const p = placed[idx];
  let left = false, right = false;
  const { layer: pL, row: pR, col: pC } = p;

  for (const oIdx of remainingIdxs) {
    if (oIdx === idx) continue;
    const o = placed[oIdx];
    if (o.layer > pL) {
      if (Math.abs(pR - o.row) < 1 && Math.abs(pC - o.col) < 1) return false;
    } else if (o.layer === pL) {
      if (Math.abs(o.row - pR) < 1) {
        if (Math.abs(o.col - (pC - 1)) < 0.5) left = true;
        else if (Math.abs(o.col - (pC + 1)) < 0.5) right = true;
        if (left && right) return false;
      }
    }
  }
  return !(left && right);
}

/* =========================================================================
   BOARD INTERACTIVE CHECKS
   ========================================================================= */
function getFreeTiles(tiles = state.tiles) {
  return tiles.filter((t: any) => isTileFree(t, tiles));
}

function isTileFree(tile: any, tiles = state.tiles) {
  return !isBlocked(tile, tiles).blocked;
}

function tilesMatch(a: any, b: any) {
  return a && b && a.group === b.group;
}

/* =========================================================================
   GOLD & VERMILLION GRAPHICAL RENDER ENGINE
   Defines physical 3D elements and styles beautiful calligraphic glyphs
   ========================================================================= */
function renderBoard() {
  dom.board.innerHTML = '';
  if (!state.tiles || state.tiles.length === 0) return;

  let minRow = Infinity, maxRow = -Infinity, minCol = Infinity, maxCol = -Infinity;
  for (const t of state.tiles) {
    minRow = Math.min(minRow, t.row);
    maxRow = Math.max(maxRow, t.row + 1);
    minCol = Math.min(minCol, t.col);
    maxCol = Math.max(maxCol, t.col + 1);
  }

  if (minRow === Infinity) return;

  dom.board.style.width = ((maxCol - minCol) * TILE_W + BOARD_MARGIN * 2) + 'px';
  dom.board.style.height = ((maxRow - minRow) * TILE_H + BOARD_MARGIN * 2) + 'px';

  const sorted = [...state.tiles].sort((a: any, b: any) =>
    a.layer - b.layer || a.row - b.row || a.col - b.col
  );

  const fragment = document.createDocumentFragment();
  for (const tile of sorted) {
    tile.el = createTileElement(tile, minRow, minCol);
    fragment.appendChild(tile.el);
  }
  dom.board.appendChild(fragment);

  requestAnimationFrame(fitBoardToScreen);
  updateTileStates();
}

function createTileElement(tile: any, minRow: number, minCol: number) {
  const { layer, row, col, def } = tile;

  const el = document.createElement('div');
  el.className = `tile layer-${layer}`;
  el.dataset.uid = tile.uid;

  // Realistic layered shadow mapping to add optical 3D height depth per Layer
  const baseShadowOffset = 1 + layer * 1.5;
  const shadowBlur = 3 + layer * 2.5;
  const shadowIntensity = 0.35 + layer * 0.05;

  Object.assign(el.style, {
    left:      (col - minCol) * TILE_W + layer * LAYER_OFFSET_X + BOARD_MARGIN + 'px',
    top:       (row - minRow) * TILE_H + layer * LAYER_OFFSET_Y + BOARD_MARGIN + 'px',
    width:     TILE_W + 'px',
    height:    TILE_H + 'px',
    zIndex:    (layer * 100 + Math.floor(row * 10) + Math.floor(col)).toString(),
    boxShadow: `${baseShadowOffset}px ${baseShadowOffset + 1.5}px ${shadowBlur}px rgba(8, 6, 4, ${shadowIntensity})`,
  });

  const colorClass = def.color || '';
  const isWhiteDragon = def.id === 'drag-w';
  
  let faceHtml = '';
  if (!isWhiteDragon) {
    const subLabel = SUIT_LABEL[def.suit] || (SUBLABEL_SUITS.has(def.suit) ? def.sub : '');
    faceHtml = `<div class="tile-glyph ${colorClass}">${def.glyph}</div>${subLabel ? `<div class="tile-sub">${subLabel}</div>` : ''}`;
  }

  el.innerHTML = `
    <div class="tile-face ${isWhiteDragon ? 'white-dragon' : ''} ${def.suit ? `suit-${def.suit}` : ''}">
      ${faceHtml}
    </div>
  `;

  el.addEventListener('click', () => onTileClick(tile));
  return el;
}

function fitBoardToScreen() {
  if (!dom.board.style.width) return;
  const boardW = parseInt(dom.board.style.width);
  const boardH = parseInt(dom.board.style.height);
  const inset = window.innerWidth <= 720 ? 16 : 60;
  const availW = dom.boardWrap.clientWidth - inset;
  const availH = dom.boardWrap.clientHeight - inset;
  
  const scale = Math.min(availW / boardW, availH / boardH, 2.0);
  dom.board.style.transform = `translate(-50%, -50%) scale(${scale})`;
}

window.addEventListener('resize', fitBoardToScreen);

/* =========================================================================
   PLAY LOGIC & SELECTIONS
   ========================================================================= */
let speechInitialized = false;
function onTileClick(tile: any) {
  // Warm up speech engine on first interaction to unlock it
  if (!speechInitialized && window.speechSynthesis) {
    const u = new SpeechSynthesisUtterance("");
    u.volume = 0;
    window.speechSynthesis.speak(u);
    speechInitialized = true;
  }

  if (!isTileFree(tile)) {
    // Play error shake response or return
    tile.el.classList.add('blocked-shake');
    setTimeout(() => tile.el && tile.el.classList.remove('blocked-shake'), 400);
    breakCombo();
    return;
  }

  playTileClack();

  if (state.selected && state.selected.uid === tile.uid) {
    state.selected = null;
    updateTileStates();
    return;
  }

  if (!state.selected) {
    state.selected = tile;
    updateTileStates();
    return;
  }

  if (tilesMatch(state.selected.def, tile.def)) {
    handleMatch(state.selected, tile);
  } else {
    breakCombo();
    state.selected = tile;
    updateTileStates();
  }
}

function handleMatch(t1: any, t2: any) {
  const now = Date.now();
  const inWindow = state.lastMatchTime && (now - state.lastMatchTime) <= COMBO_WINDOW_MS;
  state.combo = inWindow ? state.combo + 1 : 1;
  state.maxCombo = Math.max(state.maxCombo, state.combo);
  state.lastMatchTime = now;

  const points = (tileValue(t1.def) + tileValue(t2.def)) * state.combo;
  state.score += points;
  state.pairs++;

  speakGlyph(t1.def.glyph);

  removeTile(t1);
  removeTile(t2);
  state.selected = null;

  updateStats();
  const freeTiles = updateTileStates();
  checkEndState(freeTiles);
}

function removeTile(tile: any) {
  if (tile.el) {
    tile.el.classList.add('removing');
    const el = tile.el;
    setTimeout(() => el.remove(), TILE_REMOVE_MS);
  }
  state.tiles = state.tiles.filter((t: any) => t.uid !== tile.uid);
}

function breakCombo() {
  state.combo = 0;
  state.lastMatchTime = 0;
}

function updateTileStates() {
  const selectedUid = state.selected && state.selected.uid;
  const freeTiles: any[] = [];
  for (const t of state.tiles) {
    if (!t.el) continue;
    const free = isTileFree(t);
    t.el.classList.toggle('free', free);
    t.el.classList.toggle('blocked', !free);
    t.el.classList.toggle('selected', t.uid === selectedUid);
    if (free) freeTiles.push(t);
  }
  return freeTiles;
}

function updateStats() {
  dom.tilesStat.textContent = state.tiles.length;
  dom.scoreStat.textContent = state.score;
  dom.comboStat.textContent = `${state.combo || 1}×`;
  dom.comboStat.classList.toggle('active', state.combo > 1);
}

/* =========================================================================
   GAME TIMER ENGINE
   ========================================================================= */
function startTimer() {
  if (state.timerInterval) clearInterval(state.timerInterval);
  state.startTime = Date.now();
  tickTimer();
  state.timerInterval = setInterval(tickTimer, 1000);
}

function tickTimer() {
  const elapsed = Math.floor((Date.now() - state.startTime) / 1000);
  const m = Math.floor(elapsed / 60);
  const s = String(elapsed % 60).padStart(2, '0');
  dom.timeStat.textContent = `${m}:${s}`;
}

/* =========================================================================
   HINTS & SOLVER STATECHECKS
   ========================================================================= */
function findMatchingPair(providedFree: any[] | null = null) {
  const free = providedFree || getFreeTiles();
  for (let i = 0; i < free.length; i++) {
    for (let j = i + 1; j < free.length; j++) {
      if (tilesMatch(free[i].def, free[j].def)) return [free[i], free[j]];
    }
  }
  return null;
}

function showHint() {
  breakCombo();
  const pair = findMatchingPair();
  if (pair) {
    flashHint(pair);
    toast("Path illuminated. ✦");
  } else {
    toast("Stalemate! No valid moves remain.");
  }
}

function flashHint(tiles: any[]) {
  tiles.forEach(t => t.el && t.el.classList.add('hint'));
  if (state.hintTimeout) clearTimeout(state.hintTimeout);
  state.hintTimeout = setTimeout(() => {
    tiles.forEach(t => t.el && t.el.classList.remove('hint'));
  }, HINT_FLASH_MS);
}

function checkEndState(providedFreeTiles: any[] | null = null) {
  if (state.tiles.length === 0) {
    clearInterval(state.timerInterval);
    showOverlay('win');
    return;
  }
  const free = providedFreeTiles || getFreeTiles();
  if (!findMatchingPair(free)) {
    clearInterval(state.timerInterval);
    showOverlay('lose');
  }
}

/* =========================================================================
   HIGH SCORE RECORD PERSISTENCY (LOCAL STORAGE)
   ========================================================================= */
function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveHistory(history: any[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch {
    // fails silently on private browser layers
  }
}

function recordResult(entry: any) {
  const history = loadHistory();
  const saved = { ...entry, id: Date.now() + '-' + Math.random().toString(36).slice(2, 7) };
  history.unshift(saved);
  history.length = Math.min(history.length, MAX_HISTORY);
  saveHistory(history);
  return saved;
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = String(seconds % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function renderHistory(highlightId: string | null = null) {
  const history = loadHistory();
  if (history.length === 0) {
    return `<div class="history-empty">No historic matches registered on table.</div>`;
  }
  const rows = history.map((h, i) => {
    const cur = h.id === highlightId ? ' current' : '';
    const outcome = h.won ? 'जय' : '·';
    const outcomeClass = h.won ? 'won' : '';
    return `
      <div class="history-row${cur}">
        <span class="history-rank">${i + 1}</span>
        <span class="history-outcome ${outcomeClass}">${outcome}</span>
        <span class="history-score">${h.score}</span>
        <span class="history-meta">${formatTime(h.elapsed)} · ${h.pairs} pairs</span>
      </div>
    `;
  }).join('');
  return `<div class="history-list">${rows}</div>`;
}

/* =========================================================================
   ALERT & RULES MODAL INTERACTIONS
   ========================================================================= */
function showOverlay(kind: 'win' | 'lose') {
  const win = kind === 'win';
  dom.modalTitle.textContent = win ? 'विजय' : 'पराजय';
  dom.modalSub.textContent = win ? 'Victory' : 'No Moves Remain';
  dom.seal.textContent = win ? 'ॐ' : 'श';

  const elapsed = Math.floor((Date.now() - state.startTime) / 1000);

  const earned = state.score;
  const penalty = elapsed * TIME_PENALTY_PER_SEC;
  const bonus = win ? COMPLETION_BONUS : 0;
  const finalScore = Math.max(0, earned - penalty + bonus);

  const saved = recordResult({
    score: finalScore,
    won: win,
    elapsed,
    pairs: state.pairs,
    when: Date.now(),
  });

  dom.modalStats.innerHTML = `
    <div class="stat">
      <div class="stat-label">Final Game Score</div>
      <div class="stat-value final-score">${finalScore}</div>
    </div>
    <div class="score-breakdown">
      <div class="row"><span>POINTS EARNED</span><span>+${earned}</span></div>
      <div class="row"><span>TIME PENALTY</span><span>−${penalty}</span></div>
      ${bonus ? `<div class="row bonus"><span>COMPLETION BONUS</span><span>+${bonus}</span></div>` : ''}
      <div class="row totals">PAIRS MATCHED: ${state.pairs} · MAX STREAK: ${state.maxCombo}× · ELAPSED: ${formatTime(elapsed)}</div>
    </div>
    <div class="history-block">
      <div class="history-title">Recent Matches</div>
      ${renderHistory(saved.id)}
    </div>
  `;

  dom.overlay.classList.add('show');
}

function hideOverlay() { dom.overlay.classList.remove('show'); }
function showInfo() {
  dom.infoHistory.innerHTML = renderHistory();
  dom.infoOverlay.classList.add('show');
}
function hideInfo()    { dom.infoOverlay.classList.remove('show'); }

let toastTimeout: any = null;
function toast(msg: string) {
  dom.toast.textContent = msg;
  dom.toast.classList.add('show');
  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => dom.toast.classList.remove('show'), TOAST_MS);
}

/* =========================================================================
   BUTTON CONTROLLER BINDINGS
   ========================================================================= */
const on = (id: string, handler: any) => document.getElementById(id)!.addEventListener('click', handler);

on('btn-new',        newGame);
on('btn-modal-new',  newGame);
on('btn-hint',       showHint);
on('btn-info',       showInfo);
on('btn-info-close', hideInfo);
on('btn-test-voice', () => {
  // Warm up speech engine on interaction to unlock it
  if (!speechInitialized && window.speechSynthesis) {
    const u = new SpeechSynthesisUtterance("");
    u.volume = 0;
    window.speechSynthesis.speak(u);
    speechInitialized = true;
  }
  speakGlyph("नमस्ते"); 
  toast("Testing Voice: Namaste. ॐ");
});

dom.infoOverlay.addEventListener('click', e => {
  if (e.target === dom.infoOverlay) hideInfo();
});

// Fire initial game setup
newGame();
