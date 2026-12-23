const writing = [
    "Don't Think Too Much...",
    "Just Do It.",
   
]; 

let writingindex = 0;
let index = 0;
let writtenNow = writing[writingindex];
let typingForward = true;

function typeWriter() {
    if (typingForward) {
        document.getElementById("introText").textContent = writtenNow.substring(0, index);
        index++;
        if (index > writtenNow.length) {
            typingForward = false;
            setTimeout(typeWriter, 1000); 
        } else {
            setTimeout(typeWriter, 100); 
        }
    } else {
        document.getElementById("introText").textContent = writtenNow.substring(0, index);
        index--;
        if (index < 0) {
            typingForward = true;
            writingindex = (writingindex + 1) % writing.length;
            writtenNow = writing[writingindex];
            setTimeout(typeWriter, 1000); 
        } else {
            setTimeout(typeWriter, 50);
        }
    }
}

if (document.getElementById("introText")) typeWriter(); // Start the typing effect (home page only)

function toggleMenu() {
    const navLinks = document.getElementById('navLinks');
    navLinks.classList.toggle('show');
}

// Corner chicken: each click moves to the next theme (green > pink > pastel blue > green)
const THEMES = ['green', 'pink', 'pastel'];
document.querySelectorAll('[data-cycle]').forEach(btn => {
    btn.addEventListener('click', () => {
        const root = document.documentElement;
        const next = THEMES[(THEMES.indexOf(root.dataset.theme) + 1) % THEMES.length];
        root.dataset.theme = next;
        localStorage.setItem('theme', next);
    });
});

// Main chicken: show a random song from the playlist in its speech bubble
let lastSong = -1;
const songChicken = document.getElementById('songChicken');
if (songChicken) songChicken.addEventListener('click', () => {
    let n;
    do { n = Math.floor(Math.random() * SONGS.length); } while (n === lastSong && SONGS.length > 1);
    lastSong = n;
    const embed = document.getElementById('songEmbed');
    embed.src = 'https://open.spotify.com/embed/track/' + SONGS[n].id;
    embed.title = SONGS[n].title;
    embed.hidden = false;
    document.getElementById('songBubble').classList.add('open');
});
