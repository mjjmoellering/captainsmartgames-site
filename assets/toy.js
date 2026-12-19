// The front-page toy: draw lines, steer the balls into the captain's hat.
{
  const cv = document.getElementById('toy'), g = cv.getContext('2d');
  const W = 600, H = 560, R = 13, INK = '#3a3a3c', RED = '#d9483f';
  const RAMP = [[55, 170], [185, 200]], ANSWER = [[150, 270], [340, 340]];
  const HAT = [[[404, 448], [418, 528]], [[552, 448], [538, 528]]];
  const out = document.getElementById('count'), play = document.getElementById('play');
  let lines = [RAMP], balls = [], cur = null, caught = 0, wait = 0, last = 0, seen = true, drawn = false;
  let on = !matchMedia('(prefers-reduced-motion: reduce)').matches;

  const scale = Math.min(2, devicePixelRatio || 1) * 1.2;
  cv.width = W * scale; cv.height = H * scale;

  function hit(b, [ax, ay], [bx, by], bounce) {
    const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((b.x - ax) * dx + (b.y - ay) * dy) / (dx * dx + dy * dy || 1)));
    const nx = b.x - ax - dx * t, ny = b.y - ay - dy * t, d = Math.hypot(nx, ny), reach = R + 4;
    if (d >= reach || !d) return;
    const ux = nx / d, uy = ny / d, v = b.vx * ux + b.vy * uy;
    b.x += ux * (reach - d); b.y += uy * (reach - d);
    if (v < 0) { b.vx -= (1 + bounce) * v * ux; b.vy -= (1 + bounce) * v * uy; }
  }
  function step(dt) {
    if ((wait -= dt) < 0) { wait = 1.15; balls.push({ x: 100 + Math.random() * 8, y: 62, vx: 0, vy: 0, a: 0 }); }
    for (const b of balls) {
      b.vy += 760 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt / R;
      for (const l of cur ? [...lines, cur] : lines) for (let i = 1; i < l.length; i++) hit(b, l[i - 1], l[i], .32);
      for (const [p, q] of HAT) hit(b, p, q, .2);
      if (b.x > 410 && b.x < 546 && b.y > 476) { b.gone = true; caught++; out.textContent = caught + (caught === 1 ? ' ball' : ' balls') + ' in the hat'; }
    }
    balls = balls.filter(b => !b.gone && b.y < H + 40 && b.x > -40 && b.x < W + 40);
  }
  function path(pts) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); }
  function pencil(pts, w) {
    g.strokeStyle = INK; g.lineCap = g.lineJoin = 'round';
    path(pts); g.lineWidth = w; g.stroke();
    g.globalAlpha = .45; path(pts.map(([x, y], i) => [x + Math.sin(i * 7) * 1.6, y + 1.8])); g.lineWidth = w * .6; g.stroke(); g.globalAlpha = 1;
  }
  function draw() {
    g.setTransform(scale, 0, 0, scale, 0, 0); g.clearRect(0, 0, W, H);
    g.strokeStyle = '#c3d9e6'; g.lineWidth = 1;
    for (let i = 30; i < W; i += 30) { path([[i, 0], [i, H]]); g.stroke(); if (i < H) { path([[0, i], [W, i]]); g.stroke(); } }
    if (!drawn) {
      g.setLineDash([9, 10]); g.strokeStyle = RED; g.lineWidth = 4; g.lineCap = 'round'; path(ANSWER); g.stroke(); g.setLineDash([]);
      g.fillStyle = RED; g.font = '27px "Patrick Hand", sans-serif'; g.fillText('draw a line here', 130, 372);
    }
    for (const b of balls) {
      g.beginPath(); g.arc(b.x, b.y, R, 0, 7); g.fillStyle = RED; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
      g.beginPath(); g.arc(b.x + Math.cos(b.a - 2) * 5, b.y + Math.sin(b.a - 2) * 5, 3, 0, 7); g.fillStyle = '#ffffffd0'; g.fill();
    }
    // Chute.
    g.fillStyle = '#fffdf6'; path([[78, 8], [130, 8], [124, 66], [84, 66]]); g.closePath(); g.fill(); pencil([[78, 8], [84, 66]], 4); pencil([[130, 8], [124, 66]], 4);
    // The captain's hat, upside down: crown, band, peak, anchor.
    g.fillStyle = '#fffdf6'; g.beginPath(); g.moveTo(404, 478); g.bezierCurveTo(372, 510, 400, 546, 478, 546); g.bezierCurveTo(556, 546, 584, 510, 552, 478); g.closePath(); g.fill();
    g.strokeStyle = INK; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke();
    g.fillStyle = '#27507f'; path([[402, 448], [554, 448], [552, 480], [404, 480]]); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.moveTo(402, 450); g.quadraticCurveTo(372, 436, 350, 452); g.quadraticCurveTo(366, 482, 404, 478); g.fill();
    g.strokeStyle = '#ffdf5e'; g.lineWidth = 3.5; path([[478, 454], [478, 475]]); g.stroke(); path([[471, 459], [485, 459]]); g.stroke(); g.beginPath(); g.arc(478, 466, 9, .2, Math.PI - .2); g.stroke();
    for (const l of lines) pencil(l, 8);
    if (cur) pencil(cur, 8);
  }
  function frame(t) {
    const dt = Math.min(.04, (t - last) / 1000 || 0); last = t;
    if (on && seen) for (let i = 0; i < 8; i++) step(dt / 8);
    if (seen) draw();
    requestAnimationFrame(frame);
  }
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  cv.addEventListener('pointerdown', e => { if (e.button) return; cv.setPointerCapture(e.pointerId); cur = [at(e)]; });
  cv.addEventListener('pointermove', e => { if (!cur) return; const p = at(e), q = cur[cur.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 7) cur.push(p); });
  const done = () => { if (cur && cur.length > 1) { lines.push(cur); drawn = true; if (lines.length > 14) lines.splice(1, 1); } cur = null; };
  cv.addEventListener('pointerup', done); cv.addEventListener('pointercancel', done);
  const label = () => { play.textContent = on ? 'Pause' : 'Play'; };
  play.onclick = () => { on = !on; label(); };
  document.getElementById('show').onclick = () => { lines = [RAMP, ANSWER]; drawn = true; on = true; label(); };
  document.getElementById('wipe').onclick = () => { lines = [RAMP]; balls = []; drawn = false; caught = 0; out.textContent = '0 balls in the hat'; };
  new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; }).observe(cv);
  label(); requestAnimationFrame(frame);
}
