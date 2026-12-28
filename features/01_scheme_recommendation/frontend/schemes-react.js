/* ==========================================================================
   UNIORA SCHEME DISCOVERY — REACT 18 FROSTED ICE-BLUE ENHANCEMENT
   File: features/01_scheme_recommendation/frontend/schemes-react.js
   ========================================================================== */

import React from 'https://esm.sh/react@18.3.1';
import { createRoot } from 'https://esm.sh/react-dom@18.3.1/client';

const h = React.createElement;

const QUICK_CHIPS = [
  { id: 'all', label: 'All Schemes', category: '', sector: '', query: '' },
  { id: 'central', label: 'Central Govt', category: 'Central', sector: '', query: '' },
  { id: 'state', label: 'Tamil Nadu State', category: 'State', sector: '', query: '' },
  { id: 'education', label: 'Education', category: '', sector: 'Education', query: '' },
  { id: 'agriculture', label: 'Agriculture', category: '', sector: 'Agriculture', query: '' },
  { id: 'women', label: 'Women & Child', category: '', sector: 'Women', query: '' },
  { id: 'health', label: 'Health', category: '', sector: 'Health', query: '' }
];

function ensureSchemesIceCss() {
  if (document.getElementById('unioraSchemesIceCss')) return;
  const link = document.createElement('link');
  link.id = 'unioraSchemesIceCss';
  link.rel = 'stylesheet';
  link.href = './schemes-ice.css?v=2';
  document.head.appendChild(link);
}

function SchemesIceBar() {
  const [activeChip, setActiveChip] = React.useState('all');
  const [countLabel, setCountLabel] = React.useState('577+ Schemes Indexed');

  React.useEffect(() => {
    const countEl = document.getElementById('resultsCount');
    if (!countEl) return;
    const sync = () => {
      const txt = countEl.textContent.trim();
      if (txt) setCountLabel(txt);
    };
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(countEl, { childList: true, characterData: true, subtree: true });
    return () => obs.disconnect();
  }, []);

  const setSelectByMatch = (selectEl, keyword) => {
    if (!selectEl) return false;
    let targetVal = '';
    if (keyword) {
      const opts = Array.from(selectEl.options || []);
      const match = opts.find((o) =>
        o.value.toLowerCase().includes(keyword.toLowerCase()) ||
        o.textContent.toLowerCase().includes(keyword.toLowerCase())
      );
      targetVal = match ? match.value : '';
    }
    selectEl.value = targetVal;
    selectEl.dispatchEvent(new Event('change', { bubbles: true }));
    return Boolean(targetVal);
  };

  const applyQuickChip = (chip) => {
    setActiveChip(chip.id);
    const resetBtn = document.getElementById('resetFiltersBtn');
    if (resetBtn) resetBtn.click();

    if (chip.id === 'all') return;

    window.setTimeout(() => {
      const catSelect = document.getElementById('filterCategory');
      const sectorSelect = document.getElementById('filterSector');
      const searchInput = document.getElementById('schemeSearchInput');

      if (chip.category && catSelect) {
        setSelectByMatch(catSelect, chip.category);
      }
      if (chip.sector && sectorSelect) {
        const matched = setSelectByMatch(sectorSelect, chip.sector);
        if (!matched && searchInput) {
          searchInput.value = chip.sector;
          searchInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
      if (chip.query && searchInput) {
        searchInput.value = chip.query;
        searchInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }, 30);
  };

  return h(
    'section',
    { className: 'ice-schemes-react-bar', 'aria-label': 'Quick Scheme Filters' },
    h(
      'div',
      { className: 'ice-schemes-chips' },
      QUICK_CHIPS.map((chip) =>
        h(
          'button',
          {
            key: chip.id,
            type: 'button',
            className: `ice-schemes-chip${activeChip === chip.id ? ' active' : ''}`,
            onClick: () => applyQuickChip(chip)
          },
          chip.label
        )
      )
    ),
    h('span', { className: 'ice-schemes-live-pill' }, countLabel)
  );
}

function mountSchemesReact() {
  ensureSchemesIceCss();
  const main = document.getElementById('mainContent');
  const searchSection = document.querySelector('.search-section');
  if (!main || !searchSection || document.getElementById('unioraSchemesReactMount')) return;

  const mount = document.createElement('div');
  mount.id = 'unioraSchemesReactMount';
  main.insertBefore(mount, searchSection);
  createRoot(mount).render(h(SchemesIceBar));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountSchemesReact);
} else {
  mountSchemesReact();
}
