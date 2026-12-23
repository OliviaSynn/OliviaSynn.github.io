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

typeWriter(); // Start the typing effect when the page loads

function toggleMenu() {
    const navLinks = document.getElementById('navLinks');
    navLinks.classList.toggle('show');
}

// Chicken theme switcher: clicking a chicken applies its theme and remembers it
document.querySelectorAll('.chicken-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.documentElement.dataset.theme = btn.dataset.theme;
        localStorage.setItem('theme', btn.dataset.theme);
    });
});


// Left chicken: show a random song from the playlist in its speech bubble
let lastSong = -1;
document.getElementById('songChicken').addEventListener('click', () => {
    let n;
    do { n = Math.floor(Math.random() * SONGS.length); } while (n === lastSong && SONGS.length > 1);
    lastSong = n;
    const embed = document.getElementById('songEmbed');
    embed.src = 'https://open.spotify.com/embed/track/' + SONGS[n].id;
    embed.title = SONGS[n].title;
    embed.hidden = false;
    document.getElementById('songBubble').classList.add('open');
});
