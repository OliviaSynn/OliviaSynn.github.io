// Café extras: timeline arrows and the flavour name on the coffee cup in the top bar.
// Each part only runs if its elements exist on the current page.
const timeline = document.getElementById('timeline');
if (timeline) {
    document.getElementById('tlPrev').addEventListener('click', () => timeline.scrollBy({ left: -480, behavior: 'smooth' }));
    document.getElementById('tlNext').addEventListener('click', () => timeline.scrollBy({ left: 480, behavior: 'smooth' }));
}

const flavourLabel = document.getElementById('flavourLabel');
const cycleBtn = document.querySelector('[data-cycle]');
if (flavourLabel && cycleBtn) {
    const FLAVOURS = { green: 'Matcha', pink: 'Strawberry', pastel: 'Blueberry', blue: 'Midnight' };
    const showFlavour = () => { flavourLabel.textContent = FLAVOURS[document.documentElement.dataset.theme] || 'Matcha'; };
    showFlavour();
    // script.js changes the theme first, then this runs; the cup says the new name for a moment
    let timer;
    cycleBtn.addEventListener('click', () => {
        showFlavour();
        cycleBtn.classList.add('said');
        clearTimeout(timer);
        timer = setTimeout(() => cycleBtn.classList.remove('said'), 1400);
    });
}

// Announcement bar (home page): appears on every load or refresh; the x hides it until then
const announce = document.getElementById('announce');
if (announce) {
    announce.hidden = false;
    announce.querySelector('button').addEventListener('click', () => { announce.hidden = true; });
}
