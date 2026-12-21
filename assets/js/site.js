/* Stoneking Exports — content comes from content/site.json (edited by the team at /admin). */
(function () {
    'use strict';
    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const initials = n => String(n).split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
    const page = document.body.dataset.page;

    /* NAV */
    const nav = $('#nav'), menuBtn = $('#menuBtn'), links = $('#navLinks');
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    menuBtn.addEventListener('click', () => {
        const open = links.classList.toggle('open');
        menuBtn.classList.toggle('open', open);
        menuBtn.setAttribute('aria-expanded', open);
        document.body.classList.toggle('menu-open', open);
    });
    $$('#navLinks a').forEach(a => a.addEventListener('click', () => {
        links.classList.remove('open'); menuBtn.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', false); document.body.classList.remove('menu-open');
    }));
    const yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

    /* REVEAL */
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: .12 }) : null;
    const reveal = els => els.forEach(el => io ? io.observe(el) : el.classList.add('in'));
    reveal($$('.reveal'));

    /* ENQUIRY: pick a stone and jump to the form */
    function chooseStone(name) {
        const sel = $('#stoneSelect'); if (!sel) return;
        if (![...sel.options].some(o => o.value === name)) sel.add(new Option(name, name));
        sel.value = name;
    }
    document.addEventListener('click', e => {
        const t = e.target.closest('[data-stone]');
        if (t && $('#stoneSelect')) chooseStone(t.dataset.stone);
    });

    const form = $('#enquiryForm');
    if (form) form.addEventListener('submit', e => {
        e.preventDefault();
        const note = $('#formNote');
        if (!form.checkValidity()) { form.reportValidity(); return; }
        const btn = form.querySelector('button[type=submit]'); const label = btn.textContent;
        btn.disabled = true; btn.textContent = 'Sending…';
        fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() })
            .then(r => { if (!r.ok) throw 0; note.textContent = 'Thank you — your enquiry has been sent. We will reply shortly.'; note.className = 'form-note ok'; form.reset(); })
            .catch(() => { note.textContent = 'Sorry, it could not be sent. Please email or WhatsApp us instead.'; note.className = 'form-note err'; })
            .finally(() => { btn.disabled = false; btn.textContent = label; });
    });

    /* CONTENT */
    function bindCompany(c) {
        $$('[data-bind]').forEach(el => {
            const v = el.dataset.bind.split('.').reduce((o, k) => o && o[k], { company: c });
            if (v) el.textContent = v;
        });
        $$('[data-bind-href]').forEach(el => {
            const k = el.dataset.bindHref;
            if (k === 'tel' && c.phone) el.href = 'tel:' + c.phone.replace(/[^+\d]/g, '');
            if (k === 'mailto' && c.email) el.href = 'mailto:' + c.email;
            if (k === 'instagram' && c.instagram) el.href = c.instagram;
        });
        if (c.whatsapp) $('#waFloat').href = 'https://wa.me/' + String(c.whatsapp).replace(/\D/g, '');
        const cat = $('#catalogueBtn');
        if (cat && c.catalogue) {
            cat.href = c.catalogue; cat.textContent = 'Download Catalogue (PDF)';
            cat.setAttribute('download', ''); cat.removeAttribute('data-stone');
        }
    }

    function renderStones(stones) {
        const grid = $('#stoneGrid'); if (!grid) return;
        grid.innerHTML = stones.map(s => `
            <article class="stone-card reveal" data-type="${esc(s.type)}">
                <div class="stone-img"><img src="${esc(s.image)}" alt="${esc(s.name)} – natural stone from ${esc(s.origin || 'India')}" loading="lazy" /></div>
                <div class="stone-body">
                    <p class="stone-type">${esc(s.type)}</p>
                    <h3>${esc(s.name)}</h3>
                    <dl>
                        ${s.finishes ? `<div><dt>Finishes</dt><dd>${esc(s.finishes)}</dd></div>` : ''}
                        ${s.uses ? `<div><dt>Best for</dt><dd>${esc(s.uses)}</dd></div>` : ''}
                    </dl>
                    <div class="stone-links"><a href="#enquiry" class="link-arrow" data-stone="${esc(s.name)}">Ask for a price</a><a href="studio.html?stone=${encodeURIComponent(s.name)}#visualizer" class="link-soft">See it in a space</a></div>
                </div>
            </article>`).join('');
        reveal($$('.stone-card', grid));
        $$('.filter').forEach(b => b.addEventListener('click', () => {
            $$('.filter').forEach(x => x.classList.toggle('active', x === b));
            const f = b.dataset.filter;
            $$('.stone-card', grid).forEach(c => { c.hidden = !(f === 'all' || c.dataset.type === f); });
        }));
        const sel = $('#stoneSelect');
        if (sel) {
            stones.forEach(s => sel.add(new Option(s.name, s.name)));
            ['Mixed / several stones', 'Sample box', 'Catalogue', 'Other'].forEach(o => sel.add(new Option(o, o)));
        }
    }

    function renderProjects(projects) {
        const grid = $('#projectGrid'); if (!grid) return;
        const list = projects.filter(p => p && p.image);
        if (!list.length) { $('#projects').hidden = true; return; }
        grid.innerHTML = list.map(p => `
            <figure class="project reveal">
                <img src="${esc(p.image)}" alt="${esc(p.title)}${p.stone ? ' in ' + esc(p.stone) : ''}" loading="lazy" />
                <figcaption><strong>${esc(p.title)}</strong><span>${[p.stone, p.place].filter(Boolean).map(esc).join(' · ')}</span></figcaption>
            </figure>`).join('');
        reveal($$('.project', grid));
    }

    function renderTeam(team) {
        const grid = $('#teamGrid'); if (!grid) return;
        const list = team.filter(m => m && m.name);
        grid.innerHTML = list.map(m => `
            <div class="flip-card reveal" tabindex="0" role="button" aria-label="${esc(m.name)} – show details">
                <div class="flip-inner">
                    <div class="flip-face flip-front">
                        ${m.photo ? `<img src="${esc(m.photo)}" alt="${esc(m.name)}, ${esc(m.role)}" loading="lazy" />` : `<span class="flip-initials">${esc(initials(m.name))}</span>`}
                        <div class="flip-caption"><strong>${esc(m.name)}</strong><span>${esc(m.role)}</span></div>
                        <span class="flip-hint" aria-hidden="true">↻</span>
                    </div>
                    <div class="flip-face flip-back">
                        <span class="flip-mono">${esc(initials(m.name))}</span>
                        <strong>${esc(m.name)}</strong>
                        <span class="flip-role">${esc(m.role)}</span>
                        <i class="flip-rule"></i>
                        <p>${esc(m.bio || 'Part of the Stoneking Exports team.')}</p>
                    </div>
                </div>
            </div>`).join('');
        $$('.flip-card', grid).forEach(c => {
            const t = () => c.classList.toggle('flipped');
            c.addEventListener('click', () => { if (!matchMedia('(hover: hover)').matches) t(); });
            c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t(); } });
        });
        reveal($$('.flip-card', grid));
    }

    function renderLeaders(list) {
        const box = $('#leaders'); if (!box) return;
        list = list.filter(m => m && m.name);
        if (!list.length) { $('#leadership').hidden = true; return; }
        box.innerHTML = list.map(m => `
            <article class="leader reveal">
                <div class="leader-photo">${m.photo
                    ? `<img src="${esc(m.photo)}" alt="${esc(m.name)}, ${esc(m.role)}, Stoneking Exports" loading="lazy" />`
                    : `<span>${esc(initials(m.name))}</span>`}</div>
                <div class="leader-text">
                    <p class="leader-role">${esc(m.role)}</p>
                    <h3>${esc(m.name)}</h3>
                    ${m.bio ? `<p>${esc(m.bio)}</p>` : ''}
                </div>
            </article>`).join('');
        reveal($$('.leader', box));
    }

    fetch('content/site.json', { cache: 'no-cache' })
        .then(r => r.ok ? r.json() : Promise.reject(r.status))
        .then(d => {
            bindCompany(d.company || {});
            if (page === 'home') { renderStones(d.stones || []); renderProjects(d.projects || []); }
            if (page === 'team') { renderLeaders(d.leadership || []); renderTeam(d.team || []); }
        })
        .catch(() => { const g = $('#stoneGrid'); if (g) g.innerHTML = '<p class="lead">The collection could not load. Please refresh the page.</p>'; });
})();
