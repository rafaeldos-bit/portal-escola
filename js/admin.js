/* Painel administrativo */
(function () {
  const P = window.Portal, $ = P.$, esc = P.esc;
  const COL = { noticias: 'Notícias e artigos', avisos: 'Avisos e recados', agenda: 'Agenda', banners: 'Banners' };

  const campos = f => Object.fromEntries(new FormData(f).entries());
  function toast(t, erro) {
    const d = document.createElement('div'); d.className = 'toast' + (erro ? ' erro' : ''); d.setAttribute('role', 'status'); d.textContent = t;
    document.body.appendChild(d); setTimeout(() => d.remove(), 3200);
  }
  document.querySelectorAll('.aba').forEach(b => b.onclick = () => {
    document.querySelectorAll('.aba').forEach(x => x.classList.toggle('on', x === b));
    document.querySelectorAll('.painel').forEach(p => p.classList.toggle('on', p.id === b.dataset.p));
    if (b.dataset.p === 'p-gerenciar') gestao();
  });
  $('#fechar').onclick = () => { window.close(); if (!window.closed) location.href = 'index.html'; };


  // ---- login (verificação no navegador; veja o aviso no README) ----
  const h=(s,seed=7)=>{let a=0xdeadbeef^seed,b=0x41c6ce57^seed;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return (4294967296*(2097151&b)+(a>>>0)).toString(36)};
  const AUTH = 'portal_escola_auth', PADRAO = '1b4t8i0fux3';
  const hashAtual = () => { try { return (JSON.parse(localStorage.getItem(AUTH)) || {}).h || PADRAO; } catch (e) { return PADRAO; } };
  const liberar = () => { $('#login-area').hidden = true; $('#app').hidden = false; };
  if (sessionStorage.getItem('portal_auth') === '1') liberar();
  $('#f-login').onsubmit = ev => {
    ev.preventDefault(); const d = campos(ev.target);
    if (h(d.u.trim() + '|' + d.s) === hashAtual()) { sessionStorage.setItem('portal_auth', '1'); liberar(); }
    else { $('#erro-login').hidden = false; ev.target.s.value = ''; }
  };
  $('#sair').onclick = () => { sessionStorage.removeItem('portal_auth'); location.reload(); };
  $('#f-senha').onsubmit = ev => {
    ev.preventDefault(); const d = campos(ev.target);
    localStorage.setItem(AUTH, JSON.stringify({ h: h(d.u.trim() + '|' + d.s) })); ev.target.reset(); toast('Login e senha alterados');
  };

  // ---- contatos, redes e rodapé ----
  const fc = $('#f-config');
  const preencherCfg = () => { const c = P.estado().config; Object.keys(c).forEach(k => { if (fc[k]) fc[k].value = c[k]; }); };
  preencherCfg();
  fc.onsubmit = ev => {
    ev.preventDefault(); const l = P.lerLocal(); l.config = campos(fc);
    try { P.gravarLocal(l); toast('Alterações salvas'); } catch (e) { toast('Não foi possível salvar.', true); }
  };

  // reduz a imagem (máx. 1200 px, JPEG) para caber no armazenamento do navegador
  function reduzir(arquivo, max) {
    return new Promise((ok, falha) => {
      const fr = new FileReader();
      fr.onerror = () => falha(new Error('Não foi possível ler a imagem.'));
      fr.onload = () => {
        const im = new Image();
        im.onerror = () => falha(new Error('Arquivo de imagem inválido.'));
        im.onload = () => {
          const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
          c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
          const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
          ok(c.toDataURL('image/jpeg', 0.82));
        };
        im.src = fr.result;
      };
      fr.readAsDataURL(arquivo);
    });
  }
  document.querySelectorAll('input[type=file]').forEach(inp => inp.onchange = async () => {
    const pv = inp.parentNode.querySelector('.prev');
    if (!inp.files[0]) { pv.style.display = 'none'; return; }
    try { pv.src = await reduzir(inp.files[0], 600); pv.style.display = 'block'; } catch (e) { toast(e.message, true); }
  });

  function salvar(col, item) {
    const l = P.lerLocal(); (l[col] = l[col] || []).push(item);
    try { P.gravarLocal(l); return true; }
    catch (e) { toast('Armazenamento cheio. Exporte e limpe as publicações antigas, ou use imagens menores.', true); return false; }
  }
  const novoId = () => 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  function liga(id, col, extra) {
    const f = $(id);
    f.onsubmit = async ev => {
      ev.preventDefault();
      const d = campos(f); delete d.imagem;
      const arq = f.querySelector('input[type=file]'); d.id = novoId();
      try { if (arq && arq.files[0]) d.imagem = await reduzir(arq.files[0], col === 'banners' && d.posicao === 'topo' ? 1456 : 1200); } catch (e) { return toast(e.message, true); }
      if (extra) extra(d, f);
      if (salvar(col, d)) {
        toast('Publicado'); f.reset(); f.querySelectorAll('.prev').forEach(p => p.style.display = 'none'); datas();
      }
    };
  }
  liga('#f-noticia', 'noticias');
  liga('#f-aviso', 'avisos', (d, f) => { d.importante = !!f.importante.checked; d.data = P.hoje(); });
  liga('#f-agenda', 'agenda');
  liga('#f-banner', 'banners');
  const datas = () => document.querySelectorAll('#f-noticia [name=data]').forEach(i => i.value = P.hoje());
  datas();

  function gestao() {
    const e = P.estado(), l = P.lerLocal();
    $('#gestao').innerHTML = Object.keys(COL).map(k => `<h3 class="lista-t">${COL[k]} (${e[k].length})</h3><ul class="lista">` +
      (e[k].map(x => `<li><span>${esc(x.titulo)} <small>${esc(x.data || x.posicao || '')}${(l[k] || []).some(y => y.id === x.id) ? ' - deste navegador' : ''}</small></span><button class="btn perigo" data-k="${k}" data-id="${esc(x.id)}">Excluir</button></li>`).join('') || '<li><small>Vazio</small></li>') + '</ul>').join('');
  }
  $('#gestao').onclick = ev => {
    const b = ev.target.closest('[data-id]'); if (!b || !confirm('Excluir este item do portal?')) return;
    const l = P.lerLocal(), k = b.dataset.k, id = b.dataset.id;
    if ((l[k] || []).some(x => x.id === id)) l[k] = l[k].filter(x => x.id !== id);
    else (l.ocultos = l.ocultos || []).push(id);
    P.gravarLocal(l); gestao(); toast('Excluído');
  };
  $('#limpar-local').onclick = () => {
    if (confirm('Apagar tudo que foi publicado neste navegador? Exporte antes se quiser guardar.')) { localStorage.removeItem(P.LS); gestao(); toast('Publicações locais removidas'); }
  };

  // ---- exportação: ZIP com js/dados.js + imagens/ ----
  const T = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = b => { let c = -1; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  function zip(arqs) {
    const enc = new TextEncoder(), loc = [], cen = []; let off = 0;
    arqs.forEach(f => {
      const n = enc.encode(f.nome), d = f.dados, c = crc(d);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 0x21, true);
      h.setUint32(14, c, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true);
      loc.push(new Uint8Array(h.buffer), n, d);
      const g = new DataView(new ArrayBuffer(46));
      g.setUint32(0, 0x02014b50, true); g.setUint16(4, 20, true); g.setUint16(6, 20, true); g.setUint16(8, 0x800, true); g.setUint16(14, 0x21, true);
      g.setUint32(16, c, true); g.setUint32(20, d.length, true); g.setUint32(24, d.length, true); g.setUint16(28, n.length, true); g.setUint32(42, off, true);
      cen.push(new Uint8Array(g.buffer), n); off += 30 + n.length + d.length;
    });
    const tam = cen.reduce((a, x) => a + x.length, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, arqs.length, true); e.setUint16(10, arqs.length, true); e.setUint32(12, tam, true); e.setUint32(16, off, true);
    return new Blob([...loc, ...cen, new Uint8Array(e.buffer)], { type: 'application/zip' });
  }
  const bytes = url => Uint8Array.from(atob(url.split(',')[1]), c => c.charCodeAt(0));

  $('#exportar').onclick = () => {
    const e = JSON.parse(JSON.stringify(P.estado())), arqs = [];
    if (!e.config) e.config = {};
    const pref = { noticias: 'noticia', banners: 'banner' };
    ['noticias', 'banners'].forEach(k => e[k].forEach(x => {
      if (x.imagem && x.imagem.startsWith('data:')) {
        const nome = `imagens/${pref[k]}-${x.id}.jpg`; arqs.push({ nome, dados: bytes(x.imagem) }); x.imagem = nome;
      }
    }));
    const js = '/* Gerado pelo painel administrativo do Portal Escola */\nwindow.PORTAL_DADOS = ' + JSON.stringify(e, null, 2) + ';\n';
    arqs.unshift({ nome: 'js/dados.js', dados: new TextEncoder().encode(js) });
    const a = document.createElement('a'); a.href = URL.createObjectURL(zip(arqs));
    a.download = 'portal-escola-atualizacao-' + P.hoje() + '.zip'; a.click();
    toast('ZIP gerado: extraia na pasta do site');
  };
})();
