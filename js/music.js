// Music room: tapping an instrument opens a pop-up built from <template id="tpl-NAME">.
(function () {
    let modal = null;
    function close() {
        if (!modal) return;
        const old = modal; modal = null;
        old.classList.add('closing');
        setTimeout(() => old.remove(), 280);
        document.body.classList.remove('no-scroll');
    }
    function open(slug) {
        const tpl = document.getElementById('tpl-' + slug);
        if (!tpl) return;
        close();
        modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML =
            '<div class="modal" role="dialog" aria-modal="true" aria-label="' + tpl.dataset.title + '">' +
            '<div class="modal-head"><h2><span class="emoji-h">' + tpl.dataset.emoji + '</span>' + tpl.dataset.title + '</h2>' +
            '<button class="modal-x" type="button" aria-label="Close">&times;</button></div>' +
            '<div class="modal-body">' + tpl.innerHTML + '</div></div>';
        document.body.appendChild(modal);
        document.body.classList.add('no-scroll');
        modal.addEventListener('click', e => { if (e.target === modal) close(); });
        modal.querySelector('.modal-x').addEventListener('click', close);
    }
    document.querySelectorAll('[data-inst]').forEach(b => b.addEventListener('click', () => open(b.dataset.inst)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();
