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

    [['#enquiryForm', '#formNote', 'Thank you — your enquiry has been sent. We will reply shortly.'], ['#feedbackForm', '#feedbackNote', 'Thank you — your feedback has reached us. We will check with you before showing anything on this page.']].forEach(([fs, ns, okMsg]) => {
    const form = $(fs);
    if (form) form.addEventListener('submit', e => {
        e.preventDefault();
        const note = $(ns);
        if (!form.checkValidity()) { form.reportValidity(); return; }
        const btn = form.querySelector('button[type=submit]'); const label = btn.textContent;
        btn.disabled = true; btn.textContent = 'Sending…';
        fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() })
            .then(r => { if (!r.ok) throw 0; note.textContent = okMsg; note.className = 'form-note ok'; form.reset(); })
            .catch(() => { note.textContent = 'Sorry, it could not be sent. Please email or WhatsApp us instead.'; note.className = 'form-note err'; })
            .finally(() => { btn.disabled = false; btn.textContent = label; });
    });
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


    /* CLIENT STORIES — only reviews marked as approved by the client are shown */
    const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const fmtDate = d => { const t = new Date(d); return isNaN(t) ? '' : MONTHS[t.getMonth()] + ' ' + t.getFullYear(); };
    const approved = list => (list || []).filter(r => r && r.permission && r.quote && r.name)
        .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

    function reviewCard(r) {
        const stars = Math.max(0, Math.min(5, parseInt(r.rating, 10) || 0));
        const who = [r.role, r.firm].filter(Boolean).join(', ');
        const place = [r.city, r.country].filter(Boolean).join(', ');
        const tags = [[r.stone, r.finish].filter(Boolean).join(' · '), [r.project, r.year].filter(Boolean).join(' · ')].filter(Boolean);
        const src = [r.source, fmtDate(r.date)].filter(Boolean).join(' · ');
        return `
            <article class="review-card reveal" data-market="${esc(r.market || 'Other')}">
                ${r.photo ? `<div class="review-photo"><img src="${esc(r.photo)}" alt="${esc(r.project || 'Project')}${r.stone ? ' in ' + esc(r.stone) : ''}" loading="lazy" /></div>` : ''}
                <div class="review-body">
                    ${stars ? `<div class="review-stars" aria-label="${stars} out of 5">${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</div>` : ''}
                    <blockquote class="review-quote">${esc(r.quote)}</blockquote>
                    ${tags.length ? `<div class="review-tags">${tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
                    <div class="review-who">
                        <span class="review-avatar">${r.headshot ? `<img src="${esc(r.headshot)}" alt="" loading="lazy" />` : esc(initials(String(r.name).replace(/[^\p{L}\s]/gu, '')))}</span>
                        <div><strong>${esc(r.name)}</strong>${who ? `<span>${esc(who)}</span>` : ''}${place ? `<span>${esc(place)}</span>` : ''}</div>
                    </div>
                    ${src ? `<p class="review-source">${esc(src)}</p>` : ''}
                </div>
            </article>`;
    }

    function renderReviews(list, company) {
        const grid = $('#reviewGrid'); if (!grid) return;
        const reviews = approved(list);
        const g = $('#googleReviewsBtn');
        if (g && company.googleReviews) { g.href = company.googleReviews; g.hidden = false; }
        if (!reviews.length) { $('#reviewsEmpty').hidden = false; $('#reviewFilters').hidden = true; return; }
        const rated = reviews.filter(r => parseInt(r.rating, 10) > 0);
        const countries = new Set(reviews.map(r => r.country).filter(Boolean));
        const avg = rated.length ? (rated.reduce((n, r) => n + parseInt(r.rating, 10), 0) / rated.length).toFixed(1) : '';
        $('#reviewsSummary').innerHTML = `<strong>${reviews.length} client ${reviews.length === 1 ? 'story' : 'stories'}</strong><span>${countries.size ? `From ${countries.size} ${countries.size === 1 ? 'country' : 'countries'}` : ''}${avg ? ` · average ${avg} out of 5 from ${rated.length} rated` : ''}</span>`;
        grid.innerHTML = reviews.map(reviewCard).join('');
        const markets = ['India', 'UK & Europe', 'USA', 'Australia', 'Middle East', 'Other'].filter(m => reviews.some(r => (r.market || 'Other') === m));
        const bar = $('#reviewFilters');
        if (markets.length > 1) {
            bar.innerHTML = ['All', ...markets].map((m, i) => `<button class="filter${i ? '' : ' active'}" data-market="${esc(m)}">${esc(m)}</button>`).join('');
            $$('.filter', bar).forEach(b => b.addEventListener('click', () => {
                $$('.filter', bar).forEach(x => x.classList.toggle('active', x === b));
                $$('.review-card', grid).forEach(c => { c.hidden = !(b.dataset.market === 'All' || c.dataset.market === b.dataset.market); });
            }));
        } else bar.hidden = true;
        reveal($$('.review-card', grid));
    }

    function renderHomeReviews(list) {
        const grid = $('#homeReviewGrid'); if (!grid) return;
        const reviews = approved(list);
        const picks = reviews.filter(r => r.featured).concat(reviews.filter(r => !r.featured)).slice(0, 3);
        if (!picks.length) return;
        grid.innerHTML = picks.map(r => reviewCard(Object.assign({}, r, { photo: '' }))).join('');
        $('#client-stories').hidden = false;
        reveal($$('.review-card', grid));
    }

    function renderStories(list) {
        const box = $('#storyList'); if (!box) return;
        const stories = (list || []).filter(s => s && s.title && s.permission);
        if (!stories.length) { $('#stories').hidden = true; return; }
        box.innerHTML = stories.map(s => {
            const photos = (s.photos || []).map(p => (p && p.image) || p).filter(Boolean);
            const meta = [s.city, s.country, s.year].filter(Boolean).join(' · ');
            const facts = [['Stones', s.stones], ['Finish', s.finish], ['Quantity', s.quantity], ['Client', s.client]].filter(f => f[1]);
            return `
            <article class="story reveal">
                <div class="story-media">${photos[0] ? `<img src="${esc(photos[0])}" alt="${esc(s.title)}" loading="lazy" />` : ''}
                    ${photos.length > 1 ? `<div class="story-thumbs">${photos.slice(1, 4).map(p => `<img src="${esc(p)}" alt="" loading="lazy" />`).join('')}</div>` : ''}</div>
                <div class="story-text">
                    ${meta ? `<p class="story-meta">${esc(meta)}</p>` : ''}
                    <h3>${esc(s.title)}</h3>
                    ${facts.length ? `<dl class="story-facts">${facts.map(f => `<dt>${f[0]}</dt><dd>${esc(f[1])}</dd>`).join('')}</dl>` : ''}
                    ${s.brief ? `<p><b>The brief.</b> ${esc(s.brief)}</p>` : ''}
                    ${s.work ? `<p><b>What we did.</b> ${esc(s.work)}</p>` : ''}
                    ${s.result ? `<p><b>The result.</b> ${esc(s.result)}</p>` : ''}
                    ${s.quote ? `<blockquote class="story-quote">${esc(s.quote)}${s.quoteBy ? `<cite>${esc(s.quoteBy)}</cite>` : ''}</blockquote>` : ''}
                    <div class="story-links"><a href="index.html#collection" class="link-arrow">See this stone</a><a href="index.html#enquiry" class="link-soft">Ask for a quote</a></div>
                </div>
            </article>`;
        }).join('');
        reveal($$('.story', box));
    }

    fetch('content/site.json', { cache: 'no-cache' })
        .then(r => r.ok ? r.json() : Promise.reject(r.status))
        .then(d => {
            bindCompany(d.company || {});
            if (page === 'home') { renderStones(d.stones || []); renderProjects(d.projects || []); }
            if (page === 'team') { renderLeaders(d.leadership || []); renderTeam(d.team || []); }
            if (page === 'home') renderHomeReviews(d.reviews);
            if (page === 'reviews') { renderReviews(d.reviews, d.company || {}); renderStories(d.stories); }
        })
        .catch(() => { const g = $('#stoneGrid'); if (g) g.innerHTML = '<p class="lead">The collection could not load. Please refresh the page.</p>'; });
})();
