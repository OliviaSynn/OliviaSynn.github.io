// Café extras: timeline arrows and the flavour label for the corner chicken.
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
    // script.js changes the theme first, then this runs
    cycleBtn.addEventListener('click', showFlavour);
}

// Announcement bar (home page): shown once per visit, dismissible
const announce = document.getElementById('announce');
if (announce) {
    if (!sessionStorage.getItem('announceClosed')) announce.hidden = false;
    announce.querySelector('button').addEventListener('click', () => {
        announce.hidden = true;
        sessionStorage.setItem('announceClosed', '1');
    });
}
