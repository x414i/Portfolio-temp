/* ─── THEME ─── */
let theme = localStorage.getItem('msb-theme') || 'dark';
document.documentElement.dataset.theme = theme;
document.getElementById('theme-icon').textContent = theme === 'dark' ? '☀' : '☾';

function toggleTheme() {
  theme = theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  document.getElementById('theme-icon').textContent = theme === 'dark' ? '☀' : '☾';
  localStorage.setItem('msb-theme', theme);
}

/* ─── LANGUAGE ─── */
let lang = 'en';
function setLang(l) {
  lang = l;
  const html = document.documentElement;
  html.lang = l;
  html.dir = l === 'ar' ? 'rtl' : 'ltr';
  document.body.style.fontFamily = l === 'ar' ? "var(--font-ar)" : "var(--font-en)";

  document.getElementById('btn-en').classList.toggle('active', l === 'en');
  document.getElementById('btn-ar').classList.toggle('active', l === 'ar');

  // Update all data-en / data-ar text nodes
  document.querySelectorAll('[data-en]').forEach(el => {
    const txt = el.dataset[l];
    if (txt) el.innerHTML = txt;
  });
  // Update placeholders
  document.querySelectorAll('[data-en-placeholder]').forEach(el => {
    const ph = l === 'ar' ? el.dataset.arPlaceholder : el.dataset.enPlaceholder;
    if (ph) el.placeholder = ph;
  });
}

/* ─── MOBILE MENU ─── */
document.getElementById('hamburger').addEventListener('click', () => {
  document.getElementById('mobile-menu').classList.toggle('open');
});
function closeMenu() { document.getElementById('mobile-menu').classList.remove('open'); }

/* ─── SCROLL REVEAL ─── */
const revealEls = document.querySelectorAll('.reveal');
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('on'); });
}, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
revealEls.forEach(el => revealObs.observe(el));

/* ─── COUNTER ─── */
const counters = document.querySelectorAll('.count');
const countObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting && !e.target.dataset.done) {
      e.target.dataset.done = '1';
      const target = +e.target.dataset.target;
      let v = 0; const step = target / 50;
      const t = setInterval(() => {
        v += step; if (v >= target) { v = target; clearInterval(t); }
        e.target.textContent = Math.round(v);
      }, 35);
    }
  });
}, { threshold: 0.5 });
counters.forEach(c => countObs.observe(c));

/* ─── SKILL BARS ─── */
const skillFills = document.querySelectorAll('.skill-fill');
const skillObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting && !e.target.dataset.done) {
      e.target.dataset.done = '1';
      e.target.style.width = e.target.dataset.pct + '%';
    }
  });
}, { threshold: 0.5 });
skillFills.forEach(f => skillObs.observe(f));

/* ─── BENTO CARD GLOW ─── */
document.querySelectorAll('.bento-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width * 100).toFixed(1);
    const y = ((e.clientY - r.top) / r.height * 100).toFixed(1);
    card.style.setProperty('--mx', x + '%');
    card.style.setProperty('--my', y + '%');
  });
});

/* ─── FORM ─── */
function handleForm(e) {
  e.preventDefault();
  const btn = e.target.querySelector('.btn-send');
  const orig = btn.textContent;
  btn.textContent = lang === 'ar' ? 'تم الإرسال ✓' : 'Sent ✓';
  btn.style.background = '#22C55E';
  setTimeout(() => { btn.textContent = orig; btn.style.background = ''; e.target.reset(); }, 3500);
}

/* ─── CURSOR ─── */
const dot = document.getElementById('cursor-dot');
const ring = document.getElementById('cursor-ring');
let rx = 0, ry = 0, mx = 0, my = 0;
document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; dot.style.left = mx + 'px'; dot.style.top = my + 'px'; });
function animRing() {
  rx += (mx - rx) * 0.12; ry += (my - ry) * 0.12;
  ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
  requestAnimationFrame(animRing);
}
animRing();
document.querySelectorAll('a,button').forEach(el => {
  el.addEventListener('mouseenter', () => { dot.style.transform = 'translate(-50%,-50%) scale(2)'; ring.style.transform = 'translate(-50%,-50%) scale(1.5)'; ring.style.opacity = '0.3'; });
  el.addEventListener('mouseleave', () => { dot.style.transform = 'translate(-50%,-50%) scale(1)'; ring.style.transform = 'translate(-50%,-50%) scale(1)'; ring.style.opacity = '1'; });
});

/* ─── 3D HERO CANVAS ─── */
(function initHero3D() {
  const canvas = document.getElementById('hero-canvas');
  const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');

  // Fallback to CSS particle field if WebGL unavailable
  if (!gl) { initCSSParticles(); return; }

  function resize() {
    canvas.width = canvas.offsetWidth * (window.devicePixelRatio || 1);
    canvas.height = canvas.offsetHeight * (window.devicePixelRatio || 1);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  window.addEventListener('resize', resize);
  resize();

  // Vertex shader
  const vsrc = `
attribute vec3 pos;
attribute float size;
uniform mat4 mvp;
uniform float time;
void main(){
  vec3 p = pos;
  p.y += sin(time * 0.4 + pos.x * 2.0) * 0.04;
  p.x += cos(time * 0.3 + pos.z * 1.5) * 0.03;
  gl_Position = mvp * vec4(p, 1.0);
  gl_PointSize = size * (1.0 + 0.3 * sin(time + pos.x * 5.0));
}
`;
  const fsrc = `
precision mediump float;
void main(){
  float d = distance(gl_PointCoord, vec2(0.5));
  if(d > 0.5) discard;
  gl_FragColor = vec4(0.957, 0.624, 0.043, (1.0 - d * 2.0) * 0.7);
}
`;

  function compileShader(src, type) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s); return s;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, compileShader(vsrc, gl.VERTEX_SHADER));
  gl.attachShader(prog, compileShader(fsrc, gl.FRAGMENT_SHADER));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  // Generate particles
  const N = 180;
  const positions = [], sizes = [];
  // Cluster 1: sphere of points
  for (let i = 0; i < N; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 0.5 + Math.random() * 0.5;
    positions.push(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
    sizes.push(2 + Math.random() * 3);
  }

  const posBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);

  const sizeBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, sizeBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(sizes), gl.STATIC_DRAW);

  const posLoc = gl.getAttribLocation(prog, 'pos');
  const sizeLoc = gl.getAttribLocation(prog, 'size');
  const mvpLoc = gl.getUniformLocation(prog, 'mvp');
  const timeLoc = gl.getUniformLocation(prog, 'time');

  // Lines between nearby particles (index pairs)
  const lineIdxs = [];
  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      const dx = positions[i * 3] - positions[j * 3];
      const dy = positions[i * 3 + 1] - positions[j * 3 + 1];
      const dz = positions[i * 3 + 2] - positions[j * 3 + 2];
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < 0.18) lineIdxs.push(i, j);
    }
  }
  const idxBuf = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(lineIdxs), gl.STATIC_DRAW);

  // Line shader
  const vsrc2 = `
attribute vec3 pos;
uniform mat4 mvp;
uniform float time;
void main(){
  vec3 p = pos;
  p.y += sin(time * 0.4 + pos.x * 2.0) * 0.04;
  p.x += cos(time * 0.3 + pos.z * 1.5) * 0.03;
  gl_Position = mvp * vec4(p, 1.0);
}
`;
  const fsrc2 = `precision mediump float; void main(){ gl_FragColor = vec4(0.957,0.624,0.043,0.12); }`;
  const prog2 = gl.createProgram();
  gl.attachShader(prog2, compileShader(vsrc2, gl.VERTEX_SHADER));
  gl.attachShader(prog2, compileShader(fsrc2, gl.FRAGMENT_SHADER));
  gl.linkProgram(prog2);

  const posLoc2 = gl.getAttribLocation(prog2, 'pos');
  const mvpLoc2 = gl.getUniformLocation(prog2, 'mvp');
  const timeLoc2 = gl.getUniformLocation(prog2, 'time');

  let mouseX = 0, mouseY = 0;
  document.addEventListener('mousemove', e => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 0.4;
    mouseY = -(e.clientY / window.innerHeight - 0.5) * 0.3;
  });

  function mat4Mul(a, b) { /* 4x4 row-major multiply */
    const r = new Float32Array(16);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      r[i * 4 + j] = 0; for (let k = 0; k < 4; k++) r[i * 4 + j] += a[i * 4 + k] * b[k * 4 + j];
    } return r;
  }
  function perspective(fov, aspect, near, far) {
    const f = 1 / Math.tan(fov / 2), nf = 1 / (near - far);
    return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
  }
  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0, 0, 0, 0, 1]); }
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0, 0, 0, 0, 1]); }
  function translate(x, y, z) { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]); }

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

  let t0 = performance.now();
  function draw(ts) {
    const t = (ts - t0) * 0.001;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);

    const proj = perspective(0.7, canvas.width / canvas.height, 0.1, 100);
    const view = translate(0, 0, -2.8);
    const ry = rotY(t * 0.12 + mouseX);
    const rx = rotX(t * 0.06 + mouseY);
    const mvp = mat4Mul(proj, mat4Mul(view, mat4Mul(ry, rx)));

    // Draw lines
    gl.useProgram(prog2);
    gl.uniformMatrix4fv(mvpLoc2, false, mvp);
    gl.uniform1f(timeLoc2, t);
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.enableVertexAttribArray(posLoc2);
    gl.vertexAttribPointer(posLoc2, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.drawElements(gl.LINES, lineIdxs.length, gl.UNSIGNED_SHORT, 0);

    // Draw points
    gl.useProgram(prog);
    gl.uniformMatrix4fv(mvpLoc, false, mvp);
    gl.uniform1f(timeLoc, t);
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, sizeBuf);
    gl.enableVertexAttribArray(sizeLoc);
    gl.vertexAttribPointer(sizeLoc, 1, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.POINTS, 0, N);

    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);

  function initCSSParticles() {
    canvas.style.display = 'none';
  }
})();
