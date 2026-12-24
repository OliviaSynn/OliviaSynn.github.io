// Order flow:
//  - Clicking a starter on the menu opens a pop-up with the details. "Add to cart" adds it, closes the pop-up and shows a toast.
//  - The pop-up closes with the x, Esc or a click outside it.
//  - A refresh (or a brand new visit) starts a fresh order.
//  - "Place order" only works once all four starters are in the order. It opens the receipt,
//    which links to the order history. Anyone who skips ordering can still
//    "see my work history (past orders)" (the order history).
(function () {
    // Works from the home page and from /pages/ (finds the site root from this script's own URL)
    const ROOT = new URL('../', document.currentScript.src).href;

    // Start fresh on a refresh or a new visit (moving between pages keeps the order)
    try {
        const nav = performance.getEntriesByType('navigation')[0];
        if ((nav && nav.type === 'reload') || !sessionStorage.getItem('visited')) {
            localStorage.removeItem('order');
            localStorage.removeItem('placed');
        }
        sessionStorage.setItem('visited', '1');
    } catch (e) {}

    const ITEMS = {
        'my-story':  { name: 'My Story',  mins: 2, icon: 'fa-book-open' },
        'education': { name: 'Education', mins: 2, icon: 'fa-graduation-cap' },
        'interests': { name: 'Interests', mins: 1, icon: 'fa-heart' },
        'fun-facts': { name: 'Fun Facts', mins: 1, icon: 'fa-star' }
    };
    const SLUGS = Object.keys(ITEMS);
    const KEY = 'order';

    const getOrder = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
    const saveOrder = list => localStorage.setItem(KEY, JSON.stringify(list));
    const isComplete = () => SLUGS.every(s => getOrder().includes(s));
    const onHome = !!document.querySelector('[data-item-link]');

    function addToOrder(slug) {
        const list = getOrder();
        if (list.includes(slug)) return false;
        list.push(slug);
        saveOrder(list);
        return true;
    }

    /* ---------- cart button + badge ---------- */
    const btn = document.getElementById('cartBtn');
    const count = document.getElementById('cartCount');
    const placed = () => localStorage.getItem('placed') === '1';
    function refresh() {
        if (count) count.textContent = getOrder().length;
        if (btn) btn.classList.toggle('shake', isComplete() && !placed());
        document.querySelectorAll('[data-item-link]').forEach(a => {
            const on = getOrder().includes(a.dataset.itemLink);
            const price = a.querySelector('.price');
            if (price) price.textContent = on ? '\u2713 in cart' : 'view';
            a.classList.toggle('ordered', on);
        });
    }

    /* ---------- cart drawer ---------- */
    const overlay = document.createElement('div');
    overlay.className = 'cart-overlay';
    const drawer = document.createElement('aside');
    drawer.className = 'cart-drawer';
    drawer.setAttribute('aria-label', 'Your order');
    document.body.append(overlay, drawer);

    function renderDrawer() {
        const order = getOrder();
        const done = isComplete();
        let note;
        if (done) note = 'Everything is on your tray. Ready when you are!';
        else if (order.length === 0) note = 'Your basket is empty. Add a starter from the menu, or see my work history (past orders).';
        else note = 'Order all four starters to place your order (' + order.length + '/' + SLUGS.length + ').';
        drawer.innerHTML =
            '<div class="cart-head"><h3><i class="fas fa-shopping-basket"></i> Your order</h3>' +
            '<button class="cart-close" aria-label="Close">&times;</button></div>' +
            '<ul class="cart-list">' + SLUGS.map(s => {
                const it = ITEMS[s], on = order.includes(s);
                return '<li class="' + (on ? 'on' : 'off') + '"><i class="fas ' + (on ? 'fa-circle-check' : 'fa-circle') + '"></i>' +
                    '<a href="' + ROOT + 'index.html?open=' + s + '" data-open="' + s + '">' + it.name + '</a>' +
                    '<small>' + (on ? it.mins + ' min read' : 'not ordered yet') + '</small></li>';
            }).join('') + '</ul>' +
            '<p class="cart-note">' + note + '</p>' +
            '<a class="place-order' + (done ? '' : ' disabled') + '" href="' + (done ? ROOT + 'pages/order.html' : '#') + '"' +
            (done ? '' : ' aria-disabled="true"') + '>Place order</a>' +
            '<a class="cart-history" href="' + ROOT + 'pages/order-history.html"><i class="fas fa-clock-rotate-left"></i> See my work history (past orders)</a>';
        drawer.querySelector('.cart-close').addEventListener('click', closeDrawer);
        drawer.querySelector('.place-order').addEventListener('click', e => { if (!isComplete()) e.preventDefault(); });
        drawer.querySelectorAll('[data-open]').forEach(a => a.addEventListener('click', e => {
            if (onHome) { e.preventDefault(); closeDrawer(); openItem(a.dataset.open); }
        }));
    }
    const openDrawer = () => { renderDrawer(); drawer.classList.add('open'); overlay.classList.add('open'); if (btn) btn.classList.remove('shake'); };
    const closeDrawer = () => { drawer.classList.remove('open'); overlay.classList.remove('open'); };
    overlay.addEventListener('click', closeDrawer);
    if (btn) btn.addEventListener('click', openDrawer);

    /* ---------- pop-up (home page) ---------- */
    let modal = null;
    function closeModal() {
        if (modal) {
            const old = modal;
            modal = null;
            old.classList.add('closing');
            setTimeout(() => old.remove(), 280);
        }
        document.body.classList.remove('no-scroll');
    }

    /* little "Added to cart!" message */
    let toastEl = null, toastTimer = null;
    function toast(text) {
        if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; document.body.appendChild(toastEl); }
        toastEl.innerHTML = '<i class="fas fa-circle-check"></i> ' + text;
        void toastEl.offsetWidth;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1800);
    }

    /* Order complete: white veil, shaking basket, "tap the basket to check out" */
    let veil = null;
    function closeVeil() { if (veil) { veil.remove(); veil = null; } }
    function showCheckoutPrompt() {
        if (!btn) return;
        closeVeil();
        const r = btn.getBoundingClientRect();
        veil = document.createElement('div');
        veil.className = 'checkout-veil';
        veil.innerHTML =
            '<button class="cart-btn clone shake" aria-label="Check out" style="top:' + r.top + 'px;left:' + r.left + 'px;width:' + r.width + 'px;height:' + r.height + 'px">' +
            '<i class="fas fa-shopping-basket"></i><span>' + getOrder().length + '</span></button>' +
            '<div class="checkout-msg" style="top:' + (r.bottom + 18) + 'px;right:' + Math.max(12, window.innerWidth - r.right - 4) + 'px">' +
            '<h2>Order up!</h2><p>You\'ve tasted the whole starters menu.<br>Tap the basket to check out.</p>' +
            '<small>or tap anywhere to close</small></div>';
        document.body.appendChild(veil);
        veil.addEventListener('click', e => {
            const toBasket = e.target.closest('.clone');
            closeVeil();
            if (toBasket) openDrawer();
        });
    }

    function openItem(slug) {
        const it = ITEMS[slug];
        const tpl = document.getElementById('tpl-' + slug);
        if (!it || !tpl) return;
        if (modal) { modal.remove(); modal = null; }
        const inCart = getOrder().includes(slug);
        modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML =
            '<div class="modal" role="dialog" aria-modal="true" aria-label="' + it.name + '">' +
            '<div class="modal-head"><h2><i class="fas ' + it.icon + '"></i>' + it.name + '</h2>' +
            '<button class="modal-x" type="button" aria-label="Close">&times;</button></div>' +
            '<div class="modal-body">' + tpl.innerHTML + '</div>' +
            '<div class="modal-foot"><span class="progress">' + getOrder().length + ' of ' + SLUGS.length + ' in your cart</span>' +
            (inCart ? '<span class="in-cart"><i class="fas fa-circle-check"></i> Already in your cart</span>'
                    : '<button class="add-cart" type="button"><i class="fas fa-basket-shopping"></i> Add to cart</button>') +
            '</div></div>';
        document.body.appendChild(modal);
        document.body.classList.add('no-scroll');
        modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
        modal.querySelector('.modal-x').addEventListener('click', closeModal);
        // true / false quiz (Fun Facts)
        const quiz = modal.querySelector('.quiz');
        if (quiz) quiz.addEventListener('click', e => {
            const b = e.target.closest('.tf button');
            if (!b) return;
            const q = b.closest('.q');
            if (q.classList.contains('answered')) return;
            const right = b.dataset.a === q.dataset.answer;
            q.classList.add('answered', right ? 'right' : 'wrong');
            q.querySelectorAll('.tf button').forEach(x => {
                x.disabled = true;
                if (x.dataset.a === q.dataset.answer) x.classList.add('correct');
            });
            const r = q.querySelector('.reveal');
            r.innerHTML = '<b>' + (right ? 'Correct! ' : 'Nope! ') + 'It\'s ' + q.dataset.answer.toUpperCase() + '.</b> ' + q.querySelector('template').innerHTML;
            const total = quiz.querySelectorAll('.q').length;
            const got = quiz.querySelectorAll('.q.right').length;
            quiz.querySelector('.score b').textContent = got;
            if (quiz.querySelectorAll('.q.answered').length === total) {
                const d = quiz.querySelector('.quiz-done');
                d.hidden = false;
                d.textContent = got === total ? 'Perfect score! You know me too well.' : got >= 3 ? 'Nice one! Now you know me a little better.' : 'Plot twist: I am full of surprises.';
            }
        });
        const add = modal.querySelector('.add-cart');
        if (add) {
            add.focus();
            add.addEventListener('click', () => {
                addToOrder(slug);
                refresh();
                closeModal();
                if (btn) { btn.classList.remove('pulse'); void btn.offsetWidth; btn.classList.add('pulse'); }
                if (isComplete()) setTimeout(showCheckoutPrompt, 350);   // last one: white screen + shaking basket
                else setTimeout(() => toast('Added to cart!'), 200);
            });
        }
    }

    document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeVeil(); closeModal(); closeDrawer(); } });

    document.querySelectorAll('[data-item-link]').forEach(a => a.addEventListener('click', e => {
        e.preventDefault();
        openItem(a.dataset.itemLink);
    }));

    refresh();
    // Coming from the cart or the receipt on another page: index.html?open=education
    const wanted = new URLSearchParams(location.search).get('open');
    if (onHome && wanted && ITEMS[wanted]) openItem(wanted);

    /* ---------- receipt page ---------- */
    const receipt = document.getElementById('receipt');
    if (receipt) {
        const order = SLUGS.filter(s => getOrder().includes(s));
        if (!isComplete()) {
            const missing = SLUGS.filter(s => !order.includes(s));
            receipt.innerHTML = '<div class="receipt-window"><div class="receipt-body"><p class="center">Your tray isn\'t full yet.</p>' +
                '<p>Still on the menu:</p>' +
                missing.map(s => '<p>&bull; <a href="' + ROOT + 'index.html?open=' + s + '">' + ITEMS[s].name + '</a></p>').join('') +
                '<p>Or <a href="order-history.html">see my work history (past orders)</a>.</p></div></div>';
        } else {
            localStorage.setItem('placed', '1');
            const total = order.reduce((n, s) => n + ITEMS[s].mins, 0);
            receipt.innerHTML =
                '<div class="receipt-window"><div class="receipt-bar"><span>Order - Notepad</span><span>&#8211; &#9633; &times;</span></div>' +
                '<div class="receipt-menu">File&nbsp;&nbsp;Edit&nbsp;&nbsp;Format&nbsp;&nbsp;View&nbsp;&nbsp;Help</div>' +
                '<div class="receipt-body">' +
                '<p class="center">Olivia\'s Coffeehouse :D</p><p class="stars"></p>' +
                '<p class="center">Order Summary</p><p class="stars"></p>' +
                '<table><thead><tr><th>Bil</th><th>Item(s)</th><th>Quantity</th><th>Read (min)</th></tr></thead><tbody>' +
                order.map((s, i) => '<tr><td>' + (i + 1) + '.</td><td>' + ITEMS[s].name + '</td><td>1</td><td>' + ITEMS[s].mins + '</td></tr>').join('') +
                '</tbody></table>' +
                '<dl class="totals"><dt>Total Items</dt><dd>' + order.length + '</dd>' +
                '<dt>Total Reading</dt><dd>' + total + ' min</dd>' +
                '<dt>Total Payment</dt><dd>1 attention span</dd>' +
                '<dt>Total Change</dt><dd>1 smile :)</dd></dl>' +
                '<p>Thank you for your order.</p><p>Sincerely from us<br>Olivia\'s Coffeehouse :D</p>' +
                '</div></div>' +
                '<div class="receipt-actions"><p class="next-hint">Your order is ready. Want to see who\'s been cooking?</p><a class="place-order big" href="order-history.html">Now see where I\'ve worked <i class="fas fa-arrow-right"></i></a>' +
                '<a class="cart-history" href="../index.html">Back to the menu</a>' +
                '<a class="cart-history" href="../index.html#find-us"><i class="fas fa-bag-shopping"></i> Takeaway: connect with me</a></div>';
            receipt.querySelectorAll('.stars').forEach(p => p.textContent = '*'.repeat(60));
        }
    }
})();
