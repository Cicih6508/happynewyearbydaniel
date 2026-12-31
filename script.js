// ====== Pengaturan: ubah di sini ======
const PIN = '130426';                          // tanggal jadian (HHBBTT)
const TANGGAL_JADIAN = new Date(2026, 3, 13);  // bulan dimulai dari 0, jadi 3 = April
const TAHUN_BARU = new Date(2027, 0, 1);
const LAMA_LOADING = 3200;                     // milidetik

const $ = id => document.getElementById(id);
let input = '';
let celebrated = false;
let busy = false;

// ---------- Login PIN ----------
const dots = [...$('dots').children];
const drawDots = () => dots.forEach((d, i) => d.classList.toggle('on', i < input.length));

function press(key) {
  if (busy) return;
  if (key === 'del') input = input.slice(0, -1);
  else if (input.length < PIN.length) input += key;
  drawDots();
  if (input.length === PIN.length) { busy = true; setTimeout(checkPin, 250); }
}

function checkPin() {
  if (input === PIN) return startLoading();
  const card = document.querySelector('.lock-card');
  card.classList.add('shake');
  $('pinMsg').textContent = 'Oops, wrong PIN! Nailong is sulking. Try our special day again.';
  setTimeout(() => { card.classList.remove('shake'); input = ''; drawDots(); busy = false; }, 500);
}

$('keypad').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) press(b.hasAttribute('data-del') ? 'del' : b.textContent);
});
document.addEventListener('keydown', e => {
  if ($('lock').hidden) return;
  if (/^\d$/.test(e.key)) press(e.key);
  if (e.key === 'Backspace') press('del');
});

// ---------- Loading ke beranda ----------
function startLoading() {
  $('lock').hidden = true;
  $('loading').hidden = false;
  setTimeout(() => { $('loadText').textContent = 'Almost there…'; }, LAMA_LOADING / 2);
  setTimeout(() => {
    $('loading').classList.add('out');
    setTimeout(showOpening, 500);
  }, LAMA_LOADING);
}

function showHome() {
  $('loading').hidden = true;
  $('home').hidden = false;
  $('taskbar').hidden = false;
  makeSparkles();
  document.body.classList.remove('locked');
  window.scrollTo(0, 0);
  startReveal();
  tick();
  setInterval(tick, 1000);
  burst(14, ['💛', '✨', '🎉']);
}

// ---------- Animasi opening ----------
let opened = false;
function showOpening() {
  $('loading').hidden = true;
  $('opening').hidden = false;
  setTimeout(openCurtain, 4200);
}

function openCurtain() {
  if (opened) return;
  opened = true;
  $('opening').classList.add('go');
  showHome();
  setTimeout(() => { $('opening').hidden = true; }, 1300);
}
$('skipBtn').addEventListener('click', openCurtain);

// ---------- Animasi saat scroll ----------
function startReveal() {
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('show');
    if (en.target.id === 'yearCard') setTimeout(() => en.target.classList.add('rolled'), 300);
    io.unobserve(en.target);
  }), { threshold: 0.2 });
  document.querySelectorAll('[data-anim]').forEach(el => io.observe(el));
}

let ticking = false;
window.addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const max = document.documentElement.scrollHeight - innerHeight;
    $('scrollFill').style.transform = `scaleY(${max > 0 ? scrollY / max : 0})`;
    ticking = false;
  });
}, { passive: true });

document.querySelectorAll('nav a').forEach(a => a.addEventListener('click', () => {
  document.querySelector('nav .active').classList.remove('active');
  a.classList.add('active');
}));

// ---------- Hitungan hari & hitung mundur ----------
function tick() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  $('days').textContent = Math.max(0, Math.round((today - TANGGAL_JADIAN) / 864e5));

  const sisa = Math.floor((TAHUN_BARU - now) / 1000);
  const dua = n => String(n).padStart(2, '0');
  if (sisa <= 0) {
    $('countdown').textContent = '🎆 Happy New Year 2027!';
    if (!celebrated) { celebrated = true; burst(40, ['🎆', '🎇', '🎉', '💛']); }
    return;
  }
  const h = Math.floor(sisa / 86400), j = Math.floor(sisa / 3600) % 24,
        m = Math.floor(sisa / 60) % 60, d = sisa % 60;
  $('countdown').textContent = `Countdown to 2027: ${h ? h + ' days ' : ''}${dua(j)}:${dua(m)}:${dua(d)}`;
}

// ---------- Efek hati & bunga ----------
function burst(total, icons) {
  for (let i = 0; i < total; i++) {
    const el = document.createElement('i');
    el.textContent = icons[i % icons.length];
    el.style.left = Math.random() * 95 + '%';
    el.style.fontSize = 16 + Math.random() * 20 + 'px';
    el.style.animationDelay = Math.random() * 0.8 + 's';
    el.addEventListener('animationend', () => el.remove());
    $('fx').appendChild(el);
  }
}

$('loveBtn').addEventListener('click', () => burst(16, ['💛', '🧡']));
// ---------- Bunga memenuhi layar ----------
function fillFlowers() {
  const box = $('flowers');
  box.textContent = '';
  const icons = ['🌹', '🌸', '🌷', '🌺', '🌼', '🌻', '💐'];
  const size = 58;
  const cols = Math.ceil(innerWidth / size) + 1;
  const rows = Math.ceil(innerHeight / size) + 1;
  const frag = document.createDocumentFragment();
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const el = document.createElement('i');
      el.textContent = icons[Math.floor(Math.random() * icons.length)];
      el.style.left = c * size + Math.random() * 16 - 24 + 'px';
      el.style.top = r * size + Math.random() * 16 - 24 + 'px';
      el.style.animationDelay = (rows - r) * 0.09 + Math.random() * 0.25 + 's'; // mekar dari bawah
      frag.appendChild(el);
    }
  }
  box.appendChild(frag);
}

$('flowerBtn').addEventListener('click', () => {
  fillFlowers();
  $('bloom').hidden = false;
  document.body.classList.add('locked');
});
$('closeBloom').addEventListener('click', () => {
  $('bloom').hidden = true;
  document.body.classList.remove('locked');
  $('reply').textContent = 'Yay, flowers received! I love you 💛';
  burst(20, ['🌹', '💛', '🌸']);
});

// ---------- Kilauan di latar ----------
function makeSparkles() {
  const icons = ['✨', '💛', '⭐'];
  for (let i = 0; i < 14; i++) {
    const el = document.createElement('i');
    el.textContent = icons[i % icons.length];
    el.style.left = Math.random() * 96 + '%';
    el.style.top = Math.random() * 90 + '%';
    el.style.animationDelay = -Math.random() * 5 + 's';
    $('sparkles').appendChild(el);
  }
}
