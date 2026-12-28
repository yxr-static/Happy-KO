// Katherinne's birthday page — vanilla JavaScript, sin librerías.

const openLetterButton = document.getElementById('openLetter');
const toast = document.getElementById('toast');
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightboxImage');
const lightboxCaption = document.getElementById('lightboxCaption');
const closeLightboxButton = document.getElementById('closeLightbox');
const birthdayMusic = document.getElementById('birthdayMusic');
const finalCard = document.querySelector('.final-card');
let toastTimer;
let musicStarted = false;
let finaleStarted = false;

// La música intenta empezar al abrir la página. Si el navegador bloquea
// el autoplay con sonido, se iniciará con el primer clic/toque/tecla,
// sin mostrar botones ni controles de reproducción.
function removeMusicFallbackListeners() {
  document.removeEventListener('pointerdown', startMusicFromGesture);
  document.removeEventListener('keydown', startMusicFromGesture);
  document.removeEventListener('touchstart', startMusicFromGesture);
}

function startMusicFromGesture() {
  startBirthdayMusic();
}

function startBirthdayMusic() {
  if (!birthdayMusic || musicStarted) return;
  const playAttempt = birthdayMusic.play();
  if (playAttempt && typeof playAttempt.then === 'function') {
    playAttempt.then(() => {
      musicStarted = true;
      removeMusicFallbackListeners();
    }).catch(() => {
      // El navegador puede exigir una interacción explícita antes de reproducir audio.
    });
  }
}

startBirthdayMusic();
document.addEventListener('pointerdown', startMusicFromGesture);
document.addEventListener('keydown', startMusicFromGesture);
document.addEventListener('touchstart', startMusicFromGesture, { passive: true });

// Revela los elementos suavemente cuando entran en pantalla.
const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
        if (entry.target === finalCard) startFinale();
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('visible'));
  startFinale();
}

// Marca las tarjetas que sí tienen una fotografía disponible.
document.querySelectorAll('.photo-card').forEach((card) => {
  const image = card.querySelector('img');
  const markAsLoaded = () => card.classList.remove('no-image');
  const markAsMissing = () => card.classList.add('no-image');
  image.addEventListener('load', markAsLoaded);
  image.addEventListener('error', markAsMissing);
  if (image.complete && image.naturalWidth > 0) markAsLoaded();
});

// El botón principal lleva a la carta.
openLetterButton.addEventListener('click', () => {
  document.getElementById('carta').scrollIntoView({ behavior: 'smooth' });
  showToast('La felicitación ha sido desellada ✦');
});

// Cuando se alcanza el último bloque, el corazón late, se agrieta y estalla.
// La lluvia roja aparece como una animación ilustrada, no realista.
function startFinale() {
  if (finaleStarted || !finalCard) return;
  finaleStarted = true;
  window.setTimeout(() => {
    finalCard.classList.add('is-exploding');
    window.setTimeout(() => createBloodRain(), 680);
  }, 3200);
}

function createBloodRain() {
  const stage = document.getElementById('finalHeartStage');
  const rect = stage ? stage.getBoundingClientRect() : { left: window.innerWidth / 2, top: 180, width: 0, height: 0 };
  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;
  const dropCount = 88;

  for (let i = 0; i < dropCount; i += 1) {
    const drop = document.createElement('span');
    drop.className = 'floating-drop';
    const spread = (Math.random() - 0.5) * Math.min(window.innerWidth * 1.1, 920);
    drop.style.left = `${Math.max(0, Math.min(window.innerWidth - 8, originX + spread))}px`;
    drop.style.top = `${originY - 35 - Math.random() * 120}px`;
    drop.style.setProperty('--drift', `${Math.random() * 130 - 65}px`);
    drop.style.width = `${4 + Math.random() * 8}px`;
    drop.style.height = `${10 + Math.random() * 17}px`;
    drop.style.animationDuration = `${2.4 + Math.random() * 3.2}s`;
    drop.style.animationDelay = `${Math.random() * 1.15}s`;
    drop.style.opacity = `${0.48 + Math.random() * 0.48}`;
    document.body.appendChild(drop);
    drop.addEventListener('animationend', () => drop.remove(), { once: true });
  }

  // Una segunda oleada más fina prolonga la lluvia sin saturar la pantalla.
  window.setTimeout(() => {
    for (let i = 0; i < 44; i += 1) {
      const drop = document.createElement('span');
      drop.className = 'floating-drop';
      drop.style.left = `${Math.random() * window.innerWidth}px`;
      drop.style.top = `${-35 - Math.random() * 100}px`;
      drop.style.setProperty('--drift', `${Math.random() * 90 - 45}px`);
      drop.style.width = `${3 + Math.random() * 6}px`;
      drop.style.height = `${9 + Math.random() * 15}px`;
      drop.style.animationDuration = `${2.8 + Math.random() * 2.8}s`;
      drop.style.animationDelay = `${Math.random() * 1.4}s`;
      drop.style.opacity = `${0.35 + Math.random() * 0.5}`;
      document.body.appendChild(drop);
      drop.addEventListener('animationend', () => drop.remove(), { once: true });
    }
  }, 850);
}

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 3200);
}

// Lightbox: toca una foto cargada para verla en grande.
document.querySelectorAll('.photo-card').forEach((card) => {
  card.addEventListener('click', () => {
    const image = card.querySelector('img');
    if (!image || !image.complete || image.naturalWidth === 0) return;
    lightboxImage.src = image.src;
    lightboxCaption.textContent = card.querySelector('figcaption b')?.textContent || 'Un recuerdo para conservar';
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeLightboxButton.focus();
  });
});

function closeLightbox() {
  lightbox.classList.remove('is-open');
  lightbox.setAttribute('aria-hidden', 'true');
  lightboxImage.src = '';
  document.body.style.overflow = '';
}

closeLightboxButton.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && lightbox.classList.contains('is-open')) closeLightbox();
});
