// Home page: the milk wave on the street café, and the wash into the café.
// From the top of the page, one scroll down: the street moves a little, then the milk rises from the wave until
// it covers the whole screen; under the milk the page jumps to the café, then the milk drains away and the
// painted counter and the open room are there. Room links clicked on the street do the same.
// Scrolling back up is a normal scroll, and the wash is only ready again once you're back at the very top
// (so scrolling up into the street and nudging down again just scrolls).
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

    var T = { rise: 450, hold: 140, drain: 550 };   // match .pour-screen.wash-rise / .wash-drain in styles.css
    var washing = false;
    var armed = false;                              // true once you're at the very top of the page
    var quietUntil = 0;                             // swallows the tail of a trackpad flick once the wash is over
    function move() { return Math.min(40, innerHeight * 0.05); }    // how far the page moves by itself before the milk comes (less than one wheel click)

    function head() { return parseFloat(getComputedStyle(html).getPropertyValue('--head')) || 0; }
    function onStreet() { return cafe.getBoundingClientRect().top - head() > 4; }   // the café hasn't reached the bar yet
    function jumpToCafe() {
        var was = html.style.scrollBehavior;
        html.style.scrollBehavior = 'auto';         // a jump, not the page's usual smooth scroll
        void getComputedStyle(html).scrollBehavior; // make the browser take that in before jumping
        cafe.scrollIntoView({ block: 'start' });
        html.style.scrollBehavior = was;
    }

    function wash() {
        if (washing) return;
        washing = true;
        armed = false;
        quietUntil = performance.now() + 300;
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
            jumpToCafe();
            setTimeout(function () {
                cover.classList.remove('wash-rise');
                cover.classList.add('wash-drain');
                setTimeout(function () { cover.remove(); washing = false; }, T.drain + 60);
            }, T.hold);
        }, T.rise);
    }

    // js/popups.js calls this when a room link is clicked; true means the wash is taking it to the café
    window.cafeWash = function () {
        if (washing) return true;
        if (!onStreet()) return false;
        wash();
        return true;
    };

    /* ---------- what starts it: from the very top, the page moves about 40px down, then the milk takes over.
       Works the same for a wheel, a trackpad, a finger, the keys or the scrollbar. ---------- */
    var ready = false;
    function check() {
        var y = scrollY;
        if (y <= 2) armed = true;
        else if (armed && !washing && y >= move() && onStreet()) wash();
    }
    setTimeout(function () { ready = true; check(); }, 600);   // not the browser putting the page back on reload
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
