'use strict';

(() => {
  const dialog = document.querySelector('[data-viewer]');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const root = document.documentElement;
  const title = dialog.querySelector('.viewer-heading');
  const help = dialog.querySelector('.viewer-help');
  const close = dialog.querySelector('.viewer-close');
  const viewport = dialog.querySelector('.viewer-scroll');
  const stage = dialog.querySelector('.viewer-stage');
  const message = dialog.querySelector('.viewer-message');
  const error = dialog.querySelector('.viewer-error');
  const errorMessage = error.querySelector('[role="alert"]');
  const directLink = error.querySelector('a');
  const output = dialog.querySelector('.viewer-value');
  const zoomOut = dialog.querySelector('[data-zoom="out"]');
  const zoomIn = dialog.querySelector('[data-zoom="in"]');
  const reset = dialog.querySelector('[data-zoom="reset"]');
  const triggerSelector = 'a[data-viewer-chart], a[data-viewer-preview]';
  const levels = [100, 125, 150, 200, 250, 300, 400];
  const labels = {
    fr: {
      chart: 'Agrandir le graphique',
      preview: 'Agrandir l’infographie',
      close: 'Fermer',
      help: 'Utilisez les commandes de zoom, puis faites défiler le visuel pour le parcourir.',
      region: 'Zone de défilement du visuel',
      out: 'Réduire le zoom',
      in: 'Augmenter le zoom',
      reset: 'Réinitialiser',
      loading: 'Chargement du visuel…',
      error: 'Le visuel n’a pas pu être chargé.',
      direct: 'Ouvrir le fichier directement',
      percent: ' %'
    },
    en: {
      chart: 'Enlarge chart',
      preview: 'Enlarge infographic',
      close: 'Close',
      help: 'Use the zoom controls, then scroll to explore the image.',
      region: 'Image scroll area',
      out: 'Zoom out',
      in: 'Zoom in',
      reset: 'Reset',
      loading: 'Loading image…',
      error: 'The image could not be loaded.',
      direct: 'Open the file directly',
      percent: '%'
    }
  };
  let session;

  function updateControls() {
    const { level, ready, text } = session;
    output.value = levels[level] + text.percent;
    zoomOut.setAttribute('aria-disabled', String(!ready || level === 0));
    zoomIn.setAttribute('aria-disabled', String(!ready || level === levels.length - 1));
    reset.setAttribute('aria-disabled', String(!ready || level === 0));
  }

  function sizeImage(preserveCenter) {
    if (!session?.ready || !dialog.open) return;
    const { image, level } = session;
    const frame = viewport.getBoundingClientRect();
    const before = image.getBoundingClientRect();
    const x = (frame.left + viewport.clientWidth / 2 - before.left) / before.width;
    const y = (frame.top + viewport.clientHeight / 2 - before.top) / before.height;
    const padding = getComputedStyle(stage);
    const width = viewport.clientWidth - parseFloat(padding.paddingLeft) - parseFloat(padding.paddingRight);
    const height = viewport.offsetHeight - parseFloat(padding.paddingTop) - parseFloat(padding.paddingBottom);
    const ratio = image.naturalWidth / image.naturalHeight;
    const fit = Math.max(1, Math.min(width, height * ratio));
    image.style.width = `${Math.floor(fit * levels[level]) / 100}px`;

    if (preserveCenter && before.width > 0) {
      const after = image.getBoundingClientRect();
      viewport.scrollLeft += after.left + x * after.width - frame.left - viewport.clientWidth / 2;
      viewport.scrollTop += after.top + y * after.height - frame.top - viewport.clientHeight / 2;
    } else {
      viewport.scrollLeft = 0;
      viewport.scrollTop = 0;
    }
  }

  function setZoom(level) {
    if (!dialog.open || !session?.ready || level === session.level || level < 0 || level >= levels.length) return;
    session.level = level;
    sizeImage(level > 0);
    updateControls();
  }

  function openViewer(trigger, preview, caption) {
    const text = labels[root.lang] || labels.fr;
    title.textContent = caption;
    help.textContent = text.help;
    close.textContent = text.close;
    viewport.setAttribute('aria-label', text.region);
    zoomOut.setAttribute('aria-label', text.out);
    zoomIn.setAttribute('aria-label', text.in);
    reset.textContent = text.reset;
    message.textContent = text.loading;
    message.hidden = false;
    error.hidden = true;

    const image = new Image();
    image.className = 'viewer-image';
    image.alt = preview.alt;
    const current = session = {
      trigger, image, text, level: 0, ready: false,
      pageX: window.scrollX, pageY: window.scrollY
    };
    updateControls();
    try {
      dialog.showModal();
    } catch {
      session = undefined;
      return false;
    }

    root.classList.add('viewer-open');
    close.focus({ preventScroll: true });

    image.addEventListener('load', () => {
      if (session !== current || !dialog.open) return;
      message.hidden = true;
      stage.prepend(image);
      current.ready = true;
      sizeImage(false);
      updateControls();
    }, { once: true });
    image.addEventListener('error', () => {
      if (session !== current || !dialog.open) return;
      message.hidden = true;
      directLink.href = trigger.href;
      directLink.textContent = text.direct;
      error.hidden = false;
      errorMessage.textContent = text.error;
    }, { once: true });
    image.src = trigger.href;
    return true;
  }

  document.querySelectorAll(triggerSelector).forEach(trigger => {
    const text = labels[trigger.closest('[lang]')?.lang] || labels.fr;
    const action = document.createElement('span');
    action.className = 'viewer-trigger-label';
    action.textContent = trigger.hasAttribute('data-viewer-chart') ? text.chart : text.preview;
    trigger.prepend(action);
    const previousLabel = trigger.getAttribute('aria-label');
    if (previousLabel) trigger.removeAttribute('aria-label');
    trigger.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
          event.shiftKey || event.altKey || session || !trigger.getClientRects().length) return;
      const preview = trigger.querySelector('img');
      const caption = trigger.closest('figure')?.querySelector('figcaption')?.textContent.trim() || preview?.alt;
      if (!preview || !caption) return;
      if (openViewer(trigger, preview, caption)) {
        event.preventDefault();
      } else {
        action.remove();
        if (previousLabel) trigger.setAttribute('aria-label', previousLabel);
      }
    });
  });

  close.addEventListener('click', () => dialog.close());
  zoomOut.addEventListener('click', () => session && setZoom(session.level - 1));
  zoomIn.addEventListener('click', () => session && setZoom(session.level + 1));
  reset.addEventListener('click', () => setZoom(0));
  if (typeof ResizeObserver === 'function') {
    const observer = new ResizeObserver(() => sizeImage(session?.level > 0));
    observer.observe(viewport, { box: 'border-box' });
  } else {
    window.addEventListener('resize', () => sizeImage(session?.level > 0));
  }

  dialog.addEventListener('close', () => {
    const closed = session;
    if (!closed) return;
    session = undefined;
    root.classList.remove('viewer-open');
    closed.image.remove();
    closed.image.removeAttribute('src');
    error.hidden = true;
    errorMessage.textContent = '';
    directLink.removeAttribute('href');
    const figure = closed.trigger.closest('figure');
    const returnTarget = closed.trigger.getClientRects().length
      ? closed.trigger
      : Array.from(figure?.querySelectorAll(triggerSelector) || []).find(link => link.getClientRects().length);
    if (window.scrollX !== closed.pageX || window.scrollY !== closed.pageY) {
      window.scrollTo(closed.pageX, closed.pageY);
    }
    if (returnTarget) {
      returnTarget.focus({ preventScroll: true });
      const bounds = returnTarget.getBoundingClientRect();
      if (bounds.top < 0 || bounds.bottom > window.innerHeight ||
          bounds.left < 0 || bounds.right > window.innerWidth) {
        returnTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    }
  });
})();
