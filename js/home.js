// Home page: the street café (the hero) and the wash into the café.
// The street fills the screen and holds still. "Get started" (or any room link in the bar) pours the milk: it rises
// from the wave until it covers the screen, the street is put away underneath, and when the milk drains the
// painted counter and the open room are there. The street stays put away while you're in the café: the café
// title in the bar is the only way back out to it. html.at-hero / html.in-cafe are set before the page draws
// (the little script in index.html's head), from whether the address names a room.
(function () {
    var html = document.documentElement;
    var hero = document.querySelector('.hero-scene');
    var milk = document.getElementById('milk');
    var cafe = document.getElementById('cafe');
    if (!hero || !cafe) return;
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

    function atHero() { return html.classList.contains('at-hero'); }
    // while on the street, what's behind it can't be tabbed to (that would scroll the page down into it)
    var behind = document.querySelectorAll('main.home, .site-foot');
    function settle() { behind.forEach(function (el) { el.inert = atHero(); }); }
    function jumpTop() {
        var was = html.style.scrollBehavior;
        html.style.scrollBehavior = 'auto';         // a jump, not the page's usual smooth scroll
        void getComputedStyle(html).scrollBehavior;
        window.scrollTo(0, 0);
        html.style.scrollBehavior = was;
    }
    function enterCafe() { html.classList.remove('at-hero'); html.classList.add('in-cafe'); settle(); jumpTop(); }
    function backToStreet() {
        html.classList.remove('in-cafe'); html.classList.add('at-hero'); settle(); jumpTop();
        history.replaceState(null, '', location.pathname + location.search);
    }
    settle();
    if (atHero()) jumpTop();

    var T = { rise: 450, hold: 140, drain: 550 };   // match .pour-screen.wash-rise / .wash-drain in styles.css
    var washing = false;
    function wash() {
        if (washing) return;
        washing = true;
        var cover = document.createElement('div');
        cover.className = 'pour-screen wash';
        cover.setAttribute('aria-hidden', 'true');
        cover.innerHTML = milk.innerHTML;           // the same two waves as the hero
        // start exactly where the hero's milk is, so it's that wave that swells up
        var top = milk.getBoundingClientRect().top;
        cover.style.transform = 'translateY(' + (top > 0 && top < innerHeight ? top : innerHeight + 160) + 'px)';
        document.body.appendChild(cover);
        void cover.offsetWidth;
        cover.style.transform = '';
        cover.classList.add('wash-rise');
        setTimeout(function () {                    // the screen is all milk
            enterCafe();
            setTimeout(function () {
                cover.classList.remove('wash-rise');
                cover.classList.add('wash-drain');
                setTimeout(function () { cover.remove(); washing = false; }, T.drain + 60);
            }, T.hold);
        }, T.rise);
    }

    // js/popups.js calls this when a room link is clicked (the "Get started" arrow is a link to About):
    // true means we were on the street and it's taking you into the café
    window.cafeWash = function () {
        if (washing) return true;
        if (!atHero()) return false;
        if (calm || !milk) enterCafe(); else wash();
        return true;
    };

    // the café title in the bar takes you back out to the street; "Back to top" in the footer goes to the top of the café
    document.addEventListener('click', function (e) {
        var a = e.target.closest('a[href="#top"]');
        if (!a) return;
        e.preventDefault();
        if (a.classList.contains('brand')) { if (!atHero()) backToStreet(); }
        else window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
    });

    // while the milk is up the page holds still
    window.addEventListener('wheel', function (e) { if (washing) e.preventDefault(); }, { passive: false });
    window.addEventListener('touchmove', function (e) { if (washing) e.preventDefault(); }, { passive: false });
    document.addEventListener('keydown', function (e) {
        if ((washing || atHero()) && /^(ArrowDown|ArrowUp|PageDown|PageUp|Home|End| )$/.test(e.key) && !/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.target.tagName)) e.preventDefault();
    });
})();

/* ---------- the awards drift sideways on their own: the row is copied once (hidden from
   screen readers) and slides left by exactly one row, so it loops without a seam.
   About 40px a second, whatever the screen size. Off for people who turn motion off. ---------- */
(function () {
    var row = document.querySelector('#awards .badges');
    if (!row || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    Array.prototype.slice.call(row.children).forEach(function (li) {
        var copy = li.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        row.appendChild(copy);
    });
    function pace() {
        var w = row.scrollWidth / 2;
        if (w) row.style.setProperty('--roll', (w / 40).toFixed(1) + 's');
    }
    row.classList.add('rolling');
    pace();
    window.addEventListener('resize', pace);
    // the room starts hidden, so measure again the first time it opens
    new MutationObserver(pace).observe(document.getElementById('awards'), { attributes: true, attributeFilter: ['hidden'] });
})();
