'use strict';

(() => {
  const root = document.documentElement;
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');
  const languageButtons = document.querySelectorAll('[data-lang]');
  const mobile = window.matchMedia('(max-width: 680px)');
  const storageKey = 'portfolioLanguage';
  const labels = {
    fr: {
      home: 'Accueil',
      projects: 'Projets',
      about: 'À propos',
      legal: 'Mentions légales et confidentialité',
      contact: 'Me contacter',
      skip: 'Aller au contenu',
      open: 'Ouvrir le menu',
      close: 'Fermer le menu',
      nav: 'Navigation principale',
      language: 'Langue',
      links: 'Liens professionnels',
      portrait: 'Emplacement provisoire du portrait',
      translationFirst: 'De la curiosité naît la connaissance,',
      translationSecond: 'de la connaissance naît la création.'
    },
    en: {
      home: 'Home',
      projects: 'Projects',
      about: 'About me',
      legal: 'Legal notice and privacy policy',
      contact: 'Contact me',
      skip: 'Skip to main content',
      open: 'Open menu',
      close: 'Close menu',
      nav: 'Main navigation',
      language: 'Language',
      links: 'Professional links',
      portrait: 'Temporary portrait placeholder',
      translationFirst: 'From curiosity comes knowledge,',
      translationSecond: 'from knowledge comes creation.'
    }
  };
  const homeTitle = document.title;
  let language = 'fr';
  let menuOpen = false;

  function setMenu(open, restoreFocus = false) {
    menuOpen = open;
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', labels[language][open ? 'close' : 'open']);
    if (restoreFocus) menu.focus();
    nav.classList.toggle('open', open);
  }

  function translate(selector, key, apply) {
    document.querySelectorAll(selector).forEach(element => {
      const value = labels[language][element.dataset[key]];
      if (value !== undefined) apply(element, value);
    });
  }

  function setLanguage(value) {
    language = value === 'en' ? 'en' : 'fr';
    root.lang = language;
    translate('[data-t]', 't', (element, text) => { element.textContent = text; });
    translate('[data-aria]', 'aria', (element, text) => element.setAttribute('aria-label', text));
    translate('[data-alt]', 'alt', (element, text) => { element.alt = text; });
    languageButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.lang === language));
    });
    const page = root.dataset.page;
    document.title = page === 'home' ? homeTitle : `${labels[language][page]} | Jonathan Audinot`;
    setMenu(menuOpen);
  }

  function syncMenuLayout() {
    const active = document.activeElement;
    // Move focus before hiding the focused control or link.
    if (mobile.matches) {
      if (nav.contains(active)) {
        nav.classList.add('open');
        root.classList.add('mobile-menu');
        setMenu(false, true);
      } else {
        root.classList.add('mobile-menu');
        setMenu(false);
      }
    } else {
      root.classList.remove('mobile-menu');
      setMenu(false);
      if (active === menu) {
        (nav.querySelector('[aria-current="page"]') || nav.querySelector('a')).focus();
      }
    }
  }

  menu.addEventListener('click', () => setMenu(!menuOpen));
  nav.addEventListener('click', event => {
    if (menuOpen && event.target.closest('a')) setMenu(false, true);
  });
  document.addEventListener('click', event => {
    if (menuOpen && !nav.contains(event.target) && !menu.contains(event.target)) {
      setMenu(false, nav.contains(document.activeElement));
    }
  });
  document.addEventListener('keydown', event => {
    if (menuOpen && event.key === 'Escape') {
      event.preventDefault();
      setMenu(false, true);
    }
  });
  mobile.addEventListener('change', syncMenuLayout);

  languageButtons.forEach(button => {
    button.addEventListener('click', () => {
      setLanguage(button.dataset.lang);
      try {
        localStorage.setItem(storageKey, language);
      } catch {
        // The selected language still applies to the current page.
      }
    });
  });

  let preference;
  try {
    preference = localStorage.getItem(storageKey);
  } catch {
    // French is the fallback when storage is unavailable.
  }
  setLanguage(preference);
  syncMenuLayout();
  root.classList.add('js');
})();
