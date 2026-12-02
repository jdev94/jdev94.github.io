'use strict';

(() => {
  const root = document.documentElement;
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');
  const languageButtons = document.querySelectorAll('[data-lang]');
  const localizedArticles = document.querySelectorAll('.legal article[lang], .study[lang]');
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
      greeting: "Bonjour, moi c'est Jonathan.",
      cvStatus: "CV disponible prochainement",
      aboutP1: "J'ai toujours aimé l'informatique, mais c'est au cours de ma reconversion professionnelle que j'ai découvert l'analyse de données. J'aime explorer les données, repérer des tendances, chercher à les expliquer et vérifier mes hypothèses. Il arrive que les résultats contredisent mon intuition, et c'est justement ce qui rend l'exercice intéressant.",
      aboutP2: "J'aime aussi rendre les informations complexes compréhensibles et en tirer des conclusions utiles à la prise de décision.",
      aboutP3: "Cette curiosité m'a amené à approfondir les mathématiques et à m'intéresser à l'épistémologie, qui nourrit ma réflexion sur la fiabilité des sources et les limites de nos interprétations.",
      aboutP4: "Je m'intéresse aussi à l'intelligence artificielle. Comprendre ses mécanismes m'a permis de passer de l'émerveillement à l'expérimentation, sans perdre de vue les risques qu'elle soulève.",
      aboutP5: "Mon objectif est de devenir Data Analyst et d'élargir mes connaissances en science des données, notamment en machine learning. J'apprends beaucoup par moi-même et mes projets me permettent de mettre mes connaissances en pratique.",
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
      greeting: "Hi, I'm Jonathan.",
      cvStatus: "CV coming soon",
      aboutP1: "I've always enjoyed computing, but it was during my career change that I discovered data analysis. I like exploring data, spotting patterns, trying to explain them and testing my hypotheses. Sometimes the results go against my intuition, and that's exactly what makes the process interesting.",
      aboutP2: "I also enjoy making complex information easier to understand and drawing conclusions that help inform decisions.",
      aboutP3: "That curiosity has led me to delve deeper into mathematics and develop an interest in epistemology, which shapes the way I think about the reliability of sources and the limits of our interpretations.",
      aboutP4: "I'm also interested in artificial intelligence. Understanding how it works has allowed me to move from wonder to experimentation, without losing sight of the risks it poses.",
      aboutP5: "My goal is to become a data analyst and broaden my knowledge of data science, particularly machine learning. Much of my learning is self-directed, and my projects give me the opportunity to put what I learn into practice.",
      translationFirst: 'From curiosity comes knowledge,',
      translationSecond: 'from knowledge comes creation.'
    }
  };
  const initialTitle = document.title;
  const englishPageTitle = root.dataset.pageTitleEn;
  const description = document.querySelector('meta[name="description"][data-description-en]');
  const frenchDescription = description?.content;
  const localizedText = Array.from(document.querySelectorAll('[data-en]'), element => ({
    element,
    fr: element.textContent,
    en: element.dataset.en
  }));
  const localizedAttributes = ['alt', 'src', 'title'].flatMap(attribute =>
    Array.from(document.querySelectorAll(`[data-${attribute}-en]`), element => ({
      element,
      attribute,
      fr: element.getAttribute(attribute),
      en: element.getAttribute(`data-${attribute}-en`)
    }))
  );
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
    localizedArticles.forEach(article => {
      article.hidden = article.lang !== language;
    });
    translate('[data-t]', 't', (element, text) => { element.textContent = text; });
    translate('[data-aria]', 'aria', (element, text) => element.setAttribute('aria-label', text));
    translate('[data-alt]', 'alt', (element, text) => { element.alt = text; });
    localizedText.forEach(entry => {
      entry.element.textContent = entry[language];
    });
    localizedAttributes.forEach(entry => {
      const { element, attribute } = entry;
      const translated = entry[language];
      if (element.getAttribute(attribute) === translated) return;
      if (translated === null) {
        element.removeAttribute(attribute);
      } else {
        element.setAttribute(attribute, translated);
      }
    });
    languageButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.lang === language));
    });
    const page = root.dataset.page;
    if (englishPageTitle) {
      document.title = language === 'en' ? englishPageTitle : initialTitle;
    } else {
      document.title = page === 'home' ? initialTitle : `${labels[language][page]} | Jonathan Audinot`;
    }
    if (description) {
      description.content = language === 'en' ? description.dataset.descriptionEn : frenchDescription;
    }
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
        const destination = nav.querySelector('[aria-current="page"]')
          || nav.querySelector('.is-section-active')
          || nav.querySelector('a');
        destination.focus();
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
