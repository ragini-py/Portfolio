let containerEl = null;
let iframeEl = null;
let currentCloseHandler = null;
let currentThemeChangeHandler = null;
let currentProjectChangeHandler = null;
let isIframeReady = false;
let pendingInit = null;

function sendInitPayload(payload) {
  if (!payload || !iframeEl) return;
  try {
    iframeEl.focus();
    iframeEl.contentWindow?.postMessage({
      type: 'INIT',
      theme: payload.theme,
      view: payload.view,
      project: payload.project
    }, '*');
  } catch (err) {}
}

export function mountInsideNova(container, { onThemeChange, onClose, onProjectChange }) {
  containerEl = container;
  currentCloseHandler = onClose;
  currentThemeChangeHandler = onThemeChange;
  currentProjectChangeHandler = onProjectChange;

  container.innerHTML = `
    <iframe
      id="inside-nova-frame"
      src="/inside-nova.html"
      style="position:fixed;inset:0;width:100vw;height:100vh;border:0;display:block;z-index:9999;background:#07060c;cursor:default;"
      title="Systems Architecture & Projects Directory"
      tabindex="0"
    ></iframe>
  `;

  iframeEl = container.querySelector('#inside-nova-frame');

  const onReady = () => {
    isIframeReady = true;
    if (pendingInit) {
      sendInitPayload(pendingInit);
    }
  };

  iframeEl?.addEventListener('load', onReady);

  window.addEventListener('message', (e) => {
    if (e.data?.type === 'INSIDE_NOVA_READY') {
      onReady();
    }
    if (e.data?.type === 'CLOSE_INSIDE_NOVA') {
      closeInsideNova();
      currentCloseHandler?.();
    }
    if (e.data?.type === 'THEME_CHANGE' && e.data?.theme) {
      currentThemeChangeHandler?.(e.data.theme);
    }
    if (e.data?.type === 'PROJECT_CHANGE' && e.data?.project) {
      currentProjectChangeHandler?.(e.data.project, e.data.chapter);
    }
  });
}

export function openInsideNova(theme = 'dark', view = 'intro', project = null) {
  if (containerEl) {
    containerEl.hidden = false;
    document.body.classList.add('has-overlay');
    document.body.style.overflow = 'hidden';

    if (!project) {
      try {
        project = localStorage.getItem('agy_sim_project') || 'novagts';
      } catch (e) {
        project = 'novagts';
      }
    }

    pendingInit = { theme, view, project };
    sendInitPayload(pendingInit);

    // Staged triggers to ensure layout is measured after unhiding iframe
    requestAnimationFrame(() => {
      sendInitPayload(pendingInit);
      setTimeout(() => sendInitPayload(pendingInit), 60);
      setTimeout(() => sendInitPayload(pendingInit), 220);
    });
  }
}

export function closeInsideNova() {
  if (containerEl) {
    containerEl.hidden = true;
    document.body.classList.remove('has-overlay');
    document.body.style.overflow = '';
  }
}

export function updateInsideNovaTheme(theme) {
  try {
    iframeEl?.contentWindow?.postMessage({ type: 'SET_THEME', theme }, '*');
  } catch (err) {}
}
