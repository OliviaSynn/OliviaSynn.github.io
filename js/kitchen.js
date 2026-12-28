// Olivia's Kitchen: a ticket opens into its recipe (growing out of the ticket you picked),
// the kitchen blurs behind it, and the bell on the pass rings.
(function () {
    var kitchen = document.getElementById('kitchen');
    if (!kitchen) return;
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var overlay = null;
    var opener = null;

    function close() {
        if (!overlay) return;
        var old = overlay;
        overlay = null;
        old.classList.add('closing');
        setTimeout(function () { old.remove(); }, still ? 0 : 250);
        document.body.classList.remove('no-scroll');
        if (opener) opener.focus();
    }

    function open(ticket) {
        var tpl = document.getElementById('recipe-' + ticket.dataset.recipe);
        if (!tpl) return;
        close();
        opener = ticket;

        overlay = document.createElement('div');
        overlay.className = 'r-overlay';
        overlay.innerHTML =
            '<article class="r-card" role="dialog" aria-modal="true" aria-label="' + tpl.dataset.title + '">' +
            '<button class="r-x" type="button" aria-label="Close">&times;</button>' +
            '<p class="r-meta">' + tpl.dataset.meta + '</p>' +
            '<h2>' + tpl.dataset.title + '</h2>' + tpl.innerHTML + '</article>';
        document.body.appendChild(overlay);
        document.body.classList.add('no-scroll');

        var card = overlay.querySelector('.r-card');
        overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
        card.querySelector('.r-x').addEventListener('click', close);
        card.querySelector('.r-x').focus();

        // Grow the card out of the ticket: start at the ticket's size and place, then let it settle
        if (!still) {
            var from = ticket.getBoundingClientRect();
            var to = card.getBoundingClientRect();
            var dx = (from.left + from.width / 2) - (to.left + to.width / 2);
            var dy = (from.top + from.height / 2) - (to.top + to.height / 2);
            var s = from.width / to.width;
            card.style.transition = 'none';
            card.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')';
            void card.offsetWidth;
            card.style.transition = '';
            card.style.transform = '';
        }
    }

    kitchen.querySelectorAll('.ticket').forEach(function (t) {
        t.addEventListener('click', function () { open(t); });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

    // Arriving from a "Used in" link on the menu (kitchen.html#esg): open that recipe
    var wanted = location.hash.slice(1);
    if (/^[a-z]+$/.test(wanted)) {
        var t = kitchen.querySelector('.ticket[data-recipe="' + wanted + '"]');
        if (t) setTimeout(function () { open(t); }, 700);
    }

    /* ---------- the service bell ---------- */
    var bell = document.createElement('button');
    bell.type = 'button';
    bell.className = 'k-bell';
    bell.setAttribute('aria-label', 'Ring the service bell');
    bell.title = 'Order up!';
    kitchen.querySelector('.k-scene').appendChild(bell);
    var ctx = null;
    bell.addEventListener('click', function () {
        bell.classList.remove('ring'); void bell.offsetWidth; bell.classList.add('ring');
        try {
            ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
            [2093, 2637, 4186].forEach(function (f, i) {  // a bright "ding" from three partials
                var o = ctx.createOscillator(), g = ctx.createGain();
                o.type = 'sine'; o.frequency.value = f;
                g.gain.setValueAtTime(0.18 / (i + 1), ctx.currentTime);
                g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.6);
                o.connect(g); g.connect(ctx.destination);
                o.start(); o.stop(ctx.currentTime + 1.6);
            });
        } catch (err) { /* no audio: the bell still wiggles */ }
    });
})();
