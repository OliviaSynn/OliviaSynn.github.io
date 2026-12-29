// Milk-pour page transition, one continuous sequence across two pages:
//   1. the milk rises up the screen            (0.42s)
//   2. the little chick dashes in from the left (0.3s), then runs on the spot in the middle
//   3. the next page opens: its <head> paints the same milk and the same running chick from the
//      very first frame (html.pour-run in styles.css), so nothing blinks while it loads
//   4. the chick runs a moment longer, dashes off to the right (0.27s)
//   5. the milk pulls down and the page is there (0.52s)
// Heading to the music corner, the three dancing chicks ride the milk instead of the runner.
(function () {
    var html = document.documentElement;
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var me = document.querySelector('script[src*="js/transition.js"]');
    var root = me ? me.src.replace(/js\/transition\.js.*$/, '') : '';
    var RUNNER = root + 'images/gifs/chicken-right.gif';
    var CHICKS = root + 'images/gifs/chicken-left.gif';

    var T = {
        rise: 420,      // matches .pour-screen.rise
        dashIn: 300,    // matches .dash-in
        runHere: 150,   // running in the middle before the page changes
        runThere: 250,  // running in the middle once the new page is ready
        dashOut: 270,   // matches .dash-out
        drain: 520      // matches .pour-screen.drain
    };

    function wave(amp, period) {
        var d = 'M0 40';
        for (var x = 0; x < 2880; x += period) {
            d += ' Q' + (x + period / 4) + ' ' + (40 - amp) + ' ' + (x + period / 2) + ' 40 T' + (x + period) + ' 40';
        }
        return d + ' V80 H0 Z';
    }

    function makeMilk(music) {
        var el = document.createElement('div');
        el.className = 'pour-screen';
        el.setAttribute('aria-hidden', 'true');
        el.innerHTML =
            '<svg class="milk-wave back" viewBox="0 0 2880 80" preserveAspectRatio="none"><path d="' + wave(22, 720) + '"/></svg>' +
            '<svg class="milk-wave" viewBox="0 0 2880 80" preserveAspectRatio="none"><path d="' + wave(16, 480) + '"/></svg>' +
            (music ? '<img class="pour-chicks" src="' + CHICKS + '" alt=""><p class="pour-note">To the music corner&hellip;</p>'
                   : '<img class="pour-runner" src="' + RUNNER + '" alt="">');
        document.body.appendChild(el);
        return el;
    }

    // Resolves once the image can be shown (or straight away if it can't be checked)
    function ready(img) {
        if (img.decode) return img.decode().catch(function () {});
        return Promise.resolve();
    }

    function uncover() { html.classList.remove('pouring-in', 'pour-run', 'pour-music'); }

    /* ---------- arriving: already covered by the <head>; take over, then drain ---------- */
    var arriving = sessionStorage.getItem('pour');
    sessionStorage.removeItem('pour');
    if (arriving && !still) {
        var music = arriving === 'music';
        var cover = makeMilk(music);
        cover.classList.add('full');
        var drain = function () {
            cover.classList.remove('full');
            cover.classList.add('drain');
            setTimeout(function () { cover.remove(); }, T.drain + 100);
        };
        // Swap the head's painted cover for the real one only once its image is decoded
        ready(cover.querySelector('img')).then(function () {
            uncover();
            if (music) {
                setTimeout(drain, 480);
            } else {
                var runner = cover.querySelector('.pour-runner');
                setTimeout(function () {
                    runner.classList.add('dash-out');
                    setTimeout(drain, T.dashOut);
                }, T.runThere);
            }
        });
    } else {
        uncover();
    }

    if (still) return;

    // Have both GIFs ready before anyone clicks
    [RUNNER, CHICKS].forEach(function (src) { var i = new Image(); i.src = src; });

    /* ---------- leaving: rise, dash in, run, go ---------- */
    var leaving = false;
    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href]');
        if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (a.target && a.target !== '_self') return;
        if (a.hasAttribute('download')) return;
        var url = new URL(a.href, location.href);
        if (url.origin !== location.origin) return;               // other websites: no milk
        if (url.pathname === location.pathname) return;           // same page (e.g. #starters): just scroll
        if (!/\.html$|\/$/.test(url.pathname)) return;            // files like PDFs or images
        e.preventDefault();
        if (leaving) return;                                      // a second click mid-pour changes nothing
        leaving = true;
        var music = /music-store\.html$/.test(url.pathname);
        sessionStorage.setItem('pour', music ? 'music' : 'run');
        var milk = makeMilk(music);
        void milk.offsetWidth;
        milk.classList.add('rise');
        var go = function () { location.href = url.href; };
        if (music) {
            setTimeout(go, T.rise + 260);
            return;
        }
        var runner = milk.querySelector('.pour-runner');
        setTimeout(function () {                                  // milk is fully up
            runner.classList.add('dash-in');
            setTimeout(go, T.dashIn + T.runHere);                 // in the middle, running, then away
        }, T.rise);
    });

    // Coming back with the browser's back button can restore a page still covered in milk
    window.addEventListener('pageshow', function (e) {
        if (e.persisted) {
            leaving = false;
            uncover();
            document.querySelectorAll('.pour-screen').forEach(function (m) { m.remove(); });
        }
    });
})();
