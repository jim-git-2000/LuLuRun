// Exercise the actual page controller with platform doubles; this is not a browser renderer.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const core = require('../app/src/main/assets/game/core.js');
const gameDir = path.join(__dirname, '../app/src/main/assets/game');

async function page({ brokenImage = false, brokenManifest = false, wrongSize = false, saved, readOnly = false } = {}) {
  const listeners = target => Object.assign(target, {
    handlers: {},
    addEventListener(type, handler) { (this.handlers[type] ||= []).push(handler); },
    fire(type, event = {}) {
      for (const handler of this.handlers[type] || []) handler({ preventDefault() {}, ...event });
    }
  });
  const gradient = { addColorStop() {} };
  const drawn = [];
  const context = new Proxy({ globalAlpha: 1, drawImage(image) {
    if (image.source) drawn.push(image.source);
  } }, { get: (obj, key) => obj[key] ||
    (key === 'createLinearGradient' ? () => gradient : () => {}) });
  const element = () => listeners({
    hidden: false, disabled: false, style: { setProperty(key, value) { this[key] = value; } },
    dataset: {}, attributes: {}, textContent: '', children: {}, width: 144, height: 92,
    classList: { add() {}, remove() {} },
    setAttribute(key, value) { this.attributes[key] = value; },
    getBoundingClientRect() { return { width: 390, height: 844 }; },
    getContext() { return context; },
    querySelector(name) { return this.children[name] ||= element(); },
    closest() { return null; }, setPointerCapture() {}
  });
  const nodes = {};
  const html = fs.readFileSync(path.join(gameDir, 'index.html'), 'utf8');
  for (const match of html.matchAll(/<[^>]+\bid="([^"]+)"[^>]*>/g)) {
    nodes[match[1]] = Object.assign(element(), {
      id: match[1], hidden: /\bhidden\b/.test(match[0]), disabled: /\bdisabled\b/.test(match[0])
    });
  }
  let currentRun, nextFrame, timestamp = 1000, decoded = 0, peakDecoders = 0;
  const bitmaps = [], timers = new Map(), stored = new Map();
  if (saved) stored.set('lulu.run.v1', JSON.stringify(saved));
  const document = listeners({
    hidden: false,
    getElementById(id) { assert.ok(nodes[id], `Missing ${id}`); return nodes[id]; },
    querySelectorAll(selector) {
      return selector === '.sound-button' ? ['home-sound', 'pause-sound', 'sound-toggle'].map(id => nodes[id]) : [];
    },
    createElement(tag) {
      assert.equal(tag, 'canvas');
      const item = element();
      item.getContext = () => ({ drawImage(image) { item.source = image.path; } });
      bitmaps.push(item);
      return item;
    }
  });
  const window = listeners({ devicePixelRatio: 1, matchMedia: () => ({ matches: false }) });
  const sandbox = {
    document, window, AbortController,
    LuluCore: { ...core, Run: class extends core.Run { constructor(_, stop, guided) { super(42, stop, guided); currentRun = this; } } },
    localStorage: {
      getItem: key => stored.get(key) || null,
      setItem: (key, value) => {
        if (readOnly) throw new Error('Storage disabled');
        stored.set(key, value);
      }
    },
    location: { reload() {} },
    requestAnimationFrame(callback) { nextFrame = callback; },
    setTimeout(callback) { const id = Symbol(); timers.set(id, callback); return id; },
    clearTimeout(id) { timers.delete(id); },
    async fetch(src) {
      return { ok: !brokenManifest, json: async () => JSON.parse(fs.readFileSync(path.join(gameDir, src), 'utf8')) };
    },
    Image: class {
      removeAttribute() {}
      set src(value) {
        if (!value) return;
        this.path = value;
        const data = fs.readFileSync(path.join(gameDir, value));
        this.naturalWidth = wrongSize ? 0 : data.readUInt32BE(16);
        this.naturalHeight = data.readUInt32BE(20);
        decoded++;
        peakDecoders = Math.max(decoded, peakDecoders);
        queueMicrotask(() => { decoded--; if (brokenImage) this.onerror?.(); else this.onload?.(); });
      }
    }
  };
  vm.createContext(sandbox);
  for (const name of ['scene.js', 'game.js']) {
    vm.runInContext(fs.readFileSync(path.join(gameDir, name), 'utf8'), sandbox, { filename: name });
  }
  await new Promise(resolve => setImmediate(resolve));
  function advance(seconds) {
    for (let n = 0; n < Math.ceil(seconds * 60); n++) {
      timestamp += 1000 / 60;
      nextFrame(timestamp);
    }
  }
  return {
    nodes, document, window, bitmaps, timers, peakDecoders, advance, drawn,
    click(id) { nodes[id].fire('click'); },
    get run() { return currentRun; },
    get save() { return core.sanitizeSave(JSON.parse(stored.get('lulu.run.v1') || 'null')); }
  };
}

test('page loads all three manifests, bounds drawing caches and enables play', async () => {
  const p = await page();
  assert.equal(p.nodes.start.disabled, false);
  assert.equal(p.nodes['load-error'].hidden, true);
  assert.equal(p.bitmaps.length, 52);
  assert.equal(new Set(p.bitmaps.map(image => image.source)).size, p.bitmaps.length);
  assert.equal(p.bitmaps.filter(image => image.source.startsWith('runner/')).length, 28);
  assert.equal(p.bitmaps.filter(image => image.source.startsWith('pet/')).length, 12);
  assert.ok(p.bitmaps.reduce((total, image) => total + image.width * image.height * 4, 0) < 37 * 1024 * 1024);
  assert.ok(p.peakDecoders <= 2);
  assert.equal(p.timers.size, 0);
  p.click('start'); p.advance(.5);
  assert.ok(p.run.distance > 0);
});

test('missing manifest or image leaves start disabled with a stable retry message', async () => {
  for (const options of [{ brokenImage: true }, { brokenManifest: true }, { wrongSize: true }]) {
    const p = await page(options);
    assert.equal(p.nodes.start.disabled, true);
    assert.equal(p.nodes['load-error'].hidden, false);
    assert.equal(p.nodes['start-text'].textContent, '热身未完成');
    p.click('start');
    assert.equal(p.run.state, 'ready');
    assert.equal(p.timers.size, 0);
  }
});

test('pagehide and interrupted countdown preserve the run for one final settlement', async () => {
  const p = await page();
  p.click('start');
  p.run.objects = []; p.run.nextRow = 10000;
  p.advance(.5); p.run.coins = 2;
  p.window.fire('pagehide', { persisted: true });
  assert.equal(p.run.state, 'paused');
  assert.equal(p.save.runs, 0);
  const distance = p.run.distance;
  p.click('resume'); p.advance(1); p.window.fire('blur');
  assert.equal(p.nodes.countdown.hidden, true);
  assert.equal(p.nodes['pause-screen'].hidden, false);
  assert.equal(p.run.distance, distance);
  p.document.fire('keydown', { key: 'Escape', repeat: true });
  assert.equal(p.nodes.countdown.hidden, true);
  p.click('resume'); p.advance(3.5);
  assert.equal(p.run.state, 'running');
  p.run.coins = 5;
  p.click('pause'); p.click('quit'); p.click('quit');
  assert.equal(p.save.runs, 1);
  assert.equal(p.save.bank, 5);
  assert.ok(p.save.distance > distance);
});

test('pause discards unfinished gestures and uppercase WASD works after resume', async () => {
  const p = await page();
  p.click('start');
  p.run.objects = []; p.run.nextRow = 10000;
  p.nodes.app.fire('pointerdown', { target: p.nodes.world, isPrimary: true, pointerId: 1, clientX: 100, clientY: 100 });
  p.click('pause'); p.click('resume'); p.advance(3.5);
  p.nodes.app.fire('pointermove', { pointerId: 1, clientX: 200, clientY: 100 });
  assert.equal(p.run.lane, 1);
  p.document.fire('keydown', { key: 'D' });
  assert.equal(p.run.lane, 2);
  p.document.fire('keydown', { key: 'W' });
  assert.ok(p.run.jump > 0);
});

test('pointer releases can finish a swipe; double taps are distinct from a swipe and an interrupted tap', async () => {
  const p = await page(); p.click('start');
  const pointer = (type, x, y, t, id = 2) => p.nodes.app.fire(type, {
    isPrimary: true, pointerId: id, clientX: x, clientY: y, timeStamp: t, target: p.nodes.world
  });
  const tap = t => { pointer('pointerdown', 150, 360, t); pointer('pointerup', 152, 360, t + 42); };
  pointer('pointerdown', 100, 250, 100);
  pointer('pointerup', 135, 250, 132);
  assert.equal(p.run.lane, 2);
  pointer('pointerdown', 200, 250, 200);
  pointer('pointermove', 170, 250, 220);
  pointer('pointermove', 110, 250, 240);
  pointer('pointerup', 100, 250, 248);
  assert.equal(p.run.lane, 1);
  tap(300); assert.equal(p.run.board, 0);
  p.window.pauseGame();
  p.click('resume'); p.advance(3.2);
  tap(410); assert.equal(p.run.board, 0);
  tap(540); assert.ok(p.run.board > 0);
  pointer('pointerdown', 200, 500, 800);
  pointer('pointercancel', 200, 500, 810);
  pointer('pointerup', 200, 400, 820);
  assert.equal(p.run.jump, 0);
});

test('system back closes panels before leaving home or resuming a paused run', async () => {
  const p = await page();
  for (const panel of ['board', 'route', 'help', 'settings', 'character']) {
    p.click(panel + '-open');
    assert.equal(p.nodes[panel + '-screen'].hidden, false);
    p.click('start'); assert.equal(p.run.state, 'ready');
    assert.equal(p.window.handleBack(), true);
    assert.equal(p.nodes[panel + '-screen'].hidden, true);
  }
  assert.equal(p.window.handleBack(), false);
  p.click('start'); p.advance(.15);
  p.window.handleBack(); p.click('pause-settings'); p.click('controls-toggle');
  assert.equal(p.save.buttons, true);
  p.window.handleBack();
  assert.equal(p.nodes['settings-screen'].hidden, true);
  assert.equal(p.nodes['pause-screen'].hidden, false);
  p.window.handleBack(); assert.equal(p.nodes.countdown.hidden, false);
  p.window.handleBack(); assert.equal(p.nodes.countdown.hidden, true);
  p.click('quit'); assert.equal(p.save.runs, 1);
});

test('locked stops and paid boards require recorded progress; retry keeps the selected route and skin', async () => {
  const p = await page({ saved: { bank: 125, furthest: 498, tutorial: true } });
  p.click('route-open');
  assert.equal(p.nodes['stop-2'].disabled, true);
  p.click('stop-2'); assert.equal(p.save.stop, 0);
  p.click('stop-1'); assert.equal(p.save.stop, 1);
  p.click('board-open'); p.click('deck-2');
  assert.equal(p.save.bank, 125);
  p.click('deck-1'); p.click('deck-1'); p.click('board-close');
  assert.equal(p.save.bank, 5);
  assert.equal(p.save.board, 'berry');
  p.click('start');
  assert.equal(p.run.stop, 1);
  assert.equal(p.run.guided, false);
  p.run.add('crate', 1, 1);
  p.advance(.6);
  assert.equal(p.save.runs, 1);
  p.click('retry'); p.advance(.08);
  assert.equal(p.run.stop, 1);
  assert.equal(p.save.board, 'berry');
});

test('a settled long run unlocks starting stops and completes the tutorial for future runs', async () => {
  const p = await page();
  p.click('start');
  assert.equal(p.run.guided, true);
  p.run.objects = []; p.run.nextRow = 10000;
  p.run.distance = 911; p.run.bestChain = 27;
  p.advance(.18);
  p.window.pauseGame(); p.click('quit');
  assert.equal(p.save.tutorial, true);
  assert.ok(p.save.furthest >= 911);
  assert.equal(p.save.bestChain, 27);
  p.click('route-open'); p.click('stop-2'); p.click('start');
  assert.equal(p.run.stop, 2);
  assert.equal(p.run.guided, false);
});

test('storage failure is visible even when the results overlay hides the game HUD', async () => {
  const p = await page({ readOnly: true });
  p.click('start'); p.run.add('crate', 1, 1); p.advance(.25);
  assert.equal(p.nodes['result-screen'].hidden, false);
  assert.equal(p.nodes.notice.hidden, false);
  assert.match(p.nodes.notice.textContent, /存储/);
  p.click('retry'); p.advance(.2);
  assert.equal(p.run.state, 'running');
});

test('Lumei has a separate cover, runner frames, portrait and saved selection', async () => {
  const p = await page({ saved: { bank: 87, best: 1288, furthest: 1020, stop: 2, board: 'berry', owned: ['berry'] } });
  p.advance(.1);
  assert.ok(p.drawn.includes('art/cover.png'));
  p.click('character-open');
  assert.equal(p.nodes['select-lulu'].attributes['aria-pressed'], 'true');
  p.click('select-lumei');
  assert.equal(p.nodes['character-screen'].hidden, true);
  assert.equal(p.nodes['select-lumei'].attributes['aria-pressed'], 'true');
  assert.equal(p.save.character, 'lumei');
  assert.equal(p.save.bank, 87);
  assert.equal(p.save.board, 'berry');
  assert.equal(p.save.best, 1288);
  assert.equal(p.save.stop, 2);
  p.advance(.1);
  assert.ok(p.drawn.includes('art/cover_mei.png'));
  p.click('start'); p.advance(.7);
  p.run.input('jump'); p.advance(.45);
  p.run.input('slide'); p.advance(.48);
  for (const action of ['run', 'jump', 'slide']) {
    assert.ok(p.drawn.some(src => src.startsWith('runner/lumei_' + action)), action);
  }
  assert.ok(!p.drawn.some(src => src.startsWith('runner/lulu_')));
  p.click('pause'); p.advance(.1);
  assert.equal(p.nodes['pause-pet'].attributes['aria-label'], '噜妹');
  const reloaded = await page({ saved: p.save });
  reloaded.advance(.1);
  assert.equal(reloaded.nodes.app.dataset.character, 'lumei');
  assert.ok(reloaded.drawn.includes('art/cover_mei.png'));
});

test('switch from pause without advancing the run, consuming items or resetting score', async () => {
  const p = await page();
  p.click('start'); p.click('board-action'); p.advance(.8);
  p.click('character-open'); p.click('select-lumei');
  assert.equal(p.save.character, 'lulu');
  p.click('pause');
  const before = JSON.stringify(p.run);
  p.click('pause-character'); p.advance(.3); p.window.handleBack();
  assert.equal(p.nodes['pause-screen'].hidden, false);
  assert.equal(p.nodes.countdown.hidden, true);
  p.click('pause-character'); p.click('select-lumei'); p.advance(.3);
  assert.equal(JSON.stringify(p.run), before);
  assert.equal(p.save.runs, 0);
  assert.equal(p.save.character, 'lumei');
  assert.ok(p.drawn.some(src => src.startsWith('runner/lumei_run')));
  p.click('resume'); p.advance(3.3);
  assert.equal(p.run.state, 'running');
  assert.ok(p.run.distance > JSON.parse(before).distance);
  assert.ok(p.run.board > 0);
});

test('choose another runner on the results screen without settling twice', async () => {
  const p = await page({ saved: { character: 'lumei' } });
  p.click('start'); p.run.add('crate', 1, 10); p.advance(1);
  assert.equal(p.nodes['result-pet'].attributes['aria-label'], '噜妹');
  const completed = p.save;
  p.click('result-character'); p.window.handleBack();
  assert.equal(p.nodes['result-screen'].hidden, false);
  p.click('result-character'); p.click('select-lulu'); p.advance(.1);
  assert.equal(p.nodes['result-pet'].attributes['aria-label'], '噜噜');
  assert.deepEqual(p.save, { ...completed, character: 'lulu' });
  p.click('retry'); p.advance(.25);
  assert.equal(p.run.state, 'running');
  assert.ok(p.drawn.some(src => src.startsWith('runner/lulu_run')));
  assert.equal(p.save.runs, 1);
});
