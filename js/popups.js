// Home page: the café rooms, the About tabs, the "Off the menu" quiz, and the pop-ups behind the drinks' + buttons.
(function () {
    /* ---------- rooms: any link to #about, #menu, #experience, #awards, #community or #contact
       shows that room in the café frame (and its name on the menu board), then scrolls to the frame ---------- */
    const cafe = document.getElementById('cafe');
    const views = Array.from(document.querySelectorAll('.view'));
    const boards = document.querySelectorAll('.menu-board .mb');
    const barLinks = document.querySelectorAll('.topbar nav a[href^="#"]');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function openView(id, scroll) {
        if (!views.some(v => v.id === id)) return false;
        views.forEach(v => { v.hidden = v.id !== id; });
        boards.forEach(b => { b.hidden = b.dataset.for !== id; });
        barLinks.forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + id ? 'page' : 'false'));
        if (scroll && cafe) cafe.scrollIntoView({ behavior: scroll === 'jump' || calm ? 'auto' : 'smooth' });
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
        window.addEventListener('load', () => cafe.scrollIntoView({ behavior: 'auto' }));
    } else {
        openView('about', false);
    }

    /* ---------- the painted counter sticks under the bar (CSS); give it a soft shadow while it's stuck ---------- */
    const banner = document.querySelector('.cafe-banner');
    if (banner && cafe) {
        const checkStuck = () => {
            const head = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--head')) || 0;
            const sticky = getComputedStyle(banner).position === 'sticky';
            banner.classList.toggle('stuck', sticky && cafe.getBoundingClientRect().top < head - 1);
        };
        window.addEventListener('scroll', checkStuck, { passive: true });
        window.addEventListener('resize', checkStuck);
        checkStuck();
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
