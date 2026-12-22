const motionSettings = window.matchMedia('(prefers-reduced-motion: reduce)');
const caseStudy = document.querySelector('.case');

if ('IntersectionObserver' in window && !motionSettings.matches) {
  const revealSelector = [
    '.room-heading', '.work-entrance', '.home-timeline details',
    '.project-card', '.case-meta > div', '.case-challenge', '.story-panel',
    '.case-next', '.interface-heading', '.interface-screen', '.resume-item', '.timeline > li', '.about-portrait',
    '.about-section-intro', '.strength-card', '.about-bio-title', '.about-bio-copy', '.about-bio-toolkit', '.about-learning-header', '.degree-feature', '.experience-card', '.about-signoff > div',
    '.site-foot .wrap'
  ].join(', ');
  const elements = document.querySelectorAll(revealSelector);
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('motion-revealed');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.05, rootMargin: '0px 0px -24px 0px' });

  for (const element of elements) observer.observe(element);
  motionSettings.addEventListener('change', () => {
    if (motionSettings.matches) observer.disconnect();
  });
}

if (caseStudy) {
  const progress = document.createElement('div');
  progress.className = 'reading-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.append(progress);
  let scheduled = false;

  function updateProgress() {
    scheduled = false;
    const root = document.documentElement;
    const distance = Math.max(1, root.scrollHeight - root.clientHeight);
    const fraction = Math.min(1, Math.max(0, root.scrollTop / distance));
    progress.style.setProperty('--read-progress', fraction.toFixed(4));
  }

  function requestProgress() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(updateProgress);
  }

  updateProgress();
  window.addEventListener('scroll', requestProgress, { passive: true });
  window.addEventListener('resize', requestProgress, { passive: true });
  window.addEventListener('load', requestProgress, { once: true });
}

// A subtle tilt follows the pointer over project artwork on supported devices.
const fineMotionPointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const interactiveArtwork = document.querySelectorAll('[data-interactive-art]');
function resetArtwork(card) {
  card.style.removeProperty('--art-rotate-x');
  card.style.removeProperty('--art-rotate-y');
  card.style.removeProperty('--art-shift-x');
  card.style.removeProperty('--art-shift-y');
}
for (const card of interactiveArtwork) {
  card.addEventListener('pointermove', event => {
    if (motionSettings.matches || !fineMotionPointer.matches || event.pointerType === 'touch') return;
    const bounds = card.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    card.style.setProperty('--art-rotate-x', (-y * 7).toFixed(2) + 'deg');
    card.style.setProperty('--art-rotate-y', (x * 7).toFixed(2) + 'deg');
    card.style.setProperty('--art-shift-x', (x * -8).toFixed(2) + 'px');
    card.style.setProperty('--art-shift-y', (y * -8).toFixed(2) + 'px');
  }, { passive: true });
  card.addEventListener('pointerleave', () => resetArtwork(card));
  card.addEventListener('pointercancel', () => resetArtwork(card));
}
motionSettings.addEventListener('change', () => {
  if (motionSettings.matches) interactiveArtwork.forEach(resetArtwork);
});

// A single pen-tool cursor on desktop mouse input.
const cursorPointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const penCursor = document.createElement('div');
penCursor.className = 'studio-pen-cursor';
penCursor.setAttribute('aria-hidden', 'true');
document.body.append(penCursor);

function hideStudioCursor() {
  penCursor.classList.remove('is-visible');
  document.body.classList.remove('studio-cursor-active');
}

function updateStudioCursor() {
  const enabled = cursorPointer.matches && !motionSettings.matches;
  document.body.classList.toggle('studio-cursor', enabled);
  if (!enabled) hideStudioCursor();
}

document.addEventListener('pointermove', event => {
  if (!cursorPointer.matches || motionSettings.matches || event.pointerType !== 'mouse') return;
  const target = event.target;
  if (typeof target?.closest !== 'function') return;
  const cursorContainer = target.closest('dialog[open]') || document.body;
  if (penCursor.parentElement !== cursorContainer) cursorContainer.append(penCursor);
  penCursor.style.setProperty('--pen-left', event.clientX + 'px');
  penCursor.style.setProperty('--pen-top', event.clientY + 'px');
  penCursor.classList.add('is-visible');
  document.body.classList.add('studio-cursor-active');
}, { passive: true });
document.addEventListener('pointerout', event => {
  if (!event.relatedTarget) hideStudioCursor();
});
window.addEventListener('blur', hideStudioCursor);
cursorPointer.addEventListener('change', updateStudioCursor);
motionSettings.addEventListener('change', updateStudioCursor);
updateStudioCursor();
