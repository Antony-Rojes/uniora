/* ==========================================================================
   UNIORA SHARED FROSTED ICE-BLUE REACT 18 ENHANCEMENTS
   File: common/js/ice-page-enhancements.js
   ========================================================================== */

import React from 'https://esm.sh/react@18.3.1';
import { createRoot } from 'https://esm.sh/react-dom@18.3.1/client';

const h = React.createElement;

function ensureIceThemeCss() {
  if (document.getElementById('unioraSharedIceThemeCss')) return;
  const link = document.createElement('link');
  link.id = 'unioraSharedIceThemeCss';
  link.rel = 'stylesheet';
  const path = window.location.pathname.toLowerCase();
  link.href = path.includes('/features/')
    ? '../../../common/css/ice-glass-theme.css?v=3'
    : '../common/css/ice-glass-theme.css?v=3';
  document.head.appendChild(link);
}

function SharedIceQuickBar({ badge, ctaText, ctaHref }) {
  return h(
    'section',
    { className: 'ice-shared-react-bar', 'aria-label': 'Quick Navigation' },
    h('span', { className: 'ice-shared-pill' }, badge),
    h('a', { href: ctaHref, className: 'ice-shared-link' }, ctaText)
  );
}

function mountSharedIceEnhancements() {
  ensureIceThemeCss();

  if (document.body.classList.contains('readiness-page')) {
    const main = document.querySelector('.readiness-main');
    const first = main ? main.children[1] : null;
    if (main && first && !document.getElementById('unioraIceSharedMount')) {
      const m = document.createElement('div');
      m.id = 'unioraIceSharedMount';
      main.insertBefore(m, first);
      createRoot(m).render(
        h(SharedIceQuickBar, {
          badge: 'Readiness Score Engine · Profile 25% + Eligibility 25% + Docs 50%',
          ctaText: 'Verify Missing Documents →',
          ctaHref: '../../03_documents_verification/frontend/index.html'
        })
      );
    }
  } else if (document.body.classList.contains('services-page')) {
    const main = document.querySelector('.services-main, main');
    const first = main ? main.children[1] : null;
    if (main && first && !document.getElementById('unioraIceSharedMount')) {
      const m = document.createElement('div');
      m.id = 'unioraIceSharedMount';
      main.insertBefore(m, first);
      createRoot(m).render(
        h(SharedIceQuickBar, {
          badge: 'Tamil Nadu Citizen Service Desks & e-Sevai Locator',
          ctaText: 'Check Eligible Schemes →',
          ctaHref: '../../04_eligible_schemes/frontend/index.html'
        })
      );
    }
  } else if (document.body.classList.contains('profile-page')) {
    const main = document.querySelector('main');
    const first = main ? main.children[1] : null;
    if (main && first && !document.getElementById('unioraIceSharedMount')) {
      const m = document.createElement('div');
      m.id = 'unioraIceSharedMount';
      main.insertBefore(m, first);
      createRoot(m).render(
        h(SharedIceQuickBar, {
          badge: 'Citizen Profile Synced with Eligibility & Readiness',
          ctaText: 'View Eligible Schemes →',
          ctaHref: '../../04_eligible_schemes/frontend/index.html'
        })
      );
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountSharedIceEnhancements);
} else {
  mountSharedIceEnhancements();
}
