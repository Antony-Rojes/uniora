/* ==========================================================================
   UNIORA ELIGIBLE SCHEMES — REACT 18 FROSTED ICE-BLUE ENHANCEMENT
   File: features/04_eligible_schemes/frontend/eligible-react.js
   ========================================================================== */

import React from 'https://esm.sh/react@18.3.1';
import { createRoot } from 'https://esm.sh/react-dom@18.3.1/client';

const h = React.createElement;

function ensureEligibleIceCss() {
  if (document.getElementById('unioraEligibleIceCss')) return;
  const link = document.createElement('link');
  link.id = 'unioraEligibleIceCss';
  link.rel = 'stylesheet';
  link.href = './eligible-ice.css?v=2';
  document.head.appendChild(link);
}

function EligibleIceSummaryBar() {
  const [counts, setCounts] = React.useState({ all: '577', eligible: '0' });

  React.useEffect(() => {
    const sync = () => {
      const allEl = document.getElementById('countAll');
      const eligEl = document.getElementById('countEligible');
      setCounts({
        all: allEl ? allEl.textContent.trim() : '577',
        eligible: eligEl ? eligEl.textContent.trim() : '0'
      });
    };
    sync();
    const obs = new MutationObserver(sync);
    const allEl = document.getElementById('countAll');
    const eligEl = document.getElementById('countEligible');
    if (allEl) obs.observe(allEl, { childList: true, characterData: true, subtree: true });
    if (eligEl) obs.observe(eligEl, { childList: true, characterData: true, subtree: true });
    return () => obs.disconnect();
  }, []);

  return h(
    'section',
    { className: 'ice-eligible-react-bar', 'aria-label': 'Eligibility Summary' },
    h(
      'div',
      { className: 'ice-eligible-pills' },
      h('span', { className: 'ice-eligible-pill' }, `Catalog: ${counts.all} Schemes`),
      h('span', { className: 'ice-eligible-pill', style: { color: '#1D4ED8' } }, `Eligible Matches: ${counts.eligible}`)
    ),
    h(
      'div',
      { className: 'ice-eligible-actions' },
      h('a', { href: '../../03_documents_verification/frontend/index.html', className: 'ice-eligible-cta ice-eligible-cta-secondary' }, 'Verify Documents'),
      h('a', { href: '../../05_my_readiness/frontend/index.html', className: 'ice-eligible-cta' }, 'Check My Readiness →')
    )
  );
}

function mountEligibleReact() {
  ensureEligibleIceCss();
  const main = document.querySelector('.dashboard-main');
  const docsBar = document.querySelector('.documents-bar-container');
  if (!main || !docsBar || document.getElementById('unioraEligibleReactMount')) return;

  const mount = document.createElement('div');
  mount.id = 'unioraEligibleReactMount';
  main.insertBefore(mount, docsBar);
  createRoot(mount).render(h(EligibleIceSummaryBar));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountEligibleReact);
} else {
  mountEligibleReact();
}
