// Home page: the café rooms (and the next/back links under each), the About tabs, the "Off the menu" quiz, and the drinks' pop-ups.
(function () {
    /* ---------- rooms: any link to #about, #menu, #experience, #awards, #community or #contact
       shows that room in the café frame (and its name on the menu board), then scrolls to the frame ---------- */
    const cafe = document.getElementById('cafe');
    const views = Array.from(document.querySelectorAll('.view'));
    const boards = document.querySelectorAll('.menu-board .mb');
    const barLinks = document.querySelectorAll('.topbar nav a[href^="#"]');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const strip = document.getElementById('roomStrip');
    function fillStrip(board) {   // the strip under the bar says the same as the room's menu board
        if (!strip || !board) return;
        strip.querySelector('.rs-kicker').textContent = board.querySelector('.mb-kicker').textContent;
        strip.querySelector('.rs-title').textContent = board.querySelector('h2').textContent;
        strip.querySelector('.rs-desc').textContent = board.querySelector('h2 + p').textContent;
    }
    /* the back / next links at the bottom of each room, in the same order as the bar. Names come from the
       rooms' menu boards, so changing a board's heading changes its link too. The last room leads back to the first. */
    function roomLink(view, cls, label) {
        const b = document.querySelector('.menu-board .mb[data-for="' + view.id + '"]');
        const a = document.createElement('a');
        a.className = cls;
        a.href = '#' + view.id;
        const words = document.createElement('span');
        const small = document.createElement('small');
        small.textContent = label + (b ? ' \u00b7 ' + b.querySelector('.mb-kicker').textContent : '');
        const name = document.createElement('b');
        name.textContent = b ? b.querySelector('h2').textContent : view.id;
        words.append(small, name);
        const arrow = document.createElement('i');
        arrow.className = 'fas ' + (cls === 'rn-prev' ? 'fa-arrow-left' : 'fa-arrow-right');
        arrow.setAttribute('aria-hidden', 'true');
        if (cls === 'rn-prev') a.append(arrow, words); else a.append(words, arrow);
        return a;
    }
    views.forEach((v, i) => {
        const nav = document.createElement('nav');
        nav.className = 'room-nav';
        nav.setAttribute('aria-label', 'More rooms');
        const row = document.createElement('div');
        if (i > 0) row.append(roomLink(views[i - 1], 'rn-prev', 'Back'));
        row.append(i < views.length - 1 ? roomLink(views[i + 1], 'rn-next', 'Next') : roomLink(views[0], 'rn-next', 'Start again'));
        nav.append(row);
        v.append(nav);
    });

    function openView(id, scroll) {
        if (!views.some(v => v.id === id)) return false;
        views.forEach(v => { v.hidden = v.id !== id; });
        boards.forEach(b => { b.hidden = b.dataset.for !== id; if (!b.hidden) fillStrip(b); });
        barLinks.forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + id ? 'page' : 'false'));
        // from the hero the milk washes you in (js/home.js); from anywhere else it's a smooth scroll
        if (scroll && cafe && !(window.cafeWash && window.cafeWash())) cafe.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
        return true;
    }
    document.addEventListener('click', e => {
        const a = e.target.closest('a[href^="#"]');
        if (!a) return;
        const id = a.getAttribute('href').slice(1);
        if (openView(id, true)) {
            e.preventDefault();
            history.replaceState(null, '', '#' + id);
        }
    });
    // arriving with a room in the address (e.g. from the kitchen's "Back to the menu"): open it, and once
    // the page has finished loading (so nothing above it changes height) bring the café into view
    if (openView(location.hash.slice(1), false)) {
        window.addEventListener('load', () => {
            const was = document.documentElement.style.scrollBehavior;
            document.documentElement.style.scrollBehavior = 'auto';   // straight there, not a smooth scroll past the hero
            void getComputedStyle(document.documentElement).scrollBehavior;
            cafe.scrollIntoView({ block: 'start' });
            document.documentElement.style.scrollBehavior = was;
        });
    } else {
        openView('about', false);
    }

    /* ---------- the room strip slides down once the painted counter has gone up under the bar,
       and slides away again when the counter comes back or you've scrolled past the café ---------- */
    const banner = document.querySelector('.cafe-banner');
    const body = document.querySelector('.cafe-body');
    if (strip && banner && body) {
        const checkStrip = () => {
            const head = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--head')) || 0;
            const counterGone = banner.getBoundingClientRect().bottom < head + 4;
            const stillInside = body.getBoundingClientRect().bottom > head + 80;
            strip.classList.toggle('show', counterGone && stillInside);
        };
        window.addEventListener('scroll', checkStrip, { passive: true });
        window.addEventListener('resize', checkStrip);
        checkStrip();
    }

    /* ---------- About tabs: only the middle of the panel changes ---------- */
    const tabs = Array.from(document.querySelectorAll('.panel-tabs [role="tab"]'));
    function show(tab, focus) {
        tabs.forEach(t => {
            const on = t === tab;
            t.setAttribute('aria-selected', on);
            t.tabIndex = on ? 0 : -1;
            document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
        });
        if (focus) tab.focus();
    }
    tabs.forEach((t, i) => {
        t.addEventListener('click', () => show(t));
        t.addEventListener('keydown', e => {
            const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
            if (step) { e.preventDefault(); show(tabs[(i + step + tabs.length) % tabs.length], true); }
        });
    });
    if (tabs.length) show(tabs[0]);

    /* ---------- the true / false quiz ---------- */
    document.querySelectorAll('.quiz').forEach(box => box.addEventListener('click', e => {
        const b = e.target.closest('.tf button');
        if (!b) return;
        const q = b.closest('.q');
        if (q.classList.contains('answered')) return;
        const right = b.dataset.a === q.dataset.answer;
        q.classList.add('answered', right ? 'right' : 'wrong');
        q.querySelectorAll('.tf button').forEach(x => {
            x.disabled = true;
            if (x.dataset.a === q.dataset.answer) x.classList.add('correct');
        });
        q.querySelector('.reveal').innerHTML = '<b>' + (right ? 'Correct! ' : 'Nope! ') + 'It\'s ' + q.dataset.answer.toUpperCase() + '.</b> ' + q.querySelector('template').innerHTML;
        const total = box.querySelectorAll('.q').length;
        const got = box.querySelectorAll('.q.right').length;
        box.querySelector('.score b').textContent = got;
        if (box.querySelectorAll('.q.answered').length === total) {
            const d = box.querySelector('.quiz-done');
            d.hidden = false;
            d.textContent = got === total ? 'Perfect score! You know me too well.' : got >= 3 ? 'Nice one! Now you know me a little better.' : 'Plot twist: I am full of surprises.';
        }
    }));

    /* ---------- pop-ups: a button with data-pop="x" opens <template id="tpl-x"> ---------- */
    let modal = null, opener = null;
    function closeModal() {
        if (!modal) return;
        const old = modal;
        modal = null;
        old.classList.add('closing');
        setTimeout(() => old.remove(), 280);
        document.body.classList.remove('no-scroll');
        if (opener) opener.focus({ preventScroll: true });
    }
    function openPop(id, from) {
        const tpl = document.getElementById('tpl-' + id);
        if (!tpl) return;
        if (modal) modal.remove();
        opener = from || null;
        modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML =
            '<div class="modal" role="dialog" aria-modal="true">' +
            '<div class="modal-head"><h2><i class="fas ' + (tpl.dataset.icon || 'fa-star') + '"></i><span></span></h2>' +
            '<button class="modal-x" type="button" aria-label="Close">&times;</button></div>' +
            '<div class="modal-body">' + tpl.innerHTML + '</div></div>';
        modal.querySelector('h2 span').textContent = tpl.dataset.title;
        modal.querySelector('.modal').setAttribute('aria-label', tpl.dataset.title);
        document.body.appendChild(modal);
        document.body.classList.add('no-scroll');
        modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
        const x = modal.querySelector('.modal-x');
        x.addEventListener('click', closeModal);
        x.focus({ preventScroll: true });
    }
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
    document.querySelectorAll('[data-pop]').forEach(b => b.addEventListener('click', () => openPop(b.dataset.pop, b)));
})();
