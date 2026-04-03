const cursor = document.getElementById('cursor');
const cursorTrail = document.getElementById('cursor-trail');

let mouseX = 0, mouseY = 0, trailX = 0, trailY = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursor.style.left = mouseX + 'px';
  cursor.style.top = mouseY + 'px';
});

function animateCursorTrail() {
  trailX += (mouseX - trailX) * 0.12;
  trailY += (mouseY - trailY) * 0.12;
  cursorTrail.style.left = trailX + 'px';
  cursorTrail.style.top = trailY + 'px';
  requestAnimationFrame(animateCursorTrail);
}
animateCursorTrail();

const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

class Particle {
  constructor() { this.reset(); }
  reset() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.vx = (Math.random() - 0.5) * 0.3;
    this.vy = (Math.random() - 0.5) * 0.3;
    this.size = Math.random() * 1.5 + 0.5;
    this.opacity = Math.random() * 0.4 + 0.1;
    this.life = 0;
    this.maxLife = Math.random() * 300 + 200;
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.life++;
    if (this.life > this.maxLife || this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
      this.reset();
    }
  }
  draw() {
    const progress = this.life / this.maxLife;
    const alpha = this.opacity * (1 - Math.pow(progress - 0.5, 2) * 4);
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(0, 255, 136, ${Math.max(0, alpha)})`;
    ctx.fill();
  }
}

for (let i = 0; i < 120; i++) particles.push(new Particle());

function drawConnections() {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 100) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(0, 255, 136, ${0.08 * (1 - dist / 100)})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => { p.update(); p.draw(); });
  drawConnections();
  requestAnimationFrame(animateParticles);
}
animateParticles();

const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
});

const navTime = document.getElementById('nav-time');
function updateTime() {
  const now = new Date();
  navTime.textContent = now.toLocaleTimeString('en-US', { hour12: false });
}
updateTime();
setInterval(updateTime, 1000);

function animateCounter(el, target, duration = 2000, decimals = 0) {
  const start = performance.now();
  const update = (time) => {
    const progress = Math.min((time - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = eased * target;
    el.textContent = decimals > 0 ? value.toFixed(decimals) : Math.floor(value).toLocaleString();
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

const statsObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const nums = entry.target.querySelectorAll('.stat-num');
      nums.forEach(el => {
        const target = parseFloat(el.dataset.target);
        const decimals = target < 10 ? 1 : 0;
        animateCounter(el, target, 2000, decimals);
      });
      statsObserver.disconnect();
    }
  });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) statsObserver.observe(heroStats);

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const delay = entry.target.dataset.delay || 0;
      setTimeout(() => entry.target.classList.add('visible'), parseInt(delay));
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

const specObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const rows = document.querySelectorAll('.spec-row');
      rows.forEach((row, i) => {
        setTimeout(() => row.classList.add('visible'), i * 120);
      });
      specObserver.disconnect();
    }
  });
}, { threshold: 0.2 });

const specsTable = document.querySelector('.specs-table');
if (specsTable) specObserver.observe(specsTable);

const codeLines = [
  '<span style="color:#00ff88">import</span> <span style="color:#fff">QuantumCore</span> <span style="color:#00ff88">from</span> <span style="color:#ffd166">\'@axiom/core\'</span>',
  '',
  '<span style="color:#666">// Initialize neural bridge</span>',
  '<span style="color:#0ff">const</span> <span style="color:#fff">mind</span> = <span style="color:#00ff88">QuantumCore</span>.<span style="color:#fff">sync</span>({',
  '  <span style="color:#fff">qubits</span>: <span style="color:#ffd166">2048</span>,',
  '  <span style="color:#fff">coherence</span>: <span style="color:#ffd166">0.9997</span>,',
  '  <span style="color:#fff">intent</span>: <span style="color:#ffd166">\'conscious\'</span>',
  '});',
  '',
  '<span style="color:#00ff88">await</span> <span style="color:#fff">mind</span>.<span style="color:#fff">boot</span>();',
];

const heroCode = document.getElementById('hero-code');
if (heroCode) {
  let lineIdx = 0;
  function typeNextLine() {
    if (lineIdx < codeLines.length) {
      const div = document.createElement('div');
      div.innerHTML = codeLines[lineIdx] || '&nbsp;';
      heroCode.appendChild(div);
      lineIdx++;
      setTimeout(typeNextLine, lineIdx === 0 ? 0 : Math.random() * 200 + 80);
    } else {
      setTimeout(() => {
        heroCode.innerHTML = '';
        lineIdx = 0;
        typeNextLine();
      }, 3000);
    }
  }
  setTimeout(typeNextLine, 800);
}

const manifestoContent = [
  '> La tecnología debe adaptarse al humano.',
  '> No al revés.',
  '> Tu mente es la única interfaz.',
  '> La consciencia es el kernel.',
  '> La privacidad no es negociable.',
  '> Código abierto. Siempre.',
  '> El futuro pertenece a la intención.',
  '> — Colectivo AXIOM, 2031'
];

const manifestoEl = document.getElementById('manifesto-text');
if (manifestoEl) {
  const manifestoObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        let idx = 0;
        function typeManifesto() {
          if (idx < manifestoContent.length) {
            const div = document.createElement('div');
            div.textContent = manifestoContent[idx];
            manifestoEl.appendChild(div);
            idx++;
            setTimeout(typeManifesto, 200 + Math.random() * 150);
          }
        }
        typeManifesto();
        manifestoObserver.disconnect();
      }
    });
  }, { threshold: 0.4 });
  manifestoObserver.observe(manifestoEl);
}

const terminalOutput = document.getElementById('terminal-output');
const terminalInput = document.getElementById('terminal-input');

const commands = {
  ayuda: () => [
    '{ accent }TERMINAL AXIOM v4.7.1',
    'Comandos disponibles:',
    '  ayuda      — mostrar este menú',
    '  estado     — estado del sistema',
    '  escanear   — ejecutar escaneo neuronal',
    '  quiensoy   — identificar operador',
    '  matrix     — entrar al vacío',
    '  limpiar    — limpiar terminal',
    '  qubit      — diagnóstico de qubits',
    '  ping       — ping a la malla cuántica',
  ],
  estado: () => [
    '{ accent }ESTADO DEL SISTEMA',
    '[ OK ] Núcleo cuántico: NOMINAL',
    '[ OK ] Puente neuronal: ACTIVO — 2048 qubits',
    '[ OK ] Tiempo de coherencia: 847ms',
    '[ OK ] Capa de consciencia: CARGADA',
    '[ OK ] Cifrado del vacío: HABILITADO',
    '[ OK ] Presencia en malla: 3 nodos sincronizados',
    '',
    'Todos los sistemas operativos.',
  ],
  escanear: () => [
    '{ accent }INICIANDO ESCANEO NEURONAL...',
    'Mapeando vías cognitivas...',
    'Reconocimiento de intención: 99.97%',
    'Compresión de memoria: sin pérdida',
    'Resonancia emocional: detectada',
    'Huella neuronal única: [ENCRIPTADA]',
    '',
    '{ accent }Escaneo completo. Eres auténtico.',
  ],
  quiensoy: () => [
    '{ accent }OPERADOR IDENTIFICADO',
    'Designación: [CLASIFICADO]',
    'Nivel de acceso: QUANTUM-ROOT',
    'Hash neuronal: 0x7f3a...c91e',
    'Última sincronía: ahora mismo',
    'Puntuación de confianza: 100/100',
    '',
    'Eres el único que puede ejecutar AXIOM.',
  ],
  matrix: () => [
    '{ accent }ENTRANDO AL VACÍO...',
    '01001000 01101111 01101100 01100001',
    '01000110 01110101 01110100 01110101',
    '01110010 01101111 00100001 00100001',
    '',
    'No hay cuchara.',
    'Solo existe la intención.',
    '',
    '{ accent }Realidad cuestionada con éxito.',
  ],
  qubit: () => [
    '{ accent }DIAGNÓSTICO DE QUBITS',
    'Núcleo 0000-0511: ████████████ 100%',
    'Núcleo 0512-1023: ████████████ 100%',
    'Núcleo 1024-1535: ███████████░  98%',
    'Núcleo 1536-2047: ████████████ 100%',
    '',
    'Entrelazamiento: ESTABLE',
    'Superposición: ACTIVA',
    'Riesgo de decoherencia: 0.03%',
  ],
  ping: () => [
    '{ accent }HACIENDO PING A LA MALLA CUÁNTICA...',
    'Nodo alfa (Reikiavik): 0.3ms — EN LÍNEA',
    'Nodo beta (Tokio): 0.4ms — EN LÍNEA',
    'Nodo gamma (São Paulo): 0.3ms — EN LÍNEA',
    '',
    '3/3 nodos respondiendo.',
    'Latencia de malla: 0.33ms promedio',
    'Coherencia cuántica: MANTENIDA',
  ],
  limpiar: () => 'CLEAR',
};

function addTerminalLine(text, type = 'response') {
  const lastLine = terminalOutput.querySelector('.t-line:last-child');
  if (lastLine && lastLine.querySelector('.t-blank')) {
    lastLine.remove();
  }

  const isAccent = text.startsWith('{ accent }');
  const cleanText = text.replace('{ accent }', '');

  const div = document.createElement('div');
  div.className = 't-line t-response' + (isAccent ? ' accent' : '');
  div.textContent = cleanText;
  terminalOutput.appendChild(div);
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

function addPromptLine(cmd) {
  const div = document.createElement('div');
  div.className = 't-line';
  div.innerHTML = `<span class="t-prompt">axiom@quantum:~$</span> <span class="t-cmd">${cmd}</span>`;
  terminalOutput.appendChild(div);
}

function addNewPrompt() {
  const div = document.createElement('div');
  div.className = 't-line';
  div.innerHTML = `<span class="t-prompt">axiom@quantum:~$</span> <span class="t-blank"></span>`;
  terminalOutput.appendChild(div);
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

if (terminalInput) {
  terminalInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const cmd = terminalInput.value.trim().toLowerCase();
      terminalInput.value = '';

      const lastBlank = terminalOutput.querySelector('.t-blank');
      if (lastBlank) {
        const parent = lastBlank.closest('.t-line');
        if (parent) parent.remove();
      }

      if (!cmd) { addNewPrompt(); return; }

      addPromptLine(cmd);

      if (commands[cmd]) {
        const result = commands[cmd]();
        if (result === 'CLEAR') {
          terminalOutput.innerHTML = '';
        } else {
          let delay = 0;
          result.forEach(line => {
            setTimeout(() => addTerminalLine(line), delay);
            delay += 60;
          });
          setTimeout(addNewPrompt, delay + 100);
          return;
        }
      } else {
        addTerminalLine(`axiom: comando no encontrado: ${cmd}. Escribe 'ayuda' para ver las opciones.`);
      }

      addNewPrompt();
    }
  });
}

const heroCta = document.getElementById('hero-cta');
if (heroCta) {
  heroCta.addEventListener('click', () => {
    document.getElementById('terminal').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => {
      if (terminalInput) {
        terminalInput.focus();
        terminalInput.value = 'iniciar --sistema axiom';
      }
    }, 800);
  });
}

const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    const btn = contactForm.querySelector('.btn-primary');
    btn.querySelector('span').textContent = 'ENVIADO ✓';
    btn.style.background = '#00cc66';
    setTimeout(() => {
      btn.querySelector('span').textContent = 'ENVIAR SOLICITUD';
      btn.style.background = '';
      contactForm.reset();
    }, 3000);
  });
}

document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

let ticking = false;
function onScroll() {
  if (!ticking) {
    window.requestAnimationFrame(() => {
      const hero = document.getElementById('hero');
      if (hero) {
        const scrolled = window.pageYOffset;
        const grid = hero.querySelector('.hero-bg-grid');
        if (grid) grid.style.transform = `translateY(${scrolled * 0.3}px)`;
      }
      ticking = false;
    });
    ticking = true;
  }
}
window.addEventListener('scroll', onScroll, { passive: true });

document.querySelectorAll('.feature-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const rx = (y - cy) / cy * 4;
    const ry = (cx - x) / cx * 4;
    card.style.transform = `perspective(600px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    const glow = card.querySelector('.card-glow');
    if (glow) glow.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(0,255,136,0.12), transparent 70%)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});
