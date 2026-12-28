/* Gráficos em SVG/CSS puro, sem bibliotecas (funcionam offline). */
const Charts = {
  donut(el, data, center) {
    const items = data.filter(d => d.value > 0), T = sum(items, 'value');
    if (!T) { el.innerHTML = '<p class="k">Sem dados ainda.</p>'; return; }
    const R = 52, C = 2 * Math.PI * R; let off = 0;
    const arcs = items.map(d => {
      const len = d.value / T * C;
      const s = `<circle cx="70" cy="70" r="${R}" fill="none" stroke="${d.color}" stroke-width="22" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"/>`;
      off += len; return s;
    }).join('');
    el.innerHTML = `<div class="donut"><svg viewBox="0 0 140 140" role="img"><text x="70" y="68" text-anchor="middle" class="dt">${center[0]}</text><text x="70" y="82" text-anchor="middle" class="ds">${center[1]}</text>${arcs}</svg>
      <ul class="leg">${items.map(d => `<li><i style="background:${d.color}"></i>${esc(d.label)}<b>${brl(d.value)}</b><span class="k">${Math.round(d.value / T * 100)}%</span></li>`).join('')}</ul></div>`;
  },
  hbars(el, data) {
    const mx = Math.max(1, ...data.map(d => d.value));
    el.innerHTML = data.length ? data.map(d => `<div class="hb"><span>${esc(d.label)}</span><div class="trk"><i style="width:${d.value / mx * 100}%;background:${d.color}"></i></div><b>${brl(d.value)}</b></div>`).join('') : '<p class="k">Sem dados ainda.</p>';
  },
  months(el, data) {
    if (!data.length) { el.innerHTML = '<p class="k">Sem dados ainda.</p>'; return; }
    const mx = Math.max(1, ...data.map(d => d.s + d.m + d.c)), h = v => v / mx * 130;
    el.innerHTML = `<div class="cols">${data.map(d => `<div class="col"><b>${brl(d.s + d.m + d.c).replace(',00', '')}</b>
      <div class="stk" style="height:${h(d.s + d.m + d.c)}px"><i style="height:${h(d.c)}px;background:${CL}"></i><i style="height:${h(d.m)}px;background:${MT}"></i><i style="height:${h(d.s)}px;background:${SV}"></i></div>${d.label}</div>`).join('')}</div>
      <div class="key"><span><span class="dot" style="background:${SV}"></span>Serviço</span><span><span class="dot" style="background:${MT}"></span>Material</span><span><span class="dot" style="background:${CL}"></span>A classificar</span></div>`;
  }
};
