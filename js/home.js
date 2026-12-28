// Home page: milk rises over the street café as you scroll into the shop.
(function () {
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

})();
