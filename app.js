'use strict';
// Relógio simulado: a demonstração começa às 08:00 e avança a cada minuto real.
const NOW0 = 480, T0 = Date.now();
const pad = n => String(n).padStart(2, '0');
let skew = 0; // minutos adicionados pelo botão de simulação
const nowMin = () => NOW0 + skew + Math.floor((Date.now() - T0) / 60000);
const fmt = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
const clock = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }; // hora real do registro
const tmin = t => +t.slice(0, 2) * 60 + +t.slice(3);
const $ = s => document.querySelector(s);

const AREAS = {
  meds: { icon: '💊', name: 'Medicamentos', new: 'Novo medicamento', sv: 'Medicamento cadastrado', ln: 'Nome do medicamento', li: 'Dose e como tomar', ph: 'Ex.: Losartana 50 mg', pi: 'Ex.: 1 comprimido · após o café', need: 1, ok: 'Tomado', pend: 'Falta tomar', btn: 'Já tomei', count: 'tomados',
          dup: 'Você já tomou este remédio', again: 'Sim, tomei de novo' },
  food: { icon: '🍽️', name: 'Alimentação', new: 'Nova refeição', sv: 'Refeição cadastrada', ln: 'Nome da refeição', li: 'O que vai comer', ph: 'Ex.: Lanche da tarde', pi: 'Ex.: Fruta e iogurte', ok: 'Feita', pend: 'Falta comer', btn: 'Já comi', count: 'feitas',
          dup: 'Você já registrou esta refeição', again: 'Sim, comi de novo' },
  move: { icon: '🚶', name: 'Exercícios Físicos', new: 'Nova atividade', sv: 'Atividade cadastrada', ln: 'Nome da atividade', li: 'Duração ou detalhes', ph: 'Ex.: Hidroginástica', pi: 'Ex.: 40 minutos', short: 'Exercícios', ok: 'Feito', pend: 'Falta fazer', btn: 'Já fiz', count: 'feitos',
          dup: 'Você já registrou esta atividade', again: 'Sim, fiz de novo' },
  mind: { icon: '🧠', name: 'Atividades da Mente' }
};
const PARENT = { meds: 'home', food: 'home', move: 'home', mind: 'home', game: 'mind', word: 'mind' };

const mk = L => L.map(([t, n, i, d]) => ({ t, n, i, d: d || '', at: t && tmin(t) > NOW0 ? tmin(t) : Infinity }));
const seed = () => ({
  last: null,
  meds: mk([['07:00', 'Omeprazol 20 mg', '1 cápsula · em jejum', '07:02'],
            ['08:00', 'Losartana 50 mg', '1 comprimido · após o café'],
            ['20:00', 'Metformina 850 mg', '1 comprimido · após o jantar']]),
  food: mk([['07:30', 'Café da manhã', 'Pão integral, fruta e café', '07:35'],
            ['12:00', 'Almoço', 'Arroz, feijão, legumes e carne'],
            ['16:00', 'Lanche', 'Fruta e iogurte'],
            ['19:30', 'Jantar', 'Sopa de legumes']]),
  move: mk([['17:00', 'Caminhada', '30 minutos · ritmo leve'],
            ['18:00', 'Alongamento', '10 minutos · sentado ou em pé']]),
  mind: mk([['', 'Jogo da memória', 'Memória · cerca de 2 minutos'], ['', 'Completar a palavra', 'Linguagem e leitura · cerca de 1 minuto']])
});
let S = seed(), cur = 'home', editing = null;
const nextOf = a => S[a].findIndex(x => !x.d);

/* ---------- Telas ---------- */
function home() {
  const m = S.meds, nx = nextOf('meds'), L = S.last;
  let h;
  if (L != null && m[L].d) {
    h = `<article class="card now done"><p class="tag ok">✓ Registrado</p><h2>${m[L].n}</h2>
      <p>Tomado hoje às ${m[L].d}</p><button class="btn out dark" data-undo="${L}">↶ Desfazer</button>
      <p>${nx >= 0 ? `Próximo: ${m[nx].n} às ${m[nx].t}` : 'Todos os medicamentos de hoje foram tomados.'}</p></article>`;
  } else if (nx >= 0) {
    h = `<article class="card now"><p class="tag">🕒 Agora</p><h2>${m[nx].n}</h2>
      <p>Hoje às ${m[nx].t} · ${m[nx].i.split(' · ')[0]}</p><button class="btn" data-now="${nx}">✓ Já tomei</button></article>`;
  } else {
    h = m.length ? '<article class="card now done"><p class="tag ok">✓ Tudo certo</p><h2>Medicamentos de hoje concluídos</h2></article>' : '<article class="card"><h2>Nenhum medicamento cadastrado</h2><p>Cadastre em Medicamentos.</p></article>';
  }
  $('#now').innerHTML = h;
  const next = a => { const i = nextOf(a); return i < 0 ? (S[a].length ? 'Tudo feito' : 'Nada cadastrado') : `${S[a][i].n} às ${S[a][i].t}`; };
  const G = [['meds', `${m.filter(x => x.d).length} de ${m.length} tomados`], ['food', next('food')],
             ['move', next('move')], ['mind', S.mind.every(x => x.d) ? 'Tudo feito' : `${S.mind.filter(x => !x.d).length} por fazer`]];
  $('#grid').innerHTML = G.map(([a, s]) => `<button class="area ${a}" data-go="${a}"><i>${AREAS[a].icon}</i>
    <div><b>${AREAS[a].short || AREAS[a].name}</b>${s}</div></button>`).join('');
  const d = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  $('#date').textContent = d[0].toUpperCase() + d.slice(1);
}

function list(a) {
  const c = AREAS[a], L = S[a], nx = nextOf(a), sec = $('#' + a), n = L.filter(x => x.d).length;
  sec.querySelector('.sub').textContent = L.length ? `${n} de ${L.length} ${c.count} hoje` : 'Nenhum item cadastrado';
  sec.querySelector('.bar').innerHTML = L.map(x => `<s class="${x.d ? 'on' : ''}"></s>`).join('');
  sec.querySelector('.list').innerHTML = !L.length ? '<p class="b">Nada por aqui. Toque em "+ Novo" para cadastrar.</p>' : L.map((x, i) => {
    const isN = i === nx;
    const badge = x.d ? `<span class="badge ok">✓ ${c.ok} às ${x.d}</span>`
      : isN ? '<span class="badge nx">→ Próximo</span>' : `<span class="badge">🕒 ${c.pend}</span>`;
    const btn = x.d ? `<div class="pair"><button class="btn out" data-u="${a}" data-i="${i}">↶ Desfazer</button><button class="btn out" data-a="${a}" data-i="${i}">Registrar de novo</button></div>`
      : `<button class="btn ${isN ? '' : 'out'}" data-a="${a}" data-i="${i}">✓ ${c.btn}</button>`;
    return `<article class="card ${isN ? 'next' : ''}"><div class="row"><b class="time">${x.t}</b>${badge}</div>
      <h2>${x.n}</h2><p>${x.i}</p>${btn}${editing === a ? `<button class="rm" data-rm="${a}" data-i="${i}">🗑 Remover</button>` : ''}</article>`;
  }).join('') + (L.length ? `<button class="link" data-edit="${a}">${editing === a ? '✓ Concluir edição' : '✎ Editar lista'}</button>` : '');
}

function mindList() {
  const left = S.mind.filter(x => !x.d).length;
  $('#mind .sub').textContent = left ? `${left} atividade${left > 1 ? 's' : ''} para hoje` : 'Atividades de hoje concluídas';
  const card = (x, tag, go, i) => `<article class="card ${x.d ? '' : 'next'}"><div class="row"><b>${tag}</b>
    ${x.d ? `<span class="badge ok">✓ Feita às ${x.d}</span>` : '<span class="badge nx">→ Para hoje</span>'}</div>
    <h2>${x.n}</h2><p>${x.i}</p>${x.d ? `<div class="pair"><button class="btn out" data-u="mind" data-i="${i}">↶ Desfazer</button><button class="btn out" ${go}>Fazer de novo</button></div>`
      : `<button class="btn" ${go}>▶ Começar</button>`}</article>`;
  $('#mind .list').innerHTML = card(S.mind[0], 'Memória', 'data-game', 0) + card(S.mind[1], 'Linguagem', 'data-word', 1)
    + '<article class="card"><b>Atenção e raciocínio</b><p>Novas atividades chegam nas próximas versões.</p></article>';
}

function render() { home(); list('meds'); list('food'); list('move'); mindList(); }

function go(id) {
  cur = id; editing = null;
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  if (id !== 'game') render();
  scrollTo(0, 0);
  $('#' + id + ' h1').focus();
}

/* ---------- Registro, validações e feedback ---------- */
function reg(a, i) {
  const it = S[a][i], prev = it.d, pl = S.last;
  it.d = clock();
  if (a === 'meds') S.last = i;
  render();
  toast(`${prev ? 'Registrado novamente' : 'Registrado'} às ${it.d}`, () => { it.d = prev; S.last = pl; render(); });
}

function act(a, i) {
  const c = AREAS[a], it = S[a][i];
  // Validação 1: item já registrado -> pede confirmação antes de duplicar
  if (it.d) return ask({ title: c.dup, l1: it.n, l2: `${c.ok} hoje às ${it.d}`, q: 'Deseja registrar novamente?', yes: () => reg(a, i), yesTxt: c.again });
  // Validação 2: item que ainda não é o da vez -> pede confirmação
  if (i !== nextOf(a)) return ask({ title: 'Ainda não é o horário', l1: it.n, l2: `Previsto para ${it.t}.`, q: 'Deseja registrar agora?', yes: () => reg(a, i), yesTxt: 'Sim, registrar agora' });
  reg(a, i);
}

function ask(o) {
  const dlg = $('#dlg');
  dlg.innerHTML = `<div class="ic">${o.icon || '⚠'}</div><h2>${o.title}</h2>
    ${o.l1 ? `<p class="b">${o.l1}</p>` : ''}${o.l2 ? `<p>${o.l2}</p>` : ''}${o.q ? `<p>${o.q}</p>` : ''}
    <button class="btn" value="n">${o.ok || '← Não, voltar'}</button>
    ${o.yes ? `<button class="btn out" value="y">${o.yesTxt}</button>` : ''}`;
  dlg.querySelectorAll('button').forEach(b => b.onclick = () => { dlg.close(); if (b.value === 'y') o.yes(); else if (o.main) o.main(); });
  dlg.showModal(); // o foco inicial vai para o botão seguro ("Não, voltar")
}

let tt;
function toast(msg, undo) {
  const t = $('#toast');
  t.innerHTML = `<span>${msg}</span>`;
  if (undo) {
    const b = document.createElement('button');
    b.className = 'btn'; b.textContent = '↶ Desfazer';
    b.onclick = () => { undo(); t.style.display = 'none'; };
    t.append(b);
  }
  t.style.display = 'flex';
  clearTimeout(tt);
  tt = setTimeout(() => t.style.display = 'none', 8000);
}

/* ---------- Jogo da memória ---------- */
const FACES = ['🍎', '🌻', '🐶'];
let G;
function startGame() {
  G = { cards: [...FACES, ...FACES].sort(() => Math.random() - .5).map(f => ({ f, s: 0 })), open: [], moves: 0, lock: false };
  go('game'); $('#msg').textContent = ''; drawGame();
}
function drawGame() {
  $('#stat').textContent = `Jogadas: ${G.moves}`;
  $('#board').innerHTML = G.cards.map((c, i) => `<button class="mc ${c.s === 1 ? 'up' : c.s === 2 ? 'ok' : ''}" data-c="${i}"
    aria-label="${c.s ? c.f : 'Cartão virado para baixo'}">${c.s ? c.f : '?'}</button>`).join('');
}
function flip(i) {
  const c = G.cards[i];
  if (G.lock || c.s) return; // ignora toques em cartões já virados ou durante a conferência
  c.s = 1; G.open.push(i);
  if (G.open.length === 2) {
    G.moves++; G.lock = true;
    const [a, b] = G.open.map(k => G.cards[k]);
    setTimeout(() => {
      if (a.f === b.f) { a.s = b.s = 2; $('#msg').textContent = 'Muito bem! É um par.'; }
      else { a.s = b.s = 0; $('#msg').textContent = 'Não foi dessa vez. Tente de novo.'; }
      G.open = []; G.lock = false;
      if (G.cards.every(x => x.s === 2)) {
        S.mind[0].d = clock();
        $('#msg').innerHTML = `Parabéns! Você achou todos os pares em ${G.moves} jogadas.<button class="btn" data-go="mind">Voltar às atividades</button>`;
      }
      drawGame();
    }, 900);
  }
  drawGame();
}

/* ---------- Cadastro de novo item ---------- */
let fa;
const err = (k, m) => { $('#e' + k).textContent = m; $('#f' + k).classList.toggle('bad', !!m); return !!m; };
const clearErr = () => ['n', 't', 'i'].forEach(k => err(k, ''));
function openForm(a) {
  const c = AREAS[a];
  fa = a; PARENT.form = a;
  $('#form').style.setProperty('--c', `var(--${a})`);
  $('#ftitle').textContent = c.new;
  $('#ln').innerHTML = c.ln + ' <small>obrigatório</small>'; $('#li').innerHTML = c.li + ` <small>${c.need ? 'obrigatório' : 'opcional'}</small>`;
  $('#fn').placeholder = c.ph; $('#fi').placeholder = c.pi;
  $('#f').reset(); clearErr();
  go('form');
}
$('#f').addEventListener('submit', e => {
  e.preventDefault();
  const c = AREAS[fa], n = $('#fn').value.trim().replace(/\s+/g, ' '), t = $('#ft').value, i = $('#fi').value.trim();
  clearErr();
  // Validações: nome, horário, dose (só em medicamentos) e item repetido no mesmo horário
  const bad = [
    n.length < 2 && err('n', 'Escreva o nome (pelo menos 2 letras).'),
    !t && err('t', 'Escolha o horário.'),
    c.need && !i && err('i', 'Escreva a dose e como tomar.'),
    !!t && n.length >= 2 && S[fa].some(x => x.t === t && x.n.toLowerCase() === n.toLowerCase()) && err('t', 'Este item já está cadastrado neste horário.')
  ].some(Boolean);
  if (bad) return $('#f .bad').focus();
  $('#toast').style.display = 'none';
  const lo = S.last != null ? S.meds[S.last] : null;
  S[fa].push({ t, n, i, d: '' });
  S[fa].sort((a, b) => a.t.localeCompare(b.t));
  if (fa === 'meds') { const k = S.meds.indexOf(lo); S.last = k < 0 ? null : k; }
  go(fa);
  toast(`${c.sv}: ${n} às ${t}`);
});

/* ---------- Remover item ---------- */
function removeItem(a, i) {
  const it = S[a][i];
  ask({ icon: '🗑', title: 'Remover este item?', l1: it.n, l2: `Previsto para ${it.t}.`, q: 'Ele sairá da sua lista.', yes: () => del(a, i), yesTxt: 'Sim, remover' });
}
function del(a, i) {
  const it = S[a][i], lo = S.last != null ? S.meds[S.last] : null;
  const fix = () => { if (a === 'meds') { const k = S.meds.indexOf(lo); S.last = k < 0 ? null : k; } render(); };
  S[a].splice(i, 1); fix();
  toast(`Removido: ${it.n}`, () => { S[a].splice(i, 0, it); fix(); });
}

/* ---------- Lembretes simulados ---------- */
const REM = { meds: 'Hora de tomar', food: 'Hora de comer', move: 'Hora de se exercitar' };
function undoItem(a, i) {
  const it = S[a][i];
  it.d = ''; it.at = Infinity;
  if (a === 'meds' && S.last === i) S.last = null;
  render();
  toast('Registro desfeito.');
}

/* ---------- Som do lembrete ---------- */
let ac;
const audio = () => ac = ac || new (window.AudioContext || window.webkitAudioContext)();
document.addEventListener('click', () => { try { audio().resume(); } catch (e) {} }, { once: true }); // o navegador só libera o som após um toque
function beep() {
  try {
    const a = audio(); a.resume();
    [0, 0.35].forEach(t => {
      const o = a.createOscillator(), g = a.createGain();
      o.frequency.value = 880; g.gain.value = 0.2; o.connect(g); g.connect(a.destination);
      o.start(a.currentTime + t); o.stop(a.currentTime + t + 0.2);
    });
    if (navigator.vibrate) navigator.vibrate(200);
  } catch (e) {}
}

function check() {
  if ($('#dlg').open) return;
  for (const a of ['meds', 'food', 'move']) {
    const i = S[a].findIndex(x => !x.d && x.at <= nowMin());
    if (i < 0) continue;
    const it = S[a][i], c = AREAS[a];
    it.at = nowMin() + 10; // sem resposta, lembra de novo em 10 minutos
    beep();
    ask({ icon: '🔔', title: REM[a], l1: it.n, l2: `Previsto para ${it.t} · ${it.i}`, ok: '✓ ' + c.btn, main: () => reg(a, i),
      yes: () => { it.at = nowMin() + 10; toast('Certo, vamos lembrar daqui a 10 minutos.'); }, yesTxt: 'Lembrar depois' });
    return;
  }
}
function simulate() {
  const t = Math.min(...['meds', 'food', 'move'].flatMap(a => S[a].filter(x => !x.d && x.at !== Infinity).map(x => x.at)).filter(m => m > nowMin()));
  if (t === Infinity) return toast('Não há mais horários previstos para hoje.');
  skew += t - nowMin();
  check();
}
setInterval(check, 20000);

/* ---------- Completar a palavra ---------- */
const WORDS = [['JAN_LA', 'E', 'EAO', 'Fica na parede e deixa a luz entrar'], ['FL_R', 'O', 'OAU', 'Nasce no jardim'], ['CAMI_HADA', 'N', 'NML', 'Fazemos para exercitar o corpo']];
let W;
function startWord() { W = { i: 0, err: 0, lock: false }; go('word'); drawWord(); }
function drawWord() {
  const [w, , o, hint] = WORDS[W.i];
  $('#wh').textContent = `Palavra ${W.i + 1} de ${WORDS.length}. Dica: ${hint}.`;
  $('#ww').innerHTML = w.replace('_', '<u>&nbsp;</u>');
  $('#wo').innerHTML = [...o].sort(() => Math.random() - .5).map(l => `<button class="btn" data-w="${l}">${l}</button>`).join('');
  $('#wm').textContent = '';
}
function answer(l) {
  if (W.lock) return;
  if (l !== WORDS[W.i][1]) { W.err++; $('#wm').textContent = 'Não é essa letra. Tente outra.'; return; }
  W.lock = true;
  $('#ww').textContent = WORDS[W.i][0].replace('_', l); $('#wm').textContent = 'Muito bem!';
  setTimeout(() => {
    W.lock = false;
    if (++W.i < WORDS.length) return drawWord();
    S.mind[1].d = clock();
    $('#wo').innerHTML = ''; $('#wh').textContent = '';
    $('#wm').innerHTML = `Parabéns! Você completou as ${WORDS.length} palavras.<button class="btn" data-go="mind">Voltar às atividades</button>`;
  }, 1000);
}

/* ---------- Eventos ---------- */
document.querySelectorAll('.screen:not(#home)').forEach(s => s.insertAdjacentHTML('afterbegin',
  '<div class="nav"><button class="btn out" data-back>← Voltar</button><button class="btn out" data-go="home">⌂ Início</button></div>'));

document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.go) go(d.go);
  else if (d.new) openForm(d.new);
  else if (d.rm) removeItem(d.rm, +d.i);
  else if (d.u) undoItem(d.u, +d.i);
  else if (d.edit) { editing = editing === d.edit ? null : d.edit; render(); }
  else if (d.w) answer(d.w);
  else if ('word' in d) startWord();
  else if ('sim' in d) simulate();
  else if ('back' in d) go(PARENT[cur]);
  else if (d.a) act(d.a, +d.i);
  else if (d.now) act('meds', +d.now);
  else if (d.undo) { S.meds[+d.undo].d = ''; S.last = null; render(); }
  else if ('help' in d) ask({ icon: '?', title: 'Como podemos ajudar?', l1: 'Toque em um cartão colorido para abrir cada área.', l2: 'O botão azul registra o que você acabou de fazer, e dá para desfazer.', ok: 'Entendi', yes: () => toast('Simulação: um familiar seria avisado agora.'), yesTxt: '📞 Chamar um familiar' });
  else if ('game' in d) startGame();
  else if (d.c) flip(+d.c);
  else if ('reset' in d) { S = seed(); go('home'); }
});

render();
