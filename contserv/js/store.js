/* Utilitários e armazenamento.
   Modo servidor: se existir /api/data (server.js), os dados ficam no servidor.
   Modo local: sem servidor, os dados ficam no localStorage do navegador. */
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = x => Number.isFinite(+x) ? +x : 0;
const brl = v => num(v).toLocaleString('pt-BR', {style:'currency', currency:'BRL'});
const dt = s => s ? s.split('-').reverse().join('/') : '';
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
const sum = (a, k) => a.reduce((t, r) => t + num(r[k]), 0);

const Store = {
  mode: 'local',
  key: 'contserv-v1',
  oldKey: 'comprovantes-v1',
  async load() {
    try {
      const r = await fetch('api/data', {cache: 'no-store'});
      if (r.ok) { this.mode = 'server'; const d = await r.json(); return d && d.items ? d : null; }
    } catch (e) { /* sem servidor */ }
    this.mode = 'local';
    try { return JSON.parse(localStorage.getItem(this.key) || localStorage.getItem(this.oldKey)); } catch (e) { return null; }
  },
  async save(d) {
    if (this.mode === 'server') {
      const r = await fetch('api/data', {method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(d)});
      if (!r.ok) throw new Error('falha ao salvar');
    } else localStorage.setItem(this.key, JSON.stringify(d));
  }
};
