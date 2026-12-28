/* ==========================================================================
   UNIORA PLATFORM — REACT 18 UI SHELL COMPONENTS
   File: common/js/uniora-react-ui.js
   Renders the shared Topbar (Search + Cmd+K, + Ask UNIORA, Clock) and
   supports React-powered glass UI elements across all UNIORA pages.
   ========================================================================== */

import React from 'https://esm.sh/react@18.3.1';
import { createRoot } from 'https://esm.sh/react-dom@18.3.1/client';

const h = React.createElement;

function resolveFeatureUrl(relativeFromRoot) {
  const path = window.location.pathname.toLowerCase();
  if (path.includes('/features/')) {
    return `../../../${relativeFromRoot}`;
  }
  if (path.includes('/dashboard/')) {
    return `../${relativeFromRoot}`;
  }
  return `/${relativeFromRoot}`;
}

export function UnioraLogo() {
  return h(
    'span',
    { className: 'uniora-svg-logo' },
    h(
      'svg',
      {
        className: 'uniora-logo-mark',
        width: 30,
        height: 30,
        viewBox: '0 0 36 36',
        fill: 'none',
        xmlns: 'http://www.w3.org/2000/svg',
        'aria-hidden': 'true'
      },
      h(
        'defs',
        null,
        h(
          'linearGradient',
          { id: 'unioraReactLogoGrad', x1: '2', y1: '2', x2: '34', y2: '34', gradientUnits: 'userSpaceOnUse' },
          h('stop', { offset: '0%', stopColor: '#7C3AED' }),
          h('stop', { offset: '55%', stopColor: '#6366F1' }),
          h('stop', { offset: '100%', stopColor: '#38BDF8' })
        )
      ),
      h('rect', { x: 2, y: 2, width: 32, height: 32, rx: 10, fill: 'url(#unioraReactLogoGrad)' }),
      h('path', {
        d: 'M12 11.5V19.5C12 22.8137 14.6863 25.5 18 25.5C21.3137 25.5 24 22.8137 24 19.5V11.5',
        stroke: '#FFFFFF',
        strokeWidth: 2.75,
        strokeLinecap: 'round'
      }),
      h('circle', { cx: 18, cy: 11.5, r: 2.2, fill: '#E0F2FE' })
    ),
    h('span', { className: 'uniora-logo-wordmark' }, 'UNIORA')
  );
}

const QUICK_ROUTES = [
  { label: 'Dashboard', desc: 'Overview, stats & citizen portals', path: 'dashboard/index.html', tag: 'Home' },
  { label: 'Explore Schemes', desc: 'Browse 577+ Central & TN welfare schemes', path: 'features/01_scheme_recommendation/frontend/index.html', tag: 'Schemes' },
  { label: 'My Documents', desc: 'Upload & verify certificates', path: 'features/03_documents_verification/frontend/index.html', tag: 'Docs' },
  { label: 'Eligible Schemes', desc: 'Schemes matched to your profile', path: 'features/04_eligible_schemes/frontend/index.html', tag: 'Match' },
  { label: 'My Readiness', desc: 'Readiness score & missing requirements', path: 'features/05_my_readiness/frontend/index.html', tag: 'Score' },
  { label: 'Govt. Services Nearby', desc: 'e-Sevai centers & Tamil Nadu offices', path: 'features/06_government_services/frontend/index.html', tag: 'Nearby' },
  { label: 'Ask UNIORA AI', desc: 'AI assistant for scheme & eligibility queries', path: 'features/02_ask_uniora/frontend/index.html', tag: 'AI Chat' },
  { label: 'My Profile', desc: 'Manage citizen demographics & account', path: 'features/10_profile/frontend/index.html', tag: 'Profile' },
  { label: 'Help & FAQ', desc: 'Citizen knowledge base', path: 'features/07_faq/frontend/index.html', tag: 'Help' }
];

function GlobalQuickSearch() {
  const [query, setQuery] = React.useState('');
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const inputRef = React.useRef(null);

  React.useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    const base = resolveFeatureUrl('features/01_scheme_recommendation/frontend/index.html');
    window.location.href = trimmed ? `${base}?search=${encodeURIComponent(trimmed)}` : base;
  };

  const filteredRoutes = QUICK_ROUTES.filter((r) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return r.label.toLowerCase().includes(q) || r.desc.toLowerCase().includes(q) || r.tag.toLowerCase().includes(q);
  });

  return h(
    React.Fragment,
    null,
    h(
      'form',
      { className: 'uniora-header-search', onSubmit: handleSubmit, role: 'search' },
      h(
        'svg',
        {
          className: 'uniora-header-search-icon',
          width: 15,
          height: 15,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 2,
          'aria-hidden': 'true'
        },
        h('circle', { cx: 11, cy: 11, r: 8 }),
        h('line', { x1: 21, y1: 21, x2: 16.65, y2: 16.65 })
      ),
      h('input', {
        ref: inputRef,
        type: 'search',
        className: 'uniora-header-search-input',
        placeholder: 'Search UNIORA schemes...',
        'aria-label': 'Search UNIORA schemes',
        value: query,
        onChange: (e) => setQuery(e.target.value)
      }),
      h(
        'button',
        {
          type: 'button',
          className: 'uniora-header-kbd',
          onClick: () => setPaletteOpen(true),
          title: 'Open Quick Command Palette (⌘K)'
        },
        '⌘ K'
      )
    ),
    paletteOpen
      ? h(
          'div',
          {
            style: {
              position: 'fixed',
              inset: 0,
              zIndex: 9999,
              background: 'rgba(5, 4, 14, 0.72)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'center',
              paddingTop: '92px',
              paddingInline: '16px'
            },
            onClick: () => setPaletteOpen(false)
          },
          h(
            'div',
            {
              style: {
                width: '100%',
                maxWidth: '580px',
                borderRadius: '22px',
                padding: '18px',
                background: 'linear-gradient(155deg, rgba(24, 19, 58, 0.92), rgba(12, 10, 32, 0.96))',
                border: '1px solid rgba(216, 180, 254, 0.34)',
                boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,0.30), 0 28px 64px rgba(0,0,0,0.68)',
                color: '#F8FAFC'
              },
              onClick: (e) => e.stopPropagation()
            },
            h(
              'form',
              { onSubmit: handleSubmit, style: { display: 'flex', gap: '10px', marginBottom: '14px' } },
              h('input', {
                type: 'search',
                autoFocus: true,
                value: query,
                onChange: (e) => setQuery(e.target.value),
                placeholder: 'Type a page or scheme keyword and press Enter...',
                style: {
                  flex: 1,
                  padding: '11px 14px',
                  borderRadius: '12px',
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(216,180,254,0.30)',
                  color: '#FFFFFF',
                  fontSize: '14px',
                  outline: 'none'
                }
              }),
              h(
                'button',
                {
                  type: 'button',
                  onClick: () => setPaletteOpen(false),
                  style: {
                    padding: '0 14px',
                    borderRadius: '12px',
                    background: 'rgba(255,255,255,0.09)',
                    border: '1px solid rgba(216,180,254,0.28)',
                    color: '#E2E8F0',
                    cursor: 'pointer'
                  }
                },
                'Esc'
              )
            ),
            h(
              'div',
              { style: { display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '340px', overflowY: 'auto' } },
              filteredRoutes.map((r) =>
                h(
                  'a',
                  {
                    key: r.path,
                    href: resolveFeatureUrl(r.path),
                    style: {
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 12px',
                      borderRadius: '12px',
                      textDecoration: 'none',
                      color: '#F8FAFC',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(216,180,254,0.16)'
                    }
                  },
                  h(
                    'div',
                    null,
                    h('div', { style: { fontWeight: 700, fontSize: '14px', color: '#FFFFFF' } }, r.label),
                    h('div', { style: { fontSize: '12px', color: '#CBD5E1' } }, r.desc)
                  ),
                  h(
                    'span',
                    {
                      style: {
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '3px 8px',
                        borderRadius: '999px',
                        background: 'rgba(124, 58, 237, 0.35)',
                        border: '1px solid rgba(196, 181, 253, 0.35)',
                        color: '#EDE9FE'
                      }
                    },
                    r.tag
                  )
                )
              )
            )
          )
        )
      : null
  );
}

function AskQuickAction() {
  return h(
    'a',
    {
      href: resolveFeatureUrl('features/02_ask_uniora/frontend/index.html'),
      className: 'uniora-header-new-chat'
    },
    h('span', { className: 'uniora-new-chat-plus', 'aria-hidden': 'true' }, '+'),
    h('span', null, 'New Chat')
  );
}

function AskRightRail() {
  return h(
    'aside',
    { className: 'uniora-ask-rail', 'aria-label': 'Assistant Overview' },
    h(
      'div',
      { className: 'uniora-rail-card uniora-rail-hero-card' },
      h('div', { className: 'uniora-rail-badge-row' }, h('span', { className: 'uniora-rail-model' }, 'UNIORA AI ✦')),
      h('p', { className: 'uniora-rail-sub' }, 'Rule-based intelligence across 577+ Central & Tamil Nadu welfare schemes.'),
      h(
        'div',
        { className: 'uniora-rail-prism-orb', 'aria-hidden': 'true' },
        h('div', { className: 'uniora-orb-layer uniora-orb-1' }),
        h('div', { className: 'uniora-orb-layer uniora-orb-2' }),
        h('div', { className: 'uniora-orb-sphere' })
      )
    ),
    h(
      'div',
      { className: 'uniora-rail-card' },
      h('h3', { className: 'uniora-rail-title' }, 'Capabilities'),
      h(
        'ul',
        { className: 'uniora-rail-list' },
        h('li', null, h('span', null, 'Scheme Discovery'), h('span', { className: 'uniora-rail-check' }, '✓')),
        h('li', null, h('span', null, 'Eligibility Matching'), h('span', { className: 'uniora-rail-check' }, '✓')),
        h('li', null, h('span', null, 'Document Checklist'), h('span', { className: 'uniora-rail-check' }, '✓')),
        h('li', null, h('span', null, 'TN e-Sevai Guidance'), h('span', { className: 'uniora-rail-check' }, '✓'))
      )
    ),
    h(
      'div',
      { className: 'uniora-rail-card' },
      h('h3', { className: 'uniora-rail-title' }, 'Coverage'),
      h(
        'div',
        { className: 'uniora-rail-stats' },
        h('div', { className: 'uniora-rail-stat-row' }, h('span', null, 'Indexed Schemes'), h('strong', null, '577+')),
        h('div', { className: 'uniora-rail-stat-row' }, h('span', null, 'Govt. Departments'), h('strong', null, '28+')),
        h('div', { className: 'uniora-rail-stat-row' }, h('span', null, 'Official Portals'), h('strong', null, '12'))
      )
    )
  );
}

function ensureLiquidGlassOverrideStylesheet() {
  if (document.getElementById('unioraLiquidGlassOverrideCss')) return;
  const link = document.createElement('link');
  link.id = 'unioraLiquidGlassOverrideCss';
  link.rel = 'stylesheet';
  link.href = resolveFeatureUrl('common/css/liquid-glass-override.css?v=4');
  document.head.appendChild(link);
}

export function mountReactHeaderEnhancements() {
  ensureLiquidGlassOverrideStylesheet();
  const brand = document.querySelector('.navbar-brand');
  if (brand && !brand.dataset.reactMounted) {
    brand.dataset.reactMounted = '1';
    brand.innerHTML = '';
    createRoot(brand).render(h(UnioraLogo));
  }

  const navbarContainer = document.querySelector('.navbar-container');
  if (navbarContainer && !document.getElementById('unioraReactSearchMount')) {
    const searchMount = document.createElement('div');
    searchMount.id = 'unioraReactSearchMount';
    searchMount.className = 'uniora-header-search-mount';
    const navbarRight = navbarContainer.querySelector('.navbar-right');
    if (navbarRight) {
      navbarContainer.insertBefore(searchMount, navbarRight);
    } else {
      navbarContainer.appendChild(searchMount);
    }
    createRoot(searchMount).render(h(GlobalQuickSearch));
  }

  const navbarRight = document.querySelector('.navbar-right');
  if (navbarRight && !document.getElementById('unioraReactNewChatMount')) {
    const btnMount = document.createElement('div');
    btnMount.id = 'unioraReactNewChatMount';
    btnMount.className = 'uniora-header-new-chat-mount';
    navbarRight.insertBefore(btnMount, navbarRight.firstChild);
    createRoot(btnMount).render(h(AskQuickAction));
  }

  // Mount right-hand AI assistant glass rail on Ask UNIORA page
  if (window.location.pathname.toLowerCase().includes('02_ask_uniora')) {
    const chatSurface = document.querySelector('.chat-surface');
    if (chatSurface && chatSurface.parentNode && !document.getElementById('unioraAskLayoutShell')) {
      const shell = document.createElement('div');
      shell.id = 'unioraAskLayoutShell';
      shell.className = 'uniora-ask-shell';
      chatSurface.parentNode.insertBefore(shell, chatSurface);
      shell.appendChild(chatSurface);

      const railMount = document.createElement('div');
      railMount.id = 'unioraAskRailMount';
      shell.appendChild(railMount);
      createRoot(railMount).render(h(AskRightRail));
    }
  }

  // Liquid-glass pointer refraction spotlight across interactive glass containers
  if (!window.__unioraLiquidPointerBound && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.__unioraLiquidPointerBound = true;
    const selector = '.card-box, .scheme-card, .doc-card, .quick-card, .office-card, .faq-item, .profile-card, .stat-card, .feature-card, .welcome-split-container, .portals-card-container, .chat-surface, .uniora-rail-card, .ask-toolbar, .how-readiness-card';
    let rafId = 0;
    let lastEvent = null;
    document.addEventListener('pointermove', (e) => {
      lastEvent = e;
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const ev = lastEvent;
        if (!ev || !ev.target || typeof ev.target.closest !== 'function') return;
        const card = ev.target.closest(selector);
        if (!card) return;
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        card.style.setProperty('--lg-x', `${Math.round(ev.clientX - rect.left)}px`);
        card.style.setProperty('--lg-y', `${Math.round(ev.clientY - rect.top)}px`);
      });
    }, { passive: true });
  }
}
