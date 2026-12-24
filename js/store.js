// Music store: look-around tilt, 2D wall views, and the record crate (song recs).
(function () {
    const store = document.getElementById('store');
    if (!store) return;
    const scene = document.getElementById('scene3d');
    const tilt = document.getElementById('tilt');
    const hint = document.getElementById('hintBar');

    /* ---------- look around ---------- */
    let tx = 0, ty = 0, cx = 0, cy = 0;
    scene.addEventListener('mousemove', e => {
        const r = scene.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5) * -22;
        ty = ((e.clientY - r.top) / r.height - 0.5) * 9;
    });
    scene.addEventListener('mouseleave', () => { tx = 0; ty = 0; });
    (function loop() {
        cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
        if (Math.abs(tx - cx) > 0.01 || Math.abs(ty - cy) > 0.01) tilt.style.transform = 'rotateX(' + cy + 'deg) rotateY(' + cx + 'deg)';
        requestAnimationFrame(loop);
    })();

    /* ---------- 2D views ---------- */
    function showView(id) {
        const v = document.getElementById(id);
        if (!v) return;
        scene.hidden = true; hint.hidden = true;
        document.querySelectorAll('.shelf-view').forEach(s => s.hidden = s !== v);
        if (id === 'view-records') fillCrate(false);
        store.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function back() {
        document.querySelectorAll('.shelf-view').forEach(s => s.hidden = true);
        scene.hidden = false; hint.hidden = false;
        store.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => showView(b.dataset.view)));
    document.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', back));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !document.querySelector('.modal-overlay')) back(); });

    /* ---------- record crate ---------- */
    const crate = document.getElementById('crate');
    const embed = document.getElementById('recEmbed');
    const now = document.getElementById('nowSpin');
    const COLS = ['#c8553d', '#2e7d80', '#e0a93a', '#4a6fa5', '#8b5e83', '#6a994e', '#d98a3a', '#3d5a80'];
    let filled = false;
    function split(t) { const i = t.lastIndexOf(' - '); return i < 0 ? [t, ''] : [t.slice(0, i), t.slice(i + 3)]; }
    function play(song, btn) {
        embed.src = 'https://open.spotify.com/embed/track/' + song.id;
        embed.hidden = false;
        const p = split(song.title);
        now.innerHTML = 'Now spinning: <b>' + p[0] + '</b>' + (p[1] ? ' <span>' + p[1] + '</span>' : '');
        crate.querySelectorAll('.sleeve').forEach(s => s.classList.toggle('on', s === btn));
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
            b.type = 'button'; b.className = 'sleeve';
            b.style.setProperty('--c', COLS[i % COLS.length]);
            b.innerHTML = '<span class="disc"></span><strong>' + p[0] + '</strong><em>' + p[1] + '</em>';
            b.addEventListener('click', () => play(s, b));
            crate.appendChild(b);
        });
        const first = crate.querySelector('.sleeve');
        if (first) play(pick[0], first);
    }
    document.getElementById('shuffleRecs').addEventListener('click', () => fillCrate(true));
})();
