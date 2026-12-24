// Music store: fits the static room to the screen width, opens the 2D wall views, and runs the record crate.
(function () {
    const root = document.getElementById('msRoot');
    if (!root) return;
    const wrap = document.getElementById('msWrap');
    const scene = document.getElementById('msScene');
    const room = document.getElementById('msRoom');
    const piano = document.getElementById('msPiano');
    const mobile = document.getElementById('msMobile');

    /* ---------- fit the room to the page width (no motion, just sizing) ---------- */
    function fit() {
        const s = scene.clientWidth / 1400;
        scene.style.height = (760 * s) + 'px';
        scene.style.perspective = (1500 * s) + 'px';
        room.style.transform = 'scale(' + s + ')';
    }
    fit();
    window.addEventListener('resize', fit);

    /* ---------- lights come up as you walk in ---------- */
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!still) {
        root.classList.add('ms-intro');
        setTimeout(() => root.classList.remove('ms-intro'), 3200);
    }

    /* ---------- follow-spot: music.js calls these when a stage instrument is picked ---------- */
    const spot = document.getElementById('msSpot');
    window.msFocus = function (stand) {
        const cs = getComputedStyle(stand);
        const x = parseFloat(cs.getPropertyValue('--x')) + parseFloat(cs.getPropertyValue('--w')) / 2;
        spot.style.setProperty('--sx', x + 'px');
        spot.style.setProperty('--sz', cs.getPropertyValue('--z').trim());
        root.querySelectorAll('.ms-stand').forEach(s => s.classList.toggle('lit', s === stand));
        root.classList.add('ms-focus');
        return still ? 0 : 650;
    };
    window.msUnfocus = function () {
        root.classList.remove('ms-focus');
        root.querySelectorAll('.ms-stand.lit').forEach(s => s.classList.remove('lit'));
    };

    /* ---------- 2D views ---------- */
    const views = document.querySelectorAll('.ms-view');
    function showView(id) {
        const v = document.getElementById(id);
        if (!v) return;
        wrap.hidden = true; if (piano) piano.hidden = true; if (mobile) mobile.hidden = true;
        views.forEach(x => x.hidden = x !== v);
        if (id === 'view-records') fillCrate(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    function back() {
        views.forEach(x => x.hidden = true);
        wrap.hidden = false; if (piano) piano.hidden = false; if (mobile) mobile.hidden = false;
        fit();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => showView(b.dataset.view)));
    document.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', back));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !document.querySelector('.modal-overlay')) back(); });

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
            b.type = 'button'; b.className = 'ms-sleeve';
            b.style.setProperty('--c', COLS[i % COLS.length]);
            b.innerHTML = '<span class="disc"></span><strong>' + p[0] + '</strong><em>' + p[1] + '</em>';
            b.addEventListener('click', () => play(s, b));
            crate.appendChild(b);
        });
        const first = crate.querySelector('.ms-sleeve');
        if (first) play(pick[0], first);
    }
    document.getElementById('shuffleRecs').addEventListener('click', () => fillCrate(true));
})();
