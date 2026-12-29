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


// The coffee cup in the bar: each click moves to the next flavour (matcha green > latte brown > strawberry pink)
const THEMES = ['green', 'latte', 'pink'];
document.querySelectorAll('[data-cycle]').forEach(btn => {
    btn.addEventListener('click', () => {
        const root = document.documentElement;
        const next = THEMES[(THEMES.indexOf(root.dataset.theme) + 1) % THEMES.length];
        root.dataset.theme = next;
        localStorage.setItem('theme', next);
    });
});
