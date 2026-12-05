(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Scroll Reveal & Numeric Count-Up (IntersectionObserver)
     ------------------------------------------------------------------------ */
  const revealItems = Array.from(document.querySelectorAll('.reveal-item'));

  const animateCount = (el) => {
    const target = Number(el.dataset.countTo || 0);
    const suffix = el.dataset.countSuffix || '';
    if (!target || prefersReducedMotion) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    const duration = 900;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };

    requestAnimationFrame(step);
  };

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const sectionCounts = new WeakMap();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const parentSection = el.closest('.reveal-section') || document.body;
          const idx = sectionCounts.get(parentSection) || 0;
          sectionCounts.set(parentSection, idx + 1);

          el.style.transitionDelay = `${Math.min(idx * 65, 320)}ms`;
          el.classList.add('is-visible');

          const counter = el.querySelector('[data-count-to]');
          if (counter) {
            animateCount(counter);
          }

          observer.unobserve(el);
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );

    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     2. Sticky Nav Active Link Tracking
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const observedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );

    observedSections.forEach((sec) => navObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     3. Interactive Dark Split Service Showcase
     ------------------------------------------------------------------------ */
  const SERVICES = {
    'new-roofs': {
      title: 'NEW ROOFS, RE-ROOFS & SKYLIGHTS',
      image: 'assets/project-broadlane-battens.jpg',
      alt: 'Breathable felt membrane and treated timber battens installed on Broad Lane, Leeds LS13',
      chips: ['SLATE & TILE', 'YORKSHIRE STONE', 'VELUX SKYLIGHTS', 'VENTILATION'],
      desc: 'Complete roof strip and re-roofing tailored to Leeds terraces, semis, and commercial buildings. We install natural Welsh & Spanish slate, clay & concrete tiles, traditional Yorkshire stone/artstone roofs, breathable felt membranes, roof lights, ventilation systems, and Velux roof windows.',
      scope: 'Covers residential & commercial · Also undertaking brickwork, extensions & general building work',
      quoteValue: 'New Roofs & Re-roofing',
    },
    'flat-roofing': {
      title: 'FLAT ROOFING, GRP & GARAGES',
      image: 'assets/project-flat-roof.jpg',
      alt: 'Commercial built-up flat roof installation overlooking Leeds',
      chips: ['GRP FIBREGLASS', 'EPDM RUBBER', 'BUILT-UP FELT', 'GARAGE ROOFS'],
      desc: 'Weatherproof flat roof replacements engineered for extensions, dormers, garages, and commercial premises. Choose seamless GRP fibreglass, durable EPDM rubber membranes, liquid waterproof coatings, or high-performance torch-on built-up felt.',
      scope: '100% waterproof seams · Garage replacements, dormers & commercial units',
      quoteValue: 'Flat & GRP Roofing',
    },
    repairs: {
      title: 'GENERAL & 24/7 EMERGENCY REPAIRS',
      image: 'assets/project-extension-roof.jpg',
      alt: 'Pitched roof tile and flashing repair on a residential property in Leeds',
      chips: ['24/7 EMERGENCY', 'LEAK TRACING', 'RIDGE CEMENT WORK', 'MOSS REMOVAL'],
      desc: 'Rapid response for storm damage, slipped or broken slates, sudden leaks, and ridge tile repointing with zero call-out fees. We also provide low-impact moss removal, roof cleaning, and preventative maintenance checks to extend roof lifespan.',
      scope: '24/7 Emergency Call-Outs on 07391 144 964 · No job too small',
      quoteValue: '24/7 Emergency Repairs',
    },
    leadwork: {
      title: 'LEADWORK, CHIMNEYS & ROOFLINES',
      image: 'assets/project-lead-flashing.jpg',
      alt: 'Precision hand-dressed stepped lead flashing against brickwork chimney',
      chips: ['CODE 4 & 5 LEAD', 'CHIMNEY REPAIRS', 'FASCIAS & SOFFITS', 'GUTTERING SYSTEMS'],
      desc: 'Traditional stepped lead flashing, lead valleys, and lead gutters alongside chimney stack repairs, repointing, and removals. We also fit maintenance-free uPVC cladding, fascias, soffits, dry verge end caps, and full guttering & downpipe systems.',
      scope: 'Clean uPVC roofline upgrades · Heritage brick & stone chimney care',
      quoteValue: 'Leadwork & Chimneys',
    },
  };

  const serviceTabs = Array.from(document.querySelectorAll('.service-tab'));
  const servicePanel = document.getElementById('service-panel');
  const srvTitle = document.getElementById('srvTitle');
  const srvImage = document.getElementById('srvImage');
  const srvChips = document.getElementById('srvChips');
  const srvDesc = document.getElementById('srvDesc');
  const srvScope = document.getElementById('srvScope');
  const srvQuoteBtn = document.getElementById('srvQuoteBtn');

  const selectService = (key) => {
    const data = SERVICES[key];
    if (!data || !servicePanel) return;

    serviceTabs.forEach((tab) => {
      const active = tab.dataset.service === key;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    if (!prefersReducedMotion) {
      servicePanel.classList.add('is-switching');
      window.setTimeout(() => {
        applyServiceContent(data);
        servicePanel.classList.remove('is-switching');
      }, 150);
    } else {
      applyServiceContent(data);
    }
  };

  const applyServiceContent = (data) => {
    srvTitle.textContent = data.title;
    srvImage.src = data.image;
    srvImage.alt = data.alt;
    srvChips.innerHTML = data.chips
      .map((chip) => `<span class="outline-chip">${chip}</span>`)
      .join('');
    srvDesc.textContent = data.desc;
    srvScope.textContent = data.scope;
    srvQuoteBtn.dataset.openQuote = data.quoteValue;
  };

  serviceTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectService(tab.dataset.service));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        const next = serviceTabs[(index + 1) % serviceTabs.length];
        next.focus();
        selectService(next.dataset.service);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = serviceTabs[(index - 1 + serviceTabs.length) % serviceTabs.length];
        prev.focus();
        selectService(prev.dataset.service);
      }
    });
  });

  document.querySelectorAll('[data-select-service]').forEach((link) => {
    link.addEventListener('click', () => {
      selectService(link.dataset.selectService);
    });
  });

  /* ------------------------------------------------------------------------
     4. Editorial Customer Reviews Switcher
     ------------------------------------------------------------------------ */
  const REVIEWS = [
    {
      author: 'ELIZABETH',
      service: 'Multi-Stage Residential Build · Leeds',
      quote: '“Excellent company and roofing team. They work very diligently, very knowledgeable and have stayed late to get jobs done. They have been really flexible with our build as a number of roofing stages, the final finish has been very clean and done very quickly to a high standard. No mess left behind. I’m very happy with the work and would recommend them.”',
    },
    {
      author: 'JOAN',
      service: 'Roof Leak Repair · West Leeds',
      quote: '“Great firm. Bradley at West Leeds Roofing came to repair a leak in my roof and did a great job for a very fair price. While on my roof he spotted some other minor work that needed doing and carried this out as well for no extra cost. Very fair, would definitely recommend and use again.”',
    },
    {
      author: 'ARRICEFUL',
      service: 'Roof Quotation & Full Completion · Leeds',
      quote: '“Bradley came to give a quote and was really informative. He talked through everything with me. A week later, the work was carried out to a really high standard. His communication from initial contact right through until the work was finished was brilliant. It was reassuring to have a reliable roofer that turns up on time and is honest.”',
    },
    {
      author: 'HANNAH',
      service: 'Residential Roofing · Leeds Area',
      quote: '“Extremely satisfied with this job! Super friendly and a very fair price for the level of professionalism these chaps offer. Thanks for all your efforts lads, 100% would recommend to anyone looking for an honest, experienced roofing company in the Leeds area!”',
    },
    {
      author: 'ROGER',
      service: 'Shallow Pitch Leak & Commercial Quote · Leeds',
      quote: '“Bradley is the most responsive roofer I have found. Keen for work, turned up when he said he would, gave good advice, completed the job and fixed a longstanding leak on a shallow pitch roof. A breath of fresh air in a building repair sector that is still tainted by rogues. Have already had him price a repair at my work premises.”',
    },
  ];

  let activeReview = 0;
  const reviewQuote = document.getElementById('reviewQuote');
  const reviewAuthor = document.getElementById('reviewAuthor');
  const reviewService = document.getElementById('reviewService');
  const reviewCounter = document.getElementById('reviewCounter');
  const reviewPills = Array.from(document.querySelectorAll('.review-author-btn'));

  const renderReview = (index) => {
    activeReview = (index + REVIEWS.length) % REVIEWS.length;
    const item = REVIEWS[activeReview];

    reviewPills.forEach((btn, i) => {
      btn.classList.toggle('is-active', i === activeReview);
    });

    if (reviewCounter) {
      reviewCounter.textContent = `0${activeReview + 1} / 0${REVIEWS.length}`;
    }

    if (!prefersReducedMotion && reviewQuote) {
      reviewQuote.classList.add('is-switching');
      window.setTimeout(() => {
        reviewQuote.textContent = item.quote;
        reviewAuthor.textContent = item.author;
        reviewService.textContent = item.service;
        reviewQuote.classList.remove('is-switching');
      }, 150);
    } else if (reviewQuote) {
      reviewQuote.textContent = item.quote;
      reviewAuthor.textContent = item.author;
      reviewService.textContent = item.service;
    }
  };

  document.getElementById('reviewPrev')?.addEventListener('click', () => renderReview(activeReview - 1));
  document.getElementById('reviewNext')?.addEventListener('click', () => renderReview(activeReview + 1));
  reviewPills.forEach((btn) => {
    btn.addEventListener('click', () => renderReview(Number(btn.dataset.reviewIdx || 0)));
  });

  /* ------------------------------------------------------------------------
     5. Modals (Quote Request, Project Detail, Roofing Guides, Mobile Drawer)
     ------------------------------------------------------------------------ */
  const PROJECTS = [
    {
      location: '( WIGTON CHASE · LEEDS LS17 · 2025 )',
      title: 'WIGTON CHASE NEW TILE ROOF',
      image: 'assets/project-wigton-chase.jpg',
      alt: 'Completed charcoal tile roof on detached Yorkshire stone house at Wigton Chase, Leeds',
      desc: 'Full residential re-roof on a multi-gable Yorkshire stone residence in Wigton Chase, Leeds. Precision dark charcoal flat tiles, ventilated dry ridge system, dry verge caps, and black rainwater goods finished cleanly.',
      service: 'New Roofs & Re-roofing',
    },
    {
      location: '( HORSFORTH · LEEDS LS18 · 2024 )',
      title: 'HORSFORTH TERRACE RE-ROOF',
      image: 'assets/project-horsforth-team.jpg',
      alt: 'West Leeds Roofing fleet and scaffold setup during full terrace re-roof in Horsforth',
      desc: 'Complete strip, breathable membrane replacement, treated batten installation, and new pitched roof covering on a traditional red-brick terrace using our own tile hoist and full scaffolding access.',
      service: 'New Roofs & Re-roofing',
    },
    {
      location: '( HEADINGLEY · LEEDS LS6 · 2024 )',
      title: 'HEADINGLEY SLATE & VELUX INSTALLATION',
      image: 'assets/project-headingley-slate.jpg',
      alt: 'Natural slate roof with Velux skylight and stepped chimney leadwork in Headingley',
      desc: 'Natural slate re-roof paired with flush Velux roof window installation and hand-dressed Code 4 stepped lead flashing along the adjoining brick chimney stack.',
      service: 'New Roofs & Re-roofing',
    },
    {
      location: '( WEST YORKSHIRE · HERITAGE · 2025 )',
      title: 'YORKSHIRE STONE & CHIMNEY RESTORATION',
      image: 'assets/project-yorkshire-stone.jpg',
      alt: 'Restored Yorkshire stone slate roof with repointed stone chimneys',
      desc: 'Careful re-laying and grading of heavy natural Yorkshire stone roof slates alongside structural chimney stack repointing, lead abutment flashing, and skylight integration.',
      service: 'Leadwork & Chimneys',
    },
    {
      location: '( LEEDS · COMMERCIAL · 2024 )',
      title: 'COMMERCIAL FLAT ROOF REFELT',
      image: 'assets/project-flat-roof.jpg',
      alt: 'New built-up flat roof overlooking Leeds skyline',
      desc: 'High-performance multi-layer built-up torch-on mineral felt flat roof system laid to falls for reliable standing-water drainage on an elevated Leeds building.',
      service: 'Flat & GRP Roofing',
    },
    {
      location: '( CHRIST CHURCH · LEEDS LS12 · 2024 )',
      title: 'CHRIST CHURCH TILE & LEADWORK',
      image: 'assets/project-christchurch-tiles.jpg',
      alt: 'Smooth dark roof tiles, chimney stepped lead flashing and roof window in LS12',
      desc: 'Complete pitched roof replacement featuring smooth dark interlocking tiles, Velux daylighting window, brick chimney repointing, and crisp stepped lead flashing.',
      service: 'New Roofs & Re-roofing',
    },
  ];

  const GUIDES = [
    {
      category: '( MAINTENANCE CHECKLIST )',
      title: 'WHY SEASONAL ROOF MAINTENANCE SAVES THOUSANDS',
      paragraphs: [
        'A roof protects the entire structure of a residential or commercial property, yet minor weathering in West Yorkshire winds and frost often goes unnoticed until water reaches internal plaster.',
        'Twice-yearly visual checks—especially after autumn gales and winter freezes—stop small slips and mortar cracks from turning into major timber or insulation repairs.',
      ],
      bullets: [
        'Prevents hidden leaks and ceiling water damage before damp spreads',
        'Clears gutters, valleys, and moss buildup so rainwater drains freely',
        'Preserves mortar beds along ridge tiles and chimney flashings',
        'Extends the lifespan of both pitched slate/tile and flat roofs',
      ],
    },
    {
      category: '( FLAT ROOFING SYSTEMS )',
      title: 'GRP FIBREGLASS VS EPDM VS BUILT-UP FELT',
      paragraphs: [
        'Modern flat roofing has come a long way from old single-layer tar felt. Whether you are covering a domestic garage, kitchen extension, or commercial unit, choosing the right system keeps water out for decades.',
      ],
      bullets: [
        'GRP Fibreglass: Rigid, seamless, foot-traffic friendly finish with clean edge trims',
        'EPDM Rubber: Single-piece flexible membrane resistant to UV cracking and frost',
        'Torch-On Built-Up Felt: Proven multi-layer mineral cap sheet ideal for tough flat spans',
        'Liquid Waterproofing: Fast-curing seamless detail work around complex outlets',
      ],
    },
    {
      category: '( CHOOSING A ROOFER )',
      title: 'HOW TO CHOOSE AN HONEST LEEDS ROOFING FIRM',
      paragraphs: [
        'Good roofers win work on transparency, clean workmanship, and local reputation—never high-pressure doorstep tactics or vague verbal estimates.',
      ],
      bullets: [
        'Insist on a free written quotation itemising materials and labour upfront',
        'Confirm full public liability insurance and clear workmanship guarantees',
        'Look for real local photographs of completed Leeds jobs—not generic stock imagery',
        'Check verified reviews naming real local communication and tidy site cleanup',
      ],
    },
  ];

  const quoteModal = document.getElementById('quoteModal');
  const projectModal = document.getElementById('projectModal');
  const guideModal = document.getElementById('guideModal');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const qService = document.getElementById('qService');
  const quoteFeedback = document.getElementById('quoteFeedback');

  let lastFocus = null;

  const openModal = (modalEl) => {
    if (!modalEl) return;
    lastFocus = document.activeElement;
    [quoteModal, projectModal, guideModal, mobileDrawer].forEach((m) => {
      if (m && m !== modalEl) m.hidden = true;
    });
    modalEl.hidden = false;
    document.body.style.overflow = 'hidden';
    const focusTarget = modalEl.querySelector('input, button, select, textarea, a');
    focusTarget?.focus();
  };

  const closeAllModals = () => {
    [quoteModal, projectModal, guideModal, mobileDrawer].forEach((m) => {
      if (m) m.hidden = true;
    });
    document.body.style.overflow = '';
    const menuToggle = document.getElementById('menuToggle');
    menuToggle?.setAttribute('aria-expanded', 'false');
    if (lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus();
      lastFocus = null;
    }
  };

  document.querySelectorAll('[data-open-quote]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const chosen = trigger.dataset.openQuote;
      if (qService && chosen) {
        const match = Array.from(qService.options).find((o) => o.value === chosen);
        if (match) qService.value = match.value;
      }
      if (quoteFeedback) quoteFeedback.textContent = '';
      openModal(quoteModal);
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeAllModals);
  });

  [quoteModal, projectModal, guideModal].forEach((backdrop) => {
    backdrop?.addEventListener('click', (e) => {
      if (e.target === backdrop) closeAllModals();
    });
  });

  // Project cards -> Lightbox modal
  const projModalQuoteBtn = document.getElementById('projModalQuoteBtn');
  let currentProjectService = 'New Roofs & Re-roofing';

  const openProject = (idx) => {
    const p = PROJECTS[idx];
    if (!p || !projectModal) return;
    document.getElementById('projModalLocation').textContent = p.location;
    document.getElementById('projModalTitle').textContent = p.title;
    const img = document.getElementById('projModalImg');
    img.src = p.image;
    img.alt = p.alt;
    document.getElementById('projModalDesc').textContent = p.desc;
    currentProjectService = p.service;
    openModal(projectModal);
  };

  document.querySelectorAll('.project-card').forEach((card) => {
    card.addEventListener('click', () => openProject(Number(card.dataset.project)));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openProject(Number(card.dataset.project));
      }
    });
  });

  projModalQuoteBtn?.addEventListener('click', () => {
    if (qService) qService.value = currentProjectService;
    if (quoteFeedback) quoteFeedback.textContent = '';
    openModal(quoteModal);
  });

  // Roofing Guides cards -> Reader modal
  document.querySelectorAll('[data-open-guide]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const g = GUIDES[Number(btn.dataset.openGuide)];
      if (!g || !guideModal) return;
      document.getElementById('guideModalCategory').textContent = g.category;
      document.getElementById('guideModalTitle').textContent = g.title;
      const body = document.getElementById('guideModalBody');
      body.innerHTML =
        g.paragraphs.map((p) => `<p>${p}</p>`).join('') +
        `<ul>${g.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>`;
      openModal(guideModal);
    });
  });

  // Mobile drawer controls
  const menuToggle = document.getElementById('menuToggle');
  const drawerClose = document.getElementById('drawerClose');

  menuToggle?.addEventListener('click', () => {
    menuToggle.setAttribute('aria-expanded', 'true');
    openModal(mobileDrawer);
  });

  drawerClose?.addEventListener('click', closeAllModals);

  mobileDrawer?.addEventListener('click', (e) => {
    if (e.target === mobileDrawer) closeAllModals();
  });

  document.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', closeAllModals);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllModals();
  });

  /* ------------------------------------------------------------------------
     6. FAQ Accordion (+ / -)
     ------------------------------------------------------------------------ */
  const faqTriggers = Array.from(document.querySelectorAll('.faq-trigger'));
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.faq-item');
      const panel = item?.querySelector('.faq-panel');
      const icon = trigger.querySelector('.faq-icon');
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';

      trigger.setAttribute('aria-expanded', String(!isOpen));
      item?.classList.toggle('is-open', !isOpen);
      if (panel) panel.hidden = isOpen;
      if (icon) icon.textContent = isOpen ? '+' : '−';
    });
  });

  /* ------------------------------------------------------------------------
     7. Client-Side Form Validation & Direct Dispatch Helpers
     ------------------------------------------------------------------------ */
  const quoteForm = document.getElementById('quoteForm');
  quoteForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('qName')?.value.trim();
    const phone = document.getElementById('qPhone')?.value.trim();
    const email = document.getElementById('qEmail')?.value.trim();
    const postcode = document.getElementById('qPostcode')?.value.trim();
    const service = qService?.value || 'Roofing Enquiry';
    const message = document.getElementById('qMessage')?.value.trim();

    if (!name || !phone || !postcode) {
      quoteFeedback.textContent = 'Please fill in your name, phone number, and Leeds postcode/area.';
      return;
    }

    const subject = encodeURIComponent(`Free Quote Request: ${service} (${postcode})`);
    const body = encodeURIComponent(
      `Name: ${name}\nPhone: ${phone}\nEmail: ${email || 'Not provided'}\nArea / Postcode: ${postcode}\nService: ${service}\n\nDetails:\n${message || 'Free roof inspection requested.'}`
    );

    quoteFeedback.innerHTML =
      `Thank you, ${name}. Your quote details are ready — ` +
      `<a href="mailto:info@westleedsroofing.co.uk?subject=${subject}&body=${body}" style="text-decoration:underline;">click here to send via email</a> ` +
      `or call Bradley directly on <a href="tel:07391144964" style="text-decoration:underline;">07391 144 964</a>.`;

    quoteForm.reset();
  });

  const callbackForm = document.getElementById('callbackForm');
  const callbackInput = document.getElementById('callbackInput');
  const callbackStatus = document.getElementById('callbackStatus');

  callbackForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = callbackInput?.value.trim();
    if (!val || val.length < 6) {
      callbackStatus.textContent = 'Please enter a valid phone number or email address.';
      return;
    }
    callbackStatus.textContent = `Callback prepared for ${val} — or ring 07391 144 964 for immediate 24/7 response.`;
    callbackForm.reset();
  });
})();
