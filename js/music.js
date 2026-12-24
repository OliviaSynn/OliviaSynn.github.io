// Music store: instrument pop-ups, cursor spotlight, light parallax and a playable piano.
(function () {
    /* ---------- pop-ups (built from <template id="tpl-NAME">) ---------- */
    let modal = null;
    function close() {
        if (!modal) return;
        const old = modal; modal = null;
        old.classList.add('closing');
        setTimeout(() => old.remove(), 280);
        document.body.classList.remove('no-scroll');
        if (window.msUnfocus) window.msUnfocus();
    }
    function open(slug) {
        const tpl = document.getElementById('tpl-' + slug);
        if (!tpl) return;
        close();
        modal = document.createElement('div');
        const sheet = document.getElementById('msRoot') ? ' sheet' : '';
        modal.className = 'modal-overlay' + (sheet ? ' sheet-overlay' : '');
        modal.innerHTML =
            '<div class="modal' + sheet + '" role="dialog" aria-modal="true" aria-label="' + tpl.dataset.title + '">' +
            '<div class="modal-head"><h2><span class="emoji-h">' + tpl.dataset.emoji + '</span>' + tpl.dataset.title + '</h2>' +
            '<button class="modal-x" type="button" aria-label="Close">&times;</button></div>' +
            '<div class="modal-body">' + tpl.innerHTML + '</div></div>';
        document.body.appendChild(modal);
        document.body.classList.add('no-scroll');
        modal.addEventListener('click', e => { if (e.target === modal) close(); });
        modal.querySelector('.modal-x').addEventListener('click', close);
    }
    // On the stage, the spotlight swings onto the instrument first, then its story opens
    document.querySelectorAll('[data-inst]').forEach(b => b.addEventListener('click', () => {
        if (b.classList.contains('ms-stand') && window.msFocus) {
            const wait = window.msFocus(b);
            // open() closes any story already showing, which brings the lights back up, so re-focus after
            setTimeout(() => {
                open(b.dataset.inst);
                window.msFocus(b);
                // Put the sheet on the side away from the instrument
                if (modal && parseFloat(getComputedStyle(b).getPropertyValue('--x')) > 600) modal.classList.add('left');
            }, wait);
        } else {
            open(b.dataset.inst);
        }
    }));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

    /* ---------- spotlight + parallax ---------- */
    const store = document.getElementById('store');
    if (store && window.matchMedia('(hover: hover)').matches) {
        store.addEventListener('mousemove', e => {
            const r = store.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
            store.style.setProperty('--mx', (x * 100) + '%');
            store.style.setProperty('--my', (y * 100) + '%');
            store.querySelectorAll('[data-depth]').forEach(l => {
                const d = parseFloat(l.dataset.depth);
                l.style.transform = 'translate(' + ((x - 0.5) * d * 2) + 'px,' + ((y - 0.5) * d) + 'px)';
            });
        });
    }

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
    const keys = document.querySelectorAll('.key');
    function press(k) {
        note(+k.dataset.n);
        k.classList.add('down');
        setTimeout(() => k.classList.remove('down'), 160);
    }
    keys.forEach(k => k.addEventListener('pointerdown', e => { e.preventDefault(); press(k); }));
    document.addEventListener('keydown', e => {
        if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || modal) return;
        const k = document.querySelector('.key[data-k="' + e.key.toLowerCase() + '"]');
        if (k) press(k);
    });
})();
