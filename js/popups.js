// "Read more" pop-ups in About: each link opens the matching <template> in a pop-up.
// The pop-up closes with the x, Esc or a click outside it. "Off the menu" is a true / false quiz.
(function () {
    const ITEMS = {
        'my-story':  { name: 'My Story', icon: 'fa-book-open' },
        'education': { name: 'Education', icon: 'fa-graduation-cap' },
        'interests': { name: 'Interests', icon: 'fa-music' },
        'fun-facts': { name: 'Off the menu', icon: 'fa-star' }
    };

    let modal = null, opener = null;
    function closeModal() {
        if (!modal) return;
        const old = modal;
        modal = null;
        old.classList.add('closing');
        setTimeout(() => old.remove(), 280);
        document.body.classList.remove('no-scroll');
        if (opener) opener.focus({ preventScroll: true });
    }

    function quiz(box) {
        box.addEventListener('click', e => {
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
            q.querySelector('.reveal').innerHTML = '<b>' + (right ? 'Correct! ' : 'Nope! ') + 'It\'s ' + q.dataset.answer.toUpperCase() + '.</b> ' + q.querySelector('template').innerHTML;
            const total = box.querySelectorAll('.q').length;
            const got = box.querySelectorAll('.q.right').length;
            box.querySelector('.score b').textContent = got;
            if (box.querySelectorAll('.q.answered').length === total) {
                const d = box.querySelector('.quiz-done');
                d.hidden = false;
                d.textContent = got === total ? 'Perfect score! You know me too well.' : got >= 3 ? 'Nice one! Now you know me a little better.' : 'Plot twist: I am full of surprises.';
            }
        });
    }

    function openItem(slug, from) {
        const it = ITEMS[slug];
        const tpl = document.getElementById('tpl-' + slug);
        if (!it || !tpl) return;
        if (modal) modal.remove();
        opener = from || null;
        modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML =
            '<div class="modal" role="dialog" aria-modal="true" aria-label="' + it.name + '">' +
            '<div class="modal-head"><h2><i class="fas ' + it.icon + '"></i>' + it.name + '</h2>' +
            '<button class="modal-x" type="button" aria-label="Close">&times;</button></div>' +
            '<div class="modal-body">' + tpl.innerHTML + '</div></div>';
        document.body.appendChild(modal);
        document.body.classList.add('no-scroll');
        modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
        const x = modal.querySelector('.modal-x');
        x.addEventListener('click', closeModal);
        x.focus({ preventScroll: true });
        const q = modal.querySelector('.quiz');
        if (q) quiz(q);
    }

    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
    document.querySelectorAll('[data-item-link]').forEach(a => a.addEventListener('click', e => {
        e.preventDefault();
        openItem(a.dataset.itemLink, a);
    }));
})();
