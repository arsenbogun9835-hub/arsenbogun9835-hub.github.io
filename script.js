/* Налаштування контактів: сюди приходять заявки з форми.
   web3formsKey — ключ з https://web3forms.com (вводите свою пошту, ключ приходить листом).
   Поки ключ порожній, форма відкриває поштову програму відвідувача, як раніше. */
const CONFIG = {
  email: 'arsenbogun9835@gmail.com',
  telegram: 'https://t.me/AWDBerd',
  web3formsKey: 'fdb98f6a-51c5-4fa8-8881-1e7145322c63'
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

  /* Form: validate, then send through Web3Forms (lead arrives by email).
     Without a key, or if sending fails, fall back to the visitor's mail app. */
  const form = $('[data-form]');
  if (form) {
    const status = $('.form__status', form);
    const submitBtn = $('button[type="submit"]', form);
    const say = (text, isError = false) => {
      status.textContent = text;
      status.classList.toggle('is-error', isError);
    };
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
    const openMail = (subject, body) => {
      window.location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };
    let sending = false;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (sending) return;
      say('');
      const results = Object.values(rules).map(check);
      if (results.includes(false)) {
        const firstBad = Object.values(rules).find((r) => r.el.getAttribute('aria-invalid') === 'true');
        if (firstBad) firstBad.el.focus();
        return;
      }
      const data = new FormData(form);
      if (data.get('botcheck')) return; // honeypot ticked: a bot, drop silently
      const name = String(data.get('name')).trim();
      const contact = String(data.get('contact')).trim();
      const type = String(data.get('type'));
      const message = String(data.get('message')).trim();
      const subject = `Заявка на сайт: ${type}`;
      const body = [`Ім'я: ${name}`, `Контакт: ${contact}`, `Тип сайту: ${type}`, '', message].join('\n');

      if (!CONFIG.web3formsKey) {
        openMail(subject, body);
        say('Відкриваю вашу пошту з готовим листом. Якщо вона не відкрилась — напишіть мені в Telegram.');
        return;
      }

      sending = true;
      submitBtn.disabled = true;
      say('Надсилаю…');
      const payload = {
        access_key: CONFIG.web3formsKey,
        subject,
        from_name: 'Портфоліо — заявка',
        "Ім'я": name,
        'Контакт': contact,
        'Тип сайту': type,
        'Про бізнес': message
      };
      // If the contact is an email, "Reply" in Gmail goes straight to the client
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) payload.replyto = contact;
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload)
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.success) throw new Error(json.message || `HTTP ${res.status}`);
        form.reset();
        Object.values(rules).forEach((r) => r.el.removeAttribute('aria-invalid'));
        say('Дякую! Заявку отримав, відповім того ж дня.');
      } catch (err) {
        say('Не вдалося надіслати. Напишіть мені в Telegram @AWDBerd або спробуйте ще раз.', true);
      } finally {
        sending = false;
        submitBtn.disabled = false;
      }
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
