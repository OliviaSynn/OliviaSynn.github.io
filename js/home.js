// Home page: the milk wave on the street café, and the wash between the street and the café.
// The page has two places: the street (the hero) and the café (the painted counter under the bar).
// Scroll down on the street and the milk rises from the wave until it covers the whole screen; under the
// milk the page jumps to the café, then the milk drains away and the counter and the open room are there.
// Scroll up when the counter is right under the bar and the same wash takes you back out to the street.
// Room links do it from the street, and "#top" links (the brand, "Back to top") do it from the café.
(function () {
    var html = document.documentElement;
    var hero = document.querySelector('.hero-scene');
    var milk = document.getElementById('milk');
    var cafe = document.getElementById('cafe');

    /* ---------- the wave sits at the bottom of the hero, and climbs a little if you scroll back up through it ---------- */
    if (hero && milk) {
        var rise = function () {
            var r = hero.getBoundingClientRect();
            var p = Math.min(1, Math.max(0, -r.top / r.height));   // 0 with the hero in view, 1 once it's gone
            milk.style.transform = 'translateY(' + ((1 - (0.06 + 0.6 * p)) * 100) + '%)';
        };
        window.addEventListener('scroll', rise, { passive: true });
        window.addEventListener('resize', rise);
        rise();
    }

    if (!cafe || !milk || matchMedia('(prefers-reduced-motion: reduce)').matches) return;   // calm setting: plain scrolling

    var T = { rise: 440, hold: 140, drain: 520 };   // rise and drain match .pour-screen.rise / .drain in styles.css
    var washing = false;
    var quietUntil = 0;                             // swallows the tail of a trackpad flick once the wash is over
    var NEAR = 4;                                   // px of give either side of "the counter is right under the bar"

    function head() { return parseFloat(getComputedStyle(html).getPropertyValue('--head')) || 0; }
    function cafeTop() { return cafe.getBoundingClientRect().top - head(); }   // 0: the counter is right under the bar
    function onStreet() { return cafeTop() > NEAR; }                            // the café hasn't reached the bar yet
    function atCounter() { return Math.abs(cafeTop()) <= NEAR; }
    function jump(toCafe) {
        var was = html.style.scrollBehavior;
        html.style.scrollBehavior = 'auto';         // a jump, not the page's usual smooth scroll
        void getComputedStyle(html).scrollBehavior; // make the browser take that in before jumping
        if (toCafe) cafe.scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0);
        html.style.scrollBehavior = was;
    }

    function wash(toCafe) {
        if (washing) return;
        washing = true;
        quietUntil = performance.now() + 300;
        var cover = document.createElement('div');
        cover.className = 'pour-screen';
        cover.setAttribute('aria-hidden', 'true');
        cover.innerHTML = milk.innerHTML;           // the same two waves as the hero
        // on the street, start exactly where the hero's milk is, so it's that wave that rises;
        // in the café the milk comes up from below the screen
        var top = milk.getBoundingClientRect().top;
        var from = top > 0 && top < innerHeight ? top : innerHeight + 90;
        cover.style.transform = 'translateY(' + from + 'px)';
        document.body.appendChild(cover);
        void cover.offsetWidth;
        cover.style.transform = '';
        cover.classList.add('rise');
        setTimeout(function () {                    // the screen is all milk
            jump(toCafe);
            lastY = scrollY;
            setTimeout(function () {
                cover.classList.remove('rise');
                cover.classList.add('drain');
                setTimeout(function () { cover.remove(); washing = false; lastY = scrollY; }, T.drain + 60);
            }, T.hold);
        }, T.rise);
    }

    // js/popups.js calls this when a room link is clicked; true means the wash is taking it to the café
    window.cafeWash = function () {
        if (washing) return true;
        if (!onStreet()) return false;
        wash(true);
        return true;
    };
    // the brand and "Back to top": from the café, wash out to the street
    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href="#top"]');
        if (!a || onStreet()) return;
        e.preventDefault();
        wash(false);
    });

    /* ---------- what starts it: down on the street, or up with the counter right under the bar ---------- */
    window.addEventListener('wheel', function (e) {
        if (e.ctrlKey) return;                      // zooming
        var now = performance.now();
        if (washing || now < quietUntil) { e.preventDefault(); quietUntil = now + 250; return; }
        if (e.deltaY > 0 && onStreet()) { e.preventDefault(); wash(true); }
        else if (e.deltaY < 0 && atCounter()) { e.preventDefault(); wash(false); }
    }, { passive: false });

    var touchY = null;
    window.addEventListener('touchstart', function (e) { touchY = e.touches[0].clientY; }, { passive: true });
    window.addEventListener('touchmove', function (e) {
        if (washing) { e.preventDefault(); return; }
        if (touchY === null) return;
        var dy = e.touches[0].clientY - touchY;    // finger moving up = page going down
        if (dy < -8 && onStreet()) { e.preventDefault(); touchY = null; wash(true); }
        else if (dy > 8 && atCounter()) { e.preventDefault(); touchY = null; wash(false); }
    }, { passive: false });

    var DOWN = { ArrowDown: 1, PageDown: 1, End: 1 }, UP = { ArrowUp: 1, PageUp: 1, Home: 1 };
    document.addEventListener('keydown', function (e) {
        var down = DOWN[e.key] || (e.key === ' ' && !e.shiftKey);
        var up = UP[e.key] || (e.key === ' ' && e.shiftKey);
        if ((!down && !up) || e.altKey || e.ctrlKey || e.metaKey) return;
        if (washing) { e.preventDefault(); return; }
        if (e.target.closest && e.target.closest('input, textarea, select, button, a, [contenteditable], [role="tab"]')) return;
        if (down && onStreet()) { e.preventDefault(); wash(true); }
        else if (up && atCounter()) { e.preventDefault(); wash(false); }
    });

    // anything else that moves the page (dragging the scrollbar, a flick that carries up past the counter):
    // going down on the street, or crossing from the café back onto the street, starts the wash
    var lastY = scrollY, ready = false;
    setTimeout(function () { ready = true; lastY = scrollY; }, 600);   // not the browser putting the page back on reload
    window.addEventListener('scroll', function () {
        var y = scrollY, cafeY = y + cafeTop();
        if (ready && !washing) {
            if (y > lastY && onStreet()) wash(true);
            else if (y < lastY && lastY >= cafeY - NEAR && onStreet()) wash(false);
        }
        lastY = y;
    }, { passive: true });
})();
