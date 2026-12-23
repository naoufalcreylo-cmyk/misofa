/* MISOFA theme script. No dependencies. Every feature degrades to plain Shopify links and forms. */
(() => {
  'use strict';
  const M = window.MISOFA || { routes: {}, strings: {} };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = (M.routes.root || '/').replace(/\/?$/, '/');
  document.documentElement.classList.remove('no-js');

  /* ---------- Header height & scroll state ---------- */
  const header = $('[data-header]');
  const setHdr = () => header && document.documentElement.style.setProperty('--hdr-h', header.offsetHeight + 'px');
  setHdr();
  window.addEventListener('resize', setHdr, { passive: true });
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Dialogs (drawers, search, zoom) ---------- */
  let lastTrigger = null;
  const openDialog = (dlg, trigger) => {
    if (!dlg || dlg.open) return;
    lastTrigger = trigger || document.activeElement;
    closeMegas();
    $$('dialog[open]').forEach((d) => d !== dlg && d.close());
    dlg.showModal();
    document.documentElement.classList.add('has-dialog');
    if (trigger && trigger.hasAttribute('aria-expanded')) trigger.setAttribute('aria-expanded', 'true');
    const focusable = dlg.querySelector('input[type=search], [autofocus]');
    if (focusable) focusable.focus();
  };
  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-open]');
    if (opener) {
      const dlg = document.getElementById(opener.dataset.open);
      if (dlg && dlg.showModal) {
        if (opener.dataset.open === 'cart-drawer' && M.cartType === 'page') return;
        e.preventDefault();
        openDialog(dlg, opener);
      }
      return;
    }
    const closer = e.target.closest('[data-close]');
    if (closer) { const d = closer.closest('dialog'); if (d) d.close(); return; }
    // click on backdrop closes
    if (e.target.tagName === 'DIALOG' && e.target.open) {
      const r = e.target.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) e.target.close();
    }
  });
  $$('dialog').forEach((d) => d.addEventListener('close', () => {
    if (!$('dialog[open]')) document.documentElement.classList.remove('has-dialog');
    $$(`[aria-controls="${d.id}"][aria-expanded]`).forEach((b) => b.setAttribute('aria-expanded', 'false'));
    if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus({ preventScroll: true });
  }));

  /* ---------- Mega menu: click / keyboard, hover intent on pointer devices ---------- */
  const megas = $$('[data-mega]');
  function closeMegas(except) {
    megas.forEach((li) => {
      if (li === except) return;
      const b = li.querySelector('[aria-controls]');
      b.setAttribute('aria-expanded', 'false');
      li.querySelector('.mega').hidden = true;
    });
  }
  const toggleMega = (li, open) => {
    const b = li.querySelector('[aria-controls]');
    const panel = li.querySelector('.mega');
    if (open) closeMegas(li);
    b.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (open) {
      // keep the panel inside the viewport (it is anchored under its department)
      panel.style.setProperty('--mega-shift', '0px');
      const r = panel.getBoundingClientRect(), gap = 16, over = r.right - (document.documentElement.clientWidth - gap);
      if (over > 0) panel.style.setProperty('--mega-shift', -Math.min(over, r.left - gap) + 'px');
    }
  };
  const hoverable = window.matchMedia('(hover: hover) and (pointer: fine)');
  megas.forEach((li) => {
    const b = li.querySelector('[aria-controls]');
    let t;
    b.addEventListener('click', () => toggleMega(li, b.getAttribute('aria-expanded') !== 'true'));
    li.addEventListener('mouseenter', () => { if (!hoverable.matches) return; clearTimeout(t); t = setTimeout(() => toggleMega(li, true), 120); });
    li.addEventListener('mouseleave', () => { if (!hoverable.matches) return; clearTimeout(t); t = setTimeout(() => toggleMega(li, false), 220); });
    li.addEventListener('focusout', (e) => { if (!li.contains(e.relatedTarget)) toggleMega(li, false); });
    li.addEventListener('keydown', (e) => { if (e.key === 'Escape' && b.getAttribute('aria-expanded') === 'true') { toggleMega(li, false); b.focus(); } });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('[data-mega]')) closeMegas(); });

  /* ---------- Predictive search (header field + mobile dialog) ---------- */
  $$('form[data-predictive]').forEach((pForm) => {
    const input = pForm.querySelector('input[type=search]');
    const pResults = input && document.getElementById(input.getAttribute('aria-controls'));
    if (!pResults) return;
    const inline = pResults.closest('[data-hsearch]');
    const initial = pResults.innerHTML;
    let ctrl, timer;
    const setOpen = (open) => {
      if (!inline) return;
      pResults.hidden = !open || !pResults.textContent.trim();
      input.setAttribute('aria-expanded', String(!pResults.hidden));
    };
    if (inline) {
      input.addEventListener('focus', () => { closeMegas(); setOpen(true); });
      inline.addEventListener('focusout', (e) => { if (!inline.contains(e.relatedTarget)) setOpen(false); });
      inline.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pResults.hidden) { e.preventDefault(); e.stopPropagation(); setOpen(false); input.focus(); } });
      document.addEventListener('pointerdown', (e) => { if (!inline.contains(e.target)) setOpen(false); });
    }
    if (!M.routes.predictive) return;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      const q = input.value.trim();
      if (!q) { pResults.innerHTML = initial; if (inline) setOpen(true); else input.setAttribute('aria-expanded', 'false'); return; }
      timer = setTimeout(async () => {
        if (ctrl) ctrl.abort();
        ctrl = new AbortController();
        try {
          const url = `${M.routes.predictive}?q=${encodeURIComponent(q)}&resources[type]=product,collection&resources[limit]=6&resources[options][fields]=title,product_type,variants.title,tag&section_id=predictive-search`;
          const res = await fetch(url, { signal: ctrl.signal });
          if (!res.ok) throw new Error(res.status);
          const html = await res.text();
          const doc = new DOMParser().parseFromString(html, 'text/html');
          const inner = doc.querySelector('[data-predictive-inner]') || doc.querySelector('.shopify-section') || doc.body;
          pResults.innerHTML = inner.innerHTML;
          if (inline) setOpen(document.activeElement === input || inline.contains(document.activeElement));
          else input.setAttribute('aria-expanded', 'true');
        } catch (err) { if (err.name !== 'AbortError') pResults.innerHTML = initial; }
      }, 220);
    });
  });

  /* ---------- Cart ---------- */
  const cartSections = () => ['cart-drawer', 'cart-count'].concat($('[data-cart-page]') ? [cartPageSectionId()] : []).filter(Boolean);
  function cartPageSectionId() {
    const el = $('[data-cart-page]');
    const s = el && el.closest('.shopify-section');
    return s ? s.id.replace('shopify-section-', '') : null;
  }
  const announce = (msg) => $$('[data-cart-status]').forEach((n) => { n.textContent = ''; setTimeout(() => { n.textContent = msg; }, 30); });

  function renderSections(sections) {
    if (!sections) return;
    Object.entries(sections).forEach(([id, html]) => {
      if (!html) return;
      const doc = new DOMParser().parseFromString(html, 'text/html');
      if (id === 'cart-drawer') {
        const fresh = doc.querySelector('[data-cart-drawer]');
        const cur = $('[data-cart-drawer]');
        if (fresh && cur) {
          ['.drawer__head', '[data-cart-body]', '.drawer__foot'].forEach((sel) => {
            const a = cur.querySelector(sel); const b = fresh.querySelector(sel);
            if (a && b) a.replaceWith(b); else if (a && !b) a.remove(); else if (!a && b) cur.querySelector('[data-cart-status]').before(b);
          });
        }
      } else if (id === 'cart-count') {
        const n = doc.querySelector('[data-cart-count]');
        const l = doc.querySelector('[data-cart-label]');
        $$('[data-cart-count]').forEach((el) => { el.textContent = n ? n.textContent : '0'; el.hidden = n ? n.hidden : true; });
        $$('[data-cart-label]').forEach((el) => { if (l) el.textContent = l.textContent; });
      } else {
        const target = document.getElementById(`shopify-section-${id}`);
        const fresh = doc.getElementById(`shopify-section-${id}`) || doc.body.firstElementChild;
        if (target && fresh) target.innerHTML = fresh.innerHTML;
      }
    });
  }

  async function cartChange(line, quantity, lineEl) {
    if (lineEl) lineEl.classList.add('is-updating');
    try {
      const res = await fetch(`${M.routes.cartChange}.js`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ line, quantity, sections: cartSections(), sections_url: window.location.pathname })
      });
      const data = await res.json();
      if (!res.ok || data.status) throw new Error(data.description || data.message || 'error');
      renderSections(data.sections);
      announce(`${data.item_count}`);
    } catch (err) {
      if (lineEl) lineEl.classList.remove('is-updating');
      announce(M.strings.cartError || 'Erreur');
      const msg = lineEl && lineEl.querySelector('.line__info');
      if (msg) { let p = msg.querySelector('.form-error'); if (!p) { p = document.createElement('p'); p.className = 'form-error'; p.setAttribute('role', 'alert'); msg.append(p); } p.textContent = err.message && err.message !== 'error' ? err.message : (M.strings.cartError || ''); }
    }
  }

  // quantity steppers (product form, drawer, cart page)
  document.addEventListener('click', (e) => {
    const step = e.target.closest('[data-qty-step]');
    if (step) {
      const wrap = step.closest('.qty');
      const input = wrap.querySelector('[data-qty-input]');
      const min = Number(input.min || 0);
      const v = Math.max(min, (parseInt(input.value, 10) || 0) + Number(step.dataset.qtyStep));
      input.value = v;
      input.dispatchEvent(new Event('change', { bubbles: true }));
      return;
    }
    const rm = e.target.closest('[data-remove]');
    if (rm) {
      const line = rm.closest('[data-line]');
      if (!line) return;
      e.preventDefault();
      cartChange(Number(line.dataset.line), 0, line);
    }
  });
  let qtyTimer;
  document.addEventListener('change', (e) => {
    const input = e.target.closest('[data-qty-input]');
    if (!input) return;
    const line = input.closest('[data-line]');
    if (!line) return; // product page quantity: plain form field
    clearTimeout(qtyTimer);
    qtyTimer = setTimeout(() => cartChange(Number(line.dataset.line), Math.max(0, parseInt(input.value, 10) || 0), line), 350);
  });

  // add to cart (progressive: the form posts natively without JS)
  document.addEventListener('submit', async (e) => {
    const form = e.target.closest('[data-product-form], form[action$="/cart/add"]');
    if (!form) return;
    if (M.cartType === 'page') return; // native submit -> /cart
    e.preventDefault();
    const buttons = $$(`[data-add]`).filter((b) => b.form === form || form.contains(b));
    const err = form.querySelector('[data-form-error]');
    if (err) err.hidden = true;
    buttons.forEach((b) => { b.classList.add('is-loading'); b.setAttribute('aria-busy', 'true'); const l = b.querySelector('[data-add-label]'); if (l) l.textContent = M.strings.adding; });
    const fd = new FormData(form);
    fd.append('sections', cartSections().join(','));
    fd.append('sections_url', window.location.pathname);
    try {
      const res = await fetch(`${M.routes.cartAdd}.js`, { method: 'POST', headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' }, body: fd });
      const data = await res.json();
      if (!res.ok || data.status) throw new Error(data.description || data.message);
      renderSections(data.sections);
      announce(M.strings.added);
      openDialog($('[data-cart-drawer]'), buttons[0]);
    } catch (ex) {
      if (err) { err.textContent = ex.message || M.strings.cartError; err.hidden = false; }
    } finally {
      buttons.forEach((b) => { b.classList.remove('is-loading'); b.removeAttribute('aria-busy'); const l = b.querySelector('[data-add-label]'); if (l) l.textContent = b.disabled ? M.strings.soldOut : M.strings.addToCart; });
    }
  });

  // cart page: submit "updates" without JS is native; checkout button stays a plain submit

  /* ---------- Product page ---------- */
  $$('[data-product]').forEach((pdp) => {
    const jsonEl = pdp.querySelector('[data-product-json]');
    if (!jsonEl) return;
    const product = JSON.parse(jsonEl.textContent);
    const form = pdp.querySelector('[data-product-form]') || pdp.querySelector('form[action$="/cart/add"]');
    const idInput = form && form.querySelector('[data-variant-id]');
    const track = pdp.querySelector('[data-gallery-track]');
    const slides = track ? $$('.gallery__slide', track) : [];
    const thumbs = $$('[data-thumb]', pdp);
    const counter = pdp.querySelector('[data-gallery-index]');
    const prev = pdp.querySelector('[data-gallery-prev]');
    const next = pdp.querySelector('[data-gallery-next]');

    /* gallery */
    let index = Math.max(0, slides.findIndex((s) => s.hasAttribute('data-current')));
    const goTo = (i, smooth = true) => {
      if (!track || !slides.length) return;
      index = Math.max(0, Math.min(slides.length - 1, i));
      track.scrollTo({ left: slides[index].offsetLeft - track.offsetLeft, behavior: smooth ? 'smooth' : 'auto' });
      sync();
    };
    const sync = () => {
      thumbs.forEach((t, n) => t.setAttribute('aria-current', String(n === index)));
      if (counter) counter.textContent = index + 1;
      if (prev) prev.disabled = index === 0;
      if (next) next.disabled = index === slides.length - 1;
    };
    if (track) {
      let raf;
      track.addEventListener('scroll', () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const i = Math.round(track.scrollLeft / track.clientWidth);
          if (i !== index) { index = i; sync(); }
        });
      }, { passive: true });
      if (index > 0) requestAnimationFrame(() => goTo(index, false));
      sync();
    }
    thumbs.forEach((t) => t.addEventListener('click', () => goTo(Number(t.dataset.thumb))));
    if (prev) prev.addEventListener('click', () => goTo(index - 1));
    if (next) next.addEventListener('click', () => goTo(index + 1));
    if (track) track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(index + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(index - 1); }
    });

    /* zoom */
    const zoom = pdp.querySelector('[data-zoom-dialog]');
    $$('[data-zoom]', pdp).forEach((b) => b.addEventListener('click', () => {
      if (!zoom) return;
      openDialog(zoom, b);
      const target = zoom.querySelectorAll('.zoom__list li')[Number(b.dataset.zoom)];
      if (target) {
        $$('img', zoom).forEach((img) => { img.loading = 'eager'; });
        requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
      }
      const close = zoom.querySelector('[data-close]');
      if (close) close.focus();
    }));

    /* variants */
    const radios = $$('[data-option]', pdp);
    const selected = () => {
      const sets = $$('.picker__set', pdp);
      return sets.map((set) => { const r = set.querySelector('input:checked'); return r ? r.value : null; });
    };
    const findVariant = (opts) => product.variants.find((v) => v.options.every((o, i) => o === opts[i]));
    const updateAvailability = (opts) => {
      $$('.picker__set', pdp).forEach((set, i) => {
        $$('input', set).forEach((input) => {
          const probe = opts.slice(); probe[i] = input.value;
          const v = findVariant(probe);
          const pill = input.closest('.pill');
          if (pill) pill.classList.toggle('is-unavailable', !v || !v.available);
        });
      });
    };
    const fmtDiscount = (p, c) => (M.strings.discount || '−__P__ %').replace('__P__', Math.round(((c - p) * 100) / c));
    const onChange = () => {
      const opts = selected();
      // selected value shown in each option legend (same formatting as the chosen pill)
      $$('fieldset.picker__set', pdp).forEach((set) => {
        const out = set.querySelector('[data-option-value]'), r = set.querySelector('input:checked');
        if (out && r) out.textContent = r.nextElementSibling ? r.nextElementSibling.textContent.trim() : r.value;
      });
      const v = findVariant(opts);
      updateAvailability(opts);
      const addBtns = $$('[data-add]', pdp).concat($$(`[data-add][form="${form && form.id}"]`));
      if (!v) {
        addBtns.forEach((b) => { b.disabled = true; const l = b.querySelector('[data-add-label]'); if (l) l.textContent = M.strings.unavailable; });
        return;
      }
      if (idInput) idInput.value = v.id;
      // URL
      const url = new URL(window.location.href);
      url.searchParams.set('variant', v.id);
      window.history.replaceState({}, '', url.toString());
      // price
      $$('[data-price-wrap] [data-price]', pdp).forEach((box) => {
        const sale = v.compare_at_price > v.price;
        box.classList.toggle('price--sale', sale);
        box.innerHTML = `<span class="price__now">${v.price_html}</span>` + (sale ? `<s class="price__was">${v.compare_html}</s><span class="price__pct">${fmtDiscount(v.price, v.compare_at_price)}</span>` : '');
      });
      const sp = pdp.querySelector('[data-sticky-price]');
      if (sp) sp.innerHTML = v.price_html;
      // availability
      addBtns.forEach((b) => { b.disabled = !v.available; const l = b.querySelector('[data-add-label]'); if (l) l.textContent = v.available ? M.strings.addToCart : M.strings.soldOut; });
      // dimensions row
      if (product.dimsIndex !== null) $$('[data-dims]', pdp).forEach((d) => { d.innerHTML = v.dims_html; });
      // media
      if (v.media_id) {
        const i = slides.findIndex((s) => s.dataset.mediaId === String(v.media_id));
        if (i > -1) goTo(i);
      }
      // WhatsApp message: product name, configuration, URL
      $$('[data-whatsapp]', pdp).forEach((a) => {
        const config = product.variants.length > 1 ? ` (${v.title})` : '';
        const text = `${a.dataset.waIntro || ''} ${a.dataset.waTitle || product.title}${config} — ${a.dataset.waUrl || window.location.origin + window.location.pathname}?variant=${v.id}`.trim();
        const base = (a.dataset.waBase || '').trim().split('?')[0];
        if (base) a.href = `${base}?text=${encodeURIComponent(text)}`;
      });
    };
    radios.forEach((r) => r.addEventListener('change', onChange));
    if (radios.length) updateAvailability(selected());

    /* sticky purchase bar (mobile) */
    const sticky = pdp.querySelector('[data-sticky-buy]');
    const main = pdp.querySelector('[data-buy-main]');
    if (sticky && main && 'IntersectionObserver' in window) {
      sticky.hidden = false;
      let mainVisible = true;
      const upd = () => {
        const show = !mainVisible && main.getBoundingClientRect().top < 0;
        sticky.classList.toggle('is-visible', show);
        sticky.setAttribute('aria-hidden', String(!show));
        $$('a,button', sticky).forEach((el) => { el.tabIndex = show ? 0 : -1; });
      };
      new IntersectionObserver(([en]) => { mainVisible = en.isIntersecting; upd(); }).observe(main);
      upd();
    }
  });

  /* ---------- Tabs ---------- */
  $$('[data-tabs]').forEach((box) => {
    const tabs = $$('[role=tab]', box);
    const activate = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      if (panel) initRail(panel);
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => activate(t));
      t.addEventListener('keydown', (e) => {
        let n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') n = tabs[0];
        if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); activate(n, true); }
      });
    });
  });

  /* ---------- Rails ---------- */
  function initRail(box) {
    const rail = box.querySelector('.rail');
    const prev = box.querySelector('[data-rail-prev]');
    const next = box.querySelector('[data-rail-next]');
    if (!rail || !prev || !next) return;
    const upd = () => {
      prev.disabled = rail.scrollLeft <= 2;
      next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
    };
    if (!rail.dataset.ready) {
      rail.dataset.ready = '1';
      const step = () => { const it = rail.querySelector('.rail__item'); return it ? it.getBoundingClientRect().width + parseFloat(getComputedStyle(rail).columnGap || 0) : rail.clientWidth; };
      prev.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: 'smooth' }));
      next.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: 'smooth' }));
      rail.addEventListener('scroll', upd, { passive: true });
      window.addEventListener('resize', upd, { passive: true });
    }
    upd();
  }
  $$('[data-rail]').forEach((b) => { if (!b.hidden) initRail(b); });

  /* ---------- Hotspots ---------- */
  $$('.hotspot__dot').forEach((dot) => {
    const card = document.getElementById(dot.getAttribute('aria-controls'));
    dot.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = dot.getAttribute('aria-expanded') !== 'true';
      $$('.hotspot__dot[aria-expanded=true]').forEach((d) => { d.setAttribute('aria-expanded', 'false'); document.getElementById(d.getAttribute('aria-controls')).hidden = true; });
      dot.setAttribute('aria-expanded', String(open));
      if (card) {
        card.hidden = !open;
        if (open) {
          // keep the card inside its scene
          card.style.transform = '';
          const scene = dot.closest('.room__scene').getBoundingClientRect();
          const r = card.getBoundingClientRect();
          let shift = 0;
          if (r.left < scene.left + 8) shift = scene.left + 8 - r.left;
          else if (r.right > scene.right - 8) shift = scene.right - 8 - r.right;
          if (shift) card.style.transform = `translateX(calc(-50% + ${shift}px))`;
        }
      }
    });
    dot.addEventListener('keydown', (e) => { if (e.key === 'Escape') { dot.setAttribute('aria-expanded', 'false'); if (card) card.hidden = true; } });
  });
  document.addEventListener('click', (e) => {
    if (e.target.closest('.hotspot')) return;
    $$('.hotspot__dot[aria-expanded=true]').forEach((d) => { d.setAttribute('aria-expanded', 'false'); document.getElementById(d.getAttribute('aria-controls')).hidden = true; });
  });

  /* ---------- Sort auto-submit ---------- */
  $$('[data-autosubmit]').forEach((sel) => sel.addEventListener('change', () => sel.form && sel.form.submit()));

  /* ---------- Recommendations ---------- */
  $$('[data-recos]').forEach(async (box) => {
    if (box.querySelector('.rail')) return;
    const base = box.dataset.url;
    if (!base) return;
    const load = async (intent) => {
      const res = await fetch(`${base}&intent=${intent}`);
      if (!res.ok) return null;
      const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
      const fresh = doc.querySelector('[data-recos]');
      return fresh && fresh.querySelector('.rail') ? fresh : null;
    };
    const go = async () => {
      try {
        const fresh = (await load('complementary')) || (await load('related'));
        if (fresh) box.innerHTML = fresh.innerHTML;
      } catch (e) { /* section stays empty */ }
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { io.disconnect(); go(); } }, { rootMargin: '400px' });
      io.observe(box);
    } else go();
  });

  /* ---------- Filter drawer: drop empty price fields before submit ---------- */
  $$('#filter-drawer form').forEach((f) => f.addEventListener('submit', () => {
    $$('input', f).forEach((i) => { if ((i.type === 'number' || i.type === 'text') && i.value === '') i.disabled = true; });
  }));

  /* ---------- Room index: the photo follows the room under the pointer or keyboard focus (decorative) ---------- */
  $$('[data-room-index]').forEach((rix) => {
    const links = $$('[data-rix]', rix);
    const slides = $$('[data-rix-slide]', rix);
    const show = (a) => {
      links.forEach((l) => { if (l === a) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); });
      slides.forEach((s) => s.classList.toggle('is-on', s.dataset.rixSlide === a.dataset.rix));
    };
    links.forEach((a) => { a.addEventListener('mouseenter', () => show(a)); a.addEventListener('focus', () => show(a)); });
  });
  /* ---------- « En détail »: images open the product gallery zoom ---------- */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-zoom-proxy]');
    if (!b) return;
    const t = document.querySelector('[data-product] [data-zoom="' + b.dataset.zoomProxy + '"]');
    if (t) { e.preventDefault(); t.click(); }
  });

  /* ---------- Home opening: up to four views that cross-fade ---------- */
  const initHero = (ha) => {
    if (ha.dataset.haReady) return;
    ha.dataset.haReady = '1';
    const pics = $$('[data-ha-pic]', ha);
    const texts = $$('[data-ha-slide]', ha);
    const dots = $$('[data-ha-dot]', ha);
    const pauseBtn = $('[data-ha-pause]', ha);
    const ctrl = $('[data-ha-ctrl]', ha);
    if (texts.length < 2) return;
    if (ctrl) ctrl.hidden = false;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const wait = Math.max(4000, parseInt(ha.dataset.interval, 10) || 7000);
    let cur = 0, timer = null, userPaused = reduce.matches, held = false;
    const go = (i) => {
      cur = (i + texts.length) % texts.length;
      texts.forEach((t, k) => {
        const on = k === cur;
        t.classList.toggle('is-active', on);
        t.toggleAttribute('inert', !on);
        if (on) t.removeAttribute('aria-hidden'); else t.setAttribute('aria-hidden', 'true');
      });
      pics.forEach((p, k) => {
        p.classList.toggle('is-active', k === cur);
        if (k === cur || k === (cur + 1) % pics.length) { const im = $('img', p); if (im) im.loading = 'eager'; }
      });
      dots.forEach((d, k) => { if (k === cur) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      restart();
    };
    const stop = () => { clearTimeout(timer); timer = null; ha.classList.remove('is-running'); };
    const restart = () => {
      stop();
      if (userPaused || held || document.hidden) return;
      ha.classList.add('is-running');
      ha.style.setProperty('--ha-wait', wait + 'ms');
      timer = setTimeout(() => go(cur + 1), wait);
    };
    const setPaused = (p) => {
      userPaused = p;
      ha.classList.toggle('is-paused', p);
      if (pauseBtn) pauseBtn.setAttribute('aria-label', p ? pauseBtn.dataset.labelPlay : pauseBtn.dataset.labelPause);
      restart();
    };
    setPaused(userPaused);
    dots.forEach((d) => d.addEventListener('click', () => go(parseInt(d.dataset.haDot, 10))));
    if (pauseBtn) pauseBtn.addEventListener('click', () => setPaused(!userPaused));
    ha.addEventListener('mouseenter', () => { held = true; restart(); });
    ha.addEventListener('mouseleave', () => { held = false; restart(); });
    ha.addEventListener('focusin', () => { held = true; restart(); });
    ha.addEventListener('focusout', (e) => { if (!ha.contains(e.relatedTarget)) { held = false; restart(); } });
    document.addEventListener('visibilitychange', restart);
    let x0 = null, y0 = 0;
    ha.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    ha.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });
    if (window.Shopify && Shopify.designMode) {
      document.addEventListener('shopify:block:select', (e) => {
        const i = texts.findIndex((t) => t.contains(e.target) || t === e.target);
        if (i > -1) { held = true; go(i); }
      });
      document.addEventListener('shopify:block:deselect', () => { held = false; restart(); });
    }
  };
  $$('[data-ha]').forEach(initHero);
  document.addEventListener('shopify:section:load', (e) => $$('[data-ha]', e.target).forEach(initHero));

  /* ---------- Sections that appear as they scroll in (home and showroom page). Purpose: mark the start of each
     section and lead the eye along a grid in reading order. Off in the theme editor and for « reduced motion »;
     without this script nothing is hidden. ---------- */
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const tpl = document.body.className;
  if ('IntersectionObserver' in window && !reduce.matches && !(window.Shopify && Shopify.designMode) && /\bt-(index|page)\b/.test(tpl)) {
    const items = '.card, .pack, .arc__item, .sgal__item, .room__tile, .sc__fig, .sizes__row';
    const secs = $$('#main > .shopify-section').slice(1).filter((s) => s.getBoundingClientRect().top > window.innerHeight * 0.85);
    if (secs.length) {
      document.documentElement.classList.add('rv-on');
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -12% 0px' });
      secs.forEach((s) => {
        s.classList.add('rv');
        $$(items, s).slice(0, 12).forEach((el, i) => { el.classList.add('rv-i'); el.style.setProperty('--i', i % 6); });
        io.observe(s);
      });
    }
  }
})();
