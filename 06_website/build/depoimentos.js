/* ============================================================
   INDESIGNS — depoimentos.js
   Lê assets/data/depoimentos.json e renderiza:
   - #depoimentosGrid (home, só os featured)
   - #feedbacksGrid (página /feedbacks/, todos)
   - .project-testimonial[data-project-slug] (dentro de cada projeto)
   ============================================================ */

'use strict';

(function () {
  const DATA_URL = '/assets/data/depoimentos.json';

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  async function loadDepoimentos() {
    try {
      const res = await fetch(DATA_URL, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const json = await res.json();
      return Array.isArray(json.depoimentos) ? json.depoimentos : [];
    } catch (e) {
      console.warn('[depoimentos] falha ao carregar JSON:', e);
      return [];
    }
  }

  const LABEL_OPEN = 'Clique para ver feedback completo';
  const LABEL_CLOSE = 'Ver resumo';

  function paragraphsHTML(text) {
    return String(text)
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => `<p>${escapeHTML(p)}</p>`)
      .join('');
  }

  function cardHTML(d) {
    const author = d.clientRole
      ? `${escapeHTML(d.clientName)}, ${escapeHTML(d.clientRole)}`
      : escapeHTML(d.clientName);
    const link = d.projectSlug
      ? `<a class="depoimento__link" href="/${escapeHTML(d.projectSlug)}/">Ver projeto</a>`
      : '';
    return `
      <blockquote class="depoimento" data-id="${escapeHTML(d.id)}">
        <p class="depoimento__text depoimento__text--highlight">"${escapeHTML(d.highlight)}"</p>
        <div class="depoimento__text depoimento__text--full" hidden>${paragraphsHTML(d.text)}</div>
        <button type="button" class="depoimento__toggle" aria-expanded="false">${LABEL_OPEN}</button>
        <footer class="depoimento__author">
          <cite class="depoimento__name">${author}</cite>
          <span class="depoimento__project">${escapeHTML(d.projectName)}</span>
          ${link}
        </footer>
      </blockquote>`;
  }

  const FOLD_MS = 600;

  // Abre ou recolhe um card com transição de altura (ritmo editorial, sem bounce)
  function setOpen(card, open) {
    const btn = card.querySelector('.depoimento__toggle');
    const highlight = card.querySelector('.depoimento__text--highlight');
    const full = card.querySelector('.depoimento__text--full');
    if (!btn || card.classList.contains('is-open') === open) return;
    const from = card.offsetHeight;
    highlight.hidden = open;
    full.hidden = !open;
    card.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? LABEL_CLOSE : LABEL_OPEN;
    const to = card.offsetHeight;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    card.style.height = from + 'px';
    card.style.overflow = 'hidden';
    card.offsetHeight; // força reflow
    card.classList.add('is-folding');
    card.style.height = to + 'px';
    clearTimeout(card.__foldT);
    card.__foldT = setTimeout(() => {
      card.classList.remove('is-folding');
      card.style.height = '';
      card.style.overflow = '';
    }, FOLD_MS);
  }

  function closeAll(root) {
    root.querySelectorAll('.depoimento.is-open').forEach((c) => setOpen(c, false));
  }

  function wireToggles(root) {
    root.querySelectorAll('.depoimento__toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const card = btn.closest('.depoimento');
        setOpen(card, !card.classList.contains('is-open'));
      });
    });
  }

  // Recolhe automaticamente quando a pessoa sai da seção
  function autoCollapse(section, root) {
    if (!('IntersectionObserver' in window) || !section) return;
    new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (!e.isIntersecting) closeAll(root); });
    }, { threshold: 0 }).observe(section);
  }

  function perView() {
    if (window.matchMedia('(max-width: 700px)').matches) return 1;
    if (window.matchMedia('(max-width: 1024px)').matches) return 2;
    return 3;
  }

  const pad = (n) => String(n).padStart(2, '0');

  // Carrossel: no máximo 3 por vez, avança só no clique, gira por todos
  function buildCarousel(grid, list) {
    const section = grid.closest('section');
    let start = 0;
    let busy = false;

    const svgPrev = '<svg width="10" height="16" viewBox="0 0 10 16" fill="none" aria-hidden="true"><path d="M9 1L1 8l8 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const svgNext = '<svg width="10" height="16" viewBox="0 0 10 16" fill="none" aria-hidden="true"><path d="M1 1l8 7-8 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    // Setas nas laterais: [‹] [cards] [›]
    const stage = document.createElement('div');
    stage.className = 'depoimentos__stage';
    grid.parentNode.insertBefore(stage, grid);
    stage.insertAdjacentHTML('beforeend', `<button type="button" class="depoimentos__arrow depoimentos__arrow--prev" data-dir="-1" aria-label="Depoimentos anteriores">${svgPrev}</button>`);
    stage.appendChild(grid);
    stage.insertAdjacentHTML('beforeend', `<button type="button" class="depoimentos__arrow depoimentos__arrow--next" data-dir="1" aria-label="Próximos depoimentos">${svgNext}</button>`);

    const nav = document.createElement('div');
    nav.className = 'depoimentos__nav';
    nav.innerHTML = '<span class="depoimentos__count" aria-live="polite"></span>';
    stage.insertAdjacentElement('afterend', nav);
    const count = nav.querySelector('.depoimentos__count');

    function render() {
      const n = Math.min(perView(), list.length);
      const items = [];
      for (let i = 0; i < n; i++) items.push(list[(start + i) % list.length]);
      grid.innerHTML = items.map(cardHTML).join('');
      grid.style.setProperty('--dep-cols', n);
      wireToggles(grid);
      count.textContent = `${pad(start + 1)} / ${pad(list.length)}`;
      const few = list.length <= perView();
      nav.hidden = few;
      stage.classList.toggle('is-static', few);
    }

    function go(dir) {
      if (busy) return;
      busy = true;
      closeAll(grid);
      grid.classList.add('is-fading');
      setTimeout(() => {
        start = (start + dir + list.length) % list.length;
        render();
        grid.classList.remove('is-fading');
        busy = false;
      }, 400);
    }

    stage.addEventListener('click', (e) => {
      const b = e.target.closest('.depoimentos__arrow');
      if (b) go(Number(b.dataset.dir));
    });

    let lastPV = perView();
    window.addEventListener('resize', () => {
      const pv = perView();
      if (pv !== lastPV) { lastPV = pv; render(); }
    });

    grid.classList.add('depoimentos__grid--carousel');
    render();
    autoCollapse(section, grid);
  }

  function renderHomeGrid(list) {
    const grid = document.getElementById('depoimentosGrid');
    if (!grid) return;
    const section = grid.closest('section');
    if (!list.length) { section?.setAttribute('hidden', ''); return; }
    // featured primeiro, depois os demais
    const ordered = list.filter((d) => d.featured).concat(list.filter((d) => !d.featured));
    buildCarousel(grid, ordered);
  }

  function renderFeedbacksPage(list) {
    const grid = document.getElementById('feedbacksGrid');
    if (!grid || !list.length) return;
    buildCarousel(grid, list);
  }

  function renderProjectTestimonial(list) {
    const host = document.querySelector('.project-testimonial[data-project-slug]');
    if (!host) return;
    const slug = host.dataset.projectSlug;
    const d = list.find((item) => item.projectSlug === slug);
    if (!d) return; // fica vazio; CSS (.project-testimonial:empty) já esconde

    host.classList.add('reveal');
    host.innerHTML = `
      <div class="container">
        <div class="project-testimonial__inner">
          <p class="project-testimonial__text">"${escapeHTML(d.highlight)}"</p>
          <button type="button" class="project-testimonial__toggle" aria-expanded="false">${LABEL_OPEN}</button>
          <div class="project-testimonial__full" hidden>${paragraphsHTML(d.text)}</div>
          <div class="project-testimonial__author">
            <div class="project-testimonial__divider"></div>
            <cite class="project-testimonial__cite">${escapeHTML(d.clientName)} · ${escapeHTML(d.projectName)}</cite>
          </div>
        </div>
      </div>`;

    const btn = host.querySelector('.project-testimonial__toggle');
    const full = host.querySelector('.project-testimonial__full');
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      full.hidden = expanded;
      btn.setAttribute('aria-expanded', String(!expanded));
      btn.textContent = expanded ? LABEL_OPEN : LABEL_CLOSE;
    });
    window.__observeReveal?.(host);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const list = await loadDepoimentos();
    renderHomeGrid(list);
    renderFeedbacksPage(list);
    renderProjectTestimonial(list);
  });
})();
