// Café page extras: timeline arrows and the flavour label for the corner chicken
const timeline = document.getElementById('timeline');
document.getElementById('tlPrev').addEventListener('click', () => timeline.scrollBy({ left: -480, behavior: 'smooth' }));
document.getElementById('tlNext').addEventListener('click', () => timeline.scrollBy({ left: 480, behavior: 'smooth' }));

const FLAVOURS = { green: 'Matcha', pink: 'Strawberry', pastel: 'Blueberry', blue: 'Midnight' };
const flavourLabel = document.getElementById('flavourLabel');
function showFlavour() {
    flavourLabel.textContent = FLAVOURS[document.documentElement.dataset.theme] || 'Matcha';
}
showFlavour();
// script.js changes the theme first, then this runs
document.querySelector('[data-cycle]').addEventListener('click', showFlavour);
