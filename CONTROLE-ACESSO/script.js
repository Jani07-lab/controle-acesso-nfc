// Controle de acesso NFC (simulado)
// Cada cartão tem um UID (como uma tag NFC real), um perfil e um status.
// O "leitor" aplica as regras de acesso e registra cada tentativa no histórico.

const STORAGE_KEY = 'nfc-access';

const COLORS = { equipe: '#2f8fe0', admin: '#0f9fae', visitante: '#8a9bb5' };
const ROLE_LABEL = { equipe: 'Equipe', admin: 'Admin', visitante: 'Visitante' };

const SAMPLE = {
  cards: [
    { uid: '04:A3:1F:9C', name: 'Ana', role: 'equipe', active: true },
    { uid: '04:7B:22:E1', name: 'Carlos', role: 'admin', active: true },
    { uid: '04:D0:5A:13', name: 'Bruno', role: 'visitante', active: false },
  ],
  log: [],
};

let state = load();

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.cards)) return saved;
  } catch (e) { /* localStorage indisponível */ }
  return structuredClone(SAMPLE);
}

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
}

// Gera um UID no formato de uma tag NFC (7 bytes costumam começar com 04)
function randomUid() {
  const byte = () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0').toUpperCase();
  return ['04', byte(), byte(), byte()].join(':');
}

// Regras de acesso: o cartão precisa estar ativo e visitantes só entram em horário comercial
function checkAccess(card, now = new Date()) {
  if (!card.active) return { ok: false, reason: 'cartão inativo' };
  const hour = now.getHours();
  if (card.role === 'visitante' && (hour < 8 || hour >= 18)) {
    return { ok: false, reason: 'fora do horário de visita' };
  }
  return { ok: true, reason: 'acesso liberado' };
}

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

const screen = document.getElementById('screen');
let resetTimer;

function tap(index) {
  const card = state.cards[index];
  const result = checkAccess(card);
  screen.className = 'screen ' + (result.ok ? 'ok' : 'no');
  screen.textContent = result.ok ? 'Acesso liberado' : 'Acesso negado';

  state.log.unshift({
    name: card.name,
    uid: card.uid,
    ok: result.ok,
    reason: result.reason,
    time: new Date().toLocaleString('pt-BR'),
  });
  state.log = state.log.slice(0, 50);
  save();
  renderLog();

  clearTimeout(resetTimer);
  resetTimer = setTimeout(() => {
    screen.className = 'screen';
    screen.textContent = 'Aproxime um cartão';
  }, 2500);
}

function renderCards() {
  document.getElementById('cards').innerHTML = state.cards.map((c, i) => `
    <div class="card" role="button" tabindex="0" data-i="${i}">
      <span class="color" style="background:${COLORS[c.role]}"></span>
      <span>${escapeHtml(c.name)} · ${ROLE_LABEL[c.role]}${c.active ? '' : ' (inativo)'}
        <small>${c.uid}</small></span>
      <button class="remove" data-remove="${i}" aria-label="Remover ${escapeHtml(c.name)}">×</button>
    </div>`).join('');
}

function renderLog() {
  const log = document.getElementById('log');
  log.innerHTML = state.log.length
    ? state.log.map((l) => `
        <li><span>${l.ok ? '✓' : '✕'} ${escapeHtml(l.name)} <small>(${l.uid}) · ${l.reason}</small></span>
        <span class="time">${l.time}</span></li>`).join('')
    : '<li class="empty">Nenhum acesso registrado ainda.</li>';
}

document.getElementById('cards').addEventListener('click', (e) => {
  const remove = e.target.closest('[data-remove]');
  if (remove) {
    state.cards.splice(Number(remove.dataset.remove), 1);
    save();
    renderCards();
    return;
  }
  const card = e.target.closest('.card');
  if (card) tap(Number(card.dataset.i));
});

document.getElementById('cards').addEventListener('keydown', (e) => {
  const card = e.target.closest('.card');
  if (card && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    tap(Number(card.dataset.i));
  }
});

document.getElementById('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('name');
  state.cards.push({
    uid: randomUid(),
    name: name.value.trim(),
    role: document.getElementById('role').value,
    active: document.getElementById('active').checked,
  });
  name.value = '';
  save();
  renderCards();
});

document.getElementById('clear').addEventListener('click', () => {
  state.log = [];
  save();
  renderLog();
});

renderCards();
renderLog();
