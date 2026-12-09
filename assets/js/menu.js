const menu = document.querySelector('#header');
const toggle = document.querySelector('.header-toggle');
const mobile = window.matchMedia('(max-width: 1199px)');

function setMenu(open) {
  menu.classList.toggle('header-show', open);
  menu.inert = mobile.matches && !open;
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  toggle.textContent = open ? '×' : '☰';
}

toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') === 'true';
  setMenu(!open);
  if (!open) menu.querySelector('a').focus();
});

for (const link of menu.querySelectorAll('a[href^="#"]')) {
  link.addEventListener('click', () => {
    if (!mobile.matches) return;
    const destination = document.querySelector(link.hash);
    destination.tabIndex = -1;
    setMenu(false);
    destination.focus({ preventScroll: true });
  });
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    toggle.focus();
  }
});

mobile.addEventListener('change', () => setMenu(false));
setMenu(false);
