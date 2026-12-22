const motionSettings = window.matchMedia('(prefers-reduced-motion: reduce)');
const caseStudy = document.querySelector('.case');

if ('IntersectionObserver' in window && !motionSettings.matches) {
  const revealSelector = [
    '.room-heading', '.work-entrance', '.home-timeline details',
    '.project-card', '.case-meta > div', '.case-challenge', '.story-panel',
    '.case-next', '.resume-item', '.timeline > li', '.about-portrait',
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
