const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const cl = (v) => Math.min(1, Math.max(0, v));

const rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const mob = () => innerWidth <= 800;

/* -------- Bio word-by-word fade setup -------- */
const bio = $('#bio');
if (bio) {
  bio.innerHTML = bio.textContent
    .split(' ')
    .map((w) => `<span>${w}</span>`)
    .join(' ');
}
const words = $$('#bio span');

/* -------- Video embeds on click -------- */
$$('.vid button').forEach((b) => {
  b.onclick = () => {
    const v = b.parentNode;
    v.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.dataset.v}?autoplay=1" allow="autoplay; encrypted-media; fullscreen" allowfullscreen title="Video"></iframe>`;
  };
});

/* -------- Intersection reveal for .rise and .cards -------- */
const io = new IntersectionObserver(
  (es) => es.forEach((e) => e.target.classList.toggle('in', e.isIntersecting)),
  { threshold: 0.2 }
);
$$('.rise,.cards').forEach((e) => io.observe(e));

/* -------- Smooth scrolling (Lenis) -------- */
if (!rm && window.Lenis) {
  const l = new Lenis({ lerp: 0.085, anchors: true });
  const r = (t) => {
    l.raf(t);
    requestAnimationFrame(r);
  };
  requestAnimationFrame(r);
}

/* -------- Desktop pointer effects -------- */
if (!rm && matchMedia('(pointer:fine)').matches) {
  addEventListener('mousemove', (e) =>
    $$('#hero .ly>*').forEach((el, i) => {
      el.style.translate = `${(e.clientX / innerWidth - 0.5) * (i + 1) * 6}px ${(e.clientY / innerHeight - 0.5) * (i + 1) * 3}px`;
    })
  );

  $$('.btn').forEach((b) => {
    b.onmousemove = (e) => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.12}px,${(e.clientY - r.top - r.height / 2) * 0.2}px)`;
    };
    b.onmouseleave = () => (b.style.transform = '');
  });

  $$('.stage').forEach((s) => {
    s.onmousemove = (e) => {
      const r = s.getBoundingClientRect();
      s.dataset.t = ((e.clientX - r.left) / r.width) * 24 - 12;
    };
    s.onmouseleave = () => (s.dataset.t = 0);
  });
}

/* -------- Scroll progress helper -------- */
const prog = (s) => {
  const r = $(s).getBoundingClientRect();
  return cl(-r.top / Math.max(1, r.height - innerHeight));
};

/* -------- Praise row horizontal size -------- */
function size() {
  const praise = $('#praise');
  const row = $('#row');
  if (!praise || !row) return;
  praise.style.height = mob() || rm ? 'auto' : row.scrollWidth - innerWidth + innerHeight + 'px';
}
addEventListener('resize', size);
size();
document.fonts.ready.then(size);

/* -------- Main scroll animation loop -------- */
let last = 0;

function frame() {
  const y = scrollY;
  const H = innerHeight;
  const all = cl(y / (document.body.scrollHeight - H));
  const nav = $('nav');

  nav.classList.toggle('on', y > 80);
  if (Math.abs(y - last) > 4) {
    nav.classList.toggle('hide', y > last && y > 200);
    last = y;
  }

  const trailI = $('#trail i');
  const trailS = $('#trail s');
  if (trailI && trailS) {
    trailI.style.clipPath = `inset(0 0 ${100 - all * 100}% 0)`;
    trailS.style.top = all * 100 + '%';
  }

  if (!rm) {
    /* Hero parallax */
    const hero = $('#hero');
    if (hero) {
      const h = prog('#hero');
      $$('#hero .ly').forEach((l) => {
        const s = +l.dataset.s;
        if (mob() && s < 0.4) return;
        l.style.transform = `translateY(${l.id === 'wl' ? h * H * 0.42 : h * (1 - s) * H * 0.18}px)`;
      });
      const intro = $('#intro');
      if (intro) intro.style.opacity = 1 - cl((h - 0.5) * 3);
    }

    /* Press marquee */
    const pressDiv = $('#press div');
    if (pressDiv) {
      pressDiv.style.transform = `translateX(${-(y * 0.4) % (pressDiv.scrollWidth / 4)}px)`;
    }

    /* About bio reveal + stamps (portrait stays static) */
    if (bio) {
      const a = mob()
        ? cl((H * 0.8 - bio.getBoundingClientRect().top) / bio.offsetHeight)
        : prog('#about');

      words.forEach((w, i) => {
        w.style.opacity = 0.15 + 0.85 * cl((a / 0.8) * words.length - i);
      });

      $$('.stamps div').forEach((s, i) => s.classList.toggle('in', a > 0.78 + i * 0.04));
    }

    /* Book stack transforms */
    const cards = $$('.book');
    cards.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      const n = cards[i + 1];
      const q = n ? cl((H - n.getBoundingClientRect().top) / (H - 80 - (i + 1) * 26)) : 0;

      c.style.transform = `scale(${1 - 0.06 * q})`;
      c.style.setProperty('--d', q * 0.18);

      const stage = c.querySelector('.stage');
      const en = cl((H - r.top) / (H * 0.8));
      const cover = c.querySelector('.cover');
      if (cover) {
        cover.style.setProperty('--y', -35 + 27 * en + +(stage?.dataset.t || 0) + 'deg');
      }
      const num = c.querySelector('.num');
      if (num) num.style.transform = `translateY(${cl((H - r.top) / H / 1.5) * 80}px)`;
    });

    /* Praise horizontal scroll */
    if (!mob()) {
      const p = prog('#praise');
      const row = $('#row');
      if (row) row.style.transform = `translateX(${-p * (row.scrollWidth - innerWidth)}px)`;
    } else {
      const row = $('#row');
      if (row) row.style.transform = '';
    }

    /* Big video scale */
    const big = $('#big');
    if (big) {
      const v = cl((H - big.getBoundingClientRect().top) / (H * 0.8));
      big.style.transform = `scale(${mob() ? 1 : 0.55 + 0.45 * v})`;
    }

    /* Polaroids reveal */
    const lp = prog('#life');
    $$('.pol').forEach((p, i) =>
      p.classList.toggle('in', mob() ? p.getBoundingClientRect().top < H * 0.9 : lp > 0.04 + i * 0.14)
    );

    /* Events path + active event */
    const evSection = $('#events');
    if (evSection) {
      const e = prog('#events');
      const k = Math.min(4, Math.floor(e * 5));
      const t = cl(e * 1.2);
      const tp = $('#tp');
      const dot = $('#dot');
      if (tp && dot) {
        const pt = tp.getPointAtLength(t * tp.getTotalLength());
        dot.setAttribute('cx', pt.x);
        dot.setAttribute('cy', pt.y);
        tp.style.clipPath = `inset(-20px ${100 - t * 100}% -20px 0)`;
      }
      $$('.ev').forEach((x, i) => x.classList.toggle('on', i === k));
    }

    /* Newsletter envelope animation */
    const newsSection = $('#news');
    if (newsSection) {
      const n = prog('#news');
      const flap = $('.flap');
      const seal = $('.seal');
      const letter = $('.letter');

      if (flap) {
        flap.style.transform = `perspective(900px) rotateX(${180 * cl((n - 0.15) * 3)}deg)`;
        flap.style.zIndex = n > 0.32 ? 1 : 4;
      }
      if (seal) {
        seal.style.opacity = 1 - cl((n - 0.05) * 8);
        seal.style.transform = `scale(${1 + cl(n * 8) * 0.3})`;
      }
      if (letter) {
        letter.style.opacity = cl((n - 0.3) * 8);
        letter.style.transform = `translateY(${-cl((n - 0.45) * 2.5) * 190}px)`;
      }
    }

    /* Footer line draw */
    const end = $('#end');
    if (end) {
      end.style.clipPath = `inset(0 0 0 ${100 - cl((H - end.getBoundingClientRect().top) / 300) * 100}%)`;
    }
  }

  requestAnimationFrame(frame);
}

frame();



/* -------- Hero Sunlit Paper Atmosphere (WebGL) -------- */
(function initHeroAtmosphere() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;

  const gl = canvas.getContext('webgl', { antialias: false, alpha: true }) ||
             canvas.getContext('experimental-webgl');
  if (!gl) return;

  const vert = `
    attribute vec2 aPos;
    void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
  `;

  const frag = `
    precision highp float;
    uniform vec2 uRes;
    uniform float uTime;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                 mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / uRes.xy;
      vec2 p = (gl_FragCoord.xy - 0.5 * uRes.xy) / min(uRes.x, uRes.y);
      float t = uTime * 0.06;

      // 1. Sun glow — matches the .sun circle position (~45% left, 14% top)
      vec2 sunPos = vec2(-0.08, 0.34);
      float sunDist = length(p - sunPos);
      float sunGlow = smoothstep(1.15, 0.0, sunDist);
      float sunCore = smoothstep(0.55, 0.0, sunDist);

      // 2. Slow atmospheric drift (very soft cloud/sand wash, no contours)
      float n1 = noise(p * 1.4 + vec2(t, -t * 0.5));
      float n2 = noise(p * 2.2 - vec2(t * 0.7, t * 0.4));
      float wash = smoothstep(0.25, 0.85, n1 * 0.65 + n2 * 0.35);

      // 3. Subtle paper fiber drift (high-frequency fine grain)
      vec2 fp = gl_FragCoord.xy * 0.65 + vec2(t * 18.0, -t * 11.0);
      float fiber = hash(floor(fp)) * 0.5 + hash(floor(fp * 2.1)) * 0.5;
      float grain = (fiber - 0.5) * 0.035;

      // Palette — exact site tokens
      vec3 paper = vec3(0.965, 0.949, 0.918); // #F6F2EA
      vec3 sand  = vec3(0.902, 0.875, 0.827); // #E6DFD3
      vec3 warm  = vec3(0.925, 0.855, 0.785); // sunlit paper
      vec3 wine  = vec3(0.369, 0.098, 0.141); // #5E1924

      // Base gentle sand wash
      vec3 col = mix(paper, sand, wash * 0.55);

      // Warm sun bloom behind the sun circle
      col = mix(col, warm, sunGlow * 0.45);
      col = mix(col, vec3(1.0, 0.96, 0.90), sunCore * 0.35);

      // Whisper of wine warmth near the bottom/right mountains
      float wineHint = smoothstep(0.55, 1.05, -p.y + p.x * 0.35) * 0.10;
      col = mix(col, wine, wineHint);

      // Paper fiber/grain
      col += vec3(grain);

      // Fade alpha softly to edges so canvas blends into page background
      float alpha = smoothstep(1.25, 0.45, length(p * 0.88));

      gl_FragColor = vec4(col, alpha * 0.85);
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn(gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  const vs = compile(gl.VERTEX_SHADER, vert);
  const fs = compile(gl.FRAGMENT_SHADER, frag);
  if (!vs || !fs) return;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
    -1, -1,  1, -1,  -1, 1,
    -1,  1,  1, -1,   1, 1
  ]), gl.STATIC_DRAW);

  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, 'uRes');
  const uTime = gl.getUniformLocation(prog, 'uTime');

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.floor(rect.width * dpr));
    const h = Math.max(1, Math.floor(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }

  resize();
  window.addEventListener('resize', resize);

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = performance.now();
  let rafId = null;

  function frame(now) {
    resize();
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, (now - start) / 1000);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    if (!reduce) rafId = requestAnimationFrame(frame);
  }

  rafId = requestAnimationFrame(frame);
})();