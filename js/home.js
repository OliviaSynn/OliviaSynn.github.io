// Home page: milk rises over the street café as you scroll into the shop,
// and the dancing chicks hop in to point the way to the kitchen.
(function () {
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- milk wave over the hero ---------- */
    var hero = document.querySelector('.hero-scene');
    var milk = document.getElementById('milk');
    if (hero && milk) {
        function rise() {
            var r = hero.getBoundingClientRect();
            // 0 with the hero fully in view, 1 once it has scrolled away
            var p = Math.min(1, Math.max(0, -r.top / r.height));
            // a little foam at the bottom to start, then the milk climbs as you scroll
            var covered = 0.06 + 0.6 * p;
            milk.style.transform = 'translateY(' + ((1 - covered) * 100) + '%)';
        }
        window.addEventListener('scroll', rise, { passive: true });
        window.addEventListener('resize', rise);
        rise();
    }

    /* ---------- chicks hop in when they come into view ---------- */
    var guide = document.getElementById('chickGuide');
    if (guide) {
        if (still) {
            guide.classList.add('in');
        } else {
            // they hop in once the sign is well inside the screen, then stay
            var check = function () {
                if (guide.getBoundingClientRect().top < window.innerHeight * 0.75) {
                    guide.classList.add('in');
                    window.removeEventListener('scroll', check);
                }
            };
            window.addEventListener('scroll', check, { passive: true });
            check();
        }
    }
})();
