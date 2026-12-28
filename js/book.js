// The menu booklet on the counter: the cover opens, and the tabs turn to each spread.
// Wide screens show two pages at a time; phones show one page at a time.
(function () {
    var book = document.getElementById('book');
    if (!book) return;
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var narrow = window.matchMedia('(max-width: 700px)');
    var tabs = book.querySelectorAll('.book-tabs [data-view]');
    var ORDER = ['cover', 'starters', 'mains', 'specials'];
    var SPREAD = { starters: 'menu', mains: 'menu', specials: 'specials' };
    var turning = false;

    function show(view) {
        book.dataset.view = view;
        tabs.forEach(function (t) {
            var v = t.dataset.view;
            var on = narrow.matches ? v === view : (v !== 'mains' && SPREAD[v] === SPREAD[view]);
            t.setAttribute('aria-selected', on ? 'true' : 'false');
        });
    }

    function go(view) {
        var from = book.dataset.view;
        if (turning || view === from || !SPREAD[view]) return;
        // Opening the cover, or moving between the two pages of one spread: CSS does the rest
        if (from === 'cover' || still || (!narrow.matches && SPREAD[from] === SPREAD[view])) {
            show(view);
            return;
        }
        // Otherwise a sheet of paper sweeps across, and the new page is under it when it lands
        var sheet = document.createElement('div');
        sheet.className = 'turn' + (ORDER.indexOf(view) < ORDER.indexOf(from) ? ' back' : '');
        book.appendChild(sheet);
        turning = true;
        setTimeout(function () { show(view); }, 300);
        setTimeout(function () { sheet.remove(); turning = false; }, 650);
    }

    book.querySelector('.book-cover').addEventListener('click', function () { go('starters'); });
    tabs.forEach(function (t) {
        t.addEventListener('click', function () { go(t.dataset.view); });
    });
    narrow.addEventListener('change', function () { show(book.dataset.view); });

    // Nav links (#starters, #mains, #specials, #menu): open the right page and bring the counter into view
    function fromLink(id, smooth) {
        if (id === 'menu') id = 'starters';
        if (!SPREAD[id]) return false;
        if (book.dataset.view === 'cover') show(id); else go(id);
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

    // Arriving with #mains in the address, or from the basket with ?open=education
    if (!fromLink(location.hash.slice(1), false) && new URLSearchParams(location.search).get('open')) show('starters');
    show(book.dataset.view);
})();
