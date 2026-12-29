// Phone menu: on small screens the links fold into a "Menu" button that drops them down
// under the top bar. On wider screens the wrapper is invisible and the bar looks the same.
(function () {
    var bar = document.querySelector('.topbar');
    var nav = bar && bar.querySelector('nav');
    if (!nav) return;

    // --head: how far down the bar and its awning reach, so things that stick (the café's painted
    // counter) and links that jump to a section stop right underneath them
    var awning = bar.querySelector('.awning');
    function setHead() {
        var h = bar.offsetHeight + (awning ? awning.offsetHeight : 0);
        document.documentElement.style.setProperty('--head', h + 'px');
    }
    setHead();
    window.addEventListener('resize', setHead);

    var links = document.createElement('div');
    links.className = 'nav-links';
    links.id = 'navLinks';
    nav.querySelectorAll(':scope > a').forEach(function (a) { links.appendChild(a); });
    nav.insertBefore(links, nav.firstChild);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-toggle';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'navLinks');
    btn.innerHTML = '<i class="fas fa-bars"></i> Menu';
    nav.insertBefore(btn, links.nextSibling);

    function set(open) {
        bar.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', String(open));
        btn.innerHTML = open ? '<i class="fas fa-xmark"></i> Close' : '<i class="fas fa-bars"></i> Menu';
    }
    btn.addEventListener('click', function () { set(!bar.classList.contains('open')); });
    links.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    document.addEventListener('click', function (e) { if (!bar.contains(e.target)) set(false); });
})();
