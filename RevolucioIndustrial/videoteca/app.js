/* SPDX-License-Identifier: AGPL-3.0-or-later */
/* Lògica de filtratge, fotogrames interiors i vista prèvia de la videoteca */
(function () {
  'use strict';

  const D = window.VIDEOTECA_DADES;
  if (!D) return;

  const esProtocolWeb = location.protocol === 'http:' || location.protocol === 'https:';

  const estat = {
    pestanya: 'tots',
    cerca: '',
    idioma: 'tots',
    tipus: 'tots',
    nomesDestacats: false
  };

  const $ = (sel, arrel = document) => arrel.querySelector(sel);
  const $$ = (sel, arrel = document) => Array.from(arrel.querySelectorAll(sel));

  const esc = (s) =>
    String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const normalitza = (s) =>
    String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  const TIPUS_NOM = {
    museu: 'Museu oficial',
    taller: 'Màquina / taller real',
    doc: 'Documental / animació'
  };

  function urlYoutube(v) {
    return `https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}`;
  }

  function urlThumb(id, idx) {
    const fitxer = idx === 0 ? 'hqdefault.jpg' : `${idx}.jpg`;
    return `https://i.ytimg.com/vi/${encodeURIComponent(id)}/${fitxer}`;
  }

  function totalWebs() {
    return D.websGrups.reduce((acc, g) => acc + g.items.length, 0);
  }

  function construeixPestanyes() {
    const nav = $('#pestanyes');
    const nVideos = D.videos.length;
    const nWebs = totalWebs();

    const llista = [
      { id: 'tots', nom: 'Tot el recull', n: nVideos + nWebs, color: '#3d352e' },
      ...D.seccions.map((s) => ({
        id: s.id,
        nom: `${s.num}. ${s.nom}`,
        n: D.videos.filter((v) => v.seccio === s.id).length,
        color: s.color
      })),
      { id: 'webs', nom: 'Webs i museus', n: nWebs, color: '#2b6e99' }
    ];

    nav.innerHTML = llista
      .map(
        (p) =>
          `<button type="button" class="pestanya" data-pestanya="${esc(p.id)}" style="--c:${esc(p.color)}" aria-pressed="${
            estat.pestanya === p.id
          }"><span>${esc(p.nom)}</span><span class="n-badge">${p.n}</span></button>`
      )
      .join('');

    $$('.pestanya', nav).forEach((btn) => {
      btn.addEventListener('click', () => {
        estat.pestanya = btn.dataset.pestanya;
        if (history.replaceState) {
          const hash = estat.pestanya === 'tots' ? location.pathname + location.search : `#${estat.pestanya}`;
          history.replaceState(null, '', hash);
        }
        pinta();
      });
    });
  }

  function coincideixVideo(v, sec) {
    if (estat.pestanya !== 'tots' && estat.pestanya !== v.seccio) return false;
    if (estat.nomesDestacats && !v.destacat) return false;
    if (estat.tipus !== 'tots' && v.tipus !== estat.tipus) return false;
    if (estat.idioma !== 'tots') {
      if (estat.idioma === 'altres') {
        if (['ca', 'es', 'en'].includes(v.idioma)) return false;
      } else if (v.idioma !== estat.idioma) {
        return false;
      }
    }
    if (estat.cerca) {
      const agulla = normalitza(estat.cerca);
      const paller = normalitza(
        `${v.titol} ${v.canal} ${v.resum} ${(v.peces || []).join(' ')} ${sec ? sec.titol : ''} ${v.any}`
      );
      if (!paller.includes(agulla)) return false;
    }
    return true;
  }

  function coincideixWeb(w, grup) {
    if (estat.pestanya !== 'tots' && estat.pestanya !== 'webs') return false;
    if (estat.nomesDestacats) return false;
    if (estat.tipus !== 'tots') return false;
    if (estat.idioma !== 'tots') {
      const idm = w.idioma.toLowerCase();
      if (estat.idioma === 'altres') {
        if (['ca', 'es', 'en'].includes(idm)) return false;
      } else if (idm !== estat.idioma) {
        return false;
      }
    }
    if (estat.cerca) {
      const agulla = normalitza(estat.cerca);
      const paller = normalitza(`${w.titol} ${w.font} ${w.resum} ${w.domini} ${grup.titol}`);
      if (!paller.includes(agulla)) return false;
    }
    return true;
  }

  function htmlTargetaVideo(v) {
    const yt = urlYoutube(v);
    const tipusNom = TIPUS_NOM[v.tipus] || 'Recurs';
    const idmCls = v.idioma === 'ca' ? 'badge idioma idioma-ca' : 'badge idioma';
    const potModal = esProtocolWeb && v.embed;

    return `
      <article class="targeta-video${v.destacat ? ' destacada' : ''}" data-vid="${esc(v.id)}">
        <div class="thumb-marc">
          <a class="thumb-enllac" href="${esc(yt)}" target="_blank" rel="noopener noreferrer" aria-label="Obre a YouTube: ${esc(v.titol)}">
            <img src="${esc(urlThumb(v.id, 0))}" alt="${esc(v.titol)}" loading="lazy" decoding="async">
            <div class="play-overlay">
              <span class="play-cercle" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><polygon points="8,5 19,12 8,19"/></svg>
              </span>
            </div>
          </a>
          <div class="badges-sup">
            <div class="badge-grup">
              ${v.destacat ? '<span class="badge estrella">Imprescindible</span>' : ''}
              <span class="badge ${esc(v.tipus)}">${esc(tipusNom)}</span>
            </div>
            <span class="${idmCls}">${esc(v.idiomaEtiqueta)}</span>
          </div>
          <div class="tira-frames" hidden></div>
          <div class="badges-inf">
            <button type="button" class="fotogrames-btn" aria-expanded="false" title="Mostra 3 fotogrames interiors reals del vídeo">3 fotogrames</button>
            <span class="durada-badge">${esc(v.durada)}</span>
          </div>
        </div>
        <div class="video-cos">
          <div class="video-meta">
            <span class="video-canal" title="${esc(v.canal)}">${esc(v.canal)}</span>
            <span>${esc(v.any)}</span>
          </div>
          <h3 class="video-titol">
            <a href="${esc(yt)}" target="_blank" rel="noopener noreferrer">${esc(v.titol.trim())}</a>
          </h3>
          <p class="video-resum">${esc(v.resum.trim())}</p>
          <div class="video-peces">
            ${(v.peces || []).map((p) => `<span class="peca-tag">${esc(p.trim())}</span>`).join('')}
          </div>
          <div class="video-accions">
            <a class="btn-yt" href="${esc(yt)}" target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7"/><path d="M8 7h9v9"/></svg>
              <span>Obre a YouTube</span>
            </a>
            ${
              potModal
                ? `<button type="button" class="btn-modal" data-obre-modal="${esc(v.id)}" title="Reprodueix aquí mateix sense sortir de la pàgina">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><polygon points="7,5 18,12 7,19"/></svg>
                    <span>Aquí</span>
                  </button>`
                : ''
            }
          </div>
        </div>
      </article>
    `;
  }

  function htmlTargetaWeb(w, color) {
    return `
      <a class="targeta-web" href="${esc(w.url)}" target="_blank" rel="noopener noreferrer" style="--cw:${esc(color)}">
        <div class="web-cap">
          <span class="web-font">${esc(w.font)}</span>
          <span class="web-idioma">${esc(w.idioma)}</span>
        </div>
        <h4>${esc(w.titol)}</h4>
        <p>${esc(w.resum.trim())}</p>
        <div class="web-peu">
          <span class="web-domini">${esc(w.domini)}</span>
          <span aria-hidden="true">Visita ↗</span>
        </div>
      </a>
    `;
  }

  function pinta() {
    $$('.pestanya').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.pestanya === estat.pestanya));
    });
    $('#btn-destacats').setAttribute('aria-pressed', String(estat.nomesDestacats));

    const contenidor = $('#llistat-seccions');
    const blocsHtml = [];
    let comptaVideos = 0;
    let comptaWebs = 0;

    for (const sec of D.seccions) {
      const vids = D.videos.filter((v) => v.seccio === sec.id && coincideixVideo(v, sec));
      if (!vids.length) continue;
      comptaVideos += vids.length;

      blocsHtml.push(`
        <section class="bloc-seccio" id="sec-${esc(sec.id)}" style="--c:${esc(sec.color)}">
          <div class="seccio-cap">
            <div class="seccio-titol">
              <span class="seccio-num">${esc(sec.num)}</span>
              <h2>${esc(sec.titol)}</h2>
            </div>
            <p class="seccio-sub">${esc(sec.subtitol)}</p>
            <a class="seccio-enllac-escena" href="${esc(sec.escenaUrl)}">
              <span>${esc(sec.escenaNom)}</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>
          <div class="graella-videos">
            ${vids.map(htmlTargetaVideo).join('')}
          </div>
        </section>
      `);
    }

    const grupsWebVisibles = [];
    for (const grup of D.websGrups) {
      const items = grup.items.filter((w) => coincideixWeb(w, grup));
      if (!items.length) continue;
      comptaWebs += items.length;
      grupsWebVisibles.push(`
        <div class="subgrup-webs">
          <h3 class="subgrup-titol">${esc(grup.titol)}</h3>
          <div class="graella-webs">
            ${items.map((w) => htmlTargetaWeb(w, grup.color)).join('')}
          </div>
        </div>
      `);
    }

    if (grupsWebVisibles.length) {
      blocsHtml.push(`
        <section class="bloc-seccio" id="sec-webs" style="--c:#2b6e99">
          <div class="seccio-cap">
            <div class="seccio-titol">
              <span class="seccio-num">W</span>
              <h2>Webs, museus virtuals, blogs de conservadors i fonts històriques</h2>
            </div>
            <p class="seccio-sub">Portals interactius, esquemes cinemàtics, articles tècnics de museus, col·leccions fotogràfiques d’objectes originals i tractats digitalitzats.</p>
          </div>
          ${grupsWebVisibles.join('')}
        </section>
      `);
    }

    contenidor.innerHTML = blocsHtml.join('');

    const partsComptador = [];
    if (comptaVideos > 0 || estat.pestanya !== 'webs') {
      partsComptador.push(`${comptaVideos} ${comptaVideos === 1 ? 'vídeo' : 'vídeos'}`);
    }
    if (comptaWebs > 0 || estat.pestanya === 'webs') {
      partsComptador.push(`${comptaWebs} ${comptaWebs === 1 ? 'recurs web' : 'recursos web'}`);
    }
    $('#comptador-viu').textContent = partsComptador.join(' · ');

    const buit = comptaVideos === 0 && comptaWebs === 0;
    $('#estat-buit').hidden = !buit;

    activaEventsTargetes();
  }

  function activaEventsTargetes() {
    $$('.targeta-video').forEach((card) => {
      const vid = card.dataset.vid;
      const tira = $('.tira-frames', card);
      const btn = $('.fotogrames-btn', card);
      if (!btn || !tira) return;
      btn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const obert = !tira.hidden;
        if (!obert && !tira.innerHTML) {
          tira.innerHTML = [1, 2, 3]
            .map((i) => `<img src="${esc(urlThumb(vid, i))}" alt="Fotograma interior ${i}" loading="lazy">`)
            .join('');
        }
        tira.hidden = obert;
        btn.setAttribute('aria-expanded', String(!obert));
      });
    });

    $$('[data-obre-modal]').forEach((b) => {
      b.addEventListener('click', () => obreModal(b.dataset.obreModal));
    });
  }

  function obreModal(vid) {
    const v = D.videos.find((x) => x.id === vid);
    if (!v) return;
    if (!esProtocolWeb || !v.embed) {
      window.open(urlYoutube(v), '_blank', 'noopener,noreferrer');
      return;
    }
    const modal = $('#modal-video');
    $('#modal-titol').textContent = `${v.titol} — ${v.canal} (${v.any})`;
    $('#modal-yt-link').href = urlYoutube(v);
    $('#modal-resum').textContent = v.resum;
    $('#modal-marc').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(
      v.id
    )}?autoplay=1&rel=0" title="${esc(
      v.titol
    )}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#modal-tanca').focus();
  }

  function tancaModal() {
    const modal = $('#modal-video');
    if (modal.hidden) return;
    modal.hidden = true;
    $('#modal-marc').innerHTML = '';
    document.body.style.overflow = '';
  }

  function llegeixHashInicial() {
    const h = (location.hash || '').replace(/^#/, '').trim();
    if (!h) return;
    const valids = new Set(['tots', 'webs', ...D.seccions.map((s) => s.id)]);
    if (valids.has(h)) estat.pestanya = h;
  }

  function reiniciaFiltres() {
    estat.pestanya = 'tots';
    estat.cerca = '';
    estat.idioma = 'tots';
    estat.tipus = 'tots';
    estat.nomesDestacats = false;
    $('#input-cerca').value = '';
    $('#btn-neteja-cerca').hidden = true;
    $('#sel-idioma').value = 'tots';
    $('#sel-tipus').value = 'tots';
    pinta();
  }

  function inicia() {
    $('#resum-totals').textContent = `${D.videos.length} vídeos · ${totalWebs()} webs i fonts`;
    llegeixHashInicial();
    construeixPestanyes();

    const inp = $('#input-cerca');
    const net = $('#btn-neteja-cerca');
    inp.addEventListener('input', () => {
      estat.cerca = inp.value.trim();
      net.hidden = !estat.cerca;
      pinta();
    });
    net.addEventListener('click', () => {
      inp.value = '';
      estat.cerca = '';
      net.hidden = true;
      inp.focus();
      pinta();
    });

    $('#btn-destacats').addEventListener('click', () => {
      estat.nomesDestacats = !estat.nomesDestacats;
      if (estat.nomesDestacats && estat.pestanya === 'webs') {
        estat.pestanya = 'tots';
      }
      pinta();
    });

    $('#sel-idioma').addEventListener('change', (e) => {
      estat.idioma = e.target.value;
      pinta();
    });

    $('#sel-tipus').addEventListener('change', (e) => {
      estat.tipus = e.target.value;
      if (estat.tipus !== 'tots' && estat.pestanya === 'webs') {
        estat.pestanya = 'tots';
      }
      pinta();
    });

    $('#btn-reinicia').addEventListener('click', reiniciaFiltres);

    $('#modal-tanca').addEventListener('click', tancaModal);
    $('#modal-video').addEventListener('click', (e) => {
      if (e.target.id === 'modal-video') tancaModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') tancaModal();
    });

    window.addEventListener('hashchange', () => {
      llegeixHashInicial();
      pinta();
    });

    pinta();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inicia);
  } else {
    inicia();
  }
})();
