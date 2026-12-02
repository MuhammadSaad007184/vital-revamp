const hero = document.querySelector('.hero');
const heroContent = hero.querySelector('.hero__content');
const themeToggle = document.querySelector('.theme-toggle');
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

const phrases = hero.querySelectorAll('.collage__phrase');
const titleSizer = new ResizeObserver((entries) => {
  for (const {target: phrase} of entries) {
    const word = phrase.firstElementChild;
    word.style.setProperty('--word-scale', phrase.clientWidth / word.offsetWidth);
  }
});
phrases.forEach(phrase => titleSizer.observe(phrase));

themeToggle.hidden = false;
themeToggle.addEventListener('click', () => {
  const lightMode = hero.toggleAttribute('data-light-mode');
  themeToggle.setAttribute('aria-pressed', String(lightMode));
});

if (!location.hash && !motionPreference.matches && typeof startHeroIntro === 'function') {
  heroContent.inert = true;
  const endIntro = startHeroIntro(hero.querySelector('.intro'), 'Showreel', (returnFocus) => {
    heroContent.inert = false;
    if (returnFocus) hero.querySelector('.hero-nav a').focus();
  });

  motionPreference.addEventListener('change', (event) => {
    if (event.matches) endIntro();
  });
}
