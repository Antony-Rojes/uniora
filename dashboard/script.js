/* ==========================================================================
   UNIORA PLATFORM — COMMON DASHBOARD SCRIPT
   File: dashboard/script.js
   ========================================================================== */

import { getCurrentUser, resolveAuthRoute } from '../common/js/auth.js';
import { supabase } from '../common/js/supabase.js';
import { initNavbarAuth, initActiveNavLink, initNavbarMenu } from '../common/js/navbar.js?v=11';
import { $, setText } from '../common/js/common.js';


/* ==========================================================================
   EXAMPLE SCHEMES DATASET (577+ Schemes engine)
   ========================================================================== */

const SCHEMES_DATASET = [
  {
    scheme_id: "ASTPSS",
    scheme_name: "AICTE SHORT TERM TRAINING PROGRAMME-SFURTI SCHEME",
    category_type: "Central",
    sector_category: "Education & Learning",
    issuing_department: "Department of Higher Education; Ministry of Education",
    eligibility_state: "Resident of India",
    description: "Short Term Training Programme-SFURTI Program aims to provide financial assistance from AICTE to institutions.",
    benefits: "Financial Assistance: Funding limit of ₹ 4,00,000 to the institution for conducting training programs.",
    application_mode: "Online",
    application_url: "http://portal.aicte-india.org/partnerportalenu/start.swe"
  },
  {
    scheme_id: "ECSSL",
    scheme_name: "Employees Cooperative Societies Surety Loan",
    category_type: "State - Tamil Nadu",
    sector_category: "Banking & Financial Services",
    issuing_department: "Co-operation; Food and Consumer Protection Department",
    eligibility_state: "Resident of Tamil Nadu",
    description: "Assisting citizens by offering financial support through surety loans from Employees Cooperative Societies.",
    benefits: "Surety loans up to ₹ 1,50,000 at an interest rate of 14%.",
    application_mode: "Offline",
    application_url: "https://www.tn.gov.in/scheme/data_view/3616"
  },
  {
    scheme_id: "DAY-NRLM",
    scheme_name: "Deendayal Antyodaya Yojana - National Rural Livelihoods Mission",
    category_type: "Central",
    sector_category: "Rural Development & Livelihoods",
    issuing_department: "Ministry of Rural Development (MoRD)",
    eligibility_state: "Resident of Rural India",
    description: "Flagship poverty reduction programme aiming to build strong grassroots institutions of poor households.",
    benefits: "SHG bank linkage, revolving fund support, interest subvention on SHG loans.",
    application_mode: "Online",
    application_url: "https://aajeevika.gov.in/en/member/register"
  },
  {
    scheme_id: "DAY-NULM",
    scheme_name: "Deendayal Antyodaya Yojana - National Urban Livelihoods Mission",
    category_type: "Central",
    sector_category: "Urban Development & Skill Development",
    issuing_department: "Ministry of Housing and Urban Affairs (MoHUA)",
    eligibility_state: "Urban Poor / All India",
    description: "Equips urban poor with skill training, micro-enterprise loans, and self-employment support.",
    benefits: "Financial assistance for setting up individual and group micro-enterprises.",
    application_mode: "Online",
    application_url: "https://nulm.gov.in/"
  }
];

/* ==========================================================================
   INITIALIZE DASHBOARD ON DOM READY
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Start live IST clock
  initISTDigitalClock();

  // 2. Ensure navbar controls & active feature links are initialized
  initActiveNavLink();
  initNavbarMenu();

  // 3. Signed-in users must finish their profile first.
  //    Signed-out visitors can still browse the dashboard.
  try {
    const { route, error } = await resolveAuthRoute();
    if (route === 'signup' && !error) {
      window.location.replace('../auth/signup/index.html');
      return;
    }
  } catch (err) {
    console.warn('[UNIORA Dashboard] Profile check failed:', err);
  }

  // 4. Initialize navbar auth state (0ms flicker free)
  await initNavbarAuth();

  // 5. Load welcome heading
  await loadWelcomeHeading();

  // 6. Initialize Scheme Search Engine
  initSchemeSearch();

  // 7. Initialize Curved Portals Slider
  initPortalsSlider();
});

/* ==========================================================================
   LIVE INDIAN STANDARD TIME (IST) DIGITAL CLOCK & DATE
   ========================================================================== */

function initISTDigitalClock() {
  const clockElement = document.getElementById('istDigitalClock');
  const dateElement = document.getElementById('istDigitalDate');

  function updateClock() {
    const now = new Date();
    const istOffsetMs = 5.5 * 60 * 60 * 1000;
    const utcMs = now.getTime() + (now.getTimezoneOffset() * 60 * 1000);
    const istDate = new Date(utcMs + istOffsetMs);

    const hours = String(istDate.getHours()).padStart(2, '0');
    const minutes = String(istDate.getMinutes()).padStart(2, '0');
    const seconds = String(istDate.getSeconds()).padStart(2, '0');

    if (clockElement) {
      clockElement.textContent = `${hours}:${minutes}:${seconds} IST`;
    }

    if (dateElement) {
      const options = { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' };
      dateElement.textContent = istDate.toLocaleDateString('en-IN', options);
    }
  }

  updateClock();
  setInterval(updateClock, 1000);
}

/* ==========================================================================
   LOAD WELCOME HEADING
   ========================================================================== */

async function loadWelcomeHeading() {
  const welcomeHeading = $('#welcomeHeading');
  let displayName = null;

  try {
    const user = await getCurrentUser();

    if (user) {
      displayName =
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        user.user_metadata?.preferred_username ||
        user.email?.split('@')[0] ||
        'Citizen';

      if (supabase && user.id) {
        try {
          const { data: profile, error } = await supabase
            .from('user_profile')
            .select('name')
            .eq('uid', user.id)
            .maybeSingle();

          if (!error && profile?.name) {
            displayName = profile.name;
          }
        } catch (err) {
          console.warn('[UNIORA Dashboard] USER_PROFILE lookup failed:', err);
        }
      }
    }
  } catch (error) {
    console.warn('[UNIORA Dashboard] getCurrentUser error:', error);
  }

  if (welcomeHeading) {
    if (displayName) {
      setText(welcomeHeading, `Welcome, ${displayName}`);
    } else {
      setText(welcomeHeading, 'Welcome to UNIORA');
    }
  }
}

/* ==========================================================================
   SCHEME LIVE SEARCH ENGINE (577 Schemes Search)
   ========================================================================== */

function initSchemeSearch() {
  const searchInput = document.getElementById('schemeSearchInput');
  const clearBtn = document.getElementById('searchClearBtn');
  const container = document.getElementById('searchResultsContainer');
  const countEl = document.getElementById('searchResultsCount');
  const gridEl = document.getElementById('searchResultsGrid');

  if (!searchInput || !container || !gridEl) return;

  function performSearch(query) {
    const q = String(query || '').trim().toLowerCase();

    if (!q) {
      container.hidden = true;
      if (clearBtn) clearBtn.hidden = true;
      return;
    }

    if (clearBtn) clearBtn.hidden = false;

    const results = SCHEMES_DATASET.filter(s => {
      return (
        s.scheme_id.toLowerCase().includes(q) ||
        s.scheme_name.toLowerCase().includes(q) ||
        s.sector_category.toLowerCase().includes(q) ||
        s.issuing_department.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.eligibility_state.toLowerCase().includes(q)
      );
    });

    container.hidden = false;
    countEl.textContent = results.length > 0 
      ? `Found ${results.length} matching scheme(s) for "${query}"`
      : `No direct local matches for "${query}". Search full database in Scheme Discovery...`;

    gridEl.innerHTML = '';

    if (results.length === 0) {
      gridEl.innerHTML = `
        <div class="scheme-result-card" style="grid-column: 1 / -1;">
          <div class="result-title">Search 577+ Central &amp; Tamil Nadu State Schemes</div>
          <div class="result-desc">Explore full criteria match in Scheme Discovery module for "${query}".</div>
          <div class="result-card-bottom">
            <a href="/features/01_scheme_recommendation/frontend/index.html?search=${encodeURIComponent(query)}" class="result-link">Open Scheme Discovery ↗</a>
          </div>
        </div>
      `;
      return;
    }

    results.forEach(s => {
      const card = document.createElement('div');
      card.className = 'scheme-result-card';
      card.innerHTML = `
        <div class="result-card-top">
          <span class="result-badge">${s.scheme_id}</span>
          <span style="font-size:11px; font-weight:700; color:#0284C7;">${s.category_type}</span>
        </div>
        <h4 class="result-title">${s.scheme_name}</h4>
        <div class="result-dept">${s.issuing_department}</div>
        <p class="result-desc">${s.description}</p>
        <div class="result-card-bottom">
          <span style="font-size:11px; color:#16A34A; font-weight:700;">Mode: ${s.application_mode}</span>
          <a href="${s.application_url}" target="_blank" rel="noopener noreferrer" class="result-link">Official Portal ↗</a>
        </div>
      `;
      gridEl.appendChild(card);
    });
  }

  searchInput.addEventListener('input', (e) => performSearch(e.target.value));

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      performSearch('');
      searchInput.focus();
    });
  }
}

/* ==========================================================================
   CURVED, LOOPING GOVERNMENT PORTALS SLIDER
   ========================================================================== */

const PORTALS_DIRECTORY = [
  { name: 'myAadhaar Portal', domain: 'myaadhaar.uidai.gov.in', url: 'https://myaadhaar.uidai.gov.in', image: './sample_card_images/aadhaar-reimaged.jpg' },
  { name: 'Voters Service Portal', domain: 'voters.eci.gov.in', url: 'https://voters.eci.gov.in', image: './sample_card_images/voter_id-reimaged.jpg' },
  { name: 'PAN Card Services', domain: 'onlineservices.nsdl.com', url: 'https://www.onlineservices.nsdl.com', image: './sample_card_images/pan_card-reimaged.jpg' },
  { name: 'Passport Seva', domain: 'passportindia.gov.in', url: 'https://passportindia.gov.in', image: './sample_card_images/passport-reimaged.png' },
  { name: 'Sarathi DL & RTO', domain: 'sarathi.parivahan.gov.in', url: 'https://sarathi.parivahan.gov.in', image: './sample_card_images/driver_licence-reimaged.png' },
  { name: 'TN Smart Ration Card', domain: 'tnpds.gov.in', url: 'https://www.tnpds.gov.in', image: './sample_card_images/Tamil_nadu_smart_ration_card_specimen-reimaged.jpg' },
  { name: 'TNeSevai e-Governance', domain: 'tnesevai.tn.gov.in', url: 'https://tnesevai.tn.gov.in', image: './sample_card_images/e-sevai-logo.png' },
  { name: 'DigiLocker Wallet', domain: 'digilocker.gov.in', url: 'https://digilocker.gov.in', image: './sample_card_images/digilocker-logo.png' },
  { name: 'Patta & Chitta Services', domain: 'eservices.tn.gov.in', url: 'https://eservices.tn.gov.in', image: './sample_card_images/e-servies-logo.png' },
  { name: 'Swavlamban Disability Card', domain: 'udid.gov.in', url: 'https://www.udid.gov.in', image: './sample_card_images/udid-reimaged.png' },
  { name: 'MSME Udyam Registration', domain: 'udyamregistration.gov.in', url: 'https://udyamregistration.gov.in', image: './sample_card_images/msme-logo.jpg' },
  { name: 'Sanchar Saathi TAFCOP', domain: 'tafcop.sancharsaathi.gov.in', url: 'https://tafcop.sancharsaathi.gov.in', image: './sample_card_images/tafcop-reimaged.png' }
];

const NEUTRAL_PORTAL_SVG = `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"></rect><line x1="7" y1="9" x2="17" y2="9"></line><line x1="7" y1="13" x2="13" y2="13"></line></svg>`;

function createPortalCardElement(portal, isClone = false) {
  const card = document.createElement('a');
  card.href = portal.url;
  card.target = '_blank';
  card.rel = 'noopener noreferrer';
  card.className = isClone ? 'portal-item is-clone' : 'portal-item';
  if (isClone) {
    card.setAttribute('aria-hidden', 'true');
    card.setAttribute('tabindex', '-1');
  }

  const media = document.createElement('div');
  media.className = 'portal-card-media';
  if (portal.image) {
    const img = document.createElement('img');
    img.src = portal.image;
    img.alt = isClone ? '' : portal.name;
    img.loading = 'eager';
    img.decoding = 'async';
    img.onerror = () => {
      media.innerHTML = `<span class="portal-card-fallback-icon">${NEUTRAL_PORTAL_SVG}</span>`;
    };
    media.appendChild(img);
  } else {
    media.innerHTML = `<span class="portal-card-fallback-icon">${NEUTRAL_PORTAL_SVG}</span>`;
  }

  const footer = document.createElement('div');
  footer.className = 'portal-card-footer';
  footer.innerHTML = `
    <div class="portal-info">
      <span class="portal-name">${portal.name}</span>
      <span class="portal-domain">${portal.domain}</span>
    </div>
    <span class="portal-arrow" aria-hidden="true">↗</span>
  `;

  card.appendChild(media);
  card.appendChild(footer);
  return card;
}

function initPortalsSlider() {
  const viewport = document.getElementById('portalsSliderWrap');
  const track = document.getElementById('portalsSliderTrack');
  const grid = document.getElementById('portalsGrid');
  const controls = document.getElementById('portalsSliderControls');
  const prevBtn = document.getElementById('portalsPrevBtn');
  const nextBtn = document.getElementById('portalsNextBtn');
  const pauseBtn = document.getElementById('portalsPauseBtn');
  const viewAllBtn = document.getElementById('portalsViewAllBtn');
  if (!viewport || !track || !grid) return;

  track.innerHTML = '';
  grid.innerHTML = '';

  PORTALS_DIRECTORY.forEach(p => track.appendChild(createPortalCardElement(p, false)));
  PORTALS_DIRECTORY.forEach(p => track.appendChild(createPortalCardElement(p, true)));
  PORTALS_DIRECTORY.forEach(p => grid.appendChild(createPortalCardElement(p, false)));

  const cards = Array.from(track.children);
  const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let offset = 0;
  let stepWidth = 0;
  let setWidth = 0;
  let isManuallyPaused = false;
  let isHovered = false;
  let isFocusedWithin = false;
  let isTouching = false;
  let isGridView = false;
  let stepAnim = null;
  let lastTs = null;

  const measure = () => {
    const first = cards[0];
    const firstClone = cards[PORTALS_DIRECTORY.length];
    if (!first) return;
    const gap = parseFloat(getComputedStyle(track).gap) || 20;
    const cardW = first.getBoundingClientRect().width || 200;
    stepWidth = cardW + gap;
    // Measure exact distance of 1 full set + its trailing gap using DOM offsetLeft
    setWidth = (firstClone && firstClone.offsetLeft > first.offsetLeft)
      ? (firstClone.offsetLeft - first.offsetLeft)
      : (stepWidth * PORTALS_DIRECTORY.length);
    if (setWidth > 0) {
      offset = ((offset % setWidth) + setWidth) % setWidth;
    }
  };

  const renderPosition = () => {
    if (setWidth > 0) {
      offset = ((offset % setWidth) + setWidth) % setWidth;
    }
    track.style.transform = `translate3d(${-offset}px, 0, 0)`;
  };

  const animateStepBy = (delta) => {
    if (!setWidth) measure();
    if (reduceMotionQuery.matches) {
      offset += delta;
      renderPosition();
      return;
    }
    const startOffset = offset;
    const startTime = performance.now();
    const duration = 380;
    stepAnim = (now) => {
      const p = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      offset = startOffset + delta * eased;
      renderPosition();
      if (p < 1) {
        requestAnimationFrame(stepAnim);
      } else {
        stepAnim = null;
      }
    };
    requestAnimationFrame(stepAnim);
  };

  const tick = (now) => {
    if (lastTs !== null) {
      const dt = Math.min(50, now - lastTs);
      const shouldScroll = !isGridView
        && !isManuallyPaused
        && !isHovered
        && !isFocusedWithin
        && !isTouching
        && !stepAnim
        && !reduceMotionQuery.matches
        && setWidth > 0;
      if (shouldScroll) {
        const speed = stepWidth / 4000; // 1 card width every 4 seconds
        offset += speed * dt;
        renderPosition();
      }
    }
    lastTs = now;
    requestAnimationFrame(tick);
  };

  viewport.addEventListener('mouseenter', () => { isHovered = true; });
  viewport.addEventListener('mouseleave', () => { isHovered = false; });
  viewport.addEventListener('focusin', () => { isFocusedWithin = true; });
  viewport.addEventListener('focusout', (e) => {
    if (!viewport.contains(e.relatedTarget)) isFocusedWithin = false;
  });

  // Touch swipe on mobile
  let touchStartX = 0;
  let touchLastX = 0;
  viewport.addEventListener('touchstart', (e) => {
    isTouching = true;
    touchStartX = e.touches[0].clientX;
    touchLastX = touchStartX;
  }, { passive: true });

  viewport.addEventListener('touchmove', (e) => {
    if (!isTouching) return;
    const x = e.touches[0].clientX;
    const dx = touchLastX - x;
    touchLastX = x;
    offset += dx;
    renderPosition();
  }, { passive: true });

  viewport.addEventListener('touchend', () => { isTouching = false; }, { passive: true });
  viewport.addEventListener('touchcancel', () => { isTouching = false; }, { passive: true });

  if (prevBtn) prevBtn.addEventListener('click', () => animateStepBy(-stepWidth));
  if (nextBtn) nextBtn.addEventListener('click', () => animateStepBy(stepWidth));

  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      isManuallyPaused = !isManuallyPaused;
      pauseBtn.setAttribute('aria-pressed', String(isManuallyPaused));
      pauseBtn.setAttribute('aria-label', isManuallyPaused ? 'Resume portal slider' : 'Pause portal slider');
      const label = pauseBtn.querySelector('.portals-pause-label');
      if (label) label.textContent = isManuallyPaused ? 'Play' : 'Pause';
    });
  }

  if (viewAllBtn) {
    viewAllBtn.addEventListener('click', () => {
      isGridView = !isGridView;
      viewport.hidden = isGridView;
      grid.hidden = !isGridView;
      if (controls) controls.hidden = isGridView;
      viewAllBtn.setAttribute('aria-expanded', String(isGridView));
      viewAllBtn.textContent = isGridView ? 'Back to slider' : 'View all';
      if (!isGridView) {
        requestAnimationFrame(() => {
          measure();
          renderPosition();
        });
      }
    });
  }

  window.addEventListener('resize', () => {
    measure();
    renderPosition();
  }, { passive: true });

  requestAnimationFrame(() => {
    measure();
    renderPosition();
    requestAnimationFrame(tick);
  });
}