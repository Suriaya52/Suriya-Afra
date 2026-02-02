function createParticles() {
    const particleCount = 20;
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 15 + 's';
        particle.style.animationDuration = (Math.random() * 10 + 10) + 's';
        document.body.appendChild(particle);
    }
}

createParticles();

const canvas = document.getElementById('revealCanvas');
const ctx = canvas.getContext('2d');
const header = document.getElementById('mainHeader');

function setupCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const w = header.offsetWidth;
    const h = header.offsetHeight;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.fillRect(0, 0, w, h);
}

setupCanvas();
window.addEventListener('resize', setupCanvas);

let isDrawing = false;

function reveal(x, y) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 50, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
}

function getLocalCoords(clientX, clientY) {
    const rect = header.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
}

header.addEventListener('pointerdown', (e) => {
    isDrawing = true;
    const p = getLocalCoords(e.clientX, e.clientY);
    reveal(p.x, p.y);
});

header.addEventListener('pointermove', (e) => {
    if (!isDrawing) return;
    const p = getLocalCoords(e.clientX, e.clientY);
    reveal(p.x, p.y);
});

window.addEventListener('pointerup', () => {
    isDrawing = false;
});

canvas.addEventListener('mousedown', (e) => canvas.dispatchEvent(new PointerEvent('pointerdown', e)));
canvas.addEventListener('mousemove', (e) => canvas.dispatchEvent(new PointerEvent('pointermove', e)));
canvas.addEventListener('mouseup', (e) => canvas.dispatchEvent(new PointerEvent('pointerup', e)));

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

document.querySelectorAll('section').forEach(section => {
    observer.observe(section);
});

let currentSlide = 0;
const slides = document.querySelectorAll('.carousel-slide');
const totalSlides = slides.length;
const indicatorContainer = document.querySelector('.carousel-indicators');

for (let i = 0; i < totalSlides; i++) {
    const indicator = document.createElement('span');
    indicator.className = 'indicator';
    if (i === 0) indicator.classList.add('active');
    indicator.addEventListener('click', () => goToSlide(i));
    indicatorContainer.appendChild(indicator);
}

const indicators = document.querySelectorAll('.indicator');

function updateIndicators() {
    indicators.forEach((indicator, index) => {
        indicator.classList.toggle('active', index === currentSlide);
    });
}

function goToSlide(n) {
    currentSlide = n;
    updateIndicators();
}

setInterval(() => {
    currentSlide = (currentSlide + 1) % totalSlides;
    updateIndicators();
}, 1500);

function updateTime() {
    const now = new Date();
    
    let hours = now.getHours();
    let minutes = now.getMinutes();
    let seconds = now.getSeconds();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    
    hours = hours % 12;
    hours = hours ? hours : 12;
    minutes = minutes < 10 ? '0' + minutes : minutes;
    seconds = seconds < 10 ? '0' + seconds : seconds;
    
    const timeString = hours + ':' + minutes + ':' + seconds + ' ' + ampm;
    document.getElementById('liveTime').textContent = timeString;
    
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const dateString = now.toLocaleDateString('en-US', options);
    document.getElementById('liveDate').textContent = dateString;
}

updateTime();
setInterval(updateTime, 1000);
