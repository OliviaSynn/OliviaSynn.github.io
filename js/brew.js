// The house brew: as each skills step scrolls into the middle of the screen,
// that layer pours into the glass. Scrolling back up drains it again.
(function () {
    var section = document.getElementById('brew');
    if (!section) return;

    var steps = section.querySelectorAll('.brew-step');
    var layers = section.querySelectorAll('.layer');
    var pour = document.getElementById('brewPour');
    var name = document.getElementById('brewName');
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var level = 0;
    var pourTimer;

    function setLevel(n) {
        if (n === level) return;
        var rising = n > level;
        level = n;

        layers.forEach(function (layer) {
            layer.classList.toggle('in', Number(layer.dataset.l) <= n);
        });
        steps.forEach(function (step) {
            step.classList.toggle('on', Number(step.dataset.step) === n);
            step.classList.toggle('done', Number(step.dataset.step) < n);
        });
        name.textContent = n ? steps[n - 1].dataset.name : 'an empty glass';

        // Pour stream in the colour of the new layer
        if (rising && !still) {
            var layer = layers[n - 1];
            pour.style.setProperty('--pc', getComputedStyle(layer).getPropertyValue('--c2'));
            pour.classList.remove('pouring');
            void pour.offsetWidth;
            pour.classList.add('pouring');
            clearTimeout(pourTimer);
            pourTimer = setTimeout(function () { pour.classList.remove('pouring'); }, 1100);
        }
    }

    if (still || !('IntersectionObserver' in window)) {
        section.classList.add('brew-still');
        setLevel(steps.length);
        return;
    }

    // Pin the glass just under the menu bar, whose height changes as it wraps
    var bar = document.querySelector('.topbar');
    function pinBelowBar() {
        if (bar) section.style.setProperty('--brew-top', bar.offsetHeight + 'px');
    }
    pinBelowBar();

    // A step counts as reached once its top passes the middle of the screen,
    // or, on phones where the glass sits above the text, just below the glass
    var stage = section.querySelector('.brew-stage');
    function update() {
        var mid = Math.max(window.innerHeight * 0.55, stage.getBoundingClientRect().bottom + 60);
        var n = 0;
        steps.forEach(function (step, i) {
            if (step.getBoundingClientRect().top < mid) n = i + 1;
        });
        setLevel(n);
    }

    // Only four elements to measure, so checking on every scroll event is cheap
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', function () { pinBelowBar(); update(); });
    update();
})();
