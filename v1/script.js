// ── THEME TOGGLE ──
const toggle = document.getElementById('themeToggle');
let theme = localStorage.getItem('theme') || 'dark';
document.documentElement.dataset.theme = theme;
toggle.textContent = theme === 'dark' ? '☀' : '☾';

toggle.addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    toggle.textContent = theme === 'dark' ? '☀' : '☾';
    localStorage.setItem('theme', theme);
});

// ── MOBILE NAV ──
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobileNav');
hamburger.addEventListener('click', () => {
    mobileNav.classList.toggle('open');
});
function closeMobile() { mobileNav.classList.remove('open'); }

// ── SCROLL REVEAL ──
const reveals = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('visible'); }
    });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
reveals.forEach(el => observer.observe(el));

// ── COUNTER ANIMATION ──
const counts = document.querySelectorAll('.count');
const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
        if (e.isIntersecting && !e.target.dataset.done) {
            e.target.dataset.done = '1';
            const target = parseInt(e.target.dataset.target);
            let start = 0;
            const step = target / 40;
            const timer = setInterval(() => {
                start += step;
                if (start >= target) { start = target; clearInterval(timer); }
                e.target.textContent = Math.round(start);
            }, 40);
        }
    });
}, { threshold: 0.5 });
counts.forEach(c => counterObserver.observe(c));

// ── SKILL BARS ──
const bars = document.querySelectorAll('.strength-bar');
const barObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
        if (e.isIntersecting && !e.target.dataset.done) {
            e.target.dataset.done = '1';
            e.target.style.width = e.target.dataset.width + '%';
        }
    });
}, { threshold: 0.5 });
bars.forEach(b => barObserver.observe(b));

// ── FORM ──
function handleSubmit(e) {
    e.preventDefault();
    const btn = e.target.querySelector('.btn-submit');
    btn.textContent = 'Sent ✓';
    btn.style.background = '#22C55E';
    setTimeout(() => {
        btn.textContent = 'Send Message →';
        btn.style.background = '';
        e.target.reset();
    }, 3000);
}

// ── NAVBAR ACTIVE LINK ──
const sections = document.querySelectorAll('section[id], div[id]');
const navLinks = document.querySelectorAll('.nav-links a');
window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(s => {
        if (window.scrollY >= s.offsetTop - 80) current = s.id;
    });
    navLinks.forEach(a => {
        a.style.color = a.getAttribute('href') === '#' + current ? 'var(--accent)' : '';
    });
}, { passive: true });
