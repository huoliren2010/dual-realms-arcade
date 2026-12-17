import './style.css';
import { COPY, DualRealmsCopy, Lang } from './i18n';
import { DualRealmAmbience } from './ambientCanvas';

const STORAGE_KEY = 'dual-realms-lang';

function detectInitialLang(): Lang {
  const params = new URLSearchParams(window.location.search);
  const qLang = params.get('lang');
  if (qLang === 'en' || qLang === 'zh') {
    return qLang;
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'zh') {
      return saved;
    }
  } catch {
    // Ignore storage restriction
  }
  return 'zh';
}

function applyLanguage(shell: HTMLElement, lang: Lang): void {
  const dict = COPY[lang];
  shell.dataset.lang = lang;
  document.documentElement.lang = dict.htmlLang;
  document.title = dict.pageTitle;

  const nodes = shell.querySelectorAll<HTMLElement>('[data-i18n]');
  nodes.forEach((el) => {
    const key = el.dataset.i18n as keyof DualRealmsCopy | undefined;
    if (key && key in dict) {
      el.textContent = dict[key];
    }
  });

  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Ignore storage restriction
  }
}

function bootstrap(): void {
  const shell = document.getElementById('portal-shell');
  const langBtn = document.getElementById('lang-toggle');
  const spPanel = document.getElementById('realm-spirit');
  const noPanel = document.getElementById('realm-neon');
  const spCanvas = document.getElementById('canvas-spirit') as HTMLCanvasElement | null;
  const noCanvas = document.getElementById('canvas-neon') as HTMLCanvasElement | null;

  if (!shell || !langBtn || !spPanel || !noPanel || !spCanvas || !noCanvas) {
    return;
  }

  let currentLang: Lang = detectInitialLang();
  applyLanguage(shell, currentLang);

  langBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    currentLang = currentLang === 'zh' ? 'en' : 'zh';
    applyLanguage(shell, currentLang);
  });

  const ambience = new DualRealmAmbience(spCanvas, noCanvas);
  ambience.start();

  const setFocus = (focus: 'spirit' | 'neon' | 'none') => {
    shell.dataset.focus = focus;
    ambience.setFocus(focus);
  };

  const wirePanel = (panel: HTMLElement, realm: 'spirit' | 'neon') => {
    panel.addEventListener('pointerenter', () => setFocus(realm));
    panel.addEventListener('focusin', () => setFocus(realm));
    panel.addEventListener('pointerleave', () => {
      if (shell.dataset.focus === realm) {
        setFocus('none');
      }
      panel.style.setProperty('--px', '0');
      panel.style.setProperty('--py', '0');
    });
    panel.addEventListener('focusout', (e) => {
      const next = e.relatedTarget as Node | null;
      if (!next || !panel.contains(next)) {
        if (shell.dataset.focus === realm) {
          setFocus('none');
        }
      }
    });

    // Subtle pointer parallax on the Trio hero stage
    panel.addEventListener('pointermove', (e) => {
      const rect = panel.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      panel.style.setProperty('--px', nx.toFixed(3));
      panel.style.setProperty('--py', ny.toFixed(3));
    });

    // Full-card click interaction (excluding direct clicks on <a> or <button> or active text selection)
    panel.addEventListener('click', (e) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('a, button')) return;
      const selection = window.getSelection();
      if (selection && selection.toString().trim().length > 0) return;

      const href = panel.dataset.href;
      if (href) {
        window.open(href, '_blank', 'noopener,noreferrer');
      }
    });
  };

  wirePanel(spPanel, 'spirit');
  wirePanel(noPanel, 'neon');

  (window as unknown as Record<string, unknown>).__DUAL_REALMS__ = {
    getLang: () => currentLang,
    setLang: (lang: Lang) => {
      currentLang = lang;
      applyLanguage(shell, currentLang);
    },
    setFocus,
  };
}

bootstrap();
