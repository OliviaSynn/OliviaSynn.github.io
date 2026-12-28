// Music corner: tap an object in the painted corner and its panel grows out of it while the shop blurs.
// Instruments share one sideways carousel; the records open the song-rec crate. Also runs the piano keys.
(function () {
    const shop = document.getElementById('shop');
    if (!shop) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const instPanel = document.getElementById('panel-inst');
    const recPanel = document.getElementById('panel-records');
    const track = document.getElementById('shTrack');
    const cards = Array.from(track.querySelectorAll('.sh-card'));
    const dots = document.getElementById('shDots');
    let current = null;   // the overlay showing now
    let opener = null;    // what opened it, for focus and the grow animation

    /* ---------- open / close ---------- */
    function grow(panel, from) {
        if (still || !from) return;
        const a = from.getBoundingClientRect(), b = panel.getBoundingClientRect();
        const dx = (a.left + a.width / 2) - (b.left + b.width / 2);
        const dy = (a.top + a.height / 2) - (b.top + b.height / 2);
        const s = Math.max(0.15, Math.min(a.width / b.width, a.height / b.height));
        panel.style.transition = 'none';
        panel.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')';
        void panel.offsetWidth;
        panel.style.transition = '';
        panel.style.transform = '';
    }
    function show(overlay, from) {
        close(true);
        current = overlay;
        opener = from;
        overlay.hidden = false;
        overlay.classList.remove('closing');
        document.body.classList.add('no-scroll');
        grow(overlay.querySelector('.sh-panel'), from);
        overlay.querySelector('.sh-x').focus({ preventScroll: true });
    }
    function close(instant) {
        if (!current) return;
        const o = current;
        current = null;
        document.body.classList.remove('no-scroll');
        if (instant || still) {
            o.hidden = true;
        } else {
            o.classList.add('closing');
            setTimeout(() => { o.hidden = true; o.classList.remove('closing'); }, 250);
        }
        if (opener && !instant) opener.focus({ preventScroll: true });
    }
    [instPanel, recPanel].forEach(o => {
        o.addEventListener('click', e => { if (e.target === o) close(); });
        o.querySelector('.sh-x').addEventListener('click', () => close());
    });

    /* ---------- instrument carousel ---------- */
    cards.forEach((c, i) => {
        const d = document.createElement('button');
        d.type = 'button';
        d.setAttribute('aria-label', 'Show ' + c.getAttribute('aria-label'));
        d.addEventListener('click', () => goTo(i));
        dots.appendChild(d);
    });
    function index() { return Math.round(track.scrollLeft / track.clientWidth); }
    function mark(i) { dots.querySelectorAll('button').forEach((d, k) => d.classList.toggle('on', k === i)); }
    function goTo(i, instant) {
        i = (i + cards.length) % cards.length;
        track.scrollTo({ left: i * track.clientWidth, behavior: instant || still ? 'instant' : 'smooth' });
        mark(i);
    }
    track.addEventListener('scroll', () => mark(index()), { passive: true });
    instPanel.querySelectorAll('.sh-arrow').forEach(a => a.addEventListener('click', () => goTo(index() + Number(a.dataset.step))));

    /* ---------- what each object opens ---------- */
    document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => {
        const what = b.dataset.open;
        if (what === 'records') {
            show(recPanel, b);
            fillCrate(false);
        } else {
            show(instPanel, b);
            const i = cards.findIndex(c => c.id === 'card-' + what);
            goTo(i < 0 ? 0 : i, true);
        }
    }));

    document.addEventListener('keydown', e => {
        if (!current) return;
        if (e.key === 'Escape') close();
        if (current === instPanel && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
            goTo(index() + (e.key === 'ArrowRight' ? 1 : -1));
        }
    });

    /* ---------- record crate (song recs) ---------- */
    const crate = document.getElementById('crate');
    const embed = document.getElementById('recEmbed');
    const now = document.getElementById('nowSpin');
    const COLS = ['#8c3b2c', '#2b6670', '#b7872a', '#3d5a80', '#6e4a6b', '#4f7a3c', '#a8632a', '#2f4a63'];
    let filled = false;
    function split(t) { const i = t.lastIndexOf(' - '); return i < 0 ? [t, ''] : [t.slice(0, i), t.slice(i + 3)]; }
    function play(song, btn) {
        embed.src = 'https://open.spotify.com/embed/track/' + song.id;
        embed.hidden = false;
        const p = split(song.title);
        now.innerHTML = 'Now spinning: <b>' + p[0] + '</b>' + (p[1] ? ' <span>' + p[1] + '</span>' : '');
        crate.querySelectorAll('.ms-sleeve').forEach(s => s.classList.toggle('on', s === btn));
    }
    function fillCrate(force) {
        if (filled && !force) return;
        filled = true;
        if (typeof SONGS === 'undefined') return;
        const pick = SONGS.slice().sort(() => Math.random() - 0.5).slice(0, 12);
        crate.innerHTML = '';
        pick.forEach((s, i) => {
            const p = split(s.title);
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'ms-sleeve';
            b.style.setProperty('--c', COLS[i % COLS.length]);
            b.innerHTML = '<span class="disc"></span><strong>' + p[0] + '</strong><em>' + p[1] + '</em>';
            b.addEventListener('click', () => play(s, b));
            crate.appendChild(b);
        });
        const first = crate.querySelector('.ms-sleeve');
        if (first) play(pick[0], first);
    }
    document.getElementById('shuffleRecs').addEventListener('click', () => fillCrate(true));

    /* ---------- playable piano (Web Audio) ---------- */
    let ctx = null;
    function note(n) {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === 'suspended') ctx.resume();
        const f = 440 * Math.pow(2, (n - 69) / 12), t = ctx.currentTime;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.35, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
        g.connect(ctx.destination);
        [['triangle', 1, 1], ['sine', 2, 0.35]].forEach(p => {
            const o = ctx.createOscillator(), og = ctx.createGain();
            o.type = p[0]; o.frequency.value = f * p[1]; og.gain.value = p[2];
            o.connect(og); og.connect(g);
            o.start(t); o.stop(t + 1.5);
        });
    }
    function press(k) {
        note(+k.dataset.n);
        k.classList.add('down');
        setTimeout(() => k.classList.remove('down'), 160);
    }
    document.querySelectorAll('.key').forEach(k => k.addEventListener('pointerdown', e => { e.preventDefault(); press(k); }));
    // Letter keys play the piano only while its card is showing
    document.addEventListener('keydown', e => {
        if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
        if (current !== instPanel || cards[index()].id !== 'card-piano') return;
        const k = document.querySelector('.key[data-k="' + e.key.toLowerCase() + '"]');
        if (k) press(k);
    });
})();
