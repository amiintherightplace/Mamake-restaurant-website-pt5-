const MAMAKE_WHATSAPP = '9779769324763';

function whatsappUrl(message) {
  return `https://wa.me/${MAMAKE_WHATSAPP}?text=${encodeURIComponent(message)}`;
}

function openWhatsApp(message) {
  window.open(whatsappUrl(message), '_blank', 'noopener,noreferrer');
}

const navToggle = document.querySelector('.nav-toggle');
const siteNav = document.querySelector('.site-nav');
if (navToggle && siteNav) {
  const setMenu = (open) => {
    if (open) siteNav.style.setProperty('--nav-top', `${Math.max(72, 106 - window.scrollY)}px`);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    siteNav.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
  };
  navToggle.addEventListener('click', () => setMenu(navToggle.getAttribute('aria-expanded') !== 'true'));
  siteNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && siteNav.classList.contains('open')) { setMenu(false); navToggle.focus(); } });
}

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && revealItems.length) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('in-view'));
}

const dishButtons = document.querySelectorAll('.dish-wa');
dishButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const dish = button.dataset.dish || 'a dish';
    openWhatsApp(`Hello! I am interested in ordering ${dish}. Could you please provide more details?`);
  });
});

const menuGrid = document.querySelector('#menu-grid');
if (menuGrid) {
  const cats = [...menuGrid.querySelectorAll('.menu-cat')];
  const tabs = document.querySelectorAll('.filter-tab');
  const search = document.querySelector('#menu-search');
  const empty = document.querySelector('#menu-empty');
  let activeFilter = 'all';
  const renderMenu = () => {
    const term = (search?.value || '').trim().toLowerCase();
    let visible = 0;
    cats.forEach((cat) => {
      const inGroup = activeFilter === 'all' || cat.dataset.category === activeFilter;
      const titleMatch = !term || (cat.dataset.title || '').includes(term);
      let any = false;
      cat.querySelectorAll('[data-name]').forEach((row) => {
        const match = titleMatch || row.dataset.name.includes(term);
        row.hidden = !match;
        if (match) any = true;
      });
      cat.hidden = !(inGroup && any);
      if (!cat.hidden) visible += 1;
    });
    if (empty) empty.hidden = visible !== 0;
  };
  tabs.forEach((tab) => tab.addEventListener('click', () => {
    tabs.forEach((item) => { item.classList.remove('active'); item.setAttribute('aria-selected', 'false'); });
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    activeFilter = tab.dataset.filter || 'all';
    renderMenu();
  }));
  search?.addEventListener('input', renderMenu);
}

const deliveryForm = document.querySelector('#delivery-form');
if (deliveryForm) {
  deliveryForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const food = document.querySelector('#delivery-food')?.value.trim();
    const name = document.querySelector('#delivery-name')?.value.trim();
    const location = document.querySelector('#delivery-location')?.value.trim();
    const instructions = document.querySelector('#delivery-instructions')?.value.trim() || 'None';
    const error = document.querySelector('#delivery-error');
    if (!food || !name || !location) {
      if (error) error.hidden = false;
      return;
    }
    if (error) error.hidden = true;
    const message = `Hello Mamake, I would like to inquire about delivery.\n\nName: ${name}\nFood I would like:\n${food}\n\nDelivery location: ${location}\nAdditional instructions: ${instructions}\n\nPlease confirm availability, prices, delivery details, and the final total. I understand this is an inquiry and not a confirmed order.`;
    openWhatsApp(message);
  });
}

const reservationForm = document.querySelector('#reservation-form');
if (reservationForm) {
  const dateInput = document.querySelector('#reserve-date');
  if (dateInput) {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    dateInput.min = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  }
  reservationForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = document.querySelector('#reserve-name')?.value.trim();
    const phone = document.querySelector('#reserve-phone')?.value.trim();
    const date = document.querySelector('#reserve-date')?.value;
    const time = document.querySelector('#reserve-time')?.value;
    const guests = document.querySelector('#reserve-guests')?.value;
    const requests = document.querySelector('#reserve-requests')?.value.trim() || 'None';
    const error = document.querySelector('#reservation-error');
    const afterClosing = time && time > '23:00';
    if (!name || !phone || !date || !time || !guests || afterClosing) {
      if (error) {
        error.textContent = afterClosing ? 'Please choose a time before the 11:00 PM closing.' : 'Please complete your name, phone, date, time, and guest count.';
        error.hidden = false;
      }
      return;
    }
    if (error) error.hidden = true;
    const message = `Hello! I would like to request a table reservation.\n\nName: ${name}\nPhone: ${phone}\nDate: ${date}\nTime: ${time}\nGuests: ${guests}\nSpecial Requests: ${requests}\n\nPlease let me know if a table is available. Thank you!`;
    openWhatsApp(message);
  });
}

document.querySelectorAll('.gallery-tile img').forEach((img) => {
  const fail = () => img.closest('.gallery-tile')?.classList.add('img-failed');
  img.addEventListener('error', fail);
  if (img.complete && img.naturalWidth === 0) fail();
});

const lightbox = document.querySelector('#lightbox');
if (lightbox) {
  const lightboxImage = document.querySelector('#lightbox-image');
  const lightboxCaption = document.querySelector('#lightbox-caption');
  let lastTile = null;
  const closeLightbox = () => {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('menu-open');
    if (lightboxImage) lightboxImage.src = '';
    if (lastTile) { lastTile.focus(); lastTile = null; }
  };
  document.querySelectorAll('.gallery-tile, .menu-page-tile').forEach((tile) => tile.addEventListener('click', () => {
    lastTile = tile;
    if (lightboxImage) { lightboxImage.src = tile.dataset.lightbox || ''; lightboxImage.alt = tile.dataset.caption || 'Mamake gallery image'; }
    if (lightboxCaption) lightboxCaption.textContent = tile.dataset.caption || '';
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('menu-open');
    document.querySelector('.lightbox-close')?.focus();
  }));
  document.querySelector('.lightbox-close')?.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (event) => { if (event.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && lightbox.classList.contains('is-open')) closeLightbox(); });
}

/* Live open/closed status — hours: every day 7:30 AM to 11:00 PM, Nepal time (Asia/Kathmandu).
   Open through 11:00 PM; from 11:01 PM it shows Closed. */
const OPEN_MIN = 7 * 60 + 30;
const CLOSE_MIN = 23 * 60;
function kathmanduMinutes(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kathmandu', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(date);
  const get = (type) => Number(parts.find((p) => p.type === type).value);
  return (get('hour') % 24) * 60 + get('minute');
}
function isOpenNow(date = new Date()) {
  const m = kathmanduMinutes(date);
  return m >= OPEN_MIN && m <= CLOSE_MIN;
}
function updateStatus() {
  let open;
  try { open = isOpenNow(); } catch (e) { return; }
  const text = open
    ? { announce: 'Open now · serving Kathmandu until 11:00 PM', short: 'Open until 11:00 PM', detail: 'Open · closes 11:00 PM', 'res-title': 'Open now', 'res-sub': 'Closes at 11:00 PM' }
    : { announce: 'Closed now · opens at 7:30 AM', short: 'Closed · opens 7:30 AM', detail: 'Closed · opens 7:30 AM', 'res-title': 'Closed now', 'res-sub': 'Opens at 7:30 AM' };
  document.querySelectorAll('[data-status]').forEach((el) => { el.textContent = text[el.dataset.status]; });
  document.querySelectorAll('[data-status-dot]').forEach((el) => el.classList.toggle('is-closed', !open));
}
updateStatus();
setInterval(updateStatus, 30000);
