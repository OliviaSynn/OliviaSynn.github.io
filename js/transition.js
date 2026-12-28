// Milk-pour page transition: clicking through to another page of the site pours milk up the screen,
// then the next page opens under the milk and it drains away. Once the milk is up, the little chick
// dashes in from the left and runs on the spot in the middle while the page loads; on the new page it
// dashes off to the right and the milk drains. Heading to the music corner, the three dancing chicks
// ride the milk instead. The <head> of each page adds "pouring-in" early so there's no flash.
(function () {
    var html = document.documentElement;
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var me = document.querySelector('script[src*="js/transition.js"]');
    var root = me ? me.src.replace(/js\/transition\.js.*$/, '') : '';

    function wave(amp, period) {
        var d = 'M0 40';
        for (var x = 0; x < 2880; x += period) {
            d += ' Q' + (x + period / 4) + ' ' + (40 - amp) + ' ' + (x + period / 2) + ' 40 T' + (x + period) + ' 40';
        }
        return d + ' V80 H0 Z';
    }

    function makeMilk(withChicks) {
        var el = document.createElement('div');
        el.className = 'pour-screen';
        el.setAttribute('aria-hidden', 'true');
        el.innerHTML =
            '<svg class="milk-wave back" viewBox="0 0 2880 80" preserveAspectRatio="none"><path d="' + wave(22, 720) + '"/></svg>' +
            '<svg class="milk-wave" viewBox="0 0 2880 80" preserveAspectRatio="none"><path d="' + wave(16, 480) + '"/></svg>' +
            (withChicks ? '<img class="pour-chicks" src="' + root + 'images/gifs/chicken-left.gif" alt="">' +
                          '<p class="pour-note">To the music corner&hellip;</p>'
                        : '<img class="pour-runner" src="' + root + 'images/gifs/chicken-right.gif" alt="">');
        document.body.appendChild(el);
        return el;
    }

    /* ---------- arriving: start covered, then drain ---------- */
    var arriving = sessionStorage.getItem('pour');
    sessionStorage.removeItem('pour');
    if (arriving && !still) {
        var music = arriving === 'music';
        var cover = makeMilk(music);
        cover.classList.add('full');
        html.classList.remove('pouring-in');
        void cover.offsetWidth;
        var drain = function () {
            cover.classList.remove('full');
            cover.classList.add('drain');
            setTimeout(function () { cover.remove(); }, 900);
        };
        if (music) {
            setTimeout(drain, 650);
        } else {
            // keep running a moment, dash off to the right, then the milk pulls down
            var runner = cover.querySelector('.pour-runner');
            setTimeout(function () { runner.classList.add('dash-out'); }, 450);
            setTimeout(drain, 800);
        }
    } else {
        html.classList.remove('pouring-in');
    }

    /* ---------- leaving: pour, then go ---------- */
    if (still) return;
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
        var music = /music-store\.html$/.test(url.pathname);
        sessionStorage.setItem('pour', music ? 'music' : '1');
        var milk = makeMilk(music);
        void milk.offsetWidth;
        milk.classList.add('rise');
        if (music) {
            setTimeout(function () { location.href = url.href; }, 900);
        } else {
            // the milk is up; the chick dashes in from the left, runs a moment, and the next page loads
            var runner = milk.querySelector('.pour-runner');
            setTimeout(function () { runner.classList.add('dash-in'); }, 480);
            setTimeout(function () { location.href = url.href; }, 1100);
        }
    });

    // Coming back with the browser's back button can restore a page still covered in milk
    window.addEventListener('pageshow', function (e) {
        if (e.persisted) document.querySelectorAll('.pour-screen').forEach(function (m) { m.remove(); });
    });
})();
