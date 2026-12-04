/* Portal Escola - funções compartilhadas e páginas públicas */
(function () {
  const LS = 'portal_escola_v1';
  const MESES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const link = u => /^\s*(javascript|data|vbscript):/i.test(u || '') ? '#' : (u || '#');
  const hoje = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const dataLonga = iso => { const [a, m, d] = String(iso).split('-'); return `${+d} de ${MESES[m - 1]} de ${a}`; };
  const SEED = window.PORTAL_DADOS || {};

  function lerLocal() { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } }
  function gravarLocal(o) { localStorage.setItem(LS, JSON.stringify(o)); }
  function estado() {
    const l = lerLocal(), oc = l.ocultos || [], r = {};
    ['noticias', 'avisos', 'agenda', 'banners'].forEach(k => {
      const mapa = new Map();
      [...(SEED[k] || []), ...(l[k] || [])].forEach(x => mapa.set(x.id, x));
      r[k] = [...mapa.values()].filter(x => !oc.includes(x.id));
    });
    r.config = Object.assign({}, SEED.config, l.config);
    r.noticias.sort((a, b) => (b.data + b.id).localeCompare(a.data + a.id));
    return r;
  }
  function abrirPainel() {
    const j = window.open('admin.html', 'painelPortal', 'width=1000,height=820,scrollbars=yes,resizable=yes');
    if (!j) location.href = 'admin.html';
  }

  function banner(b, extra) {
    const ext = /^https?:/i.test(b.link) ? ' target="_blank" rel="noopener"' : '';
    const dentro = b.imagem
      ? `<img src="${esc(b.imagem)}" alt="${esc(b.titulo)}">`
      : `<div class="banner-txt"><strong>${esc(b.titulo)}</strong><span>${esc(b.subtitulo)}</span></div>`;
    return `<a class="banner ${extra || ''}" href="${esc(link(b.link))}"${ext} title="${esc(b.titulo)}">${dentro}</a>`;
  }

  function cartao(n, destaque) {
    const aluno = n.tipo === 'Artigo de aluno';
    const resumo = n.resumo || String(n.texto || '').replace(/\s+/g, ' ').slice(0, 150) + '…';
    const url = 'noticia.html?id=' + encodeURIComponent(n.id);
    return `<article class="card${destaque ? ' destaque' : ''}">
      <a class="thumb" href="${url}" tabindex="-1" aria-hidden="true">${n.imagem ? `<img src="${esc(n.imagem)}" alt="" loading="lazy">` : ''}</a>
      <div class="corpo">
        <div class="etq">${aluno ? '<span class="aluno">Artigo de aluno</span>' : ''}<span>${esc(n.categoria)}</span></div>
        <h3><a href="${url}">${esc(n.titulo)}</a></h3>
        <p class="meta"><time datetime="${esc(n.data)}">${dataLonga(n.data)}</time><span>por <strong>${esc(n.autor)}</strong></span></p>
        <p class="resumo">${esc(resumo)}</p>
        <a class="mais" href="${url}">Ler matéria completa</a>
      </div></article>`;
  }

  const digitos = s => String(s || '').replace(/\D/g, '');
  const ic = d => `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${d}</svg>`;
  function preencher(c) {
    if (!$('#grp-contato')) return;
    const t = digitos(c.telefone), w = digitos(c.whatsapp);
    $('#grp-contato').innerHTML =
      (c.telefone ? `<a href="tel:+${t.length <= 11 ? '55' + t : t}">${ic('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>')} ${esc(c.telefone)}</a>` : '') +
      (c.email ? `<a href="mailto:${esc(c.email)}">${ic('<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-10 6L2 7"/>')} ${esc(c.email)}</a>` : '');
    const redes = [['Instagram', c.instagram], ['Facebook', c.facebook], ['YouTube', c.youtube], ['WhatsApp', w ? 'https://wa.me/' + (w.length <= 11 ? '55' + w : w) : '']];
    $('#grp-redes').innerHTML = redes.filter(r => r[1]).map(r => `<a href="${esc(link(r[1]))}" target="_blank" rel="noopener">${r[0]}</a>`).join('');
    $('#rodape').innerHTML = `<footer class="rod" id="contato"><div class="wrap">
      <div><h3>Portal Escola</h3><p>${esc(c.sobre)}</p></div>
      <div><h3>Atendimento</h3><address style="font-style:normal">${esc(c.endereco)}<br>${c.telefone ? 'Telefone: ' + esc(c.telefone) + '<br>' : ''}${c.email ? 'E-mail: ' + esc(c.email) + '<br>' : ''}${esc(c.horario)}</address></div>
      <div><h3>Links</h3><p><a href="index.html#noticias">Últimas notícias</a><br><a href="index.html#mural">Mural de avisos</a><br><a href="index.html#agenda">Agenda escolar</a></p></div>
    </div></footer>`;
  }

  function esqueleto() {
    $('#cabecalho').innerHTML = `
    <div class="util"><div class="wrap">
      <div class="grupo" id="grp-contato"></div>
      <div class="grupo">
        <form action="index.html" role="search"><label class="sr-only" for="busca">Buscar no portal</label><input id="busca" type="search" name="q" placeholder="Buscar notícias e artigos"><button aria-label="Pesquisar">Buscar</button></form>
        <button type="button" class="btn" id="btn-publicar">+ Publicar</button>
        <span class="grupo" id="grp-redes"></span>
      </div></div></div>
    <div class="wrap topo-banner" id="banner-topo"></div>
    <header class="cab"><div class="wrap">
      <a class="marca" href="index.html" aria-label="Portal Escola, página inicial">
        <span class="logo" aria-hidden="true"><svg width="32" height="32" viewBox="0 0 36 36"><path d="M6 11a3 3 0 0 1 3-3h6.5A2.5 2.5 0 0 1 18 10.500V27a2.500 2.500 0 0 0-2.500-2.500H9A3 3 0 0 1 6 21.500z" fill="#fff"/><path d="M30 11a3 3 0 0 0-3-3h-6.500A2.500 2.500 0 0 0 18 10.500V27a2.500 2.500 0 0 1 2.500-2.500H27a3 3 0 0 0 3-3z" fill="#7dd3fc"/><circle cx="18" cy="5" r="2.200" fill="#38bdf8"/></svg></span>
        <span><h1>Portal<em>Escola</em></h1><p>Informação, educação e integração para toda a comunidade escolar</p></span>
      </a>
      <nav aria-label="Menu principal"><ul>
        <li><a href="index.html">Início</a></li><li><a href="index.html#noticias">Notícias e artigos</a></li>
        <li><a href="index.html#mural">Mural</a></li><li><a href="index.html#agenda">Agenda</a></li><li><a href="#contato">Contato</a></li>
      </ul></nav></div></header>`;
    $('#btn-publicar').onclick = abrirPainel;
  }

  function lateral(e) {
    const lat = e.banners.filter(b => b.posicao === 'lateral');
    const avisos = [...e.avisos].sort((a, b) => (b.importante - a.importante) || b.data.localeCompare(a.data)).slice(0, 8);
    const h = hoje();
    const prox = e.agenda.filter(x => x.data >= h).sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora)).slice(0, 7);
    $('#lateral').innerHTML =
      (lat[0] ? banner(lat[0]) : '') +
      `<section class="mural" id="mural" aria-labelledby="t-mural"><h2 class="sec" id="t-mural">Mural de recados e avisos</h2>` +
      (avisos.length ? `<ul class="notas">${avisos.map(a => `<li class="nota${a.importante ? ' imp' : ''}">${a.importante ? '<span class="imp-tag">IMPORTANTE</span>' : ''}<strong>${esc(a.titulo)}</strong>${esc(a.texto)}<small>${esc(a.tipo)}, ${dataLonga(a.data)}</small></li>`).join('')}</ul>` : '<p style="color:#3b2410">Nenhum aviso no momento.</p>') +
      `</section><section class="agenda" id="agenda" aria-labelledby="t-agenda" style="background:#fff;border:1px solid var(--linha);border-radius:10px;padding:16px"><h2 class="sec" id="t-agenda">Agenda escolar</h2>` +
      (prox.length ? `<ul class="eventos">${prox.map(x => { const [a, m, d] = x.data.split('-'); return `<li class="evento${x.data === h ? ' hoje' : ''}"><div class="dia"><b>${d}</b><span>${MESES[m - 1].slice(0, 3)}</span></div><div><strong>${esc(x.titulo)}</strong><small>${esc(x.hora)}${x.local ? ' - ' + esc(x.local) : ''}</small></div></li>`; }).join('')}</ul>` : '<p>Nenhum compromisso agendado.</p>') +
      `</section>` + lat.slice(1).map(b => banner(b)).join('');
  }

  function topo(e) {
    const b = e.banners.filter(x => x.posicao === 'topo')[0];
    $('#banner-topo').innerHTML = b ? banner(b) : '';
    preencher(e.config);
  }

  function home() {
    const q0 = new URLSearchParams(location.search).get('q') || '';
    let cat = 'Todas';
    const busca = $('#busca'); busca.value = q0;
    function render() {
      const e = estado(), q = busca.value.trim().toLowerCase();
      topo(e); lateral(e);
      const cats = ['Todas', ...new Set(e.noticias.map(n => n.categoria))];
      if (!cats.includes(cat)) cat = 'Todas';
      $('#filtros').innerHTML = cats.map(c => `<button type="button" class="chip${c === cat ? ' on' : ''}" data-c="${esc(c)}" aria-pressed="${c === cat}">${esc(c)}</button>`).join('');
      const lista = e.noticias.filter(n => (cat === 'Todas' || n.categoria === cat) && (!q || [n.titulo, n.texto, n.autor, n.categoria].join(' ').toLowerCase().includes(q)));
      $('#feedback').hidden = !q;
      $('#feedback-txt').textContent = `${lista.length} resultado(s) para "${busca.value.trim()}"`;
      $('#lista').innerHTML = lista.length ? lista.map((n, i) => cartao(n, i === 0 && cat === 'Todas' && !q)).join('') : '<div class="vazio">Nada encontrado. Tente outra palavra ou categoria.</div>';
    }
    $('#filtros').onclick = ev => { const c = ev.target.closest('[data-c]'); if (c) { cat = c.dataset.c; render(); } };
    busca.oninput = render;
    $('#limpar').onclick = () => { busca.value = ''; history.replaceState(null, '', 'index.html'); render(); };
    $('.f-busca') && ($('.f-busca').onsubmit = ev => ev.preventDefault());
    render();
    window.addEventListener('storage', render);
    window.addEventListener('focus', render);
  }

  function noticia() {
    const id = new URLSearchParams(location.search).get('id');
    function render() {
      const e = estado(), n = e.noticias.find(x => x.id === id);
      topo(e); lateral(e);
      if (!n) { $('#conteudo').innerHTML = '<a class="voltar" href="index.html">&larr; Voltar</a><div class="vazio">Matéria não encontrada. Ela pode ter sido removida.</div>'; return; }
      document.title = n.titulo + ' | Portal Escola';
      const paras = String(n.texto || '').split(/\n{2,}/).map(p => `<p>${esc(p.trim()).replace(/\n/g, '<br>')}</p>`).join('');
      const outras = e.noticias.filter(x => x.id !== n.id).slice(0, 2);
      $('#conteudo').innerHTML = `<a class="voltar" href="index.html">&larr; Voltar para o início</a>
        <article class="artigo">
          ${n.imagem ? `<figure class="fig"><img src="${esc(n.imagem)}" alt="${esc(n.legenda || n.titulo)}">${n.legenda ? `<figcaption>${esc(n.legenda)}</figcaption>` : ''}</figure>` : ''}
          <div class="txt"><div class="etq">${n.tipo === 'Artigo de aluno' ? '<span class="aluno">Artigo de aluno</span>' : ''}<span>${esc(n.categoria)}</span></div>
          <h1>${esc(n.titulo)}</h1>
          <p class="meta"><time datetime="${esc(n.data)}">${dataLonga(n.data)}</time><span>por <strong>${esc(n.autor)}</strong></span></p>${paras}</div>
        </article>
        ${outras.length ? `<h2 class="sec" style="margin-top:28px">Veja também</h2><div class="cards">${outras.map(x => cartao(x)).join('')}</div>` : ''}`;
    }
    render();
    window.addEventListener('storage', render);
  }

  document.addEventListener('error', ev => {
    if (ev.target.tagName === 'IMG') { const p = ev.target.closest('.fig'); ev.target.remove(); if (p) p.classList.add('sem-img'); }
  }, true);

  window.Portal = { LS, MESES, $, esc, hoje, dataLonga, estado, lerLocal, gravarLocal, abrirPainel };
  if (document.body.dataset.pagina) {
    esqueleto();
    document.body.dataset.pagina === 'home' ? home() : noticia();
  }
})();
