// The menu standing on the counter. The front has Starters and Mains; turn it over for
// House specials. Phones show one page at a time, picked with the tabs along the top.
(function () {
    var book = document.getElementById('book');
    if (!book) return;
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var narrow = window.matchMedia('(max-width: 700px)');
    var tabs = book.querySelectorAll('.book-tabs [data-view]');
    var SIDE = { starters: 'menu', mains: 'menu', specials: 'specials' };
    var flipping = false;

    function show(view) {
        book.dataset.view = view;
        tabs.forEach(function (t) { t.setAttribute('aria-selected', t.dataset.view === view ? 'true' : 'false'); });
    }

    function go(view) {
        if (flipping || view === book.dataset.view || !SIDE[view]) return;
        if (still || narrow.matches || SIDE[view] === SIDE[book.dataset.view]) { show(view); return; }
        // Turn the menu card over: it spins edge-on, the other side comes round
        flipping = true;
        book.classList.add('flipping');
        setTimeout(function () { show(view); }, 300);
        setTimeout(function () { book.classList.remove('flipping'); flipping = false; }, 620);
    }

    book.querySelectorAll('.book-tabs [data-view], .turn-over').forEach(function (b) {
        b.addEventListener('click', function () { go(b.dataset.view); });
    });

    // Nav links (#starters, #mains, #specials, #menu): show the right side and bring the counter into view
    function fromLink(id, smooth) {
        if (id === 'menu') id = 'starters';
        if (!SIDE[id]) return false;
        go(id);
        document.getElementById('menu').scrollIntoView({ behavior: smooth && !still ? 'smooth' : 'auto' });
        return true;
    }
    document.addEventListener('click', function (e) {
        var a = e.target.closest('a[href^="#"]');
        if (!a || a.hasAttribute('data-item-link')) return;
        if (fromLink(a.getAttribute('href').slice(1), true)) {
            e.preventDefault();
            history.replaceState(null, '', a.getAttribute('href'));
        }
    });

    show(book.dataset.view);
    fromLink(location.hash.slice(1), false);
})();
