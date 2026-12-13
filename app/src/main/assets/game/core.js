/* Deterministic simulation shared by Android, the single-file edition and Node. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LuluCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const STEP = 1 / 120, JUMP_TIME = .96, SLIDE_TIME = .85;
  const HAZARDS = ['crate', 'hurdle', 'gate', 'train'];
  const RAMP = 12, DECK = 26, TRAIN_LENGTH = 13, TRAIN_RATE = 1.45;
  // Elevations are in lane widths. Longitudinal distances are in metres.
  const ROOF = 1.26, LEAP = 1.01, CHAIN_TIME = 2.2, SECTION = 450;
  const BOARD_TIME = 10, COOLDOWN = 22, POWER_TIME = 9;
  const CHARACTERS = [
    { id: 'lulu', name: '噜噜', cover: 'cover' },
    { id: 'lumei', name: '噜妹', cover: 'cover_mei' }
  ];
  const STOPS = [
    { id: 'coast', name: '橘子海岸' },
    { id: 'fair', name: '落日乐园' },
    { id: 'harbor', name: '星灯港湾' }
  ];
  const BOARDS = [
    { id: 'citrus', name: '橘子汽水', price: 0, light: '#fff178', base: '#ff8b24', dark: '#c84c24', trail: '#ffdf64' },
    { id: 'berry', name: '莓莓甜心', price: 120, light: '#ffd1e4', base: '#ff6491', dark: '#ad337a', trail: '#ff91c1' },
    { id: 'comet', name: '星海彗星', price: 320, light: '#97ffff', base: '#4772ef', dark: '#5130a6', trail: '#73fcff' }
  ];
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

  function seededRandom(seed) {
    let state = (seed >>> 0) || 1;
    return () => {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return (state >>> 0) / 4294967296;
    };
  }

  // z is the distance the player still has to travel before meeting an object.
  // For an approaching train the nose is farther away and moves faster.
  function front(item) { return item.kind === 'train' ? item.z * TRAIN_RATE : item.z; }
  function rampHeight(offset) { return ROOF * clamp(offset / RAMP, 0, 1); }

  class Run {
    constructor(seed = Date.now(), startStop = 0, guided = true) {
      this.random = seededRandom(seed);
      this.startStop = Number.isInteger(startStop) && STOPS[startStop] ? startStop : 0;
      this.guided = guided;
      this.state = 'ready';
      this.distance = 0;
      this.time = 0;
      this.coins = 0;
      this.bonus = 0;
      this.chain = 0;
      this.chainTime = 0;
      this.bestChain = 0;
      this.dodged = 0;
      this.roofs = 0;
      this.lane = 1;
      this.x = 1;
      this.jump = 0;
      this.slide = 0;
      this.lift = 0;
      this.fallSpeed = 0;
      this.shield = 0;
      this.magnet = 0;
      this.board = 0;
      this.cooldown = 0;
      this.invincible = 0;
      this.objects = [];
      this.events = [];
      this.rows = 0;
      this.nextId = 1;
      this.nextRow = 48;
      this.pathLane = 1;
      this.accumulator = 0;
      this.reason = '';
      for (let i = 0; i < 7; i++) this.add('coin', 1, 7 + i * 3.4);
      while (this.nextRow < 140) this.spawnRow();
    }

    get speed() { return Math.min(32, 16 + this.distance / 180); }
    get score() { return Math.floor(this.distance) + this.coins * 10 + this.bonus; }
    get height() { return this.jump > 0 ? Math.sin(Math.PI * (1 - this.jump / JUMP_TIME)) : 0; }
    get elevation() { return this.lift + this.height * LEAP; }
    get multiplier() { return Math.min(3, 1 + Math.floor(this.chain / 10)); }
    get section() { return Math.floor(this.distance / SECTION); }
    get stop() { return (this.startStop + this.section) % STOPS.length; }

    start() { if (this.state === 'ready') this.state = 'running'; }
    pause() { if (this.state === 'running') this.state = 'paused'; }
    resume() { if (this.state === 'paused') this.state = 'running'; }

    // Side entry into a passing vehicle is blocked. Riding down off its roof is safe.
    canEnter(lane) {
      return !this.objects.some(item => item.lane === lane && item.z <= 0 && (
        (item.kind === 'train' && front(item) > -TRAIN_LENGTH) ||
        (item.kind === 'ramp' && -item.z < RAMP + DECK && rampHeight(-item.z) > this.lift + .22)
      ));
    }

    input(action) {
      if (this.state !== 'running') return false;
      if (action === 'left' || action === 'right') {
        const lane = clamp(this.lane + (action === 'left' ? -1 : 1), 0, 2);
        if (lane === this.lane || !this.canEnter(lane)) return false;
        this.lane = lane;
      } else if (action === 'jump') {
        if (this.jump > 0) return false;
        this.slide = 0;
        this.jump = JUMP_TIME;
      } else if (action === 'slide') {
        if (this.slide > 0) return false;
        this.jump = 0;
        this.slide = SLIDE_TIME;
      } else if (action === 'board') {
        if (this.cooldown > 0 || this.board > 0) return false;
        this.board = BOARD_TIME;
      } else return false;
      this.events.push({ type: 'action', action });
      return true;
    }

    add(kind, lane, z, elevation = 0) {
      this.objects.push({ id: this.nextId++, kind, lane, z, elevation, resolved: false });
    }

    spawnRow() {
      const z = this.nextRow, row = this.rows++;
      const nextLane = () => {
        if (this.pathLane === 1) return this.random() < .5 ? 0 : 2;
        return 1;
      };
      // Separate the long vehicle from adjacent rows, leaving room to exit on either side.
      if (row % 6 === 3) {
        const lane = this.pathLane;
        this.add('ramp', lane, z);
        for (let d = -9; d < RAMP + DECK; d += 3) this.add('coin', lane, z + d, rampHeight(d));
        this.add(row % 12 === 3 ? 'magnet' : 'shield', lane, z + RAMP + 8, ROOF);
        this.nextRow += RAMP + DECK + 34;
        return;
      }

      let lane = this.pathLane;
      let action = '';
      if (this.guided && row < 2) {
        action = row === 0 ? 'hurdle' : 'gate';
        this.add(action, 1, z);
      } else if (this.guided && (row === 2 || row === 4)) {
        this.add(row === 2 ? 'crate' : 'train', lane, z);
        lane = row === 2 ? 0 : 1;
      } else {
        const express = row % 6 === 4 || this.random() < .18;
        if (express || this.random() < .57) {
          const previous = lane;
          lane = nextLane();
          this.add(express ? 'train' : 'crate', previous, z);
          if (this.random() < .8) this.add(this.random() < .5 ? 'gate' : 'hurdle', 3 - previous - lane, z);
        } else {
          action = this.random() < .5 ? 'hurdle' : 'gate';
          this.add(action, lane, z);
          this.add(this.random() < .5 ? 'crate' : 'train', nextLane(), z);
        }
      }
      this.pathLane = lane;
      const speed = Math.min(32, 16 + (this.distance + z) / 180);
      const stride = Math.min(4.3, speed * .18);
      for (let i = -4; i <= 2; i++) {
        const d = stride * i;
        const arc = action === 'hurdle' ? Math.max(0, Math.cos(clamp(d / (speed * JUMP_TIME), -.5, .5) * Math.PI)) : 0;
        this.add('coin', lane, z + d, arc * LEAP);
      }
      if (row === 2 || (row % 6 === 0 && row > 0)) this.add('shield', lane, z + 10);
      if (row % 6 === 4) {
        // A fan of coins after a roof encourages picking up the magnet there.
        for (let l = 0; l < 3; l++) for (let i = 0; i < 3; i++) this.add('coin', l, z + 10 + i * 3);
      }
      this.nextRow += (row % 6 === 4 ? 38 : 31) + this.random() * 7;
    }

    update(delta) {
      if (this.state !== 'running' || !Number.isFinite(delta) || delta <= 0) return;
      this.accumulator += Math.min(delta, .1);
      while (this.accumulator + 1e-10 >= STEP && this.state === 'running') {
        this.tick(STEP);
        this.accumulator -= STEP;
      }
    }

    updateSurface(dt) {
      let ground = 0;
      for (const item of this.objects) {
        if (item.kind !== 'ramp' || item.z > 0 || -item.z >= RAMP + DECK || Math.round(this.x) !== item.lane) continue;
        ground = rampHeight(-item.z);
        if (ground === ROOF && !item.resolved) {
          item.resolved = true;
          this.roofs++;
          this.events.push({ type: 'roof' });
        }
      }
      if (ground < this.lift) {
        this.fallSpeed += dt * 15;
        this.lift = Math.max(ground, this.lift - this.fallSpeed * dt);
      } else this.lift = ground;
      if (this.lift === ground) this.fallSpeed = 0;
    }

    collect(item) {
      if (item.kind === 'coin') {
        this.bonus += 10 * (this.multiplier - 1);
        this.coins++;
        this.chain++;
        this.bestChain = Math.max(this.chain, this.bestChain);
        this.chainTime = CHAIN_TIME;
        if (this.chain === 10 || this.chain === 20) this.events.push({ type: 'combo', value: this.multiplier });
      } else this[item.kind] = POWER_TIME;
      this.events.push({ type: 'collect', kind: item.kind, lane: item.lane, z: item.z, elevation: item.elevation });
    }

    collide(item, inLane) {
      const cleared = !inLane || (item.kind === 'hurdle' && this.height > .4)
        || (item.kind === 'gate' && this.slide > 0);
      if (cleared || this.invincible > 0) {
        this.dodged++;
        if (cleared && inLane) this.events.push({ type: 'clear', kind: item.kind });
      } else if (this.shield > 0 || this.board > 0) {
        const board = this.board > 0;
        if (board) { this.board = 0; this.cooldown = COOLDOWN; }
        else this.shield = 0;
        this.invincible = 1.2;
        this.chain = this.chainTime = 0;
        this.events.push({ type: board ? 'board-break' : 'shield-break' });
      } else {
        this.state = 'over';
        this.reason = item.kind;
        this.events.push({ type: 'crash', kind: item.kind });
      }
    }

    tick(dt) {
      const travel = this.speed * dt, stop = this.stop;
      this.distance += travel;
      this.time += dt;
      if (stop !== this.stop) this.events.push({ type: 'stop', stop: this.stop });
      const boarding = this.board > 0;
      for (const key of ['jump', 'slide', 'shield', 'magnet', 'invincible', 'board', 'cooldown', 'chainTime']) {
        this[key] = this[key] > dt + 1e-10 ? this[key] - dt : 0;
      }
      if (boarding && !this.board) this.cooldown = COOLDOWN;
      if (!this.chainTime) this.chain = 0;

      // Recheck at the lane boundary if the train arrived mid-gesture.
      const dx = this.lane - this.x;
      const target = this.x + Math.sign(dx) * Math.min(Math.abs(dx), dt * 8);
      if (Math.round(target) !== Math.round(this.x) && !this.canEnter(Math.round(target))) {
        this.lane = Math.round(this.x);
      } else this.x = target;
      for (const item of this.objects) item.z -= travel;
      this.updateSurface(dt);
      for (const item of this.objects) {
        if (item.resolved || item.kind === 'ramp') continue;
        const magnetic = item.kind === 'coin' && this.magnet > 0 && item.z <= 9 && item.z >= -1;
        if (!magnetic && item.z > 0) continue;
        item.resolved = true;
        const hazard = HAZARDS.includes(item.kind);
        const inLane = Math.abs(item.lane - this.x) < (hazard ? .57 : .52);
        if (hazard) {
          this.collide(item, inLane);
          if (this.state === 'over') break;
        } else if (magnetic || inLane && Math.abs(this.elevation - item.elevation) < .73) {
          this.collect(item);
        }
      }
      this.objects = this.objects.filter(item => {
        if (item.kind === 'ramp') return item.z > -(RAMP + DECK + 11);
        if (item.kind === 'train') return front(item) > -TRAIN_LENGTH - 11;
        return !item.resolved || HAZARDS.includes(item.kind) && item.z > -11;
      });
      this.nextRow -= travel;
      while (this.nextRow < 140) this.spawnRow();
    }

    drainEvents() {
      const events = this.events;
      this.events = [];
      return events;
    }
  }

  function sanitizeSave(value) {
    const v = value && typeof value === 'object' ? value : {};
    const number = key => Number.isFinite(v[key]) ? clamp(Math.floor(v[key]), 0, 1e9) : 0;
    const owned = BOARDS.filter(b => !b.price || Array.isArray(v.owned) && v.owned.includes(b.id)).map(b => b.id);
    const furthest = number('furthest');
    return {
      character: CHARACTERS.some(hero => hero.id === v.character) ? v.character : CHARACTERS[0].id,
      best: number('best'), bank: number('bank'), runs: number('runs'), distance: number('distance'),
      bestChain: number('bestChain'), furthest, sound: v.sound !== false, music: v.music !== false,
      buttons: v.buttons === true, tutorial: v.tutorial === true, owned,
      board: owned.includes(v.board) ? v.board : BOARDS[0].id,
      stop: Math.min(number('stop'), Math.floor(furthest / SECTION), STOPS.length - 1)
    };
  }

  function selectBoard(save, id) {
    const board = BOARDS.find(b => b.id === id);
    if (!board) return false;
    if (!save.owned.includes(id)) {
      if (save.bank < board.price) return false;
      save.bank -= board.price;
      save.owned.push(id);
    }
    save.board = id;
    return true;
  }

  function animationIndex(run, name, manifest) {
    const count = manifest.groups[name].length;
    if (name === 'run') return Math.floor(run.distance / manifest.strideMeters * count) % count;
    const duration = name === 'jump' ? JUMP_TIME : SLIDE_TIME;
    const progress = clamp(1 - run[name] / duration, 0, 1);
    const index = manifest.phaseEnds[name].findIndex(end => progress < end);
    return index < 0 ? count - 1 : index;
  }

  return { Run, seededRandom, sanitizeSave, selectBoard, animationIndex, front, rampHeight, clamp,
    STEP, JUMP_TIME, SLIDE_TIME, HAZARDS, RAMP, DECK, ROOF, LEAP, TRAIN_LENGTH, CHAIN_TIME, SECTION,
    BOARD_TIME, COOLDOWN, POWER_TIME, BOARDS, STOPS, CHARACTERS };
});
