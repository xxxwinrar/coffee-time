// угагага
const form        = document.getElementById('orderForm');
const msg         = document.getElementById('formMessage');
const comment     = document.getElementById('comment');
const charCount   = document.getElementById('charCount');
const commentHint = document.getElementById('commentHint');
const phone       = document.getElementById('phone');
const promo       = document.getElementById('promo');
const dateInput   = form.elements.date;
const address     = document.getElementById('address');
const password    = document.getElementById('password');
const passConfirm = document.getElementById('passwordConfirm');
const strength    = document.getElementById('strength');
const strengthOut = document.getElementById('strengthOut');
const photo       = document.getElementById('photo');
const itemList    = document.getElementById('itemList');
const addItemBtn  = document.getElementById('addItem');
const itemTpl     = document.getElementById('itemTemplate');
const ratingHint  = document.getElementById('ratingHint');
const promoBtn    = document.getElementById('promoBtn');
const promoStatus = document.getElementById('promoStatus');
const totalOut    = document.getElementById('totalOut');
const discountNote = document.getElementById('discountNote');
const burger      = document.getElementById('burger');
const nav         = document.getElementById('siteNav');
const mobileCta   = document.getElementById('mobileCta');

const steps    = [...form.querySelectorAll('.step')];
const prevBtn  = document.getElementById('prevBtn');
const nextBtn  = document.getElementById('nextBtn');
const submitBtn = document.getElementById('submitBtn');
const stepText = document.getElementById('stepText');
const stepFill = document.getElementById('stepFill');
const stepBar  = stepFill.parentElement;

const DRAFT_KEY = 'coffeeDraft';
const LAST_ORDER_KEY = 'coffeeLastOrder';
const COMMENT_MAX = 200;
const COMMENT_WARN_LEFT = 20;
const MAX_ITEMS = 5;
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

const PRICES = { 'Эспрессо': 150, 'Капучино': 220, 'Мокко': 260, 'Латте': 240 };
const PROMOCODES = { COFFEE10: 0.10 };
const STEP_TITLES = ['заказ', 'доставка и оплата'];
let appliedPromo = '';
function todayLocal() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
dateInput.setAttribute('min', todayLocal());
function updateCounter() {
  const len = comment.value.length;
  charCount.textContent = len;
  commentHint.classList.toggle('form-hint--warn', COMMENT_MAX - len < COMMENT_WARN_LEFT);
}
comment.addEventListener('input', updateCounter);

function formatPhone(raw) {
  let d = raw.replace(/\D/g, '');
  if (!d) return '';
  if (d[0] === '8') d = '7' + d.slice(1);
  else if (d[0] !== '7') d = '7' + d;
  d = d.slice(0, 11);

  let out = '+7';
  if (d.length > 1) out += ' (' + d.slice(1, 4);
  if (d.length > 4) out += ') ' + d.slice(4, 7);
  if (d.length > 7) out += '-' + d.slice(7, 9);
  if (d.length > 9) out += '-' + d.slice(9, 11);
  return out;
}

function checkPhone() {
  const digits = phone.value.replace(/[\s()\-]/g, '');
  if (digits && !/^\+7\d{10}$/.test(digits)) {
    phone.setCustomValidity('Введите номер в формате +7 (900) 000-00-00');
  } else {
    phone.setCustomValidity(''); 
  }
}

phone.addEventListener('input', () => {
  phone.value = formatPhone(phone.value);
  checkPhone();
});
promo.addEventListener('input', () => {
  promo.value = promo.value.toUpperCase();
  appliedPromo = '';
  promoStatus.textContent = '';
  promoStatus.className = 'form-hint';
  updateSummary();
});

function calcTotal(code) {
  const drink = form.querySelector('input[name="drink"]:checked');
  const count = Number(form.elements.count.value) || 1;
  const subtotal = (PRICES[drink?.value] || 0) * count
    + readItems().reduce((sum, it) => sum + (PRICES[it.drink] || 0) * it.count, 0);
  const rate = PROMOCODES[code] || 0;
  return { subtotal, rate, total: Math.round(subtotal * (1 - rate)) };
}

function updateSummary() {
  const { subtotal, rate, total } = calcTotal(appliedPromo);
  totalOut.textContent = `${total} ₽`;
  discountNote.textContent = rate ? `скидка ${rate * 100}% (было ${subtotal} ₽)` : '';
}

function applyPromo() {
  const code = promo.value.trim();
  promoStatus.className = 'form-hint';
  if (!code) {
    appliedPromo = '';
    promoStatus.textContent = 'Введите промокод';
    promoStatus.classList.add('form-hint--warn');
  } else if (promo.validity.patternMismatch) {
    appliedPromo = '';
    promoStatus.textContent = 'Проверьте формат: латинские заглавные буквы и цифры, 4–10 символов';
    promoStatus.classList.add('form-hint--warn');
  } else if (PROMOCODES[code]) {
    appliedPromo = code;
    promoStatus.textContent = `Промокод ${code} применён: скидка ${PROMOCODES[code] * 100}%`;
    promoStatus.classList.add('form-hint--ok');
  } else {
    appliedPromo = '';
    promoStatus.textContent = `Промокод ${code} не найден — скидка не применится`;
    promoStatus.classList.add('form-hint--warn');
  }
  updateSummary();
}

promoBtn.addEventListener('click', applyPromo);
promo.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    applyPromo();
  }
});

const STREETS = [...document.querySelectorAll('#streets option')].map((o) => o.value);

function checkAddress() {
  const v = address.value.trim().toLowerCase();
  if (v && !STREETS.some((st) => v.includes(st.toLowerCase()))) {
    address.setCustomValidity('Выберите улицу из списка подсказок, например «ул. Кофейная»');
  } else {
    address.setCustomValidity('');
  }
}
address.addEventListener('input', checkAddress);

function checkPasswords() {
  if (!password.value && !passConfirm.value) {
    passConfirm.setCustomValidity('');
  } else if (password.value !== passConfirm.value) {
    passConfirm.setCustomValidity('Пароли не совпадают');
  } else {
    passConfirm.setCustomValidity('');
  }
}
password.addEventListener('input', checkPasswords);
passConfirm.addEventListener('input', checkPasswords);

function updateStrength() {
  strengthOut.textContent = `${strength.value} из 5`;
}
strength.addEventListener('input', updateStrength);

const photoPreview = document.getElementById('photoPreview');
const photoImg     = document.getElementById('photoImg');
const photoName    = document.getElementById('photoName');
let photoUrl = null;

function clearPhotoPreview() {
  if (photoUrl) { URL.revokeObjectURL(photoUrl); photoUrl = null; } 
  photoImg.removeAttribute('src');
  photoImg.alt = '';
  photoPreview.hidden = true;
}

photo.addEventListener('change', () => {
  clearPhotoPreview();
  const file = photo.files[0];
  if (!file) { photo.setCustomValidity(''); return; }

  if (!file.type.startsWith('image/')) {
    photo.setCustomValidity('Выберите файл-изображение (PNG, JPG, SVG…)');
  } else if (file.size > MAX_PHOTO_BYTES) {
    photo.setCustomValidity('Файл больше 5 МБ');
  } else {
    photo.setCustomValidity('');
    photoUrl = URL.createObjectURL(file);
    photoImg.src = photoUrl;
    photoImg.alt = `Предпросмотр: ${file.name}`;
    photoName.textContent = `${file.name} · ${Math.max(1, Math.round(file.size / 1024))} КБ`;
    photoPreview.hidden = false;
  }
});

function updateRating() {
  const checked = form.querySelector('input[name="rating"]:checked');
  ratingHint.textContent = checked ? `Ваша оценка: ${checked.value} из 5` : 'Оценка не выбрана';
}

function addItem(drink, count) {
  if (itemList.children.length >= MAX_ITEMS) return null;
  const row = itemTpl.content.firstElementChild.cloneNode(true);
  if (drink) row.querySelector('select').value = drink;
  if (count) row.querySelector('input').value = count;
  itemList.append(row);
  updateItemControls();
  return row;
}

function updateItemControls() {
  const full = itemList.children.length >= MAX_ITEMS;
  addItemBtn.disabled = full;
  updateSummary();
  document.getElementById('itemHint').textContent = full
    ? 'Достигнут максимум — 5 позиций'
    : 'Можно добавить до 5 позиций';
}

addItemBtn.addEventListener('click', () => {
  const row = addItem();
  row?.querySelector('select').focus();
  saveDraft();
});

itemList.addEventListener('click', (e) => {
  const btn = e.target.closest('.item-row__remove');
  if (!btn) return;
  const row = btn.closest('.item-row');
  const next = row.nextElementSibling || row.previousElementSibling;
  row.remove();
  updateItemControls();
  (next?.querySelector('select') || addItemBtn).focus();
  saveDraft();
});

function readItems() {
  return [...itemList.querySelectorAll('.item-row')].map((row) => ({
    drink: row.querySelector('select').value,
    count: Number(row.querySelector('input').value) || 1,
  }));
}

const SKIP_IN_DRAFT = new Set(['agree', 'password', 'passwordConfirm', 'photo', 'itemDrink', 'itemCount']);

function draftKeyOf(el) {
  return (el.type === 'radio' || el.type === 'checkbox') ? `${el.name}|${el.value}` : el.name;
}

function saveDraft() {
  const data = {};
  for (const el of form.elements) {
    if (!el.name || SKIP_IN_DRAFT.has(el.name) || el.type === 'submit' || el.type === 'reset') continue;
    data[draftKeyOf(el)] = (el.type === 'radio' || el.type === 'checkbox') ? el.checked : el.value;
  }
  data.__items = readItems();
  try { localStorage.setItem(DRAFT_KEY, JSON.stringify(data)); }
  catch (e) { console.warn('localStorage недоступен:', e); }
}

function restoreDraft() {
  let data;
  try { data = JSON.parse(localStorage.getItem(DRAFT_KEY)); }
  catch (e) { return; }
  if (!data) return;

  for (const el of form.elements) {
    const key = draftKeyOf(el);
    if (!el.name || SKIP_IN_DRAFT.has(el.name) || !(key in data)) continue;
    if (el.type === 'radio' || el.type === 'checkbox') el.checked = Boolean(data[key]);
    else el.value = data[key];
  }
  (data.__items || []).slice(0, MAX_ITEMS).forEach((it) => addItem(it.drink, it.count));
  if (dateInput.value && dateInput.value < todayLocal()) dateInput.value = '';

  refreshDerived();
}

function clearDraft() {
  try { localStorage.removeItem(DRAFT_KEY); } catch (e) { }
}

function refreshDerived() {
  updateCounter();
  updateStrength();
  updateRating();
  checkPhone();
  checkAddress();
  checkPasswords();
  updateSummary();
}

form.addEventListener('input', () => { saveDraft(); updateSummary(); });
form.addEventListener('change', () => { saveDraft(); updateRating(); updateSummary(); });

let currentStep = 1;

function showStep(n) {
  currentStep = n;
  steps.forEach((st) => { st.hidden = Number(st.dataset.step) !== n; });
  prevBtn.hidden   = n === 1;
  nextBtn.hidden   = n === steps.length;
  submitBtn.hidden = n !== steps.length;
  stepText.textContent = `Шаг ${n} из ${steps.length} — ${STEP_TITLES[n - 1]}`;
  stepFill.style.width = `${(n / steps.length) * 100}%`;
  stepBar.setAttribute('aria-valuenow', n);
}

function validateStep(n) {
  const step = steps[n - 1];
  const bad = [...step.querySelectorAll('input, select, textarea')].find((el) => !el.checkValidity());
  if (bad) {
    form.classList.add('was-validated');
    bad.focus();
    showMessage('Проверьте выделенные поля', 'error');
    return false;
  }
  hideMessage();
  return true;
}

function goNext() {
  if (!validateStep(currentStep)) return;
  form.classList.remove('was-validated');
  showStep(currentStep + 1);
  steps[currentStep - 1].querySelector('input, select, textarea').focus();
  form.scrollIntoView({ block: 'start' });
}

nextBtn.addEventListener('click', goNext);
prevBtn.addEventListener('click', () => {
  hideMessage();
  showStep(currentStep - 1);
  form.scrollIntoView({ block: 'start' });
});

form.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && currentStep < steps.length && e.target.tagName !== 'TEXTAREA' && e.target.tagName !== 'BUTTON') {
    e.preventDefault();
    goNext();
  }
});

document.querySelectorAll('.card .btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const title = btn.closest('.card').querySelector('.card__title').textContent.trim();
    const radio = form.querySelector(`input[name="drink"][value="${title}"]`);
    if (radio) { radio.checked = true; saveDraft(); }
    showStep(1);
    document.getElementById('order').scrollIntoView();
  });
});

form.addEventListener('submit', (event) => {
  event.preventDefault();

  if (currentStep < steps.length) { goNext(); return; }

  if (!form.checkValidity()) {
    form.classList.add('was-validated');
    const firstInvalid = form.querySelector(':invalid');
    const stepOf = Number(firstInvalid.closest('.step').dataset.step);
    if (stepOf !== currentStep) showStep(stepOf);
    firstInvalid.focus();
    showMessage('Проверьте выделенные поля', 'error');
    return;
  }

  
  const fd = new FormData(form);
  const order = Object.fromEntries(fd.entries());
  order.extras = fd.getAll('extra');           
  order.items  = readItems();                  
  order.strength = Number(order.strength);
  order.rating = order.rating ? Number(order.rating) : null;
  order.photo  = photo.files[0]?.name ?? null;
  order.account = Boolean(order.password);
    ['extra', 'itemDrink', 'itemCount', 'password', 'passwordConfirm'].forEach((k) => delete order[k]);

  const count = Number(order.count) || 1;
  const { subtotal, rate, total } = calcTotal(order.promo);
  order.total = total;
  order.discount = rate;

  console.log('Заказ:', order);
  if (rate) console.log(`Промокод ${order.promo}: скидка ${rate * 100}% (${subtotal} ₽ → ${order.total} ₽)`);

  try {
    localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
  } catch (e) {
    console.warn('localStorage недоступен:', e);
  }

  const [y, m, d] = order.date.split('-');
  let text = `Спасибо, ${order.name}! Заказ «${order.drink}, ${order.size}» × ${count}`;
  if (order.items.length) text += ` и ещё ${order.items.length} доп. поз.`;
  text += ` принят. Доставка ${d}.${m}.${y} в ${order.time}. Сумма: ${order.total} ₽.`;
  if (rate) text += ` Применён промокод ${order.promo}: скидка ${rate * 100}%.`;
  else if (order.promo) text += ` Промокод ${order.promo} не найден — скидка не применена.`;
  if (order.account) text += ' Аккаунт создан.';
  if (order.rating) text += ` Спасибо за оценку: ${order.rating} из 5.`;

  form.reset();
  showMessage(text, 'success');
});


form.addEventListener('reset', () => {
  appliedPromo = '';
  promoStatus.textContent = '';
  promoStatus.className = 'form-hint';
  hideMessage();
  clearDraft();
  clearPhotoPreview();
  itemList.replaceChildren();
  updateItemControls();
  form.classList.remove('was-validated');
  showStep(1);
  setTimeout(() => {
    [phone, address, passConfirm, photo].forEach((el) => el.setCustomValidity(''));
    refreshDerived();
  }, 0);
});

function showMessage(text, type) {
  msg.textContent = text;
  msg.className = `form-message form-message--${type}`;
}

function hideMessage() {
  msg.textContent = '';
  msg.className = 'form-message';
}

showStep(1);
updateItemControls();
restoreDraft();

const touchOnly = window.matchMedia('(hover: none)');

document.querySelectorAll('.card').forEach((card) => {
  card.addEventListener('click', (e) => {
    if (!touchOnly.matches || e.target.closest('.btn')) return;
    card.classList.toggle('is-flipped');
  });
});

if (mobileCta && 'IntersectionObserver' in window) {
  const orderSection = document.getElementById('order');
  new IntersectionObserver(([entry]) => {
    mobileCta.classList.toggle('is-hidden', entry.isIntersecting);
  }, { threshold: 0.15 }).observe(orderSection);
}



const navOverlay = document.getElementById('navOverlay');
const themeToggle = document.getElementById('themeToggle');
const savedTheme = localStorage.getItem('coffeeTheme');
document.documentElement.dataset.theme = savedTheme === 'dark' || savedTheme === 'light'
  ? savedTheme
  : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
function updateThemeButton() {
  const dark = document.documentElement.dataset.theme === 'dark';
  themeToggle.textContent = dark ? '☀️' : '🌙';
  themeToggle.setAttribute('aria-pressed', String(dark));
  themeToggle.setAttribute('aria-label', dark ? 'Включить светлую тему' : 'Включить тёмную тему');
}
updateThemeButton();
themeToggle.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('coffeeTheme', next);
  updateThemeButton();
});

if (burger && nav && navOverlay) {
  const openMenu = () => { nav.classList.add('is-open'); navOverlay.hidden = false; document.body.classList.add('menu-open'); burger.setAttribute('aria-expanded','true'); burger.setAttribute('aria-label','Закрыть меню'); };
  const closeMenu = () => { nav.classList.remove('is-open'); navOverlay.hidden = true; document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded','false'); burger.setAttribute('aria-label','Открыть меню'); };
  burger.addEventListener('click', () => burger.getAttribute('aria-expanded') === 'true' ? closeMenu() : openMenu());
  navOverlay.addEventListener('click', closeMenu);
  nav.addEventListener('click', e => { if (e.target.closest('.nav__link')) closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  window.matchMedia('(min-width: 768px)').addEventListener('change', e => { if (e.matches) closeMenu(); });
}

const sectionLinks = [...document.querySelectorAll('.section-nav a')];
const observedSections = sectionLinks.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      sectionLinks.forEach(link => link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id));
    });
  }, { rootMargin: '-25% 0px -65% 0px', threshold: 0 });
  observedSections.forEach(section => sectionObserver.observe(section));
}

const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightboxImage');
document.querySelectorAll('.gallery-item').forEach(item => {
  item.addEventListener('click', () => {
    lightboxImage.src = item.dataset.full;
    lightboxImage.alt = item.querySelector('img').alt;
    lightbox.showModal();
  });
});
document.getElementById('lightboxClose').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.close(); });
