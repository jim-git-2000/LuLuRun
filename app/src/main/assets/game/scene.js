/* Canvas drawing only. World distances, surfaces and action phases come from core.js. */
'use strict';
const LuluScene = (() => {
  const { animationIndex, front, clamp, SECTION, STOPS, BOARDS, ROOF, RAMP, DECK, TRAIN_LENGTH } = LuluCore;
  const TAU = Math.PI * 2;

  function polygon(ctx, points, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
    ctx.closePath();
    ctx.fill();
  }

  function rect(ctx, x, y, width, height, radius, color) {
    if (width <= 0 || height <= 0) return;
    const r = Math.min(radius, width * .5, height * .5);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
    ctx.fill();
  }

  function oval(ctx, x, y, rx, ry, color, angle = 0) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, TAU);
    ctx.fill();
  }

  function line(ctx, x1, y1, x2, y2, width, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function fade(ctx, y, h, ...colors) {
    const gradient = ctx.createLinearGradient(0, y, 0, y + h);
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    return gradient;
  }

  function star(ctx, x, y, r, color, n = 5) {
    const coords = [];
    for (let i = 0; i < n * 2; i++) {
      const t = Math.PI * i / n;
      const d = i % 2 ? r * (n === 4 ? .26 : .51) : r;
      coords.push(x + Math.sin(t) * d, y - Math.cos(t) * d);
    }
    polygon(ctx, coords, color);
  }

  function boardShape(ctx, board) {
    const { dark, base, light } = board;
    for (const side of [-1, 1]) {
      rect(ctx, 32 * side - 6, 7, 12, 13, 5, '#18465d');
      oval(ctx, 32 * side, 14, 3, 3, light);
    }
    rect(ctx, -51, -11, 102, 26, 13, dark);
    rect(ctx, -51, -15, 102, 24, 12, fade(ctx, -15, 24, light, base, base));
    rect(ctx, -44, -12, 88, 3, 1.5, '#ffffff88');
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      for (const x of [24, 34]) polygon(ctx, [x, -14, x + 5, -14, x - 3, 8, x - 8, 8], light);
      ctx.restore();
    }
    oval(ctx, 0, -3, 11, 11, dark);
    if (board.id === 'berry') {
      oval(ctx, -3.4, -5, 4.6, 4.5, '#fff');
      oval(ctx, 3.4, -5, 4.6, 4.5, '#fff');
      polygon(ctx, [-7.6, -3, 7.6, -3, 0, 5], '#fff');
    } else if (board.id === 'comet') star(ctx, 0, -3, 9, light);
    else {
      oval(ctx, 0, -2, 7, 6, '#ffbf31');
      oval(ctx, 3, -8, 4, 2, '#a4f663', -.5);
    }
  }

  function boardPreview(canvas, board) {
    const c = canvas.getContext('2d');
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.save();
    c.translate(canvas.width / 2, canvas.height / 2);
    c.rotate(-.37);
    c.scale(1.32, 1.32);
    boardShape(c, board);
    c.restore();
  }

  function characterPreview(canvas, image, faceOnly = false) {
    if (!image) return;
    const c = canvas.getContext('2d');
    const scale = faceOnly ? canvas.width * 1.15 / image.width :
      Math.min(canvas.width / image.width, canvas.height / image.height);
    const width = image.width * scale, height = image.height * scale;
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.drawImage(image, (canvas.width - width) / 2, faceOnly ? 0 : (canvas.height - height) / 2, width, height);
  }

  function portrait(canvas, idle, time) {
    if (!idle || !idle.length) return;
    const c = canvas.getContext('2d');
    const sprite = idle[Math.floor(time * 9) % idle.length];
    const size = canvas.width * 1.72;
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.drawImage(sprite.image, (canvas.width - size) / 2, -size * .08, size, size);
  }

  function create(ctx, frames, art, reduced) {
    let w = 390, h = 844, u, foot, horizon, bend, camera, time, travel;
    let skin = BOARDS[0], shake = 0;
    const sparks = [], flights = [];
    const rect2 = (...args) => rect(ctx, ...args);
    const dot = (...args) => oval(ctx, ...args);
    const poly = (points, fill) => polygon(ctx, points, fill);
    const stroke = (...args) => line(ctx, ...args);
    const paint = (...args) => fade(ctx, ...args);

    function resize(width, height) {
      w = width;
      h = height;
      u = Math.min(w * .292, h * .166);
      horizon = h * .236;
      reset();
    }

    function reset() { sparks.length = 0; flights.length = 0; shake = 0; }

    function home(t, cover) {
      if (!art[cover]) {
        ctx.fillStyle = paint(0, h, '#1bb4f4', '#a4ecff', '#ffe5ad');
        ctx.fillRect(0, 0, w, h);
        return;
      }
      const width = Math.max(w, h * .5);
      const height = width * 2, x = (w - width) / 2, y = (h - height) * .54;
      ctx.drawImage(art[cover], x, y, width, height);
      if (art.logo) {
        const wide = w / h > .53;
        const lw = Math.min(w * .9, h * (wide ? .358 : .406));
        const top = Math.max(45, h * (wide ? .146 : .158) - lw / 6);
        ctx.drawImage(art.logo, (w - lw) * .5, top + (reduced ? 0 : Math.sin(t * 2) * 1.7), lw, lw / 3);
      }
      if (!reduced) {
        for (const [a, b, offset] of [[.902,.55,0],[.877,.43,1.9],[.095,.704,3.1],[.715,.382,4.7]]) {
          const radius = 14 * Math.max(0, Math.sin(t * 3.5 + offset)) ** 3;
          if (radius > .5) star(ctx, x + width * a, y + height * b, radius, '#fffef1', 4);
        }
      }
    }

    function project(z) {
      const p = 24 / (24 + Math.max(-11, z));
      return {
        x: w * .5 - camera * p + bend * (1 - p) ** 2,
        y: horizon + (foot - horizon) * p,
        s: u * p
      };
    }

    // A strip connects two cross sections of the track in perspective.
    function strip(a, b, left, right, color, near = 0, far = near) {
      poly([a.x + left * a.s, a.y - near * a.s, a.x + right * a.s, a.y - near * a.s,
        b.x + right * b.s, b.y - far * b.s, b.x + left * b.s, b.y - far * b.s], color);
    }

    function backdrop(run) {
      const mix = clamp((travel % SECTION - (SECTION - 45)) / 45, 0, 1);
      const width = Math.max(w * 1.05, h * .444);
      const x = (w - width) / 2 - camera * .15;
      const height = h * .444;
      function sky(index) {
        const img = art[STOPS[index].id];
        ctx.drawImage(img, x, 0, width, height);
        // Continue the open water without enlarging the last few rows of pixels.
        const band = height * .19;
        for (let i = 0; height + i * band < h; i++) {
          ctx.save();
          ctx.translate(x, height + (i + (i % 2 ? 0 : 1)) * band);
          if (!(i % 2)) ctx.scale(1, -1);
          ctx.drawImage(img, 0, img.height * .81, img.width, img.height * .19, 0, -.5, width, band + 1);
          ctx.restore();
        }
      }
      sky(run.stop);
      if (mix > 0) {
        ctx.globalAlpha = mix;
        sky((run.stop + 1) % STOPS.length);
        ctx.globalAlpha = 1;
      }
      // Tiny wave crests pass the viaduct, behind the deck.
      for (let i = 0; i < 22; i++) {
        const z = (i * 5 - travel % 55) / 55;
        if (z < 0 || z > 1) continue;
        const wx = w * ((i * .618 + .05) % 1);
        if (Math.abs(wx - w / 2) > w * .19) dot(wx, h * (.82 - z * .46), 7 * (1.3 - z), 1.3, '#e2ffff73');
      }
    }

    function road() {
      const far = project(220);
      const near = project(-10);
      strip(near, far, -2.12, 2.12, '#c69878', -.19);
      strip(near, far, -2.12, 2.12, '#ffe6ba');
      strip(near, far, -1.55, 1.55, paint(far.y, h - far.y, '#eab998', '#e1a682', '#dc946a'));
      // The indices stay attached to world positions as new panels enter view.
      const step = 3.2, shift = travel % step;
      for (let i = 37; i >= -3; i--) {
        const z = i * step - shift;
        if (z < -11) continue;
        const a = project(z), b = project(z + step);
        const index = Math.floor(travel / step) + i;
        strip(a, b, -1.55, 1.55, (index & 1) ? '#ffedc423' : '#a647220b');
        if (z < 60) {
          stroke(a.x - a.s * 1.54, a.y, a.x + a.s * 1.54, a.y, a.s * .018, '#a96c543f');
          stroke(a.x - a.s * 1.54, a.y + 1, a.x + a.s * 1.54, a.y + 1, .9, '#ffe9c27f');
          for (let l = -1; l <= 1; l++) {
            const k = l + (index % 2 ? .135 : -.135);
            strip(a, b, k - .006, k + .006, '#a86b5436');
          }
        }
        for (const dir of [-1, 1]) {
          strip(a, b, dir * 1.51, dir * 1.62, index & 1 ? '#fff9dc' : '#29a99d', .035);
          strip(a, b, dir * 1.49, dir * 1.52, '#9b604b80');
          strip(a, b, dir * 1.62, dir * 2.12, index & 1 ? '#f6cb98' : '#ffe1af', .035);
          strip(a, b, dir * 2.03, dir * 2.1, '#fff2cc', .19);
          if (index % 2 === 0) strip(a, b, dir * .48, dir * .52, '#fff3cebb');
        }
      }
      // Long rails use a handful of spans, with a bevel on each side of the steel.
      let a = near;
      for (const z of [-3, 2, 8, 17, 31, 54, 90, 150, 220]) {
        const b = project(z);
        for (const side of [-1, 1]) {
          strip(a, b, side * 2.04, side * 2.09, '#427783', .46);
          strip(a, b, side * 2.03, side * 2.065, '#fff7d5', .48);
          for (let l = -1; l <= 1; l++) {
            const x = l + side * .295;
            strip(a, b, x - .045, x + .045, '#905d4f');
            strip(a, b, x - .033, x + .032, '#745959');
            strip(a, b, x - .023, x + .024, '#afb0ad');
            strip(a, b, x - .022, x - .003, '#fff2db');
          }
        }
        a = b;
      }
    }

    function tunnel() {
      const a = project(220);
      const width = a.s * 9.6, height = width * 2 / 3;
      ctx.drawImage(art.station, a.x - width / 2, a.y - height * .978, width, height);
    }

    function lamp(x, y, s) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s / 100, s / 100);
      rect2(-5, -206, 10, 206, 4, '#176073');
      rect2(-4, -201, 3, 191, 1, '#9de2d1');
      rect2(-11, -45, 22, 44, 6, '#176073');
      rect2(-13, -48, 26, 8, 3, '#f6bd58');
      rect2(-20, -238, 40, 50, 9, '#165970');
      rect2(-15, -232, 30, 38, 7, paint(-232, 38, '#fffef0', '#ffd264'));
      poly([-27,-231, 0,-258, 27,-231], '#1a7384');
      dot(0, -257, 6, 6, '#ffe28f');
      ctx.restore();
    }

    function wayside() {
      const step = 8;
      for (let i = 16; i >= -1; i--) {
        const z = i * step - travel % step;
        if (z < -8) continue;
        const a = project(z), index = i + Math.floor(travel / step);
        for (const side of [-1, 1]) {
          const x = a.x + side * 2.057 * a.s;
          const y = a.y - a.s * .035;
          rect2(x - a.s * .047, y - .5 * a.s, a.s * .094, a.s * .5, .02 * a.s, '#276b75');
          dot(x, y - a.s * .51, a.s * .065, a.s * .055, '#fff3ca');
          const k = (index + (side > 0 ? 3 : 0) + 12) % 12;
          const pos = a.x + side * 1.84 * a.s;
          if (k === 0 || k === 6 || k === 9) {
            if (pos > -50 && pos < w + 50) lamp(pos, y, a.s * .87);
          } else if (k === 2 || k === 5 || k === 10) {
            const size = a.s * (k === 5 ? 1.04 : 1.22);
            if (pos < -size || pos > w + size) continue;
            dot(pos, y, size * .38, size * .085, '#69442e52');
            ctx.drawImage(art.tree, pos - size / 2, y - size * 1.075, size, size * 1.094);
          } else if (k === 4 || (k === 8 && side < 0)) {
            const size = a.s * (k === 4 ? 2.22 : 2.71);
            ctx.save();
            ctx.translate(pos + side * size * .44, y);
            ctx.scale(-side, 1);
            for (const px of [-.42, -.12, .2]) {
              rect2(px*size,0,.065*size,.29*size,.02*size,'#965b3b');
              rect2(px*size,.12*size,.065*size,.17*size,.02*size,'#613d32');
            }
            rect2(-size*.48,-.02*size,size*.93,.155*size,.023*size,'#af7953');
            rect2(-size*.51,-.025*size,size*.97,.068*size,.02*size,'#ffe0a7');
            ctx.drawImage(art.cafe, -size * .5, -size * 1.145, size, size * 1.15);
            ctx.restore();
          }
        }
      }
    }

    function lights(run) {
      const local = travel % SECTION;
      const amount = clamp((local - SECTION + 45) / 45, 0, 1);
      const tint = ['#fbaf5700', '#f35a3b36', '#1525698c'];
      for (let i = 0; i < 2; i++) {
        const stop = (run.stop + i) % STOPS.length;
        if (stop === 0) continue;
        ctx.globalAlpha = i ? amount : 1 - amount;
        ctx.fillStyle = paint(h * .26, h * .2, '#223a8300', tint[stop]);
        ctx.fillRect(0, h * .26, w, h);
        ctx.globalAlpha = 1;
      }
      if (run.stop === 2) {
        for (let i = 13; i >= -1; i--) {
          const z = i * 8 - travel % 8, index = i + Math.floor(travel / 8);
          if (z < -8) continue;
          const a = project(z);
          for (const side of [-1,1]) {
            const k = (index + (side > 0 ? 3 : 0) + 12) % 12;
            if (k !== 0 && k !== 6 && k !== 9) continue;
            const x = a.x + side * 1.84 * a.s, y = a.y - 1.89 * a.s;
            dot(x,y,.32*a.s,.34*a.s,'#fff37a26');
            rect2(x-.13*a.s,y-.166*a.s,.26*a.s,.332*a.s,.054*a.s,'#ffeb9d');
          }
        }
        for (let i = 0; i < 18; i++) {
          const a = project(i * 6 - travel % 6);
          for (const side of [-1, 1]) dot(a.x + side * 1.55 * a.s, a.y - .065 * a.s, .031 * a.s, .024 * a.s, '#fffac0');
        }
      }
    }

    // Flat sprites are reserved for the end plates. The sides, roofs and ramps
    // follow the same projection as the running surface.
    function carriage(lane, z, length, express) {
      const a = project(z), b = project(z + length);
      const l = lane - 1, left = l - .46, right = l + .46;
      const body = express ? '#b63c29' : '#087d87';
      strip(a, b, left - .05, right + .05, '#69382a6e');
      for (const side of [left, right]) {
        const ax = a.x + side * a.s, bx = b.x + side * b.s;
        const panel = (down, up, color) => poly([
          ax, a.y - a.s * down, bx, b.y - b.s * down,
          bx, b.y - b.s * up, ax, a.y - a.s * up
        ], color);
        panel(.03, ROOF, body);
        panel(.5, ROOF - .08, '#fff0cb');
        panel(.62, ROOF - .18, '#326171');
        panel(.2, .26, '#ffc241');
        panel(.03, .14, '#423f49');
        for (let i = 1; i < length / 3; i++) {
          const c = project(z + i * 3);
          const x = c.x + side * c.s;
          stroke(x, c.y - c.s * .58, x, c.y - c.s * 1.12, c.s * .028, '#fff1d4');
        }
      }
      strip(a, b, left, right, '#b48360', ROOF - .06);
      strip(a, b, left, right, '#fff3cb', ROOF);
      strip(a, b, left + .07, right - .07, express ? '#e9be87' : '#8ce0cd', ROOF);
      for (let i = 2; i < length; i += 3) {
        const c = project(z + i);
        stroke(c.x + left * c.s, c.y - c.s * ROOF, c.x + right * c.s, c.y - c.s * ROOF, c.s * .025, '#91775d40');
      }
      if (z < -10) return;
      const x = a.x + l * a.s;
      if (express) {
        ctx.drawImage(art.tram, x - a.s * .602, a.y - a.s * 1.37, a.s * 1.204, a.s * 1.4);
        if (z > 3 && z < 68) {
          const pulse = reduced ? .9 : .75 + .23 * Math.sin(time * 16);
          for (const side of [-1, 1]) {
            const lightX = x + a.s * side * .306, lightY = a.y - a.s * .38;
            dot(lightX, lightY, a.s * .18 * pulse, a.s * .18 * pulse, '#fff48b73');
            star(ctx, lightX, lightY, a.s * .14 * pulse, '#fffde7', 4);
          }
        }
      } else {
        rect2(x - a.s * .46, a.y - a.s * ROOF, a.s * .92, a.s * ROOF, .04 * a.s, '#0c7778');
      }
    }

    function ramp(item) {
      const l = item.lane - 1, a = project(item.z), b = project(item.z + RAMP);
      carriage(item.lane, item.z + RAMP, DECK, false);
      for (const edge of [l - .46, l + .46]) {
        poly([a.x + a.s * edge, a.y, b.x + b.s * edge, b.y, b.x + b.s * edge, b.y - b.s * ROOF], '#207d73');
      }
      strip(a, b, l - .46, l + .46, '#fffbe1', 0, ROOF);
      strip(a, b, l - .39, l + .39, '#14b890', 0, ROOF);
      for (let i = 1; i < RAMP; i += 3) {
        const p = project(item.z + i);
        const x = p.x + p.s * l, y = p.y - p.s * i / RAMP * ROOF;
        const w = p.s * .32, dy = .15 * p.s;
        poly([x-w,y, x,y-dy, x+w,y, x+w,y+dy*.6, x,y-dy*.4, x-w,y+dy*.6], '#fffea9');
      }
    }

    function coin(x, y, r, phase) {
      const ratio = .75 + .22 * Math.cos(phase);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(ratio, 1);
      dot(r * .15, r * .07, r * 1.04, r * 1.04, '#9c4d09');
      dot(0, 0, r, r, '#f28a08');
      dot(0, -r * .07, r * .95, r * .94, '#ffe253');
      dot(0, -r * .03, r * .76, r * .76, '#ffac11');
      star(ctx, 0, r * .03, r * .72, '#e77a08');
      star(ctx, 0, -r * .06, r * .7, '#fff79a');
      if (r > 5.5) dot(-r * .39, -r * .81, .29 * r, .11 * r, '#fffef3', -.5);
      ctx.restore();
    }

    function power(kind, x, y, s) {
      const shield = kind === 'shield';
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s / 100, s / 100);
      dot(0, 0, 34, 34, shield ? '#91ffff61' : '#ff9d7866');
      dot(0, 0, 29, 29, '#fffce3');
      dot(0, 0, 26, 26, shield ? '#107fdb' : '#b92657');
      if (shield) {
        poly([-18,-13, 0,-19, 18,-13, 15,6, 9,14, 0,20, -9,14, -15,6], '#a6fffa');
        poly([0,-14, 13,-10, 11,4, 7,10, 0,15], '#33b4ea');
        star(ctx, 0, -2, 10, '#fff', 4);
      } else {
        ctx.rotate(.38);
        ctx.strokeStyle = '#ff706a';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(-12,-15);
        ctx.lineTo(-12,2);
        ctx.arc(0,2,12,Math.PI,0,true);
        ctx.lineTo(12,-15);
        ctx.stroke();
        for (const d of [-1, 1]) rect2(d * 12 - 5, -16, 10, 9, 1, '#fff9df');
      }
      ctx.restore();
    }

    function crate() {
      rect2(-43,-111,86,111,4,'#743918');
      rect2(-42,-112,84,108,4,'#dc8845');
      rect2(-35,-104,70,91,2,'#9d521d');
      for (let i = 0; i < 5; i++) rect2(-33,-101 + i*17.5,66,16,1,'#c66e30');
      stroke(-35,-102,35,-13,11,'#edac61');
      stroke(35,-102,-35,-13,11,'#ffbc69');
      rect2(-41,-111,82,4,2,'#ffdd8f');
      for (const x of [-37,37]) for (const y of [-104,-10]) dot(x,y,2.4,2.4,'#824134');
      dot(0,-56,22,22,'#ffefbf');
      dot(0,-56,19,19,'#da4123');
      stroke(-10,-56,10,-56,7,'#fff');
    }

    function hurdle() {
      for (const side of [-1, 1]) {
        rect2(side*33 - 5,-40,10,39,2,'#425564');
        rect2(side*33 - 12,-6,24,7,3,'#293f52');
      }
      rect2(-45,-47,90,28,5,'#a33f19');
      rect2(-45,-50,90,27,5,'#fffdf2');
      for (let x = -43; x < 35; x += 23) {
        poly([x,-25, x+11,-25, x+21,-48, x+10,-48], '#ff6424');
      }
      dot(0,-48,16,16,'#fffef1');
      dot(0,-48,13,13,'#e95612');
      poly([-9,-47,0,-58,9,-47,3,-47,3,-39,-3,-39,-3,-47],'#fff');
    }

    function gate() {
      for (const d of [-1, 1]) {
        rect2(d*43 - 5,-124,10,126,3,'#16536a');
        rect2(d*43 - 3,-117,4,111,1,'#64c9e3');
        rect2(d*43 - 5,-32,10,13,1,'#ffd446');
        rect2(d*43 - 8,-8,16,10,2,'#223e55');
      }
      rect2(-49,-141,98,63,7,'#104979');
      rect2(-49,-144,98,61,7,paint(-144,61,'#75eaff','#18aee7','#0070b8'));
      rect2(-45,-140,90,3,2,'#a7fbff');
      rect2(-48,-89,96,7,2,'#ffe261');
      for (let x=-48; x<43; x+=15) poly([x,-82,x+7,-82,x+12,-89,x+5,-89],'#163d67');
      for (const x of [-26, 0, 26]) {
        poly([x-10,-115,x-4,-115,x-4,-130,x+4,-130,x+4,-115,x+10,-115,x,-101], '#fffdeb');
      }
    }

    function obstacle(item) {
      const z = front(item);
      if (item.kind === 'train') { carriage(item.lane, z, TRAIN_LENGTH, true); return; }
      const a = project(z), s = a.s, x = a.x + s * (item.lane - 1);
      const bob = reduced ? 0 : Math.sin(time * 4 + item.id * .4) * .022;
      if (item.kind === 'coin') {
        dot(x, a.y - item.elevation * s, s * .117, s * .032, '#733d2144');
        const size = s * clamp(.165 - z * .001, .104, .165);
        coin(x, a.y - (.34 + item.elevation + bob) * s, size, time * 4 + item.id * .42);
        return;
      }
      if (item.kind === 'shield' || item.kind === 'magnet') {
        power(item.kind, x, a.y - (.49 + item.elevation + bob * 2) * s, s);
        return;
      }
      if (z < -6) return;
      dot(x, a.y, s * .52, s * .072, '#5f322844');
      if (item.kind === 'crate') {
        const b = project(z + 2.3);
        strip(a, b, item.lane - 1.42, item.lane - .58, '#eba254', 1.1);
      }
      ctx.save();
      ctx.translate(x, a.y);
      ctx.scale(s / 100, s / 100);
      if (item.kind === 'crate') crate();
      if (item.kind === 'hurdle') hurdle();
      if (item.kind === 'gate') gate();
      ctx.restore();
    }

    function accessories(sprite, action, size, run, stride) {
      // Use the actual head position of this frame, especially when ducking.
      const top = (sprite.top - sprite.anchorY) * size;
      const slide = action === 'slide', jumping = action === 'jump';
      const step = Math.sin(run.distance / stride * TAU);
      const hip = slide ? -.108 : jumping ? -.211 : -.177;
      const x = action === 'run' ? step * .012 : 0;
      ctx.save();
      ctx.translate(0, top);
      ctx.scale(size, size);
      ctx.rotate(x * 11);
      oval(ctx, -.018, .009, .035, .015, '#3d8b29', .45);
      oval(ctx, .018, -.002, .034, .017, '#80b824', -.8);
      oval(ctx, .02, -.009, .022, .007, '#c8e655', -.8);
      ctx.restore();
      ctx.save();
      ctx.scale(size, size);
      ctx.translate(x, hip);
      ctx.lineCap = 'round';
      const y1 = slide ? -.145 : -.211;
      const y2 = slide ? -.078 : -.08;
      stroke(-.1,y1+.009,.14,y2+.009,.027,'#ba741e9c');
      stroke(-.1,y1,.14,y2,.026,'#a5bc49');
      stroke(-.1,y1-.004,.14,y2-.004,.015,'#d0e679');
      dot(0,.012,.041,.039,'#923a1f5e');
      dot(0,0,.039,.038,paint(-.04,.078,'#ffed93','#ffc34c','#eb8a2d'));
      ctx.restore();
    }

    function player(run, character) {
      const set = frames.runners[character], manifest = set.manifest;
      const a = project(0), x = a.x + (run.x - 1) * u;
      const y = a.y - run.elevation * u;
      const action = run.jump ? 'jump' : run.slide ? 'slide' : 'run';
      const sprite = set[action][animationIndex(run, action, manifest)];
      const size = u * 1.37 * sprite.scale;
      const ground = a.y - (run.fallSpeed ? 0 : run.lift * u);
      const shadow = 1 - run.height * .38;
      dot(x, ground + 1, u * .37 * shadow, u * .087 * shadow, '#67382445');
      dot(x, ground + 1, u * .24 * shadow, u * .052 * shadow, '#612e242f');
      if (run.board > 0) {
        if (!reduced) {
          for (const side of [-1, 1]) {
            const bx = x + u * side * .25;
            poly([bx-.08*u,y, bx+.08*u,y, bx + side * .2*u,y+.8*u],
              paint(y, u * .8, skin.trail + 'eb', skin.trail + '00'));
          }
        }
        ctx.save();
        ctx.translate(x, y - u * .03);
        ctx.rotate((run.lane - run.x) * .16);
        ctx.scale(.0087 * u, .009 * u);
        boardShape(ctx, skin);
        ctx.restore();
      }
      const cy = y - (run.board ? .12 : 0) * u;
      if (run.shield) {
        dot(x,cy-u*.52,u*.56,u*.68,'#74effd42');
        ctx.beginPath();
        ctx.ellipse(x,cy-u*.52,u*.56,u*.68,0,0,TAU);
        ctx.lineWidth = u * .026;
        ctx.strokeStyle = '#bcffff';
        ctx.stroke();
        dot(x-.32*u,cy-u*.97,.108*u,.036*u,'#fff9',-.55);
      }
      ctx.save();
      ctx.translate(x,cy);
      if (!reduced) ctx.rotate(clamp(run.lane - run.x, -1, 1) * .18);
      if (run.invincible > 0) ctx.globalAlpha = reduced ? .8 : .57 + .43 * Math.sin(time * 21) ** 2;
      if (sprite.mirrored) ctx.scale(-1, 1);
      ctx.drawImage(sprite.image, -size * sprite.anchorX, -size * sprite.anchorY, size, size);
      if (character === 'lulu') accessories(sprite, action, size, run, manifest.strideMeters);
      ctx.restore();
      if (run.magnet) {
        for (let i = 0; i < 4; i++) {
          const t = time * 5 + i * Math.PI / 2;
          star(ctx, x + Math.cos(t) * u * .47, cy - (.16 + Math.sin(t) * .14) * u, 5, '#fff28f', 4);
        }
      }
      if (!reduced && !run.jump && !run.board && !run.fallSpeed) {
        for (let i = 0; i < 5; i++) {
          const d = (travel / 4 + i * .2) % 1;
          const side = i % 2 ? 1 : -1;
          dot(x + side * u * (.11 + d * .21), cy + d * u * .26, (.018 + d * .038) * u, .025 * u, '#fff5d98a');
        }
      }
    }

    function emit(event, run) {
      const collecting = event.type === 'collect';
      if (collecting && event.z > 1 && !reduced) {
        flights.push({ lane: event.lane, z: event.z, elevation: event.elevation, age: 0 });
        return;
      }
      if (!collecting && !['clear', 'crash', 'combo', 'board-break', 'shield-break', 'roof'].includes(event.type)) return;
      if (event.type.endsWith('-break') && !reduced) shake = .24;
      const color = event.type === 'shield-break' ? '#b4ffff' : event.type === 'board-break' ? skin.trail : '#ffeb75';
      const n = reduced ? 2 : collecting ? 6 : 16;
      for (let i = 0; i < n && sparks.length < 80; i++) {
        const theta = TAU * Math.random(), v = .36 + Math.random() * .97;
        sparks.push({ x: run.x - 1, y: .3 + run.elevation, dx: Math.cos(theta) * v,
          dy: Math.sin(theta) * v + .7, life: .44, color: i % 3 ? color : '#fffde8' });
      }
    }

    function effects(run, dt) {
      for (let i = flights.length - 1; i >= 0; i--) {
        const f = flights[i];
        const t = (f.age += dt) / .24;
        if (t >= 1) { flights.splice(i, 1); continue; }
        const a = project(f.z * (1 - t));
        const x = a.x + a.s * (f.lane - 1 + (run.x - f.lane) * t);
        const y = a.y - a.s * (.35 + f.elevation * (1-t) + run.elevation * t + Math.sin(Math.PI*t) * .36);
        coin(x, y, a.s * (.15 - t * .076), time * 8);
      }
      const a = project(0);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.life -= dt;
        if (p.life <= 0) { sparks.splice(i, 1); continue; }
        p.x += p.dx * dt; p.y += p.dy * dt; p.dy -= dt * 3;
        const px = a.x + p.x * u, py = a.y - p.y * u;
        ctx.globalAlpha = clamp(p.life * 3, 0, 1);
        star(ctx, px, py, p.life * u * .124, p.color, 4);
      }
      ctx.globalAlpha = 1;
    }

    function draw(run, save, dt) {
      travel = run.distance; time = run.time;
      foot = save.buttons ? Math.min(h * .765, h - 145) : Math.min(h * .84, h - 99);
      bend = reduced ? 0 : Math.sin(travel / 170) * w * .08;
      camera = (run.x - 1) * u * (reduced ? .07 : .14);
      skin = BOARDS.find(board => board.id === save.board) || BOARDS[0];
      ctx.save();
      if (shake > 0) {
        shake = Math.max(0, shake - dt);
        ctx.translate(w / 2 + shake * Math.sin(time * 100) * 11, h / 2);
        ctx.scale(1.02,1.02); ctx.translate(-w/2,-h/2);
      }
      backdrop(run);
      road();
      tunnel();
      wayside();
      lights(run);
      const haze = paint(h * .273, h * .14, '#ffe2c400', '#ffedcf73', '#fff5d300');
      ctx.fillStyle = haze;
      ctx.fillRect(0, h * .273, w, h * .14);

      const objects = run.objects.slice().sort((a,b) => front(b) - front(a));
      // The deck is underneath its own collectibles, including those near the far end.
      for (const item of objects) if (item.kind === 'ramp' && item.z < 110) {
        ctx.globalAlpha = clamp((110 - item.z) / 40, 0, 1);
        ramp(item);
        ctx.globalAlpha = 1;
      }
      for (const item of objects) {
        if (item.kind === 'ramp' || front(item) < 0) continue;
        const z = front(item);
        ctx.globalAlpha = item.kind === 'coin' ? clamp((66 - z) / 30, 0, 1) : clamp((120 - z) / 42, 0, 1);
        if (ctx.globalAlpha > 0) obstacle(item);
        ctx.globalAlpha = 1;
      }
      player(run, save.character);
      for (const item of objects) {
        const z = front(item);
        if (item.kind === 'ramp' || z >= 0) continue;
        if (run.invincible && Math.abs(item.lane - run.x) < .61) continue;
        obstacle(item);
      }
      effects(run, dt);
      ctx.restore();
    }

    return { home, draw, emit, resize, reset };
  }

  return { create, boardPreview, characterPreview, portrait };
})();
