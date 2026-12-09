const sectionLinks = [...document.querySelectorAll('#navmenu a[href^="#"]')];
const sections = sectionLinks.map(link => document.querySelector(link.hash));
const returnTop = document.querySelector('.return-top');
let activeSection;
let pendingFrame;

function updateNavigation() {
  pendingFrame = undefined;
  const marker = Math.min(window.innerHeight * 0.32, 150);
  let current = 0;

  for (const [index, section] of sections.entries()) {
    if (section.getBoundingClientRect().top <= marker) current = index;
  }

  const remaining = document.documentElement.scrollHeight - innerHeight - scrollY;
  if (scrollY > 0 && remaining <= 2) current = sections.length - 1;

  if (activeSection !== current) {
    sectionLinks[activeSection]?.removeAttribute('aria-current');
    sectionLinks[current].setAttribute('aria-current', 'location');
    activeSection = current;
  }
  returnTop.hidden = scrollY < 480;
}

function scheduleNavigation() {
  pendingFrame ??= requestAnimationFrame(updateNavigation);
}

window.addEventListener('scroll', scheduleNavigation, { passive: true });
window.addEventListener('resize', scheduleNavigation);
window.addEventListener('load', scheduleNavigation);
document.addEventListener('toggle', scheduleNavigation, true);
updateNavigation();

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('section-arrival');
      reveal.unobserve(entry.target);
    }
  });
  for (const item of document.querySelectorAll('.intro-grid > *, .academic-section h2, .topic, .featured-project')) {
    reveal.observe(item);
  }
}
