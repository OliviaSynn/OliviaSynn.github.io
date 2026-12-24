// Order history: hovering (or focusing / tapping) a step shows its details in the side panel.
(function () {
    const steps = document.querySelectorAll('.step');
    const panel = document.getElementById('trackPanel');
    if (!steps.length || !panel) return;
    const def = panel.querySelector('.panel-default');
    const live = panel.querySelector('.panel-live');
    const icons = { done: 'fa-check', now: 'fa-bolt', next: 'fa-hourglass-half' };
    let current = null;

    function show(step) {
        if (current === step) return;
        steps.forEach(s => s.classList.toggle('active', s === step));
        current = step;
        const kind = step.classList.contains('now') ? 'now' : step.classList.contains('next') ? 'next' : 'done';
        live.innerHTML =
            '<div class="p-head"><span class="p-icon ' + kind + '"><i class="fas ' + icons[kind] + '"></i></span>' +
            '<div><h2>' + step.querySelector('h3').innerHTML + '</h2><small>' + step.querySelector('.when').textContent + '</small></div>' +
            '<span class="badge-s ' + kind + '">' + step.dataset.badge + '</span></div>' +
            step.querySelector('.detail').innerHTML;
        def.hidden = true;
        live.hidden = false;
        live.classList.remove('swap'); void live.offsetWidth; live.classList.add('swap');
    }
    function reset() {
        steps.forEach(s => s.classList.remove('active'));
        current = null; live.hidden = true; def.hidden = false;
    }

    const small = () => window.matchMedia('(max-width: 900px)').matches;
    steps.forEach(step => {
        step.addEventListener('mouseenter', () => { if (!small()) show(step); });
        step.addEventListener('focus', () => { if (!small()) show(step); });
        step.addEventListener('click', () => {
            if (small()) { const open = step.classList.toggle('open'); steps.forEach(s => { if (s !== step) s.classList.remove('open'); }); if (!open) step.blur(); }
            else show(step);
        });
    });
    document.querySelector('.steps').addEventListener('mouseleave', () => { if (!small() && document.activeElement.closest && !document.activeElement.closest('.step')) reset(); });
})();
