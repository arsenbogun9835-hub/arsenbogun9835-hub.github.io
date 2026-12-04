/* Налаштування контактів: сюди приходять заявки з форми */
const CONFIG = {
  email: 'arsenbogun9835@gmail.com',
  telegram: 'https://t.me/AWDBerd'
};

(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* Year */
  $$('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });

  /* Nav: border on scroll */
  const nav = $('[data-nav]');
  const onScrollNav = () => nav.classList.toggle('is-scrolled', window.scrollY > 8);

  /* Mobile menu */
  const toggle = $('[data-toggle]');
  const menu = $('#menu');
  const setMenu = (open, focusBack = false) => {
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
    if (open) { const first = $('a', menu); if (first) first.focus(); }
    else if (focusBack) toggle.focus();
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false, true);
  });
  window.matchMedia('(min-width: 961px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });

  /* Phone bar: hidden while the hero or the form is on screen */
  const bar = $('[data-phonebar]');
  const seen = new Map();
  if (bar && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target, e.isIntersecting));
      const hide = Array.from(seen.values()).some(Boolean);
      bar.classList.toggle('is-visible', !hide && window.scrollY > 200);
    }, { threshold: 0.15 });
    [$('#top'), $('#contact'), $('.footer')].forEach((el) => el && io.observe(el));
  }

  /* Form: validate, then open the mail app with the request filled in */
  const form = $('[data-form]');
  if (form) {
    const status = $('.form__status', form);
    const rules = {
      name: { el: $('#f-name'), err: $('#e-name'), msg: 'Напишіть, як до вас звертатися' },
      contact: { el: $('#f-contact'), err: $('#e-contact'), msg: 'Залиште Telegram, телефон або email, щоб я міг відповісти' },
      message: { el: $('#f-msg'), err: $('#e-msg'), msg: 'Напишіть кілька слів про ваш бізнес' }
    };
    const check = (r) => {
      const ok = r.el.value.trim().length >= 2;
      r.el.setAttribute('aria-invalid', String(!ok));
      r.err.textContent = ok ? '' : r.msg;
      return ok;
    };
    Object.values(rules).forEach((r) => r.el.addEventListener('blur', () => { if (r.el.value) check(r); }));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      status.textContent = '';
      const results = Object.values(rules).map(check);
      if (results.includes(false)) {
        const firstBad = Object.values(rules).find((r) => r.el.getAttribute('aria-invalid') === 'true');
        if (firstBad) firstBad.el.focus();
        return;
      }
      const data = new FormData(form);
      const subject = `Заявка на сайт: ${data.get('type')}`;
      const body = [
        `Ім'я: ${data.get('name')}`,
        `Контакт: ${data.get('contact')}`,
        `Тип сайту: ${data.get('type')}`,
        '',
        String(data.get('message'))
      ].join('\n');
      window.location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      status.textContent = 'Відкриваю вашу пошту з готовим листом. Якщо вона не відкрилась — напишіть мені в Telegram.';
    });
  }

  /* Scroll loop */
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScrollNav(); ticking = false; });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScrollNav();
})();
