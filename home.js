const flipCard = document.querySelector('[data-role-card]');
const roleStatus = document.querySelector('[data-role-status]');
const themeButton = document.querySelector('[data-theme-button]');
const themeLabel = document.querySelector('[data-theme-label]');
const portraitStage = document.querySelector('[data-portrait-stage]');
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

flipCard.disabled = false;
flipCard.addEventListener('click', () => {
  const showGraphicDesign = flipCard.getAttribute('aria-pressed') === 'false';
  flipCard.setAttribute('aria-pressed', String(showGraphicDesign));
  roleStatus.textContent = showGraphicDesign
    ? 'Graphic Design. Visual hierarchy and layout.'
    : 'UI/UX Design. Wireframing and prototyping.';
});

function setTheme(isDark) {
  document.body.dataset.theme = isDark ? 'dark' : 'light';
  themeButton.setAttribute('aria-pressed', String(isDark));
  themeLabel.textContent = isDark ? 'Light mode' : 'Dark mode';
}

const themeStorageKey = 'drishti-portfolio-home-theme';
try {
  setTheme(window.localStorage.getItem(themeStorageKey) === 'dark');
} catch {
  setTheme(false);
}
themeButton.hidden = false;
themeButton.addEventListener('click', () => {
  const isDark = themeButton.getAttribute('aria-pressed') === 'false';
  setTheme(isDark);
  try {
    window.localStorage.setItem(themeStorageKey, document.body.dataset.theme);
  } catch {
    // The theme still works during this visit when browser storage is unavailable.
  }
});

if (!motionPreference.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove('reveal-wait');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.1 });
  for (const section of document.querySelectorAll('[data-reveal]')) {
    section.classList.add('reveal-wait');
    observer.observe(section);
  }
}

const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
if (finePointer.matches) {
  const clearTilt = () => {
    portraitStage.style.removeProperty('--portrait-x');
    portraitStage.style.removeProperty('--portrait-y');
  };
  portraitStage.addEventListener('pointermove', (event) => {
    if (motionPreference.matches) return;
    const bounds = portraitStage.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    portraitStage.style.setProperty('--portrait-x', (-y * 5).toFixed(2) + 'deg');
    portraitStage.style.setProperty('--portrait-y', (x * 5).toFixed(2) + 'deg');
  });
  portraitStage.addEventListener('pointerleave', clearTilt);
  motionPreference.addEventListener('change', clearTilt);
}

const skillsLink = document.querySelector('[data-open-skills]');
const skillsDialog = document.querySelector('[data-skills-dialog]');
if (skillsLink && typeof skillsDialog?.showModal === 'function') {
  skillsLink.setAttribute('aria-haspopup', 'dialog');
  skillsLink.addEventListener('click', (event) => {
    event.preventDefault();
    skillsDialog.showModal();
  });
  skillsDialog.addEventListener('close', () => skillsLink.focus());
}

const rotationButton = document.querySelector('[data-rotate-role]');
if (rotationButton) {
  let cycle = null;
  const stopRotation = () => {
    window.clearInterval(cycle);
    cycle = null;
    rotationButton.classList.add('is-paused');
    rotationButton.setAttribute('aria-label', 'Play card rotation');
    rotationButton.title = 'Play card rotation';
  };
  const startRotation = () => {
    if (cycle !== null || motionPreference.matches) return;
    cycle = window.setInterval(() => {
      if (document.hidden) return;
      const next = flipCard.getAttribute('aria-pressed') === 'false';
      flipCard.setAttribute('aria-pressed', String(next));
    }, 3200);
    rotationButton.classList.remove('is-paused');
    rotationButton.setAttribute('aria-label', 'Pause card rotation');
    rotationButton.title = 'Pause card rotation';
  };
  rotationButton.hidden = motionPreference.matches;
  rotationButton.addEventListener('click', () => cycle === null ? startRotation() : stopRotation());
  motionPreference.addEventListener('change', () => {
    stopRotation();
    rotationButton.hidden = motionPreference.matches;
    if (!motionPreference.matches) startRotation();
  });
  startRotation();
}

const entrances = document.querySelectorAll('.work-entrance');
let entering = false;
let passage;
let navigationTimer;
for (const entrance of entrances) {
  entrance.addEventListener('click', event => {
    if (motionPreference.matches || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (entering) return;
    entering = true;
    entrance.classList.add('is-opening');

    const destination = entrance.href;
    const followLink = () => {
      window.clearTimeout(navigationTimer);
      window.location.assign(destination);
    };
    window.setTimeout(() => {
      if (motionPreference.matches) { followLink(); return; }
      const preview = entrance.querySelector('.entrance-preview');
      const origin = preview.getBoundingClientRect();
      if (!origin.width || !origin.height) { followLink(); return; }
      passage = document.createElement('div');
      passage.className = 'portfolio-passage';
      passage.setAttribute('aria-hidden','true');
      passage.style.setProperty('--passage-left', origin.left + 'px');
      passage.style.setProperty('--passage-top', origin.top + 'px');
      passage.style.setProperty('--passage-width', origin.width + 'px');
      passage.style.setProperty('--passage-height', origin.height + 'px');
      const image = new Image();
      image.alt = '';
      const sample = preview.querySelector('img');
      image.src = sample.currentSrc || sample.src;
      passage.append(image);
      passage.addEventListener('animationend', followLink, { once: true });
      document.body.append(passage);
      navigationTimer = window.setTimeout(followLink, 900);
    }, 500);
  });
}
window.addEventListener('pageshow', () => {
  entering = false;
  window.clearTimeout(navigationTimer);
  passage?.remove();
  passage = null;
  for (const entry of entrances) entry.classList.remove('is-opening');
});
