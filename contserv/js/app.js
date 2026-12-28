/* Aplicação: estado, telas e eventos. */
const PALETTE = ['#2563eb','#7c3aed','#059669','#d97706','#db2777','#0891b2','#dc2626','#65a30d','#9333ea','#ea580c'];
const SV = '#059669', MT = '#2563eb', CL = '#94a3b8';
const MES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
let S, selG = 'all', selP = 'all', editing = null, armed = null, saveErr = false;

const colorOf = i => PALETTE[i % PALETTE.length];
const gOf = id => S.groups.find(g => g.id === id) || {name: '(grupo removido)', color: CL};
const pOf = id => S.payers.find(p => p.id === id) || {name: '(pagador removido)'};
const rest = r => Math.max(0, num(r.v) - num(r.s) - num(r.m));
const pct = (a, t) => t ? Math.round(a / t * 100) + '% do total' : '';
const opts = (a, sel) => a.map(x => `<option value="${esc(x.id)}"${x.id === sel ? ' selected' : ''}>${esc(x.name)}</option>`).join('');
const bar = (s, m, c) => { const t = s + m + c || 1; return `<div class="bar"><i style="width:${s / t * 100}%;background:${SV}"></i><i style="width:${m / t * 100}%;background:${MT}"></i><i style="width:${c / t * 100}%;background:${CL}"></i></div>`; };

/* Dados de exemplo (primeira abertura). Apague em "Pagadores e grupos". */
function seed() {
  const payers = ['Marcelo Yuri de Carvalho da Cruz', 'MC Referência Holding Ltda', 'Rendape Participações Ltda'].map((name, i) => ({id: 'p' + i, name}));
  const groups = ['Mercadoria', 'Misto: serviço e mercadoria', 'Serviços Marcelo', 'Serviços Refe Holding', 'Serviços extra', 'Serviço do lavabo', 'Novos, grupo a definir'].map((name, i) => ({id: 'g' + i, name, color: colorOf(i)}));
  const it = (g, d, p, v, s, m, t, n = '', rep = false) => ({id: uid(), g: 'g' + g, d: '2026-' + d, p: 'p' + p, v, s, m, t, n, rep});
  return {payers, groups, items: [
    it(0, '09-11', 1, 1750, 0, 1740, 'Ar-condicionado (R$ 1.290,00) e material (R$ 450,00)', 'Descrição soma R$ 1.740,00'),
    it(0, '09-22', 1, 700, 525, 175, 'Complemento da confecção da cozinha (R$ 525,00) e entretela com rodízio (R$ 175,00)'),
    it(0, '10-11', 0, 655, 0, 655, 'Contêiner, massa e rodo comprados na Leroy (reembolso)'),
    it(0, '08-12', 1, 400, 0, 400, 'Material comprado na Gravia'),
    it(0, '09-25', 1, 305, 0, 305, 'Material para as pedras na Obralar'),
    it(1, '09-15', 0, 1875, 1875, 0, 'Adiantamento da elétrica (R$ 1.350,00) e confecção das cortinas (R$ 525,00)'),
    it(1, '10-18', 0, 2400, 1930, 470, 'Pintura, ajudante da limpeza externa, limpeza da pintura e contêiner (R$ 470,00)'),
    it(2, '10-12', 0, 1000, 1000, 0, 'Serviço de pintura'),
    it(2, '10-05', 0, 1300, 1300, 0, 'Correção de parede grafiada'),
    it(2, '08-14', 0, 1400, 1400, 0, 'Adiantamento do serviço de elétrica'),
    it(2, '09-01', 0, 300, 300, 0, 'Adiantamento do serviço de elétrica'),
    it(2, '08-25', 0, 400, 400, 0, 'Adiantamento do serviço de elétrica'),
    it(3, '09-30', 1, 460, 460, 0, 'Serviço de pintura da parte de cima'),
    it(3, '09-22', 1, 700, 700, 0, 'Adiantamento da pintura do quarto do Gael', 'Mesmo Pix do grupo Mercadoria', true),
    it(4, '10-16', 1, 1000, 680, 0, '2 diárias de limpeza (R$ 250,00 cada) e 1 diária de ajudante (R$ 180,00)', 'Descrição soma R$ 680,00'),
    it(5, '11-13', 2, 2500, 2500, 0, 'Parte do serviço do lavabo'),
    it(6, '11-07', 0, 750, 0, 0, 'Comprovante sem descrição'),
    it(6, '11-25', 0, 600, 0, 0, 'Comprovante sem descrição')
  ]};
}

async function persist() {
  saveErr = false;
  try { await Store.save(S); } catch (e) { saveErr = true; }
  render();
}

function render() {
  $('st').textContent = saveErr ? 'Não foi possível salvar. Verifique a conexão com o servidor.'
    : Store.mode === 'server' ? 'Modo servidor: os dados ficam salvos no servidor e valem para todos os aparelhos.'
    : 'Modo local: os dados ficam salvos neste navegador. Use Backup para levar para outro aparelho.';
  const L = S.items.filter(r => !r.rep), T = sum(L, 'v'), Sv = sum(L, 's'), Mt = sum(L, 'm'), Cl = Math.max(0, T - Sv - Mt);

  $('kpis').innerHTML = [['Total pago', T, L.length + ' comprovantes', '#7c3aed'], ['Serviço', Sv, pct(Sv, T), SV], ['Material', Mt, pct(Mt, T), MT], ['A classificar', Cl, 'sem divisão ainda', CL]]
    .map(k => `<div class="card" style="border-top:4px solid ${k[3]}"><div class="k">${k[0]}</div><div class="v">${brl(k[1])}</div><div class="k">${k[2]}</div></div>`).join('');

  const short = v => brl(v).replace(',00', '');
  Charts.donut($('c_g'), S.groups.map(g => ({label: g.name, value: sum(L.filter(r => r.g === g.id), 'v'), color: g.color})), [short(T), 'total']);
  Charts.donut($('c_t'), [{label: 'Serviço', value: Sv, color: SV}, {label: 'Material', value: Mt, color: MT}, {label: 'A classificar', value: Cl, color: CL}], [short(T), 'total']);
  Charts.hbars($('c_p'), S.payers.map((p, i) => ({label: p.name, value: sum(L.filter(r => r.p === p.id), 'v'), color: colorOf(i + 4)})).filter(d => d.value > 0).sort((a, b) => b.value - a.value));
  const ms = {};
  L.forEach(r => { const k = (r.d || '').slice(0, 7); if (!k) return; const o = ms[k] || (ms[k] = {s: 0, m: 0, c: 0}); o.s += num(r.s); o.m += num(r.m); o.c += rest(r); });
  Charts.months($('c_m'), Object.keys(ms).sort().map(k => ({label: MES[+k.slice(5) - 1] + '/' + k.slice(2, 4), ...ms[k]})));

  $('gt').innerHTML = S.groups.map(g => {
    const a = L.filter(r => r.g === g.id), t = sum(a, 'v'), s = sum(a, 's'), m = sum(a, 'm');
    return `<tr><td><span class="dot" style="background:${g.color}"></span>${esc(g.name)}${bar(s, m, t - s - m)}</td><td class="r">${a.length}</td><td class="r"><b>${brl(t)}</b></td><td class="r">${brl(s)}</td><td class="r">${brl(m)}</td><td class="r">${brl(t - s - m)}</td></tr>`;
  }).join('') || '<tr><td colspan="6">Cadastre um grupo em “Pagadores e grupos”.</td></tr>';

  $('chips').innerHTML = [{id: 'all', name: 'Todos'}, ...S.groups].map(g => `<button class="chip" data-k="${esc(g.id)}" aria-pressed="${selG === g.id}">${esc(g.name)}</button>`).join('');
  $('fp').innerHTML = '<option value="all">Todos os pagadores</option>' + opts(S.payers, selP);
  let tb = '';
  S.groups.forEach(g => {
    if (selG !== 'all' && selG !== g.id) return;
    const a = S.items.filter(r => r.g === g.id && (selP === 'all' || r.p === selP)).sort((x, y) => x.d < y.d ? -1 : 1);
    if (!a.length) return;
    const b = a.filter(r => !r.rep);
    tb += `<tr class="gh"><td colspan="3"><span class="dot" style="background:${g.color}"></span>${esc(g.name)}</td><td class="r">${brl(sum(b, 'v'))}</td><td class="r">${brl(sum(b, 's'))}</td><td class="r">${brl(sum(b, 'm'))}</td><td></td></tr>`;
    a.forEach(r => {
      const c = rest(r);
      tb += `<tr${r.rep ? ' class="rep"' : ''}><td>${dt(r.d)}</td><td>${esc(r.t)}${r.n ? `<br><span class="tag">${esc(r.n)}</span>` : ''}${r.rep ? ' <span class="tag">repetido</span>' : ''}</td><td>${esc(pOf(r.p).name)}</td><td class="r">${brl(r.v)}</td><td class="r">${brl(r.s)}</td><td class="r">${brl(r.m)}${c > 0 && !r.rep ? `<br><span class="k">falta ${brl(c)}</span>` : ''}</td><td class="act"><button class="btn" data-a="e" data-id="${r.id}">Editar</button> <button class="btn${armed === r.id ? ' d' : ''}" data-a="x" data-id="${r.id}">${armed === r.id ? 'Confirmar exclusão' : 'Excluir'}</button></td></tr>`;
    });
  });
  $('tb').innerHTML = tb || '<tr><td colspan="7">Nenhum comprovante aqui. Use “+ Comprovante”.</td></tr>';

  const n = (k, id) => S.items.filter(r => r[k] === id).length;
  $('lp').innerHTML = S.payers.map(p => `<li><span>${esc(p.name)} <span class="k">(${n('p', p.id)})</span></span><button class="btn" data-a="delP" data-id="${p.id}">Excluir</button></li>`).join('') || '<li class="k">Nenhum pagador.</li>';
  $('lg').innerHTML = S.groups.map(g => `<li><span><input type="color" value="${g.color}" data-gc="${g.id}" aria-label="Cor do grupo"> ${esc(g.name)} <span class="k">(${n('g', g.id)})</span></span><button class="btn" data-a="delG" data-id="${g.id}">Excluir</button></li>`).join('') || '<li class="k">Nenhum grupo.</li>';
  $('nc').value = colorOf(S.groups.length);
}

/* Formulário de comprovante */
function calc() {
  const c = num($('f_v').value) - num($('f_s').value) - num($('f_m').value);
  $('f_c').textContent = 'A classificar: ' + brl(Math.max(0, c)) + (c < -0.005 ? ' (serviço + material passa do valor)' : '');
}
function openForm(r) {
  if (!S.groups.length || !S.payers.length) { $('manage').classList.add('on'); $('mmsg').textContent = 'Cadastre ao menos um grupo e um pagador antes do primeiro comprovante.'; return; }
  editing = r ? r.id : null;
  $('ft').textContent = r ? 'Editar comprovante' : 'Novo comprovante';
  $('f_g').innerHTML = opts(S.groups, r ? r.g : selG !== 'all' ? selG : '');
  $('f_p').innerHTML = opts(S.payers, r ? r.p : selP !== 'all' ? selP : '');
  $('f_d').value = r ? r.d : new Date().toISOString().slice(0, 10);
  $('f_v').value = r ? r.v : ''; $('f_s').value = r ? r.s : ''; $('f_m').value = r ? r.m : '';
  $('f_t').value = r ? r.t : ''; $('f_n').value = r ? r.n : ''; $('f_rep').checked = !!(r && r.rep);
  $('msg').textContent = ''; calc();
  $('form').classList.add('on'); $('form').scrollIntoView({block: 'nearest'});
}
const closeForm = () => { $('form').classList.remove('on'); editing = null; };

function saveForm() {
  const o = {g: $('f_g').value, p: $('f_p').value, d: $('f_d').value, v: num($('f_v').value), s: num($('f_s').value), m: num($('f_m').value), t: $('f_t').value.trim(), n: $('f_n').value.trim(), rep: $('f_rep').checked};
  if (!o.g || !o.p || !o.d || !o.v) { $('msg').textContent = 'Preencha grupo, pagador, data e valor.'; return; }
  if (o.s + o.m > o.v + 0.005) { $('msg').textContent = 'Serviço + material passa do valor do comprovante.'; return; }
  if (editing) Object.assign(S.items.find(r => r.id === editing), o); else S.items.push({id: uid(), ...o});
  closeForm(); persist();
}

function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], {type}));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/* Eventos */
$('add').onclick = () => openForm();
$('cancel').onclick = closeForm;
$('save').onclick = saveForm;
$('mng').onclick = () => $('manage').classList.toggle('on');
['f_v', 'f_s', 'f_m'].forEach(i => $(i).oninput = calc);
$('allS').onclick = () => { $('f_s').value = $('f_v').value; $('f_m').value = 0; calc(); };
$('allM').onclick = () => { $('f_m').value = $('f_v').value; $('f_s').value = 0; calc(); };
$('chips').onclick = e => { const b = e.target.closest('.chip'); if (b) { selG = b.dataset.k; render(); } };
$('fp').onchange = e => { selP = e.target.value; render(); };

$('tb').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const id = b.dataset.id;
  if (b.dataset.a === 'e') openForm(S.items.find(r => r.id === id));
  else if (armed === id) { armed = null; S.items = S.items.filter(r => r.id !== id); persist(); }
  else { armed = id; render(); }
};

$('manage').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const a = b.dataset.a, id = b.dataset.id, mm = $('mmsg'); mm.textContent = '';
  if (a === 'addP' || a === 'addG') {
    const inp = $(a === 'addP' ? 'np' : 'ng'), name = inp.value.trim(), list = a === 'addP' ? S.payers : S.groups;
    if (!name) return;
    if (list.some(x => x.name.toLowerCase() === name.toLowerCase())) { mm.textContent = 'Esse nome já existe.'; return; }
    list.push(a === 'addP' ? {id: uid(), name} : {id: uid(), name, color: $('nc').value});
    inp.value = ''; persist();
  } else if (a === 'delP' || a === 'delG') {
    const k = a === 'delP' ? 'p' : 'g', n = S.items.filter(r => r[k] === id).length;
    if (n) { mm.textContent = `Não dá para excluir: ${n} comprovante(s) usam este item. Mude ou exclua esses comprovantes antes.`; return; }
    if (k === 'p') S.payers = S.payers.filter(x => x.id !== id); else { S.groups = S.groups.filter(x => x.id !== id); selG = 'all'; }
    persist();
  } else if (a === 'reset') {
    if (armed !== 'reset') { armed = 'reset'; b.textContent = 'Confirmar: apagar tudo'; return; }
    armed = null; b.textContent = 'Apagar todos os dados';
    S = {payers: [], groups: [], items: []}; selG = selP = 'all'; persist();
  }
};
$('manage').onchange = e => {
  const g = S.groups.find(x => x.id === e.target.dataset.gc);
  if (g) { g.color = e.target.value; persist(); }
};

$('csv').onclick = () => {
  const q = x => '"' + String(x ?? '').replace(/"/g, '""') + '"', n = v => num(v).toFixed(2).replace('.', ',');
  const rows = [['Grupo', 'Data', 'Descrição', 'Pagador', 'Valor', 'Serviço', 'Material', 'A classificar', 'Repetido', 'Observação'].map(q).join(';')];
  S.items.slice().sort((a, b) => gOf(a.g).name + a.d < gOf(b.g).name + b.d ? -1 : 1)
    .forEach(r => rows.push([gOf(r.g).name, dt(r.d), r.t, pOf(r.p).name, n(r.v), n(r.s), n(r.m), n(rest(r)), r.rep ? 'Sim' : '', r.n].map(q).join(';')));
  download('contserv-comprovantes.csv', '\ufeff' + rows.join('\r\n'), 'text/csv');
};
$('bak').onclick = () => download('contserv-backup.json', JSON.stringify({app: 'contserv', version: 1, ...S}, null, 2), 'application/json');
$('imp').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (![d.items, d.groups, d.payers].every(Array.isArray)) throw new Error('formato');
    S = d; selG = selP = 'all'; persist();
  } catch (err) { $('st').textContent = 'Arquivo inválido: use um backup gerado por este sistema.'; }
};

(async () => {
  S = await Store.load();
  if (!S) { S = seed(); await persist(); } else render();
})();
