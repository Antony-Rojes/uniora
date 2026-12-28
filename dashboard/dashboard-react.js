/* ==========================================================================
   UNIORA DASHBOARD — REACT 18 FROSTED ICE-BLUE DASHBOARD
   File: dashboard/dashboard-react.js
   Applies ONLY to Dashboard (body.dashboard-page).
   ========================================================================== */

import React from 'https://esm.sh/react@18.3.1';
import { createRoot } from 'https://esm.sh/react-dom@18.3.1/client';

const h = React.createElement;

const MODULES = [
  {
    id: 'schemes',
    category: 'Discovery',
    title: 'Scheme Discovery',
    desc: 'Explore 577+ Central and Tamil Nadu State welfare schemes matching your needs.',
    href: '/features/01_scheme_recommendation/frontend/index.html',
    status: '577+ Live',
    badgeBg: '#EFF6FF',
    badgeColor: '#1D4ED8',
    iconBg: '#DBEAFE',
    iconColor: '#2563EB',
    icon: '🔍'
  },
  {
    id: 'documents',
    category: 'Verification',
    title: 'Document & Verification',
    desc: 'Upload and verify Aadhaar, Income, Community & Nativity certificates with automated checks.',
    href: '/features/03_documents_verification/frontend/index.html',
    status: 'Automated',
    badgeBg: '#ECFDF5',
    badgeColor: '#047857',
    iconBg: '#D1FAE5',
    iconColor: '#059669',
    icon: '📄'
  },
  {
    id: 'eligible',
    category: 'Eligibility',
    title: 'Eligible Schemes',
    desc: 'Personalized recommendations for Central and Tamil Nadu schemes based on your profile.',
    href: '/features/04_eligible_schemes/frontend/index.html',
    status: 'Matched',
    badgeBg: '#F5F3FF',
    badgeColor: '#6D28D9',
    iconBg: '#EDE9FE',
    iconColor: '#7C3AED',
    icon: '✓'
  },
  {
    id: 'readiness',
    category: 'Eligibility',
    title: 'My Readiness',
    desc: 'Check your scheme readiness score and complete missing document requirements.',
    href: '/features/05_my_readiness/frontend/index.html',
    status: 'Score Engine',
    badgeBg: '#FFFBEB',
    badgeColor: '#B45309',
    iconBg: '#FEF3C7',
    iconColor: '#D97706',
    icon: '📊'
  },
  {
    id: 'services',
    category: 'Services',
    title: 'Government Services Nearby',
    desc: 'Locate nearby Arasu e-Sevai centers, Taluk offices, and Tamil Nadu welfare desks.',
    href: '/features/06_government_services/frontend/index.html',
    status: 'Directory',
    badgeBg: '#FFF1F2',
    badgeColor: '#BE123C',
    iconBg: '#FFE4E6',
    iconColor: '#E11D48',
    icon: '📍'
  },
  {
    id: 'ask',
    category: 'Services',
    title: 'Ask UNIORA AI Assistant',
    desc: 'Get instant rule-based answers for Central and Tamil Nadu State welfare schemes.',
    href: '/features/02_ask_uniora/frontend/index.html',
    status: 'Assistant',
    badgeBg: '#ECFEFF',
    badgeColor: '#0E7490',
    iconBg: '#CFFAFE',
    iconColor: '#0891B2',
    icon: '✦'
  }
];

const PORTALS_DIRECTORY = [
  { name: 'myAadhaar Portal', domain: 'myaadhaar.uidai.gov.in', href: 'https://myaadhaar.uidai.gov.in', img: './sample_card_images/aadhaar-reimaged.jpg' },
  { name: 'Voters Service Portal', domain: 'voters.eci.gov.in', href: 'https://voters.eci.gov.in', img: './sample_card_images/voter_id-reimaged.jpg' },
  { name: 'PAN Card Services', domain: 'onlineservices.nsdl.com', href: 'https://www.onlineservices.nsdl.com', img: './sample_card_images/pan_card-reimaged.jpg' },
  { name: 'Passport Seva', domain: 'passportindia.gov.in', href: 'https://passportindia.gov.in', img: './sample_card_images/passport-reimaged.png' },
  { name: 'Sarathi DL & RTO', domain: 'sarathi.parivahan.gov.in', href: 'https://sarathi.parivahan.gov.in', img: './sample_card_images/driver_licence-reimaged.png' },
  { name: 'TN Smart Ration Card', domain: 'tnpds.gov.in', href: 'https://www.tnpds.gov.in', img: './sample_card_images/Tamil_nadu_smart_ration_card_specimen-reimaged.jpg' },
  { name: 'TNeSevai e-Governance', domain: 'tnesevai.tn.gov.in', href: 'https://tnesevai.tn.gov.in', img: './sample_card_images/e-sevai-logo.png' },
  { name: 'DigiLocker Wallet', domain: 'digilocker.gov.in', href: 'https://digilocker.gov.in', img: './sample_card_images/digilocker-logo.png' },
  { name: 'Patta & Chitta Services', domain: 'eservices.tn.gov.in', href: 'https://eservices.tn.gov.in', img: './sample_card_images/e-servies-logo.png' },
  { name: 'Swavlamban Disability Card', domain: 'udid.gov.in', href: 'https://www.udid.gov.in', img: './sample_card_images/udid-reimaged.png' },
  { name: 'MSME Udyam Registration', domain: 'udyamregistration.gov.in', href: 'https://udyamregistration.gov.in', img: './sample_card_images/msme-logo.jpg' },
  { name: 'Sanchar Saathi TAFCOP', domain: 'tafcop.sancharsaathi.gov.in', href: 'https://tafcop.sancharsaathi.gov.in', img: './sample_card_images/tafcop-reimaged.png' }
];

function extractPortalsFromDom() {
  return PORTALS_DIRECTORY;
}

function getCitizenGreeting() {
  try {
    const raw = localStorage.getItem('uniora_user');
    if (raw) {
      const parsed = JSON.parse(raw);
      const name = parsed?.full_name || parsed?.name || parsed?.user_metadata?.full_name;
      if (name) return `Welcome, ${name} 👋`;
    }
  } catch {
    // ignore
  }
  const heading = document.getElementById('welcomeHeading');
  const text = heading ? heading.textContent.trim() : '';
  return text ? `${text} 👋` : 'Welcome to UNIORA 👋';
}

function ensureDashboardIceCss() {
  if (document.getElementById('unioraDashboardIceCss')) return;
  const link = document.createElement('link');
  link.id = 'unioraDashboardIceCss';
  link.rel = 'stylesheet';
  link.href = './dashboard-ice.css?v=3';
  document.head.appendChild(link);
}

function IceDashboardApp({ portals }) {
  const [filter, setFilter] = React.useState('All');
  const [search, setSearch] = React.useState('');
  const [showAllPortals, setShowAllPortals] = React.useState(false);
  const [greeting, setGreeting] = React.useState(getCitizenGreeting);

  React.useEffect(() => {
    const heading = document.getElementById('welcomeHeading');
    if (!heading) return;
    const obs = new MutationObserver(() => setGreeting(getCitizenGreeting()));
    obs.observe(heading, { childList: true, characterData: true, subtree: true });
    return () => obs.disconnect();
  }, []);

  const filteredModules = MODULES.filter((m) => {
    const catOk = filter === 'All' || m.category === filter;
    const q = search.trim().toLowerCase();
    const searchOk = !q || m.title.toLowerCase().includes(q) || m.desc.toLowerCase().includes(q);
    return catOk && searchOk;
  });

  const visiblePortals = showAllPortals ? portals : portals.slice(0, 8);

  return h(
    'div',
    { className: 'ice-dash-shell' },

    // 1. Unified Hero + 4 KPI Cards
    h(
      'section',
      { className: 'ice-card ice-hero-card', 'aria-label': 'Dashboard Overview' },
      h(
        'div',
        { className: 'ice-hero-top' },
        h(
          'div',
          null,
          h('h1', { className: 'ice-hero-title' }, greeting),
          h(
            'p',
            { className: 'ice-hero-sub' },
            'Unified access to Central and Tamil Nadu State Schemes & Citizen Welfare Services.'
          )
        ),
        h(
          'div',
          { className: 'ice-hero-art' },
          h('img', {
            src: '../common/assets/uniora_dashboard.png',
            alt: 'UNIORA Welfare Overview'
          })
        )
      ),
      h(
        'div',
        { className: 'ice-kpi-grid' },
        h(
          'div',
          { className: 'ice-kpi-tile' },
          h(
            'div',
            { className: 'ice-kpi-head' },
            h('span', { className: 'ice-kpi-icon', style: { background: '#DBEAFE', color: '#2563EB' } }, '📚'),
            h('span', { className: 'ice-kpi-label' }, 'Central & TN Schemes')
          ),
          h('div', { className: 'ice-kpi-val' }, '577+'),
          h('div', { className: 'ice-kpi-delta' }, '↑ Verified catalog')
        ),
        h(
          'div',
          { className: 'ice-kpi-tile' },
          h(
            'div',
            { className: 'ice-kpi-head' },
            h('span', { className: 'ice-kpi-icon', style: { background: '#D1FAE5', color: '#059669' } }, '🏛️'),
            h('span', { className: 'ice-kpi-label' }, 'Govt. Departments')
          ),
          h('div', { className: 'ice-kpi-val' }, '28+'),
          h('div', { className: 'ice-kpi-delta' }, '↑ Active ministries')
        ),
        h(
          'div',
          { className: 'ice-kpi-tile' },
          h(
            'div',
            { className: 'ice-kpi-head' },
            h('span', { className: 'ice-kpi-icon', style: { background: '#EDE9FE', color: '#7C3AED' } }, '🌐'),
            h('span', { className: 'ice-kpi-label' }, 'Official Portals')
          ),
          h('div', { className: 'ice-kpi-val' }, '100%'),
          h('div', { className: 'ice-kpi-delta' }, '↑ 12 direct links')
        ),
        h(
          'div',
          { className: 'ice-kpi-tile' },
          h(
            'div',
            { className: 'ice-kpi-head' },
            h('span', { className: 'ice-kpi-icon', style: { background: '#FEF3C7', color: '#D97706' } }, '⚡'),
            h('span', { className: 'ice-kpi-label' }, 'Eligibility & Readiness')
          ),
          h('div', { className: 'ice-kpi-val' }, 'Direct'),
          h('div', { className: 'ice-kpi-delta' }, '↑ Instant scoring')
        )
      )
    ),

    // 2. Main 2-Column Dashboard Grid
    h(
      'div',
      { className: 'ice-main-grid' },

      // Left Column
      h(
        'div',
        { className: 'ice-left-col' },

        // Modules Panel
        h(
          'section',
          { className: 'ice-card ice-panel-card' },
          h(
            'div',
            { className: 'ice-panel-header' },
            h(
              'div',
              null,
              h('h2', { className: 'ice-panel-title' }, 'Central & Tamil Nadu Welfare Modules'),
              h('p', { className: 'ice-panel-sub' }, 'Select a module to discover schemes, verify documents, or check readiness.')
            )
          ),
          h(
            'div',
            { className: 'ice-filter-bar' },
            h(
              'div',
              { className: 'ice-pills' },
              ['All', 'Discovery', 'Verification', 'Eligibility', 'Services'].map((cat) =>
                h(
                  'button',
                  {
                    key: cat,
                    type: 'button',
                    className: `ice-pill-btn${filter === cat ? ' active' : ''}`,
                    onClick: () => setFilter(cat)
                  },
                  cat === 'All' ? `All (${MODULES.length})` : cat
                )
              )
            ),
            h(
              'div',
              { className: 'ice-inline-search' },
              h('span', { style: { color: '#64748B', fontSize: '13px' } }, '🔍'),
              h('input', {
                type: 'search',
                value: search,
                onChange: (e) => setSearch(e.target.value),
                placeholder: 'Filter modules...',
                'aria-label': 'Filter dashboard modules'
              })
            )
          ),
          h(
            'div',
            { className: 'ice-module-list' },
            filteredModules.map((mod) =>
              h(
                'a',
                { key: mod.id, href: mod.href, className: 'ice-module-row' },
                h(
                  'div',
                  { className: 'ice-module-left' },
                  h(
                    'span',
                    {
                      className: 'ice-module-icon',
                      style: { background: mod.iconBg, color: mod.iconColor, fontSize: '18px' }
                    },
                    mod.icon
                  ),
                  h(
                    'div',
                    null,
                    h('div', { className: 'ice-module-title' }, mod.title),
                    h('div', { className: 'ice-module-desc' }, mod.desc)
                  )
                ),
                h(
                  'div',
                  { className: 'ice-module-right' },
                  h(
                    'span',
                    {
                      className: 'ice-status-badge',
                      style: { background: mod.badgeBg, color: mod.badgeColor }
                    },
                    mod.status
                  ),
                  h('span', { className: 'ice-open-arrow', 'aria-hidden': 'true' }, '→')
                )
              )
            )
          )
        ),

        // Official Portals Panel
        h(
          'section',
          { className: 'ice-card ice-panel-card' },
          h(
            'div',
            { className: 'ice-panel-header' },
            h(
              'div',
              null,
              h('h2', { className: 'ice-panel-title' }, 'Essential Government & Citizen Portals'),
              h('p', { className: 'ice-panel-sub' }, 'Direct access to verified Central and Tamil Nadu citizen portals.')
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'ice-pill-btn',
                onClick: () => setShowAllPortals((prev) => !prev)
              },
              showAllPortals ? 'Show 8' : `View All (${portals.length})`
            )
          ),
          h(
            'div',
            { className: 'ice-portals-grid' },
            visiblePortals.map((p) =>
              h(
                'a',
                {
                  key: p.href,
                  href: p.href,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  className: 'ice-portal-tile'
                },
                h(
                  'div',
                  { className: 'ice-portal-thumb' },
                  p.img ? h('img', { src: p.img, alt: p.name }) : h('span', null, '🌐')
                ),
                h('div', { className: 'ice-portal-name' }, p.name),
                h('div', { className: 'ice-portal-url' }, p.domain)
              )
            )
          ),
          h(
            'p',
            { style: { margin: '12px 0 0', fontSize: '12px', color: '#64748B' } },
            'UNIORA is not a government website. Logos belong to their respective owners.'
          )
        )
      ),

      // Right Column
      h(
        'aside',
        { className: 'ice-right-col', 'aria-label': 'Quick Actions & Insights' },

        // Quick Actions
        h(
          'section',
          { className: 'ice-card ice-panel-card' },
          h('h3', { className: 'ice-panel-title', style: { marginBottom: '12px' } }, 'Quick Actions'),
          h(
            'div',
            { className: 'ice-quick-list' },
            [
              { title: 'Check Eligible Schemes', sub: 'Match against 577+ schemes', href: '/features/04_eligible_schemes/frontend/index.html', bg: '#DBEAFE', fg: '#2563EB', icon: '✓' },
              { title: 'Verify Certificates', sub: 'Upload Aadhaar, Income & more', href: '/features/03_documents_verification/frontend/index.html', bg: '#D1FAE5', fg: '#059669', icon: '📄' },
              { title: 'Check My Readiness', sub: 'View readiness score breakdown', href: '/features/05_my_readiness/frontend/index.html', bg: '#EDE9FE', fg: '#7C3AED', icon: '📊' },
              { title: 'Find e-Sevai Centres', sub: 'Nearby Tamil Nadu offices', href: '/features/06_government_services/frontend/index.html', bg: '#FEF3C7', fg: '#D97706', icon: '📍' }
            ].map((item) =>
              h(
                'a',
                { key: item.href, href: item.href, className: 'ice-quick-item' },
                h(
                  'div',
                  { style: { display: 'flex', alignItems: 'center', gap: '10px' } },
                  h('span', { className: 'ice-kpi-icon', style: { background: item.bg, color: item.fg, fontSize: '14px' } }, item.icon),
                  h(
                    'div',
                    null,
                    h('div', { style: { fontSize: '13.5px', fontWeight: 700, color: '#0F172A' } }, item.title),
                    h('div', { style: { fontSize: '11.5px', color: '#64748B' } }, item.sub)
                  )
                ),
                h('span', { style: { color: '#64748B', fontWeight: 700 } }, '›')
              )
            )
          )
        ),

        // Top Welfare Categories
        h(
          'section',
          { className: 'ice-card ice-panel-card' },
          h('h3', { className: 'ice-panel-title', style: { marginBottom: '14px' } }, 'Top Scheme Categories'),
          [
            { label: 'Education & Scholarships', pct: '34%' },
            { label: 'Agriculture & Rural', pct: '26%' },
            { label: 'Women & Healthcare', pct: '22%' },
            { label: 'Skill & Employment', pct: '18%' }
          ].map((c) =>
            h(
              'div',
              { key: c.label, className: 'ice-cat-row' },
              h('div', { className: 'ice-cat-meta' }, h('span', null, c.label), h('span', null, c.pct)),
              h('div', { className: 'ice-cat-track' }, h('div', { className: 'ice-cat-fill', style: { width: c.pct } }))
            )
          )
        ),

        // Ask UNIORA Promo
        h(
          'section',
          { className: 'ice-card ice-promo-card' },
          h('div', { style: { fontSize: '12px', fontWeight: 700, color: '#2563EB', marginBottom: '6px' } }, '✦ CITIZEN ASSISTANT'),
          h('h3', { className: 'ice-panel-title' }, 'Ask UNIORA Anything'),
          h('p', { className: 'ice-panel-sub' }, 'Get step-by-step eligibility answers and document checklists for Central & TN schemes.'),
          h(
            'a',
            { href: '/features/02_ask_uniora/frontend/index.html', className: 'ice-primary-btn' },
            'Explore Now →'
          )
        )
      )
    )
  );
}

function mountIceDashboard() {
  if (!document.body.classList.contains('dashboard-page')) return;
  ensureDashboardIceCss();

  const main = document.getElementById('dashboardMain');
  if (!main || document.getElementById('unioraIceDashboardMount')) return;

  const portals = extractPortalsFromDom();
  const mount = document.createElement('div');
  mount.id = 'unioraIceDashboardMount';
  main.insertBefore(mount, main.firstChild);
  document.body.classList.add('ice-react-mounted');
  createRoot(mount).render(h(IceDashboardApp, { portals }));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountIceDashboard);
} else {
  mountIceDashboard();
}
