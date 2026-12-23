// Order flow: opening a starter adds it to the order. Once all four are in the
// cart, "Place order" opens the receipt, which links to the order history.
(function () {
    // Works from the home page and from /pages/ (finds the site root from this script's own URL)
    const ROOT = new URL('../', document.currentScript.src).href;

    const ITEMS = {
        'my-story':  { name: 'My Story',  file: 'pages/my-story.html',  mins: 2, icon: 'fa-book-open',      blurb: "Where I'm from and how I got here" },
        'education': { name: 'Education', file: 'pages/education.html', mins: 2, icon: 'fa-graduation-cap', blurb: 'BSc Cybersecurity at UWA, with a side of Python' },
        'interests': { name: 'Interests', file: 'pages/interests.html', mins: 1, icon: 'fa-heart',          blurb: 'Piano, vocals, teaching and good food' },
        'fun-facts': { name: 'Fun Facts', file: 'pages/fun-facts.html', mins: 1, icon: 'fa-star',           blurb: 'Little things about me. Allergen: bad puns' }
    };
    const SLUGS = Object.keys(ITEMS);
    const KEY = 'order';

    const getOrder = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
    const saveOrder = list => localStorage.setItem(KEY, JSON.stringify(list));
    const isComplete = () => SLUGS.every(s => getOrder().includes(s));

    // Visiting a starter's page adds it to the order
    let newlyAdded = null;
    const here = document.body.dataset.item;
    if (here && ITEMS[here]) {
        const list = getOrder();
        if (!list.includes(here)) { list.push(here); saveOrder(list); newlyAdded = here; }
    }

    window.Cart = { ITEMS, SLUGS, ROOT, getOrder, isComplete, reset: () => localStorage.removeItem(KEY) };

    /* ---------- cart button + drawer ---------- */
    const overlay = document.createElement('div');
    overlay.className = 'cart-overlay';
    const drawer = document.createElement('aside');
    drawer.className = 'cart-drawer';
    drawer.setAttribute('aria-label', 'Your order');
    document.body.append(overlay, drawer);

    function renderDrawer() {
        const order = getOrder();
        const done = isComplete();
        drawer.innerHTML =
            '<div class="cart-head"><h3><i class="fas fa-shopping-basket"></i> Your order</h3>' +
            '<button class="cart-close" aria-label="Close">&times;</button></div>' +
            '<ul class="cart-list">' + SLUGS.map(s => {
                const it = ITEMS[s], on = order.includes(s);
                return '<li class="' + (on ? 'on' : 'off') + '"><i class="fas ' + (on ? 'fa-circle-check' : 'fa-circle') + '"></i>' +
                    '<a href="' + ROOT + it.file + '">' + it.name + '</a>' +
                    '<small>' + (on ? it.mins + ' min read' : 'not ordered yet') + '</small></li>';
            }).join('') + '</ul>' +
            '<p class="cart-note">' + (done ? 'Everything is on your tray. Ready when you are!'
                : 'Order all four starters to place your order (' + order.length + '/' + SLUGS.length + ').') + '</p>' +
            '<a class="place-order' + (done ? '' : ' disabled') + '" href="' + (done ? ROOT + 'pages/order.html' : '#') + '">Place order</a>' +
            '<a class="cart-history" href="' + ROOT + 'pages/order-history.html">Or peek at the order history</a>';
        drawer.querySelector('.cart-close').addEventListener('click', closeDrawer);
        const po = drawer.querySelector('.place-order');
        po.addEventListener('click', e => { if (!isComplete()) e.preventDefault(); });
    }
    const openDrawer = () => { renderDrawer(); drawer.classList.add('open'); overlay.classList.add('open'); };
    const closeDrawer = () => { drawer.classList.remove('open'); overlay.classList.remove('open'); };
    overlay.addEventListener('click', closeDrawer);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });

    const btn = document.getElementById('cartBtn');
    const count = document.getElementById('cartCount');
    function updateBadge() { if (count) count.textContent = getOrder().length; }
    if (btn) btn.addEventListener('click', openDrawer);
    updateBadge();

    /* ---------- little toast when something is added ---------- */
    function toast(msg) {
        const t = document.createElement('div');
        t.className = 'toast';
        t.textContent = msg;
        document.body.appendChild(t);
        requestAnimationFrame(() => t.classList.add('show'));
        setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, 3200);
    }
    if (newlyAdded) {
        if (btn) btn.classList.add('pulse');
        toast(isComplete()
            ? 'Order complete! Open your cart to place it.'
            : 'Added "' + ITEMS[newlyAdded].name + '" to your order (' + getOrder().length + '/' + SLUGS.length + ')');
    }

    /* ---------- home page: mark starters that are already ordered ---------- */
    document.querySelectorAll('[data-item-link]').forEach(a => {
        const on = getOrder().includes(a.dataset.itemLink);
        const price = a.querySelector('.price');
        if (price) price.textContent = on ? '\u2713 ordered' : '+ add';
        a.classList.toggle('ordered', on);
    });

    /* ---------- detail pages: add-ons so you don't have to go back home ---------- */
    const addons = document.getElementById('addons');
    if (addons) {
        const order = getOrder();
        const others = SLUGS.filter(s => s !== here);
        addons.innerHTML =
            '<h2>Add-ons <em>others also ordered</em></h2>' +
            '<div class="addon-grid">' + others.map(s => {
                const it = ITEMS[s], on = order.includes(s);
                return '<a class="addon' + (on ? ' ordered' : '') + '" href="' + ROOT + it.file + '">' +
                    '<i class="fas ' + it.icon + '"></i><strong>' + it.name + '</strong>' +
                    '<span>' + it.blurb + '</span><b>' + (on ? '\u2713 in your order' : '+ add to order') + '</b></a>';
            }).join('') + '</div>' +
            (isComplete()
                ? '<a class="place-order big" href="' + ROOT + 'pages/order.html">Place order <i class="fas fa-arrow-right"></i></a>'
                : '<p class="addon-note">' + (SLUGS.length - order.length) + ' more to go before you can place your order.</p>');
    }

    /* ---------- receipt page ---------- */
    const receipt = document.getElementById('receipt');
    if (receipt) {
        const order = SLUGS.filter(s => getOrder().includes(s));
        if (!isComplete()) {
            const missing = SLUGS.filter(s => !order.includes(s));
            receipt.innerHTML = '<div class="receipt-body"><p class="center">Your tray isn\'t full yet.</p>' +
                '<p>Still on the menu:</p>' + missing.map(s => '<p>&bull; <a href="' + ROOT + ITEMS[s].file + '">' + ITEMS[s].name + '</a></p>').join('') + '</div>';
        } else {
            const total = order.reduce((n, s) => n + ITEMS[s].mins, 0);
            receipt.innerHTML =
                '<div class="receipt-window"><div class="receipt-bar"><span>Order - Notepad</span><span>&#8211; &#9633; &times;</span></div>' +
                '<div class="receipt-menu">File&nbsp;&nbsp;Edit&nbsp;&nbsp;Format&nbsp;&nbsp;View&nbsp;&nbsp;Help</div>' +
                '<div class="receipt-body">' +
                '<p class="center">Olivia\'s Chicken Caf\u00e9 :D</p><p class="stars"></p>' +
                '<p class="center">Order Summary</p><p class="stars"></p>' +
                '<table><thead><tr><th>Bil</th><th>Item(s)</th><th>Quantity</th><th>Read (min)</th></tr></thead><tbody>' +
                order.map((s, i) => '<tr><td>' + (i + 1) + '.</td><td>' + ITEMS[s].name + '</td><td>1</td><td>' + ITEMS[s].mins + '</td></tr>').join('') +
                '</tbody></table>' +
                '<dl class="totals"><dt>Total Items</dt><dd>' + order.length + '</dd>' +
                '<dt>Total Reading</dt><dd>' + total + ' min</dd>' +
                '<dt>Total Payment</dt><dd>1 attention span</dd>' +
                '<dt>Total Change</dt><dd>1 smile :)</dd></dl>' +
                '<p>Thank you for your order.</p><p>Sincerely from us<br>Olivia\'s Chicken Caf\u00e9 :D</p>' +
                '</div></div>' +
                '<div class="receipt-actions"><a class="place-order big" href="order-history.html">Check order history <i class="fas fa-arrow-right"></i></a>' +
                '<a class="cart-history" href="../index.html">Back to the menu</a></div>';
            receipt.querySelectorAll('.stars').forEach(p => p.textContent = '*'.repeat(60));
        }
    }
})();
