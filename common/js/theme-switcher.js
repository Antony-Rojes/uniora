/* ==========================================================================
   UNIORA TEMPORARY THEME SWITCHER (ISOLATED MODULE)
   File: common/js/theme-switcher.js
   Remove this file + import in navbar.js?v=11 + themes.css to revert cleanly.
   ========================================================================== */

const THEME_STORAGE_KEY = 'uniora_temp_theme';

export const UNIORA_THEMES = [
  {
    id: 'current',
    label: 'Current',
    dots: ['#4F46E5', '#A78BFA', '#38BDF8']
  },
  {
    id: 'champagne-bronze',
    label: 'Champagne Bronze',
    dots: ['#FFEB97', '#B48C48', '#553714']
  },
  {
    id: 'obsidian-ember',
    label: 'Obsidian Ember',
    dots: ['#14110D', '#F59E0B', '#2DD4BF']
  },
  {
    id: 'navy-crimson',
    label: 'Navy & Crimson',
    dots: ['#0B2545', '#133E87', '#DC2626']
  }
];

function getSavedTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (UNIORA_THEMES.some(t => t.id === saved)) return saved;
  } catch (e) {}
  return 'current';
}

export function applyTheme(themeId) {
  const valid = UNIORA_THEMES.some(t => t.id === themeId) ? themeId : 'current';
  if (valid === 'current') {
    document.documentElement.removeAttribute('data-uniora-theme');
  } else {
    document.documentElement.setAttribute('data-uniora-theme', valid);
  }
  try {
    localStorage.setItem(THEME_STORAGE_KEY, valid);
  } catch (e) {}
  return valid;
}

// Ensure themes.css is loaded even if global.css was cached
(function ensureThemesStylesheet() {
  if (document.getElementById('unioraThemesCss')) return;
  const isLoaded = Array.from(document.styleSheets || []).some(
    s => s.href && s.href.includes('themes.css')
  );
  if (!isLoaded) {
    const link = document.createElement('link');
    link.id = 'unioraThemesCss';
    link.rel = 'stylesheet';
    link.href = new URL('../css/themes.css?v=2', import.meta.url).href;
    document.head.appendChild(link);
  }
})();

// Apply immediately on module load to minimize flash
applyTheme(getSavedTheme());

function renderDotsHtml(dots) {
  return `<span class="theme-dots" aria-hidden="true">${dots
    .map(c => `<span class="theme-dot" style="background:${c}"></span>`)
    .join('')}</span>`;
}

export function initThemeSwitcher() {
  const navbarRight = document.querySelector('.navbar-right');
  if (!navbarRight || document.getElementById('unioraThemeSwitcher')) return;

  let activeId = applyTheme(getSavedTheme());

  const wrapper = document.createElement('div');
  wrapper.className = 'theme-switcher';
  wrapper.id = 'unioraThemeSwitcher';

  const buildUI = () => {
    const activeTheme = UNIORA_THEMES.find(t => t.id === activeId) || UNIORA_THEMES[0];
    wrapper.innerHTML = `
      <button
        type="button"
        class="theme-switcher-btn"
        id="themeSwitcherBtn"
        aria-haspopup="listbox"
        aria-expanded="false"
        aria-label="Switch colour theme: ${activeTheme.label}"
        title="Switch colour theme (${activeTheme.label})"
      >
        ${renderDotsHtml(activeTheme.dots)}
        <span class="theme-switcher-label">${activeTheme.label}</span>
        <span class="theme-switcher-chevron" aria-hidden="true">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </span>
      </button>
      <div class="theme-switcher-menu" id="themeSwitcherMenu" role="listbox" aria-label="Colour themes">
        ${UNIORA_THEMES.map(theme => `
          <button
            type="button"
            class="theme-option ${theme.id === activeId ? 'is-selected' : ''}"
            data-theme-id="${theme.id}"
            role="option"
            aria-selected="${theme.id === activeId}"
          >
            <span class="theme-option-left">
              ${renderDotsHtml(theme.dots)}
              <span>${theme.label}</span>
            </span>
            <span class="theme-option-check" aria-hidden="true">✓</span>
          </button>
        `).join('')}
      </div>
    `;

    const btn = wrapper.querySelector('#themeSwitcherBtn');
    const toggleOpen = force => {
      const next = typeof force === 'boolean' ? force : !wrapper.classList.contains('is-open');
      wrapper.classList.toggle('is-open', next);
      if (btn) btn.setAttribute('aria-expanded', String(next));
    };

    if (btn) {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        toggleOpen();
      });
    }

    wrapper.querySelectorAll('.theme-option').forEach(opt => {
      opt.addEventListener('click', e => {
        e.stopPropagation();
        activeId = applyTheme(opt.dataset.themeId);
        wrapper.classList.remove('is-open');
        buildUI();
      });
    });
  };

  buildUI();

  const clockEl = document.getElementById('navbarClock');
  if (clockEl && clockEl.parentElement === navbarRight) {
    navbarRight.insertBefore(wrapper, clockEl);
  } else {
    navbarRight.insertBefore(wrapper, navbarRight.firstChild);
  }

  document.addEventListener('click', e => {
    if (!wrapper.contains(e.target)) {
      wrapper.classList.remove('is-open');
      const btn = wrapper.querySelector('#themeSwitcherBtn');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && wrapper.classList.contains('is-open')) {
      wrapper.classList.remove('is-open');
      const btn = wrapper.querySelector('#themeSwitcherBtn');
      if (btn) {
        btn.setAttribute('aria-expanded', 'false');
        btn.focus();
      }
    }
  });
}
