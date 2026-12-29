// Home page: the milk wave on the street café, and the wash between the street and the café.
// The page has two places: the street (the hero) and the café (the painted counter under the bar).
// Scroll down on the street and, once it has moved a little, the milk rises from the wave until it covers the
// whole screen; under the milk the page jumps to the café, then the milk drains away and the counter and the
// open room are there.
// Scroll up past the counter and, once the street starts to show, the milk pours down from the top the
// other way and takes you back out.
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

    var T = { rise: 450, hold: 140, drain: 550 };   // match .pour-screen.wash-rise / .wash-drain in styles.css
    var washing = false;
    var quietUntil = 0;                             // swallows the tail of a trackpad flick once the wash is over
    var NEAR = 4;                                   // px of give either side of "the counter is right under the bar"
    function move() { return Math.min(40, innerHeight * 0.05); }    // how far the page moves by itself before the milk comes (less than one wheel click)

    function head() { return parseFloat(getComputedStyle(html).getPropertyValue('--head')) || 0; }
    function cafeTop() { return cafe.getBoundingClientRect().top - head(); }   // 0: the counter is right under the bar
    function onStreet() { return cafeTop() > NEAR; }                            // the café hasn't reached the bar yet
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
        fromCafe = false;
        quietUntil = performance.now() + 300;
        var cover = document.createElement('div');
        // into the café the milk rises from the bottom; back out to the street it pours down from the top
        cover.className = 'pour-screen wash' + (toCafe ? '' : ' from-top');
        cover.setAttribute('aria-hidden', 'true');
        cover.innerHTML = milk.innerHTML;           // the same two waves as the hero
        if (toCafe) {                               // start exactly where the hero's milk is, so it's that wave that swells up
            var top = milk.getBoundingClientRect().top;
            cover.style.transform = 'translateY(' + (top > 0 && top < innerHeight ? top : innerHeight + 160) + 'px)';
        }
        document.body.appendChild(cover);
        void cover.offsetWidth;
        cover.style.transform = '';
        cover.classList.add('wash-rise');
        setTimeout(function () {                    // the screen is all milk
            jump(toCafe);
            lastY = streetTop = scrollY;
            setTimeout(function () {
                cover.classList.remove('wash-rise');
                cover.classList.add('wash-drain');
                setTimeout(function () {
                    cover.remove();
                    washing = false;
                    lastY = streetTop = scrollY;
                    fromCafe = !onStreet();
                }, T.drain + 60);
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

    /* ---------- what starts it: the page scrolls by itself for a moment, then the milk takes over.
       Down: once the street has moved about 40px. Up: once you've gone about 40px back past the counter.
       Works the same for a wheel, a trackpad, a finger, the keys or the scrollbar. ---------- */
    var lastY = scrollY, streetTop = scrollY, fromCafe = !onStreet(), ready = false;
    setTimeout(function () { ready = true; lastY = streetTop = scrollY; fromCafe = !onStreet(); }, 600);   // not the browser putting the page back on reload
    window.addEventListener('scroll', function () {
        var y = scrollY;
        if (ready && !washing) {
            if (!onStreet()) { fromCafe = true; streetTop = y; }
            else {
                streetTop = Math.min(streetTop, y);
                if (y > lastY && y - streetTop >= move()) wash(true);                        // going down the street
                else if (y < lastY && fromCafe && cafeTop() >= move()) wash(false);          // back out past the counter
            }
        }
        lastY = y;
    }, { passive: true });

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
