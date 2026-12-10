const sectionLinks = [...document.querySelectorAll('#navmenu a[href^="#"]')];
const sections = sectionLinks.map(link => document.querySelector(link.hash));
const returnTop = document.querySelector('.return-top');
const readingProgress = document.querySelector('.reading-progress');
readingProgress.hidden = false;
let activeSection;
let pendingFrame;

function updateNavigation() {
  pendingFrame = undefined;
  const marker = Math.min(window.innerHeight * 0.32, 150);
  let current = 0;

  for (const [index, section] of sections.entries()) {
    if (section.getBoundingClientRect().top <= marker) current = index;
  }

  const scrollableHeight = document.documentElement.scrollHeight - innerHeight;
  const remaining = scrollableHeight - scrollY;
  const progress = scrollableHeight > 0 ? Math.min(1, Math.max(0, scrollY / scrollableHeight)) : 0;
  readingProgress.style.transform = `scaleX(${progress})`;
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

const publicationSearch = document.querySelector('.publication-search');
const publicationQuery = publicationSearch.querySelector('input');
const searchStatus = publicationSearch.querySelector('[role="status"]');
const searchResults = publicationSearch.querySelector('ul');
const publicationGroups = [...document.querySelectorAll('#publicaciones [data-record-tabs], #publicaciones .subheading')];

function searchableText(value) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('es');
}

const publications = [...document.querySelectorAll('#publicaciones details')].flatMap(detail => {
  const year = detail.querySelector('summary').firstChild.textContent.trim();
  return [...detail.querySelectorAll('.records > li')].map(record => ({
    record,
    year,
    text: searchableText(`${year} ${record.textContent}`),
  }));
});

publicationQuery.addEventListener('input', () => {
  const query = searchableText(publicationQuery.value).trim();
  publicationGroups.forEach(group => { group.hidden = Boolean(query); });
  searchResults.hidden = !query;
  searchResults.replaceChildren();
  searchStatus.textContent = '';
  if (!query) {
    scheduleNavigation();
    return;
  }

  const terms = query.split(/\s+/);
  const matches = publications.filter(publication => terms.every(term => publication.text.includes(term)));
  for (const { record, year } of matches) {
    const result = record.cloneNode(true);
    const date = document.createElement('p');
    date.className = 'record-meta';
    date.textContent = year;
    result.prepend(date);
    searchResults.append(result);
  }
  searchStatus.textContent = matches.length === 1 ? '1 resultado' : `${matches.length} resultados`;
  scheduleNavigation();
});

publicationSearch.hidden = false;
