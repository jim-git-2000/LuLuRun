/* Device-local controller. No bridge, account or network APIs. */
'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const { Run, sanitizeSave, selectBoard, HAZARDS, BOARDS, STOPS, CHARACTERS, SECTION,
    BOARD_TIME, CHAIN_TIME, COOLDOWN, clamp } = LuluCore;
  const SAVE_KEY = 'lulu.run.v1';
  const tips = {
    crate: '左右换道，绕开大木箱。',
    train: '红色电车会迎面开来，提前滑到旁边的轨道。',
    hurdle: '靠近橙白路栏时，上滑跳过去。',
    gate: '看到蓝色横杆，下滑从底下钻过去。'
  };
  const canvas = $('world');
  const ctx = canvas.getContext('2d', { alpha: false });
  const frames = { runners: {}, idle: [] }, art = {};
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = LuluScene.create(ctx, frames, art, reduced);
  const number = n => Math.floor(n).toLocaleString('zh-CN');
  let save;
  try { save = sanitizeSave(JSON.parse(localStorage.getItem(SAVE_KEY))); }
  catch (_) { save = sanitizeSave(null); }
  let character = CHARACTERS.find(item => item.id === save.character);

  let scene = 'home', panel = '', run = new Run(), settled = false;
  let gesture = null, tap = null, countdown = 0, clock = 0, last = 0;
  let toastUntil = 0, noticeUntil = 0, hudClock = 0, redraw = true;
  let lastMenuFrame = -1, lastPetFrame = -1, width = 390;
  let audio, musicBeat = -1, warned = -1;
  let tutorial = false;

  function resize() {
    const bounds = $('app').getBoundingClientRect();
    width = Math.max(1, bounds.width);
    const height = Math.max(1, bounds.height);
    $('app').dataset.compact = String(width / height > .53);
    const scale = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2100000 / (width * height)));
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    stage.resize(width, height);
    redraw = true;
  }
  window.addEventListener('resize', resize);
  resize();

  function notice(message) {
    $('notice').hidden = false;
    $('notice').textContent = message;
    noticeUntil = clock + 2.5;
  }

  function persist() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
      $('save-info').textContent = '成绩和装扮保存在本机';
    } catch (_) {
      $('save-info').textContent = '存储不可用，关闭后会丢失本次记录';
      notice('存储不可用，本次记录仅在游戏中保留');
    }
  }

  function syncSettings() {
    document.querySelectorAll('.sound-button').forEach(button => {
      button.setAttribute('aria-pressed', String(save.sound));
      button.setAttribute('aria-label', save.sound ? '关闭声音' : '开启声音');
    });
    $('pause-sound').textContent = save.sound ? '声音开' : '声音关';
    $('music-toggle').disabled = !save.sound;
    $('music-toggle').setAttribute('aria-pressed', String(save.music && save.sound));
    $('controls-toggle').setAttribute('aria-pressed', String(save.buttons));
    $('touch-controls').hidden = !save.buttons;
    $('home-best').textContent = number(save.best);
    $('home-bank').textContent = number(save.bank);
    $('home-stop').textContent = STOPS[save.stop].name;
    redraw = true;
  }
  syncSettings();

  function syncCharacter() {
    $('app').dataset.character = character.id;
    canvas.setAttribute('aria-label', character.name + '的海岸电车之旅');
    $('character-open').setAttribute('aria-label', '换角色，当前角色' + character.name);
    LuluScene.characterPreview($('current-face'), art[character.id], true);
    for (const hero of CHARACTERS) {
      const button = $('select-' + hero.id);
      const active = hero.id === character.id;
      button.setAttribute('aria-pressed', String(active));
      button.querySelector('span').textContent = active ? '使用中' : '选择';
      LuluScene.characterPreview(button.querySelector('canvas'), art[hero.id]);
    }
    redraw = true;
  }

  function unlockAudio() {
    if (!save.sound) return;
    try {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
    } catch (_) { /* Web Audio is optional. */ }
  }

  function silence() {
    if (audio && audio.state === 'running') audio.suspend().catch(() => {});
  }

  function tone(freq, duration = .1, type = 'sine', volume = .047, delay = 0, end = 0) {
    if (!save.sound || !audio || audio.state !== 'running') return;
    const osc = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime + delay;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (end > 0) osc.frequency.exponentialRampToValueAtTime(end, t + duration);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(volume, t + .009);
    gain.gain.exponentialRampToValueAtTime(.0001, t + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(t);
    osc.stop(t + duration + .01);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
  }

  const melody = [
    76,0,79,81,0,79,76,0, 74,76,0,0,72,0,69,0,
    72,0,76,79,0,76,74,0, 71,0,74,0,79,0,0,0,
    76,0,79,81,0,84,81,0, 79,76,0,0,74,0,72,0,
    69,0,72,76,0,74,71,0, 72,0,0,0,0,0,0,0
  ];
  const bass = [48, 45, 41, 43, 48, 45, 41, 43];
  function music() {
    if (!save.sound || !save.music) return;
    const beat = Math.floor(run.time / .22);
    if (beat === musicBeat) return;
    musicBeat = beat;
    const note = melody[beat % melody.length];
    const root = bass[Math.floor(beat / 8) % bass.length];
    const pitch = key => 440 * 2 ** ((key - 69) / 12);
    if (note) tone(pitch(note), .32, 'sine', .018);
    if (beat % 4 === 0) tone(pitch(root + (beat % 8 ? 7 : 0)), .36, 'triangle', .025);
    if (beat % 4 === 2) tone(pitch(root + 19), .15, 'triangle', .009);
  }

  function toast(message, seconds = 1.15) {
    $('toast').textContent = message;
    $('toast').classList.add('visible');
    toastUntil = run.time + seconds;
  }

  function clearGesture() { tap = gesture = null; }

  function closePanel() {
    if (!panel) return;
    $(panel + '-screen').hidden = true;
    panel = '';
    $('home').inert = false;
    $('pause-screen').inert = false;
    $('result-screen').inert = false;
    redraw = true;
  }

  function show(name) {
    closePanel();
    clearGesture();
    scene = name;
    $('home').hidden = name !== 'home';
    $('hud').hidden = name === 'home' || name === 'over';
    $('hud').inert = name !== 'running';
    $('pause-screen').hidden = name !== 'paused';
    $('result-screen').hidden = name !== 'over';
    $('countdown').hidden = name !== 'countdown';
    redraw = true;
  }

  function updateShop(message) {
    $('shop-bank').textContent = number(save.bank);
    $('shop-tip').textContent = message || '双击使用，10 秒内可挡一次碰撞';
    BOARDS.forEach((board, i) => {
      const button = $('deck-' + i), owned = save.owned.includes(board.id);
      button.setAttribute('aria-pressed', String(board.id === save.board));
      button.querySelector('span').textContent = board.name;
      button.querySelector('b').textContent = board.id === save.board ? '使用中' :
        owned ? '装备' : board.price + ' 金币';
      LuluScene.boardPreview(button.querySelector('canvas'), board);
    });
  }

  function updateTravel() {
    STOPS.forEach((stop, i) => {
      const button = $('stop-' + i), distance = SECTION * i;
      const selected = save.stop === i;
      button.setAttribute('aria-pressed', String(selected));
      button.querySelector('span').textContent = stop.name;
      button.disabled = save.furthest < distance;
      button.querySelector('b').textContent = selected ? '出发站' :
        button.disabled ? distance + ' m 解锁' : '选择';
      const image = art[stop.id], preview = button.querySelector('canvas');
      if (image) preview.getContext('2d').drawImage(image, 0, image.height * .35, image.width,
        image.height * .64, 0, 0, preview.width, preview.height);
    });
    $('travel-stats').textContent = '单局最远 ' + number(save.furthest) + ' m　·　累计 ' + number(save.distance) + ' m';
  }

  function openPanel(name) {
    if (panel || (scene !== 'home' && scene !== 'paused' && !(scene === 'over' && name === 'character'))) return;
    if (name === 'character' && $('character-open').disabled) return;
    panel = name;
    clearGesture();
    if (name === 'board') updateShop();
    if (name === 'route') updateTravel();
    $('home').inert = true;
    $('pause-screen').inert = true;
    $('result-screen').inert = true;
    $(panel + '-screen').hidden = false;
    $(panel + '-screen').scrollTop = 0;
  }

  function settle() {
    if (settled) return;
    settled = true;
    const record = run.score > save.best;
    const oldLimit = Math.floor(save.furthest / SECTION);
    save.best = Math.max(save.best, run.score);
    save.bank += run.coins;
    save.runs++;
    save.distance += Math.floor(run.distance);
    save.furthest = Math.max(save.furthest, Math.floor(run.distance));
    save.bestChain = Math.max(run.bestChain, save.bestChain);
    if (oldLimit < STOPS.length - 1 && Math.floor(save.furthest / SECTION) > oldLimit) {
      notice('新出发站已解锁，回首页点站名切换');
    }
    persist(); syncSettings();
    $('result-title').textContent = record ? '新纪录！' : '本局得分';
    $('result-score').textContent = number(run.score);
    $('result-best').textContent = number(save.best);
    $('result-distance').textContent = number(run.distance) + ' m';
    $('result-coins').textContent = '+' + number(run.coins);
    $('result-chain').textContent = number(run.bestChain);
    $('crash-tip').textContent = tips[run.reason] || '';
  }

  function start() {
    if (panel || $('start').disabled || !['home', 'over'].includes(scene)) return;
    unlockAudio();
    tutorial = !save.tutorial;
    run = new Run(Date.now(), save.stop, tutorial);
    settled = false; musicBeat = -1; warned = -1; hudClock = 0;
    stage.reset();
    $('toast').classList.remove('visible');
    $('notice').hidden = true;
    toastUntil = 0;
    show('running');
    run.start();
    updateHud();
    tone(523, .12); tone(659, .12, 'sine', .05, .1); tone(784, .2, 'sine', .05, .2);
  }

  function pause() {
    clearGesture();
    if (scene !== 'running' && scene !== 'countdown') return;
    countdown = 0;
    run.pause();
    $('pause-stats').textContent = STOPS[run.stop].name + '　·　' + number(run.distance) + ' m　·　' + number(run.coins) + ' 枚金币';
    show('paused');
    silence();
  }

  function resume() {
    if (scene !== 'paused' || panel) return;
    unlockAudio();
    countdown = 3;
    show('countdown');
    $('countdown').textContent = '3';
    tone(440, .12);
  }

  function goHome() {
    countdown = 0;
    run.pause(); stage.reset(); show('home'); syncSettings();
  }

  window.pauseGame = pause;
  window.handleBack = () => {
    if (panel) closePanel();
    else if (scene === 'home') return false;
    else if (scene === 'paused') resume();
    else if (scene === 'over') goHome();
    else pause();
    return true;
  };

  $('start').addEventListener('click', start);
  $('retry').addEventListener('click', start);
  $('pause').addEventListener('click', pause);
  $('resume').addEventListener('click', resume);
  $('back-home').addEventListener('click', goHome);
  $('quit').addEventListener('click', () => {
    if (scene !== 'paused' || panel) return;
    settle(); goHome();
  });
  $('reload').addEventListener('click', () => location.reload());
  for (const name of ['help', 'settings', 'board', 'route', 'character']) {
    $(name + '-open').addEventListener('click', () => openPanel(name));
    $(name + '-close').addEventListener('click', closePanel);
    $(name + '-screen').addEventListener('click', e => {
      if (e.target === $(name + '-screen')) closePanel();
    });
  }
  $('pause-settings').addEventListener('click', () => openPanel('settings'));
  $('pause-character').addEventListener('click', () => openPanel('character'));
  $('result-character').addEventListener('click', () => openPanel('character'));
  CHARACTERS.forEach(hero => $('select-' + hero.id).addEventListener('click', () => {
    if (panel !== 'character') return;
    closePanel();
    if (hero === character) return;
    // Switching is cosmetic. Keep the paused run, scores and power-up timers intact.
    character = hero;
    save.character = hero.id;
    syncCharacter();
    persist();
    if (scene === 'home') { unlockAudio(); tone(660); tone(880, .16, 'sine', .04, .08); }
  }));
  BOARDS.forEach((board, i) => $('deck-' + i).addEventListener('click', () => {
    if (panel !== 'board' || save.board === board.id) return;
    const owned = save.owned.includes(board.id);
    if (selectBoard(save, board.id)) {
      persist(); syncSettings();
      updateShop((owned ? '已装备' : '已解锁并装备') + '「' + board.name + '」');
      unlockAudio(); tone(660); tone(990, .23, 'sine', .04, .09);
    } else updateShop('再收集 ' + (board.price - save.bank) + ' 枚金币就能解锁');
  }));
  STOPS.forEach((stop, i) => $('stop-' + i).addEventListener('click', () => {
    if (panel !== 'route' || save.furthest < i * SECTION) return;
    save.stop = i;
    persist(); syncSettings(); closePanel();
  }));
  $('controls-toggle').addEventListener('click', () => {
    save.buttons = !save.buttons; persist(); syncSettings();
  });
  $('music-toggle').addEventListener('click', () => {
    save.music = !save.music; persist(); syncSettings();
  });
  document.querySelectorAll('.sound-button').forEach(button => button.addEventListener('click', () => {
    save.sound = !save.sound;
    if (save.sound) { unlockAudio(); tone(660); }
    else silence();
    persist(); syncSettings();
  }));

  function act(action) {
    if (scene !== 'running') return;
    unlockAudio();
    if (run.input(action)) hudClock = 1;
  }
  $('board-action').addEventListener('click', () => act('board'));
  document.querySelectorAll('[data-action]').forEach(button => {
    button.addEventListener('pointerdown', e => { e.preventDefault(); act(button.dataset.action); });
    button.addEventListener('click', e => { if (!e.detail) act(button.dataset.action); });
  });

  $('app').addEventListener('pointerdown', event => {
    if (scene !== 'running' || event.isPrimary === false || event.target.closest('button')) return;
    gesture = { x: event.clientX, y: event.clientY, id: event.pointerId, start: event.timeStamp };
    $('app').setPointerCapture(event.pointerId);
  });
  function swipe(event, end) {
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
    const extent = Math.max(Math.abs(dx), Math.abs(dy));
    if (extent >= clamp(width * .055, 18, 30)) {
      act(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'slide' : 'jump'));
      clearGesture();
    } else if (end) {
      if (extent < 14 && event.timeStamp - gesture.start < 260) {
        if (tap && event.timeStamp - tap.t < 320 && Math.hypot(tap.x - gesture.x, tap.y - gesture.y) < 65) {
          act('board'); tap = null;
        } else tap = { x: gesture.x, y: gesture.y, t: event.timeStamp };
      } else tap = null;
      gesture = null;
    }
  }
  $('app').addEventListener('pointermove', event => swipe(event, false));
  $('app').addEventListener('pointerup', event => swipe(event, true));
  $('app').addEventListener('pointercancel', clearGesture);
  $('app').addEventListener('lostpointercapture', e => {
    if (gesture && gesture.id === e.pointerId) clearGesture();
  });
  const keys = { arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right',
    arrowup: 'jump', w: 'jump', ' ': 'jump', arrowdown: 'slide', s: 'slide', b: 'board' };
  document.addEventListener('keydown', e => {
    const action = keys[e.key.toLowerCase()];
    if (action && scene === 'running') { e.preventDefault(); if (!e.repeat) act(action); }
    if (e.key === 'Escape') { e.preventDefault(); if (!e.repeat) window.handleBack(); }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { pause(); silence(); }
    last = 0;
  });
  window.addEventListener('blur', pause);
  window.addEventListener('pagehide', pause);

  function hint() {
    const next = run.objects.find(item => !item.resolved && item.z > 0 &&
      (item.kind === 'ramp' || item.lane === run.lane && HAZARDS.includes(item.kind)));
    const train = run.objects.find(item => !item.resolved && item.kind === 'train' && item.z < run.speed * 1.8);
    if (train && warned !== train.id) {
      tone(330, .27, 'triangle', .05);
      tone(440, .29, 'triangle', .046, .18);
      warned = train.id;
    }
    if (run.distance < 22) return save.buttons ? '点击方向键，或滑动屏幕' : '左右换道 · 上滑跳 · 下滑钻';
    if (next && next.z / run.speed < 1.35) {
      if (next.kind === 'train' && next.lane === run.lane) return '↔　避开迎面电车';
      if (tutorial) {
        if (next.kind === 'ramp') return '沿绿色坡道跑上车顶';
        if (next.kind === 'hurdle' && next.z < run.speed * .78) return run.jump ? '' : '↑　上滑跳过路栏';
        if (next.kind === 'gate' && next.z < run.speed * .78) return run.slide ? '' : '↓　下滑钻过横杆';
        if (next.kind === 'crate') return '↔　换道绕过木箱';
      }
    }
    if (tutorial && run.distance > 175 && run.distance < 202 && !run.board && !run.cooldown) return '双击屏幕，使用滑板';
    return '';
  }

  function updateHud() {
    $('distance').textContent = number(run.distance);
    $('score').textContent = number(run.score) + ' 分';
    $('coins').textContent = number(run.coins);
    $('combo').hidden = run.chain < 2;
    $('combo-multi').textContent = '×' + run.multiplier;
    $('combo-count').textContent = run.chain + ' 连收';
    $('combo-fill').style.width = (run.chainTime / CHAIN_TIME * 100) + '%';
    for (const type of ['shield', 'magnet']) {
      const element = $(type + '-status');
      element.hidden = run[type] <= 0;
      element.querySelector('b').textContent = Math.ceil(run[type]) + 's';
    }
    const progress = run.distance % SECTION;
    $('stop-name').textContent = STOPS[run.stop].name;
    $('mission-text').textContent = Math.ceil(SECTION - progress) + ' m → ' + STOPS[(run.stop + 1) % STOPS.length].name;
    $('mission-fill').style.width = progress / SECTION * 100 + '%';
    const board = $('board-action');
    board.dataset.state = run.board ? 'active' : run.cooldown ? 'charging' : 'ready';
    board.disabled = !!(run.board || run.cooldown);
    board.style.setProperty('--fill', (run.board ? run.board / BOARD_TIME : 1 - run.cooldown / COOLDOWN) * 100 + '%');
    $('board-time').textContent = board.disabled ? Math.ceil(run.board || run.cooldown) + 's' : '滑板';
    const guidance = hint();
    $('run-hint').textContent = guidance;
    $('run-hint').hidden = !guidance;
    if (tutorial && run.distance >= 220) {
      tutorial = false; save.tutorial = true; persist();
    }
  }

  function events() {
    for (const e of run.drainEvents()) {
      stage.emit(e, run);
      switch (e.type) {
        case 'collect':
          if (e.kind === 'coin') {
            tone(850 + run.chain % 5 * 92, .11, 'sine', .032);
          } else {
            toast(e.kind === 'shield' ? '护盾开启 · 抵挡一次碰撞' : '磁铁开启 · 吸取三道金币');
            tone(660, .16); tone(990, .23, 'sine', .04, .11);
          }
          break;
        case 'combo':
          toast('金币得分 ×' + e.value);
          tone(784, .2); tone(1046, .22, 'sine', .04, .1);
          break;
        case 'roof':
          toast('登上车顶！', .72);
          tone(523, .16, 'sine', .045, 0, 1046);
          break;
        case 'stop':
          toast('到站 · ' + STOPS[e.stop].name, 1.7);
          tone(660,.25); tone(784,.25,'sine',.04,.16); tone(990,.4,'sine',.04,.32);
          break;
        case 'board-break':
        case 'shield-break':
          toast((e.type === 'board-break' ? '滑板' : '护盾') + '挡住了一次碰撞');
          tone(440, .26, 'triangle', .05, 0, 110);
          break;
        case 'action':
          if (e.action === 'jump') tone(330, .19, 'triangle', .04, 0, 880);
          if (e.action === 'slide') tone(380, .16, 'triangle', .03, 0, 100);
          if (e.action === 'board') { tone(250, .35, 'triangle', .05, 0, 1000); toast('滑板就位 · 10 秒保护'); }
          break;
        case 'crash':
          tone(190, .35, 'triangle', .08, 0, 80);
          tone(100, .4, 'triangle', .06, .14);
          settle(); show('over');
          break;
      }
    }
  }

  function frame(timestamp) {
    const dt = Math.max(0, Math.min((timestamp - (last || timestamp)) / 1000, .1));
    last = timestamp;
    requestAnimationFrame(frame);
    if (document.hidden) return;
    clock += dt;
    if (clock > noticeUntil && !$('notice').hidden) $('notice').hidden = true;
    if (scene === 'countdown') {
      const before = Math.ceil(countdown);
      countdown = Math.max(0, countdown - dt);
      const value = Math.ceil(countdown);
      if (value !== before && value > 0) {
        $('countdown').textContent = value;
        tone(440 + (3 - value) * 110, .12);
      }
      if (countdown === 0) { show('running'); run.resume(); }
    }
    // A collision may open the results panel in the middle of this frame.
    // Its portrait still needs an initial draw, even with all motion disabled.
    const renderedScene = scene;
    if (scene === 'running') {
      // Briefly stretch the first two reaction windows for new players.
      const approaching = tutorial && run.distance < 90 && run.objects.some(item =>
        !item.resolved && item.lane === run.lane && item.z > 0 && item.z < run.speed * .78 &&
        (item.kind === 'hurdle' && !run.jump || item.kind === 'gate' && !run.slide));
      const elapsed = approaching ? dt * .6 : dt;
      run.update(elapsed); events();
      if (run.state === 'running') {
        music();
        hudClock += dt;
        if (hudClock >= .065) { updateHud(); hudClock = 0; }
        if (toastUntil && run.time >= toastUntil) { $('toast').classList.remove('visible'); toastUntil = 0; }
      }
      stage.draw(run, save, elapsed);
    } else if (scene === 'home') {
      if (redraw || (!panel && !reduced && clock - lastMenuFrame >= 1 / 30)) {
        stage.home(clock, character.cover); lastMenuFrame = clock;
      }
    } else {
      if (redraw) stage.draw(run, save, 0);
      const animated = character.id === 'lulu' && !reduced;
      if ((scene === 'paused' || scene === 'over') && !panel && (redraw || animated && clock - lastPetFrame >= .105)) {
        const face = $(scene === 'paused' ? 'pause-pet' : 'result-pet');
        if (character.id === 'lulu') LuluScene.portrait(face, frames.idle, reduced ? 0 : clock);
        else LuluScene.characterPreview(face, art[character.id], true);
        face.setAttribute('aria-label', character.name);
        lastPetFrame = clock;
      }
    }
    redraw = scene !== renderedScene;
  }
  requestAnimationFrame(frame);

  async function loadFrames() {
    async function readManifest(path) {
      let timeout;
      const late = new Promise((_, reject) => {
        timeout = setTimeout(() => reject(new Error('Manifest timed out: ' + path)), 15000);
      });
      try {
        const request = fetch(path).then(response => {
          if (!response.ok) throw new Error('Cannot load ' + path);
          return response.json();
        });
        return await Promise.race([request, late]);
      } finally { clearTimeout(timeout); }
    }
    function loadImage(src, job) {
      return new Promise((resolve, reject) => {
        const image = new Image();
        const clear = () => {
          clearTimeout(timeout);
          image.onload = image.onerror = null;
          image.removeAttribute('src');
        };
        const timeout = setTimeout(() => { clear(); reject(new Error('Image timed out: ' + src)); }, 15000);
        image.onload = () => {
          try {
            if (image.naturalWidth !== job.width || image.naturalHeight !== job.height) {
              throw new Error('Unexpected image dimensions: ' + src);
            }
            const bitmap = document.createElement('canvas');
            const scale = Math.min(1, job.edge / Math.max(job.width, job.height));
            bitmap.width = Math.round(job.width * scale);
            bitmap.height = Math.round(job.height * scale);
            const context = bitmap.getContext('2d');
            context.imageSmoothingQuality = 'high';
            context.drawImage(image, 0, 0, bitmap.width, bitmap.height);
            resolve(bitmap);
          } catch (error) { reject(error); }
          finally { clear(); }
        };
        image.onerror = () => { clear(); reject(new Error('Cannot load ' + src)); };
        image.src = src;
      });
    }
    try {
      const [pet, runners, scenery] = await Promise.all([
        readManifest('pet/manifest.json'), readManifest('runner/manifest.json'), readManifest('art/manifest.json')
      ]);
      const jobs = Object.entries(scenery).map(([key, data]) => ({
        key, src: 'art/' + data.file, width: data.width, height: data.height, edge: data.cacheEdge
      }));
      // Show the selected cover first, including after a cold start with a saved character.
      jobs.sort((a, b) => Number(b.key === character.cover) - Number(a.key === character.cover));
      for (const { id } of CHARACTERS) {
        const manifest = runners[id];
        const set = frames.runners[id] = { manifest };
        for (const [action, list] of Object.entries(manifest.groups)) {
          const target = set[action] = [];
          list.forEach((frame, index) => {
            if (frame.mirrorOf !== undefined) return;
            jobs.push({
              target, index, src: 'runner/' + frame.file, width: manifest.width, height: manifest.height,
              edge: manifest.cacheEdge, x: frame.anchorX / manifest.width, y: frame.anchorY / manifest.height,
              top: frame.bounds[1] / manifest.height, scale: frame.scale || 1
            });
          });
        }
      }
      pet.idle.forEach((frame, index) => jobs.push({
        target: frames.idle, index, src: 'pet/' + frame.file, width: 512, height: 512, edge: 192
      }));
      let completed = 0, failed = false;
      const total = jobs.length;
      async function worker() {
        while (jobs.length && !failed) {
          const job = jobs.shift();
          let image;
          try { image = await loadImage(job.src, job); }
          catch (error) { failed = true; throw error; }
          if (failed) return;
          if (job.key) { art[job.key] = image; redraw = true; }
          else job.target[job.index] = { image, anchorX: job.x, anchorY: job.y, top: job.top, scale: job.scale };
          $('start-text').textContent = '正在热身 ' + (++completed) + ' / ' + total;
        }
      }
      await Promise.all([worker(), worker()]);
      for (const { id, cover } of CHARACTERS) {
        const set = frames.runners[id];
        if (!art[cover] || !art[id]) throw new Error('Missing character artwork: ' + id);
        for (const action of ['run', 'jump', 'slide']) {
          const list = set.manifest.groups[action];
          if (!list.length) throw new Error('Missing action: ' + action);
          list.forEach(({ mirrorOf }, i) => {
            if (mirrorOf !== undefined) set[action][i] = Object.assign({}, set[action][mirrorOf], { mirrored: true });
            if (!set[action][i] || !set[action][i].image) throw new Error('Incomplete animation: ' + id + ' ' + action);
          });
        }
      }
      if (!frames.idle.length || ['logo','tree','tram','cafe','station', ...STOPS.map(stop => stop.id)].some(key => !art[key])) {
        throw new Error('Incomplete game assets');
      }
      syncCharacter();
      $('character-open').disabled = false;
      $('start').disabled = false;
      $('start-text').textContent = '开始跑跑';
      if (panel === 'route') updateTravel();
    } catch (error) {
      console.error(error);
      $('start-text').textContent = '热身未完成';
      $('load-error').hidden = false;
    }
  }
  loadFrames();
})();
