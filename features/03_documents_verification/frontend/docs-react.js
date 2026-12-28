/* ==========================================================================
   UNIORA MY DOCUMENTS — REACT 18 FROSTED ICE-BLUE ENHANCEMENT
   File: features/03_documents_verification/frontend/docs-react.js
   ========================================================================== */

import React from 'https://esm.sh/react@18.3.1';
import { createRoot } from 'https://esm.sh/react-dom@18.3.1/client';

const h = React.createElement;

function ensureDocsIceCss() {
  if (document.getElementById('unioraDocsIceCss')) return;
  const link = document.createElement('link');
  link.id = 'unioraDocsIceCss';
  link.rel = 'stylesheet';
  link.href = './docs-ice.css?v=1';
  document.head.appendChild(link);
}

function parseCount(id) {
  const el = document.getElementById(id);
  if (!el) return 0;
  const m = el.textContent.match(/\d+/);
  return m ? Number(m[0]) : 0;
}

function DocsIceSummaryBar() {
  const [counts, setCounts] = React.useState({ pending: 0, verified: 0 });

  React.useEffect(() => {
    const sync = () => {
      setCounts({
        pending: parseCount('pendingCount'),
        verified: parseCount('verifiedCount')
      });
    };
    sync();
    const pEl = document.getElementById('pendingCount');
    const vEl = document.getElementById('verifiedCount');
    const obs = new MutationObserver(sync);
    if (pEl) obs.observe(pEl, { childList: true, characterData: true, subtree: true });
    if (vEl) obs.observe(vEl, { childList: true, characterData: true, subtree: true });
    return () => obs.disconnect();
  }, []);

  const total = counts.pending + counts.verified;
  const pct = total > 0 ? Math.round((counts.verified / total) * 100) : 0;

  return h(
    'section',
    { className: 'ice-docs-react-summary', 'aria-label': 'Document Verification Progress' },
    h(
      'div',
      { className: 'ice-docs-stats' },
      h('span', { className: 'ice-docs-stat-pill' }, `Verified: ${counts.verified}`),
      h('span', { className: 'ice-docs-stat-pill' }, `Pending: ${counts.pending}`),
      h('span', { className: 'ice-docs-stat-pill', style: { color: '#1D4ED8' } }, `Completion: ${pct}%`)
    ),
    h(
      'div',
      { className: 'ice-docs-actions' },
      h('a', { href: '../../04_eligible_schemes/frontend/index.html', className: 'ice-docs-link ice-docs-link-secondary' }, 'Check Eligible Schemes'),
      h('a', { href: '../../05_my_readiness/frontend/index.html', className: 'ice-docs-link' }, 'Check My Readiness →')
    )
  );
}

function mountDocsReact() {
  ensureDocsIceCss();
  const main = document.querySelector('main.container');
  const firstSection = document.querySelector('main.container .doc-section');
  if (!main || !firstSection || document.getElementById('unioraDocsReactMount')) return;

  const mount = document.createElement('div');
  mount.id = 'unioraDocsReactMount';
  main.insertBefore(mount, firstSection);
  createRoot(mount).render(h(DocsIceSummaryBar));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountDocsReact);
} else {
  mountDocsReact();
}
