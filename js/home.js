// Home page: the milk wave on the street café, and the wash into the café.
// Scroll down from the top of the hero and, a third of the way to the café, the milk rises from the wave
// until it covers the whole screen.
// Under the milk the page jumps to the café, then the milk drains away and the painted counter
// and the open room are already there. Links to a room (the bar, "See the menu") do the same from the hero.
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

    function head() { return parseFloat(getComputedStyle(html).getPropertyValue('--head')) || 0; }
    function aboveCafe() { return cafe.getBoundingClientRect().top > head() + 2; }
    function jumpToCafe() {
        var was = html.style.scrollBehavior;
        html.style.scrollBehavior = 'auto';         // a jump, not the page's usual smooth scroll
        cafe.scrollIntoView({ block: 'start' });
        html.style.scrollBehavior = was;
    }

    function wash() {
        if (washing) return;
        washing = true;
        armed = false;                              // used up until you're back at the top
        quietUntil = performance.now() + 300;
        var cover = document.createElement('div');
        cover.className = 'pour-screen';
        cover.setAttribute('aria-hidden', 'true');
        cover.innerHTML = milk.innerHTML;           // the same two waves as the hero
        // start exactly where the hero's milk is, so it's that wave that rises
        var from = Math.min(innerHeight + 90, Math.max(0, milk.getBoundingClientRect().top));
        cover.style.transform = 'translateY(' + from + 'px)';
        document.body.appendChild(cover);
        void cover.offsetWidth;
        cover.style.transform = '';
        cover.classList.add('rise');
        setTimeout(function () {                    // the screen is all milk
            jumpToCafe();
            setTimeout(function () {
                cover.classList.remove('rise');
                cover.classList.add('drain');
                setTimeout(function () { cover.remove(); washing = false; }, T.drain + 60);
            }, T.hold);
        }, T.rise);
    }

    // js/popups.js calls this when a room link is clicked; true means the wash is taking it to the café
    window.cafeWash = function () {
        if (washing) return true;
        if (!aboveCafe()) return false;
        wash();
        return true;
    };

    /* ---------- when it happens: only on the way down from the top of the hero.
       Being at the very top arms it; scrolling a third of the way down to the café (before the
       painted counter shows) sets it off, once. It arms again only when you're back at the very top,
       so scrolling up from the café and nudging down again just scrolls. ---------- */
    function cafeY() { return cafe.getBoundingClientRect().top + scrollY - head(); }   // the scroll that puts the café under the bar
    var armed = false, lastY = scrollY, ready = false;
    function check() {
        var y = scrollY, dist = cafeY();
        if (y <= Math.min(60, dist / 6)) armed = true;                       // at the top of the hero
        else if (armed && !washing && y > lastY && y >= dist / 3 && aboveCafe()) {
            wash();
        }
        lastY = y;
    }
    // wait a moment so the browser putting the page back where it was (on reload) doesn't count
    setTimeout(function () { ready = true; lastY = scrollY; check(); }, 600);
    window.addEventListener('scroll', function () { if (ready) check(); }, { passive: true });

    // while the milk is up (and for the tail of a trackpad flick after), the page holds still
    window.addEventListener('wheel', function (e) {
        var now = performance.now();
        if (washing || now < quietUntil) { e.preventDefault(); quietUntil = now + 250; }
    }, { passive: false });
    window.addEventListener('touchmove', function (e) { if (washing) e.preventDefault(); }, { passive: false });
    document.addEventListener('keydown', function (e) {
        if (washing && /^(ArrowDown|ArrowUp|PageDown|PageUp|Home|End| )$/.test(e.key)) e.preventDefault();
    });
})();
