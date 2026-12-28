/* ==========================================================================
   UNIORA PLATFORM — COMMON NAVBAR MODULE
   File: common/js/navbar.js?v=10
   ========================================================================== */

import { supabase } from './supabase.js';
import { getCurrentUser, onAuthStateChange } from './auth.js';
import { mountReactHeaderEnhancements } from './uniora-react-ui.js?v=6';

/* ==========================================================================
   CONFIGURATION
   ========================================================================== */

const MOBILE_BREAKPOINT = '(max-width: 900px)';

const UNIORA_ROUTE_CONFIG = [
  { page: 'dashboard', title: 'Home', matches: ['/dashboard/', '/dashboard'] },
  { page: 'schemes', title: 'Explore Welfare Schemes', matches: ['01_scheme_recommendation'] },
  { page: 'ask', title: 'Ask UNIORA', matches: ['02_ask_uniora'] },
  { page: 'documents', title: 'My Documents', matches: ['03_documents_verification'] },
  { page: 'eligible', title: 'Eligible Schemes', matches: ['04_eligible_schemes'] },
  { page: 'readiness', title: 'My Readiness', matches: ['05_my_readiness'] },
  { page: 'services', title: 'Government Services Nearby', matches: ['06_government_services'] },
  { page: 'faq', title: 'Frequently Asked Questions', matches: ['07_faq'] },
  { page: 'settings', title: 'Settings', matches: ['08_settings'] },
  { page: 'language', title: 'Language', matches: ['09_language'] },
  { page: 'profile', title: 'My Profile', matches: ['10_profile'] }
];

function getCurrentRouteEntry() {
  const currentPath = window.location.pathname.toLowerCase();
  for (const item of UNIORA_ROUTE_CONFIG) {
    const isMatch = item.matches.some(match => {
      if (match === '/dashboard' || match === '/dashboard/') {
        return (
          currentPath === '/dashboard' ||
          currentPath === '/dashboard/' ||
          currentPath.endsWith('/dashboard/index.html')
        );
      }
      return currentPath.includes(match);
    });
    if (isMatch) return item;
  }
  return null;
}

let authListenerInitialized = false;
let authRenderSequence = 0;

/* ==========================================================================
   ACTIVE PAGE HIGHLIGHTER
   ========================================================================== */

export function initActiveNavLink() {
  const currentPath = window.location.pathname.toLowerCase();
  const navLinks = document.querySelectorAll('.navbar-link');

  if (!navLinks.length) return;

  navLinks.forEach(link => {
    link.classList.remove('active');
    link.removeAttribute('aria-current');
  });

  const matchedEntry = getCurrentRouteEntry();
  const matchedPage = matchedEntry ? matchedEntry.page : null;

  if (matchedPage) {
    const activeLink = document.querySelector(
      `.navbar-link[data-page="${matchedPage}"]`
    );

    if (activeLink) {
      activeLink.classList.add('active');
      activeLink.setAttribute('aria-current', 'page');
    }

    return;
  }

  /*
    Fallback matching for any page not explicitly included
    in the page map.
  */
  navLinks.forEach(link => {
    const href = link.getAttribute('href');

    if (!href) return;

    const normalizedHref = href.toLowerCase().split('?')[0];

    if (
      currentPath === normalizedHref ||
      currentPath.endsWith(normalizedHref)
    ) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });
}

/* ==========================================================================
   USER DISPLAY HELPERS
   ========================================================================== */

export function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!parts.length) {
    return 'U';
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return (
    parts[0][0] +
    parts[parts.length - 1][0]
  ).toUpperCase();
}

function getMetadataDisplayName(user) {
  if (!user) {
    return 'Citizen';
  }

  return (
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split('@')[0] ||
    'Citizen'
  );
}

async function getDisplayName(user) {
  const fallbackName = getMetadataDisplayName(user);

  if (!user || !supabase || !user.id) {
    return fallbackName;
  }

  try {
    const { data: profile, error } = await supabase
      .from('user_profile')
      .select('name, email, avatar_url')
      .eq('uid', user.id)
      .maybeSingle();

    if (!error && profile?.name) {
      return profile.name;
    }
  } catch (error) {
    console.warn(
      '[UNIORA Navbar] USER_PROFILE lookup failed:',
      error
    );
  }

  return fallbackName;
}

/* ==========================================================================
   CACHED SESSION USER
   ========================================================================== */

function getCachedSessionUser() {
  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);

      if (
        !key ||
        !key.startsWith('sb-') ||
        !key.endsWith('-auth-token')
      ) {
        continue;
      }

      const rawSession = localStorage.getItem(key);

      if (!rawSession) {
        continue;
      }

      const parsedSession = JSON.parse(rawSession);

      if (parsedSession?.user) {
        return parsedSession.user;
      }
    }
  } catch (error) {
    console.warn(
      '[UNIORA Navbar] Cached session could not be read:',
      error
    );
  }

  return null;
}

/* ==========================================================================
   NAVBAR AUTHENTICATION STATE
   ========================================================================== */

function updateNavbarIdentity(user) {
  const navbarUserName = document.getElementById('navbarUserName');
  const navbarAvatar = document.getElementById('navbarAvatar');

  const displayName = getMetadataDisplayName(user);

  if (navbarUserName) {
    navbarUserName.textContent = displayName;
  }

  if (navbarAvatar) {
    navbarAvatar.textContent = getInitials(displayName);
  }
}

function showAuthenticatedNavbarState() {
  const navbarUser = document.getElementById('navbarUser');
  const navbarLogin = document.getElementById('navbarLogin');

  if (navbarLogin) {
    navbarLogin.hidden = true;
  }

  if (navbarUser) {
    navbarUser.hidden = false;
  }
}

function showGuestNavbarState() {
  const navbarUser = document.getElementById('navbarUser');
  const navbarLogin = document.getElementById('navbarLogin');

  if (navbarUser) {
    navbarUser.hidden = true;
  }

  if (navbarLogin) {
    navbarLogin.hidden = false;
  }
}

function finishNavbarAuthLoading() {
  const navbarAuth = document.getElementById('navbarAuth');

  if (navbarAuth) {
    navbarAuth.classList.remove('is-loading');
  }
}

export async function renderNavbarState(user) {
  const navbarAuth = document.getElementById('navbarAuth');
  const navbarUser = document.getElementById('navbarUser');
  const navbarLogin = document.getElementById('navbarLogin');

  if (!navbarAuth || !navbarUser || !navbarLogin) {
    return;
  }

  const renderId = ++authRenderSequence;

  if (user) {
    /*
      Render the cached metadata immediately to prevent visible flickering.
    */
    updateNavbarIdentity(user);
    showAuthenticatedNavbarState();
    finishNavbarAuthLoading();

    /*
      Fetch the preferred display name in the background.
      Ignore stale requests when authentication changes quickly.
    */
    const profileDisplayName = await getDisplayName(user);

    if (renderId !== authRenderSequence) {
      return;
    }

    const navbarUserName = document.getElementById('navbarUserName');
    const navbarAvatar = document.getElementById('navbarAvatar');

    if (navbarUserName) {
      navbarUserName.textContent = profileDisplayName;
    }

    if (navbarAvatar) {
      navbarAvatar.textContent = getInitials(profileDisplayName);
    }

    return;
  }

  showGuestNavbarState();
  finishNavbarAuthLoading();
}

/* ==========================================================================
   AUTHENTICATION INITIALIZATION
   ========================================================================== */

export async function initNavbarAuth() {
  const navbarAuth = document.getElementById('navbarAuth');

  if (!navbarAuth) {
    return;
  }

  /*
    Prevent duplicate initialization when both the common navbar loader
    and a page-level script initialize authentication.
  */
  if (navbarAuth.dataset.authInitialized === 'true') {
    return;
  }

  navbarAuth.dataset.authInitialized = 'true';
  navbarAuth.classList.add('is-loading');

  try {
    /*
      Render the locally cached user immediately.
    */
    const cachedUser = getCachedSessionUser();

    if (cachedUser) {
      void renderNavbarState(cachedUser);
    }

    /*
      Confirm the current state with Supabase.
    */
    const currentUser = await getCurrentUser();

    await renderNavbarState(currentUser);

    /*
      Register the auth listener only once.
    */
    if (authListenerInitialized) {
      return;
    }

    authListenerInitialized = true;

    onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION') {
        return;
      }

      const nextUser = session?.user || null;

      void renderNavbarState(nextUser);
    });

  } catch (error) {
    console.warn(
      '[UNIORA Navbar] Authentication initialization failed:',
      error
    );

    await renderNavbarState(null);
  }
}

/* ==========================================================================
   MOBILE DRAWER CONTROLLER
   ========================================================================== */

/* ==========================================================================
   SIDEBAR VECTOR ICONS, COLLAPSE TOGGLE & BOTTOM PROFILE DOCKING
   ========================================================================== */

const SIDEBAR_ICONS = {
  dashboard: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>',
  schemes: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
  documents: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="m9 15 2 2 4-4"/></svg>',
  eligible: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
  readiness: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/></svg>',
  services: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  ask: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>'
};

function initSidebarEnhancements(menu) {
  if (!menu || menu.dataset.sidebarEnhanced === 'true') return;
  menu.dataset.sidebarEnhanced = 'true';

  // Move #navbarMenu out of #appNavbar (which has backdrop-filter + isolation)
  // into #navbar-container so #navbarMenu's own backdrop-filter can refract the page behind it.
  const navbarContainer = document.getElementById('navbar-container');
  if (navbarContainer && menu.parentElement !== navbarContainer) {
    navbarContainer.appendChild(menu);
  }

  // 1. Add light vector icons + portal tooltip metadata to each nav link
  let sidebarTooltipEl = document.querySelector('.uniora-sidebar-tooltip');
  if (!sidebarTooltipEl) {
    sidebarTooltipEl = document.createElement('div');
    sidebarTooltipEl.className = 'uniora-sidebar-tooltip';
    sidebarTooltipEl.setAttribute('role', 'tooltip');
    sidebarTooltipEl.setAttribute('aria-hidden', 'true');
    document.body.appendChild(sidebarTooltipEl);
  }

  const hideSidebarTooltip = () => {
    sidebarTooltipEl.classList.remove('is-visible');
    sidebarTooltipEl.setAttribute('aria-hidden', 'true');
  };

  const showSidebarTooltip = link => {
    if (!document.body.classList.contains('sidebar-collapsed') || window.innerWidth <= 900) {
      hideSidebarTooltip();
      return;
    }
    const text = link.dataset.tooltip;
    if (!text) return;
    const rect = link.getBoundingClientRect();
    const centerY = Math.round(Math.max(24, Math.min(window.innerHeight - 24, rect.top + rect.height / 2)));
    sidebarTooltipEl.textContent = text;
    sidebarTooltipEl.style.left = `${Math.round(rect.right + 12)}px`;
    sidebarTooltipEl.style.top = `${centerY}px`;
    sidebarTooltipEl.setAttribute('aria-hidden', 'false');
    sidebarTooltipEl.classList.add('is-visible');
  };

  menu.querySelectorAll('.navbar-link').forEach(link => {
    const pageKey = link.dataset.page;
    const textEl = link.querySelector('.navbar-link-text');
    const labelText = textEl ? textEl.textContent.trim() : link.textContent.trim();
    if (labelText) {
      link.dataset.tooltip = labelText;
      link.removeAttribute('title');
      link.setAttribute('aria-label', labelText);
    }
    if (pageKey && SIDEBAR_ICONS[pageKey] && !link.querySelector('.navbar-link-icon')) {
      const iconSpan = document.createElement('span');
      iconSpan.className = 'navbar-link-icon';
      iconSpan.setAttribute('aria-hidden', 'true');
      iconSpan.innerHTML = SIDEBAR_ICONS[pageKey];
      link.insertBefore(iconSpan, link.firstChild);
    }
    if (!link.dataset.tooltipBound) {
      link.dataset.tooltipBound = '1';
      link.addEventListener('mouseenter', () => showSidebarTooltip(link));
      link.addEventListener('mouseleave', hideSidebarTooltip);
      link.addEventListener('focusin', () => showSidebarTooltip(link));
      link.addEventListener('focusout', hideSidebarTooltip);
    }
  });

  menu.addEventListener('scroll', hideSidebarTooltip, { passive: true });
  window.addEventListener('resize', hideSidebarTooltip, { passive: true });

  // 2. Add Collapse / Expand button at top of sidebar
  const collapseRow = document.createElement('div');
  collapseRow.className = 'sidebar-collapse-row';
  collapseRow.innerHTML = `
    <span class="sidebar-section-label">Navigation</span>
    <button
      type="button"
      class="sidebar-collapse-btn"
      id="sidebarCollapseBtn"
      aria-label="Collapse sidebar"
      title="Collapse / Expand menu"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polyline points="15 18 9 12 15 6"></polyline>
      </svg>
    </button>
  `;
  menu.insertBefore(collapseRow, menu.firstChild);

  const applyCollapsedState = collapsed => {
    document.body.classList.toggle('sidebar-collapsed', collapsed);
    if (!collapsed) hideSidebarTooltip();
    const btn = document.getElementById('sidebarCollapseBtn');
    if (btn) {
      btn.setAttribute('aria-expanded', String(!collapsed));
      btn.setAttribute('aria-label', collapsed ? 'Expand sidebar' : 'Collapse sidebar');
    }
  };

  let savedCollapsed = false;
  try {
    savedCollapsed = localStorage.getItem('uniora_sidebar_collapsed') === 'true';
  } catch (e) {}
  applyCollapsedState(savedCollapsed);

  const collapseBtn = document.getElementById('sidebarCollapseBtn');
  if (collapseBtn) {
    collapseBtn.addEventListener('click', () => {
      const next = !document.body.classList.contains('sidebar-collapsed');
      applyCollapsedState(next);
      try {
        localStorage.setItem('uniora_sidebar_collapsed', String(next));
      } catch (e) {}
    });
  }

  // 3. Dock Profile / Auth at the bottom of the sidebar on desktop (> 900px)
  const sidebarFooter = document.createElement('div');
  sidebarFooter.className = 'sidebar-profile-slot';
  menu.appendChild(sidebarFooter);

  const navbarAuth = document.getElementById('navbarAuth');
  const navbarRight = document.querySelector('.navbar-right');
  const syncAuthPlacement = isMobile => {
    if (!navbarAuth || !navbarRight) return;
    if (isMobile) {
      if (navbarAuth.parentElement !== navbarRight) {
        navbarRight.appendChild(navbarAuth);
      }
    } else if (navbarAuth.parentElement !== sidebarFooter) {
      sidebarFooter.appendChild(navbarAuth);
    }
  };

  const mobileQuery = window.matchMedia(MOBILE_BREAKPOINT);
  syncAuthPlacement(mobileQuery.matches);
  if (mobileQuery.addEventListener) {
    mobileQuery.addEventListener('change', e => syncAuthPlacement(e.matches));
  } else {
    mobileQuery.addListener(e => syncAuthPlacement(e.matches));
  }
}

export function initNavbarMenu() {
  const toggle = document.getElementById('navbarToggle');
  const menu = document.getElementById('navbarMenu');
  const overlay = document.getElementById('navbarOverlay');

  if (menu) {
    initSidebarEnhancements(menu);
  }

  if (!toggle || !menu || !overlay) {
    return;
  }

  /*
    Prevent duplicate click handlers.
  */
  if (toggle.dataset.menuInitialized === 'true') {
    return;
  }

  toggle.dataset.menuInitialized = 'true';

  let previousBodyOverflow = '';

  const isOpen = () => {
    return menu.classList.contains('is-open');
  };

  const isMobileViewport = () => {
    return window.matchMedia(MOBILE_BREAKPOINT).matches;
  };

  const openMenu = () => {
    if (!isMobileViewport()) {
      return;
    }

    menu.classList.add('is-open');
    overlay.classList.add('is-open');
    toggle.classList.add('is-open');

    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close navigation menu');

    overlay.setAttribute('aria-hidden', 'false');

    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  };

  const closeMenu = () => {
    menu.classList.remove('is-open');
    overlay.classList.remove('is-open');
    toggle.classList.remove('is-open');

    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation menu');

    overlay.setAttribute('aria-hidden', 'true');

    document.body.style.overflow = previousBodyOverflow;
  };

  toggle.addEventListener('click', () => {
    if (isOpen()) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  overlay.addEventListener('click', closeMenu);

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) {
      closeMenu();
      toggle.focus();
    }
  });

  menu.querySelectorAll('.navbar-link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  const mobileQuery = window.matchMedia(MOBILE_BREAKPOINT);

  const handleBreakpointChange = event => {
    if (!event.matches && isOpen()) {
      closeMenu();
    }
  };

  if (mobileQuery.addEventListener) {
    mobileQuery.addEventListener(
      'change',
      handleBreakpointChange
    );
  } else {
    mobileQuery.addListener(handleBreakpointChange);
  }
}

/* ==========================================================================
   LIVE IST HEADER CLOCK (SHARED ACROSS ALL PAGES)
   ========================================================================== */

export function initNavbarClock() {
  const navbarRight = document.querySelector('.navbar-right');
  if (navbarRight && !document.getElementById('navbarClock')) {
    const clockEl = document.createElement('div');
    clockEl.className = 'navbar-clock';
    clockEl.id = 'navbarClock';
    clockEl.setAttribute('aria-label', 'Live Indian Standard Time');
    clockEl.innerHTML = `
      <div class="navbar-clock-top">
        <span class="navbar-clock-dot" aria-hidden="true"></span>
        <span class="navbar-clock-time" id="istDigitalClock">--:--:-- IST</span>
      </div>
      <span class="navbar-clock-date" id="istDigitalDate">-- --- ----</span>
    `;
    navbarRight.insertBefore(clockEl, navbarRight.firstChild);
  }

  const clockElement = document.getElementById('istDigitalClock');
  const dateElement = document.getElementById('istDigitalDate');
  if (!clockElement && !dateElement) return;

  const updateClock = () => {
    const now = new Date();
    if (clockElement) {
      const timeStr = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).format(now);
      clockElement.textContent = `${timeStr} IST`;
    }
    if (dateElement) {
      const dateStr = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }).format(now);
      dateElement.textContent = dateStr;
    }
  };

  updateClock();
  if (!window.__unioraNavbarClockTimer) {
    window.__unioraNavbarClockTimer = setInterval(updateClock, 1000);
  }
}

/* ==========================================================================
   SINGLE SCROLLABLE CONTENT CONTAINER (BELOW FIXED HEADER)
   ========================================================================== */

export function initAppScrollContainer() {
  const appLayout = document.querySelector('.app-layout');
  const navbarContainer = document.getElementById('navbar-container');
  if (!appLayout || !navbarContainer) return;

  let scrollRegion = document.getElementById('appScrollRegion');
  if (!scrollRegion) {
    scrollRegion = document.createElement('div');
    scrollRegion.className = 'app-scroll-region';
    scrollRegion.id = 'appScrollRegion';

    const nodesToMove = [];
    let sibling = navbarContainer.nextSibling;
    while (sibling) {
      const next = sibling.nextSibling;
      // Keep <script> tags outside the scroll wrapper
      if (!(sibling.nodeType === 1 && sibling.tagName === 'SCRIPT')) {
        nodesToMove.push(sibling);
      }
      sibling = next;
    }

    nodesToMove.forEach(node => scrollRegion.appendChild(node));
    navbarContainer.insertAdjacentElement('afterend', scrollRegion);
  }

  // Always reset scroll to the top on page load
  scrollRegion.scrollTop = 0;
  window.scrollTo(0, 0);
}

/* ==========================================================================
   SCROLL-TRIGGERED HEADER PAGE TITLE (IntersectionObserver on #appScrollRegion)
   ========================================================================== */

let headerTitleObserver = null;

export function initScrollHeaderTitle() {
  const navbarContainer = document.querySelector('.navbar-container');
  const scrollRegion = document.getElementById('appScrollRegion');
  if (!navbarContainer || !scrollRegion) return;

  // Put logo in its own wrapper and page title in a separate sibling element
  let leftCluster = navbarContainer.querySelector('.navbar-left-cluster');
  if (!leftCluster) {
    const brand = navbarContainer.querySelector('.navbar-brand');
    if (!brand) return;

    leftCluster = document.createElement('div');
    leftCluster.className = 'navbar-left-cluster';

    const logoWrap = document.createElement('div');
    logoWrap.className = 'navbar-logo-wrap';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'navbar-header-page-title';
    titleWrap.id = 'navbarHeaderPageTitle';
    titleWrap.setAttribute('aria-hidden', 'true');
    titleWrap.innerHTML = `
      <span class="navbar-header-divider" aria-hidden="true"></span>
      <span class="navbar-header-title-text" id="navbarHeaderTitleText"></span>
    `;

    navbarContainer.insertBefore(leftCluster, brand);
    logoWrap.appendChild(brand);
    leftCluster.appendChild(logoWrap);
    leftCluster.appendChild(titleWrap);
  }

  const titleWrap = document.getElementById('navbarHeaderPageTitle');
  const titleTextEl = document.getElementById('navbarHeaderTitleText');
  if (!titleWrap || !titleTextEl) return;

  const routeEntry = getCurrentRouteEntry();
  const fallbackTitle = (document.title || '').replace(/\s*[-–—|]\s*UNIORA.*$/i, '').trim() || 'UNIORA';
  titleTextEl.textContent = routeEntry ? routeEntry.title : fallbackTitle;

  const setTitleVisible = (visible) => {
    titleWrap.classList.toggle('is-visible', visible);
    titleWrap.setAttribute('aria-hidden', visible ? 'false' : 'true');
  };

  setTitleVisible(false);

  if (headerTitleObserver) {
    headerTitleObserver.disconnect();
    headerTitleObserver = null;
  }

  const isDashboard = routeEntry && routeEntry.page === 'dashboard';
  const mainHeading = !isDashboard ? scrollRegion.querySelector('h1') : null;

  let observeTarget = mainHeading;
  if (!observeTarget) {
    if (getComputedStyle(scrollRegion).position === 'static') {
      scrollRegion.style.position = 'relative';
    }
    let sentinel = scrollRegion.querySelector('.uniora-scroll-sentinel');
    if (!sentinel) {
      sentinel = document.createElement('div');
      sentinel.className = 'uniora-scroll-sentinel';
      sentinel.setAttribute('aria-hidden', 'true');
      scrollRegion.insertBefore(sentinel, scrollRegion.firstChild);
    }
    observeTarget = sentinel;
  }

  headerTitleObserver = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (!entry) return;
      setTitleVisible(!entry.isIntersecting);
    },
    {
      root: scrollRegion,
      rootMargin: mainHeading ? '-28px 0px 0px 0px' : '0px',
      threshold: 0
    }
  );

  headerTitleObserver.observe(observeTarget);

  if (!window.__unioraHeaderTitlePageShowBound) {
    window.__unioraHeaderTitlePageShowBound = true;
    window.addEventListener('pageshow', () => {
      const sr = document.getElementById('appScrollRegion');
      if (sr) sr.scrollTop = 0;
      const tw = document.getElementById('navbarHeaderPageTitle');
      if (tw) {
        tw.classList.remove('is-visible');
        tw.setAttribute('aria-hidden', 'true');
      }
    });
  }
}

/* ==========================================================================
   AUTO-INITIALIZATION
   ========================================================================== */

function initExpandFocusCards() {
  const measureCardWrap = (card) => {
    const baseEl = card.querySelector('.uniora-title-base');
    const hoverEl = card.querySelector('.uniora-title-hover');
    if (!baseEl || !hoverEl) return;

    const cardH = card.offsetHeight || 180;
    const baseH = baseEl.offsetHeight || 0;
    const hoverH = hoverEl.offsetHeight || 0;
    const diff = hoverH - baseH;
    const extraY = diff > 6 ? Math.ceil(diff) + 4 : 4;
    const scaleY = ((cardH * 1.05 + (extraY > 4 ? extraY : 0)) / cardH).toFixed(4);

    card.style.setProperty('--card-hover-extra-y', `${extraY}px`);
    card.style.setProperty('--card-hover-scale-y', scaleY);
  };

  const enhanceCard = (card) => {
    if (!card || card.dataset.expandFocusReady === '1') return;
    card.dataset.expandFocusReady = '1';

    if (!card.querySelector(':scope > .uniora-card-surface')) {
      const surface = document.createElement('span');
      surface.className = 'uniora-card-surface';
      surface.setAttribute('aria-hidden', 'true');
      const glow = document.createElement('span');
      glow.className = 'uniora-card-glow';
      surface.appendChild(glow);
      card.insertBefore(surface, card.firstChild);
    }

    const titleEl = card.querySelector('.feature-card-title, .doc-card-title');
    if (titleEl && !titleEl.querySelector('.uniora-title-wrap')) {
      const text = titleEl.textContent.trim();
      titleEl.textContent = '';

      const wrap = document.createElement('span');
      wrap.className = 'uniora-title-wrap';

      const baseSpan = document.createElement('span');
      baseSpan.className = 'uniora-title-base';
      baseSpan.textContent = text;

      const hoverSpan = document.createElement('span');
      hoverSpan.className = 'uniora-title-hover';
      hoverSpan.setAttribute('aria-hidden', 'true');
      hoverSpan.textContent = text;

      wrap.appendChild(baseSpan);
      wrap.appendChild(hoverSpan);
      titleEl.appendChild(wrap);
    }

    if (card.classList.contains('doc-card') && card.tagName !== 'A' && card.tagName !== 'BUTTON') {
      if (!card.hasAttribute('tabindex')) {
        card.setAttribute('tabindex', '0');
      }
      if (!card.hasAttribute('role')) {
        card.setAttribute('role', 'button');
      }
      card.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target === card) {
          e.preventDefault();
          card.click();
        }
      });
    }

    requestAnimationFrame(() => measureCardWrap(card));
  };

  window.__unioraEnhanceCard = enhanceCard;
  window.__unioraMeasureCardWrap = measureCardWrap;

  document.querySelectorAll('.feature-card').forEach(enhanceCard);

  window.addEventListener('resize', () => {
    document.querySelectorAll('.feature-card').forEach(measureCardWrap);
  }, { passive: true });

  if (!document.body.dataset.expandFocusObserver) {
    document.body.dataset.expandFocusObserver = '1';
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        for (const node of m.addedNodes) {
          if (node.nodeType !== 1) continue;
          if (node.matches && node.matches('.feature-card')) {
            enhanceCard(node);
          } else if (node.querySelectorAll) {
            node.querySelectorAll('.feature-card').forEach(enhanceCard);
          }
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
}

function portalOverlayModals() {
  ['schemeModalOverlay', 'detailsModal'].forEach((id) => {
    const el = document.getElementById(id);
    if (el && el.parentNode !== document.body) {
      document.body.appendChild(el);
    }
  });
}

function initBrandSvgLogo() {
  const brand = document.querySelector('.navbar-brand');
  if (!brand || brand.dataset.svgLogoReady === '1') return;
  brand.dataset.svgLogoReady = '1';
  brand.innerHTML = `
    <span class="uniora-svg-logo">
      <svg class="uniora-logo-mark" width="32" height="32" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="unioraLogoGrad" x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#0F172A"/>
            <stop offset="55%" stop-color="#4F46E5"/>
            <stop offset="100%" stop-color="#0284C7"/>
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="32" height="32" rx="10" fill="url(#unioraLogoGrad)"/>
        <path d="M12 11.5V19.5C12 22.8137 14.6863 25.5 18 25.5C21.3137 25.5 24 22.8137 24 19.5V11.5" stroke="#FFFFFF" stroke-width="2.75" stroke-linecap="round"/>
        <circle cx="18" cy="11.5" r="2.2" fill="#38BDF8"/>
      </svg>
      <span class="uniora-logo-wordmark">UNIORA</span>
    </span>
  `;
}

function setupNavbar() {
  try {
    document.documentElement.removeAttribute('data-uniora-theme');
    localStorage.removeItem('uniora_theme');
  } catch (e) {}
  mountReactHeaderEnhancements();
  initBrandSvgLogo();
  initActiveNavLink();
  initNavbarMenu();
  initNavbarClock();
  initAppScrollContainer();
  initScrollHeaderTitle();
  portalOverlayModals();
  initExpandFocusCards();
  import('./custom-select.js')
    .then((mod) => mod.initCustomSelects())
    .catch((err) => console.warn('[UNIORA] Custom select init skipped:', err));
}

if (document.readyState === 'loading') {
  document.addEventListener(
    'DOMContentLoaded',
    setupNavbar,
    { once: true }
  );
} else {
  setupNavbar();
}