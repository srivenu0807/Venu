/**
 * Sri Venu Puduvayila — Minimal & Smooth Portfolio Animation Engine
 * Philosophy: MINIMAL + SMOOTH + PREMIUM + PROFESSIONAL
 * Features:
 * - Native buttery-smooth desktop and mobile scroll physics (zero wheel hijacking)
 * - IntersectionObserver-based subtle scroll-triggered reveals
 * - GPU-accelerated lightweight scroll progress bar
 * - Dynamic scroll spy & active navigation tracking
 * - Interactive accordion for "I DESIGN / I BUILD / I EXPERIMENT"
 * - Interactive draggable / swipeable Side Quests track
 * - Project preview exploration modal
 * - Mobile navigation drawer
 * - Full prefers-reduced-motion accessibility support
 */

(function () {
  'use strict';

  // Check if reduced motion is requested
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==========================================================================
     1. Scroll Progress Bar
     ========================================================================== */
  const progressBar = document.getElementById('scroll-progress-bar');

  function updateProgressBar() {
    if (!progressBar || prefersReducedMotion) return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPos = window.scrollY || window.pageYOffset || 0;
    const progress = docHeight > 0 ? Math.min(Math.max(scrollPos / docHeight, 0), 1) : 0;
    progressBar.style.transform = `scaleX(${progress})`;
  }

  /* ==========================================================================
     2. Native Smooth Scroll Helper for Anchors
     ========================================================================== */
  function smoothScrollTo(targetY) {
    const nav = document.querySelector('nav');
    const navHeight = nav ? nav.offsetHeight : 80;
    const finalPos = Math.max(0, targetY - navHeight);
    window.scrollTo({
      top: finalPos,
      behavior: 'smooth'
    });
  }

  /* ==========================================================================
     3. Scroll-Triggered Reveal Animations
     ========================================================================== */
  function initScrollReveals() {
    const revealElements = document.querySelectorAll('[data-reveal], [data-stagger]');

    if (prefersReducedMotion) {
      revealElements.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      rootMargin: '-4% 0px -4% 0px',
      threshold: 0.05
    });

    revealElements.forEach((el) => {
      // If already within viewport on page load, reveal immediately without delay
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.88 && rect.bottom > 0) {
        el.classList.add('is-revealed');
      } else {
        revealObserver.observe(el);
      }
    });
  }

  /* ==========================================================================
     4. Navigation & Scroll Spy
     ========================================================================== */
  const header = document.querySelector('header');
  const nav = document.querySelector('nav');
  const desktopNavLinks = document.querySelectorAll('.nav-links-group [data-nav]');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  const sections = ['work', 'journey', 'about', 'contact'];

  function updateActiveNav() {
    const scrollY = window.scrollY || window.pageYOffset || 0;

    // Header & Navbar solid dark navy scroll state
    if (header) {
      if (scrollY > 40) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }
    if (nav) {
      if (scrollY > 40) {
        nav.classList.add('is-scrolled');
      } else {
        nav.classList.remove('is-scrolled');
      }
    }

    // Scroll spy for sections
    let currentSection = '';
    for (let i = sections.length - 1; i >= 0; i--) {
      const sectionEl = document.getElementById(sections[i]);
      if (sectionEl) {
        const rect = sectionEl.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.45) {
          currentSection = sections[i];
          break;
        }
      }
    }

    // Default to 'work' if near top of page
    if (!currentSection && scrollY < 500) {
      currentSection = 'work';
    }

    desktopNavLinks.forEach((link) => {
      const target = link.getAttribute('data-nav');
      if (target === currentSection) {
        link.classList.add('is-active');
      } else {
        link.classList.remove('is-active');
      }
    });

    mobileNavLinks.forEach((link) => {
      const target = link.getAttribute('data-nav') || (link.getAttribute('href') || '').replace('#', '');
      if (target === currentSection) {
        link.classList.add('is-active');
      } else {
        link.classList.remove('is-active');
      }
    });
  }

  // Smooth scroll for desktop nav anchor clicks
  desktopNavLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('data-nav');
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        const pos = targetEl.getBoundingClientRect().top + window.pageYOffset;
        smoothScrollTo(pos);
      }
    });
  });

  // Mobile nav anchor clicks: navigate to section AND automatically close mobile menu
  mobileNavLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('data-nav') || (link.getAttribute('href') || '').replace('#', '');
      closeMobileMenu();
      if (targetId) {
        const targetEl = document.getElementById(targetId);
        if (targetEl) {
          const pos = targetEl.getBoundingClientRect().top + window.pageYOffset;
          smoothScrollTo(pos);
        }
      }
    });
  });

  // Logo click -> smooth scroll to top
  const logo = document.querySelector('[data-logo]');
  if (logo) {
    logo.addEventListener('click', (e) => {
      e.preventDefault();
      if (mobileMenuOpen) {
        closeMobileMenu();
      }
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  // "Explore Selected Work" button in hero -> smooth scroll to #work
  const exploreWorkBtns = document.querySelectorAll('[data-explore="work"]');
  exploreWorkBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const workSection = document.getElementById('work');
      if (workSection) {
        const pos = workSection.getBoundingClientRect().top + window.pageYOffset;
        smoothScrollTo(pos);
      }
    });
  });

  // Hero Resume / Contact CTA button -> smooth scroll to #contact
  const contactLinks = document.querySelectorAll('a[href="#contact"]');
  contactLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const contactSection = document.getElementById('contact');
      if (contactSection) {
        const pos = contactSection.getBoundingClientRect().top + window.pageYOffset;
        smoothScrollTo(pos);
      }
    });
  });

  // Hero vertical "SCROLL" button click -> scroll down smoothly
  const heroScrollBtn = document.querySelector('.hero-scroll-btn');
  if (heroScrollBtn) {
    heroScrollBtn.addEventListener('click', (e) => {
      e.preventDefault();
      smoothScrollTo(window.innerHeight * 0.85);
    });
  }

  /* ==========================================================================
     5. Lightweight Scroll Listener Loop
     ========================================================================== */
  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        updateProgressBar();
        updateActiveNav();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  /* ==========================================================================
     6. Mobile Navigation Menu Toggle & Accessibility
     ========================================================================== */
  const mobileMenuToggle = document.querySelector('#mobile-menu-toggle, button[aria-label="Toggle menu"]');
  const mobileMenuCloseBtn = document.getElementById('mobile-nav-close-btn');
  const mobileMenu = document.getElementById('mobile-nav-menu');
  let mobileMenuOpen = false;

  function openMobileMenu() {
    if (!mobileMenu) return;
    mobileMenuOpen = true;
    mobileMenu.classList.add('is-open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // Animate hamburger to X & update a11y
    if (mobileMenuToggle) {
      mobileMenuToggle.setAttribute('aria-expanded', 'true');
      mobileMenuToggle.setAttribute('aria-label', 'Close menu');
      const bars = mobileMenuToggle.querySelectorAll('span');
      if (bars.length >= 2) {
        bars[0].style.transform = 'translateY(4px) rotate(45deg)';
        bars[0].style.width = '22px';
        bars[1].style.transform = 'translateY(-4px) rotate(-45deg)';
        bars[1].style.width = '22px';
        bars[1].style.opacity = '1';
      }
    }
  }

  function closeMobileMenu() {
    if (!mobileMenu) return;
    mobileMenuOpen = false;
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    if (mobileMenuToggle) {
      mobileMenuToggle.setAttribute('aria-expanded', 'false');
      mobileMenuToggle.setAttribute('aria-label', 'Toggle menu');
      const bars = mobileMenuToggle.querySelectorAll('span');
      if (bars.length >= 2) {
        bars[0].style.transform = 'none';
        bars[0].style.width = '22px';
        bars[1].style.transform = 'none';
        bars[1].style.width = '16px';
        bars[1].style.opacity = '0.8';
      }
    }
  }

  if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (mobileMenuOpen) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });
  }

  if (mobileMenuCloseBtn) {
    mobileMenuCloseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeMobileMenu();
    });
  }

  // Close mobile menu on Escape key press
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenuOpen) {
      closeMobileMenu();
    }
  });

  // Close mobile menu on desktop resize
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768 && mobileMenuOpen) {
      closeMobileMenu();
    }
  });

  /* ==========================================================================
     7. Interactive Accordion: "I DESIGN / I BUILD / I EXPERIMENT"
     ========================================================================== */
  const accordionItems = document.querySelectorAll('.accordion-item');

  accordionItems.forEach((item, index) => {
    // Open first by default
    if (index === 0) {
      item.classList.add('is-active');
    }

    item.addEventListener('mouseenter', () => {
      accordionItems.forEach((other) => other.classList.remove('is-active'));
      item.classList.add('is-active');
    });

    item.addEventListener('click', () => {
      const wasActive = item.classList.contains('is-active');
      accordionItems.forEach((other) => other.classList.remove('is-active'));
      if (!wasActive) {
        item.classList.add('is-active');
      }
    });
  });

  /* ==========================================================================
     Process Cards: Mobile / Touch Tap to Toggle
     ========================================================================== */
  const processCards = document.querySelectorAll('[data-process-card]');

  processCards.forEach((card) => {
    card.addEventListener('click', () => {
      const isActive = card.classList.contains('is-active');
      processCards.forEach((c) => c.classList.remove('is-active'));
      if (!isActive) {
        card.classList.add('is-active');
      }
    });
  });

  /* ==========================================================================
     8. Horizontal Carousel: Drag-to-Scroll & Inertia (LANDING PAGES)
     ========================================================================== */
  const landingCarousel = document.querySelector('.landing-carousel-container');

  if (landingCarousel) {
    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;
    let isDragging = false;
    let velX = 0;
    let momentumID = null;
    let lastX = 0;
    let lastTime = 0;

    // Prevent dragging from accidentally triggering card link navigation
    landingCarousel.addEventListener('click', (e) => {
      if (isDragging) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    landingCarousel.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return; // Only main button
      isDown = true;
      isDragging = false;
      landingCarousel.classList.add('is-dragging');
      landingCarousel.style.scrollSnapType = 'none';
      landingCarousel.style.scrollBehavior = 'auto';
      cancelAnimationFrame(momentumID);
      startX = e.pageX - landingCarousel.offsetLeft;
      scrollLeft = landingCarousel.scrollLeft;
      lastX = e.pageX;
      lastTime = performance.now();
      velX = 0;
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      const x = e.pageX - landingCarousel.offsetLeft;
      const walk = x - startX;
      if (Math.abs(walk) > 5) {
        isDragging = true;
      }
      landingCarousel.scrollLeft = scrollLeft - walk;

      const now = performance.now();
      const dt = now - lastTime;
      if (dt > 10) {
        velX = (e.pageX - lastX) / dt;
        lastX = e.pageX;
        lastTime = now;
      }
    });

    const finishDrag = () => {
      if (!isDown) return;
      isDown = false;
      landingCarousel.classList.remove('is-dragging');

      // Smooth inertia momentum
      if (Math.abs(velX) > 0.15) {
        let currentVel = velX * 16;
        const applyMomentum = () => {
          if (Math.abs(currentVel) > 0.5) {
            landingCarousel.scrollLeft -= currentVel;
            currentVel *= 0.92;
            momentumID = requestAnimationFrame(applyMomentum);
          } else {
            landingCarousel.style.scrollSnapType = 'x mandatory';
            landingCarousel.style.scrollBehavior = 'smooth';
            setTimeout(() => { isDragging = false; }, 60);
          }
        };
        momentumID = requestAnimationFrame(applyMomentum);
      } else {
        landingCarousel.style.scrollSnapType = 'x mandatory';
        landingCarousel.style.scrollBehavior = 'smooth';
        setTimeout(() => { isDragging = false; }, 60);
      }
    };

    window.addEventListener('mouseup', finishDrag);

    // Mouse wheel horizontal scroll support
    landingCarousel.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        landingCarousel.scrollBy({
          left: e.deltaY * 1.5,
          behavior: 'smooth'
        });
      }
    }, { passive: false });
  }

  /* ==========================================================================
     9. Project Details Exploration Modal (Complete Case Study Presentation)
     ========================================================================== */
  const projectData = {
    'maynu-clinics': {
      id: 'maynu-clinics',
      title: 'MAYNU CLINICS',
      type: 'WEBSITE DESIGN',
      number: '01',
      domain: 'maynuclinics.com',
      role: 'Web Design & WordPress Development',
      tools: 'WordPress · Elementor · Responsive Web Design',
      summary: 'Skin, hair, and wellness clinic website designed for clear treatment discovery and direct appointment booking.',
      designChallenge: 'Organize multiple dermatology, hair, and wellness treatments into a calm, clinical hierarchy where patients can immediately identify services, reach the clinic phone number, and book an appointment from the hero fold.',
      keyFeatures: [
        'Dedicated Skin, Hair, and Body & Wellness navigation dropdowns',
        'Dual hero CTAs (Make an Appointment and Meet Our Experts)',
        'Prominent clinic phone contact (+91 9000011244) in the header'
      ],
      image: './images/projects/maynu-clinics.webp',
      liveUrl: 'https://maynuclinics.com/',
      nextId: 'psychic-mahayogi',
      nextTitle: 'PSYCHIC MAHAYOGI'
    },
    'psychic-mahayogi': {
      id: 'psychic-mahayogi',
      title: 'PSYCHIC MAHAYOGI',
      type: 'WEBSITE DESIGN',
      number: '02',
      domain: 'psychicmahayogi.com',
      role: 'Web Design & WordPress Development',
      tools: 'WordPress · Elementor · Responsive Web Design',
      summary: 'Vedic astrology and spiritual healing website featuring an animated zodiac hero, service marquee, and direct WhatsApp consultation booking.',
      designChallenge: 'Present traditional Vedic astrology, psychic readings, and spiritual healing services in an accessible layout that guides visitors straight from service discovery to immediate consultation booking.',
      keyFeatures: [
        'Animated zodiac and chakra hero paired with Book a Consultation & Explore Our Services CTAs',
        'Horizontal marquee highlights for services and British Columbia service locations',
        'Persistent Call Now, WhatsApp, and Enquire floating action dock'
      ],
      image: './images/projects/psychic-mahayogi.webp',
      mobileImage: './images/projects/psychic-mahayogi-mobile.webp',
      liveUrl: 'https://psychicmahayogi.com/',
      nextId: 'onclick-digital',
      nextTitle: 'ONCLICK DIGITAL MARKETING'
    },
    'onclick-digital': {
      id: 'onclick-digital',
      title: 'ONCLICK DIGITAL MARKETING',
      type: 'WEBSITE REDESIGN',
      number: '03',
      domain: 'onclickdigitalmarketing.com',
      role: 'Web Design & WordPress Redesign',
      tools: 'WordPress · Elementor · Responsive Web Design',
      summary: 'Digital marketing academy and services website structured around practical training programs, student resources, and demo booking.',
      designChallenge: 'Balance training course discovery with agency service offerings and multi-campus contact details in Hyderabad without crowding the above-the-fold hero.',
      keyFeatures: [
        'Structured header navigation spanning Courses, Services, Student Corner, and Hire From Us',
        'Hero showcase with Explore Courses and Book a Free Demo calls to action',
        'Persistent New Batches and WhatsApp Channel quick-access triggers'
      ],
      image: './images/projects/onclick-digital.webp',
      liveUrl: 'https://onclickdigitalmarketing.com/',
      nextId: 'psychic-astrologer-vijay',
      nextTitle: 'PSYCHIC ASTROLOGER VIJAY'
    },
    'psychic-astrologer-vijay': {
      id: 'psychic-astrologer-vijay',
      title: 'PSYCHIC ASTROLOGER VIJAY',
      type: 'WEBSITE DESIGN',
      number: '04',
      domain: 'psychicastrologervijay.com',
      role: 'Web Design & WordPress Development',
      tools: 'WordPress · Elementor · Responsive Web Design',
      summary: 'Spiritual guidance and astrology consultation website with a full-bleed zodiac wheel hero and separate enquiry and WhatsApp paths.',
      designChallenge: 'Build immediate visitor trust around a Sydney-based spiritual practitioner while keeping formal enquiries distinct from instant phone and WhatsApp outreach.',
      keyFeatures: [
        'Celestial zodiac wheel hero with Book via WhatsApp and Explore Our Services buttons',
        'Dedicated Enquiry Now header CTA alongside floating Call Now, WhatsApp, and Enquire controls',
        'Service ticker and trust cards highlighting Private Consultations and Personalised Guidance'
      ],
      image: './images/projects/psychic-astrologer-vijay.webp',
      mobileImage: './images/projects/psychic-astrologer-vijay-mobile.webp',
      liveUrl: 'https://psychicastrologervijay.com/',
      nextId: 'jbk-academy',
      nextTitle: 'JBK ACADEMY'
    },
    'jbk-academy': {
      id: 'jbk-academy',
      title: 'JBK ACADEMY',
      type: 'WEBSITE REDESIGN',
      number: '05',
      domain: 'jbkacademy.in',
      role: 'Web Design & WordPress Redesign',
      tools: 'WordPress · Elementor · Responsive Web Design',
      summary: 'Main academy portal organizing Accounting, IT, Data Analytics, SAP, and Digital Marketing tracks with dedicated online learning navigation.',
      designChallenge: 'Unify diverse job-oriented programs and both classroom and online learning formats under one clear information architecture so prospective learners can reach course tracks quickly.',
      keyFeatures: [
        'Primary navigation separating Courses, Online Courses, Student Corner, and Jobs',
        'Category ticker covering Finance, Data Analytics, SAP, Digital Marketing, and Video Editing',
        'Enquire Now and Explore Courses hero actions with mobile bottom bar for Call, WhatsApp, and Courses'
      ],
      image: './images/projects/jbk-academy.webp',
      mobileImage: './images/projects/jbk-academy-mobile.webp',
      liveUrl: 'https://jbkacademy.in/',
      nextId: 'smake',
      nextTitle: 'SMAKE'
    },
    'smake': {
      id: 'smake',
      title: 'SMAKE',
      type: 'E-COMMERCE WEBSITE',
      number: '06',
      domain: 'smake.in',
      role: 'E-Commerce Web Design & Development',
      tools: 'WordPress · WooCommerce · Responsive Web Design',
      summary: 'Bakery and gourmet food e-commerce storefront featuring category browsing, product search, and streamlined online ordering.',
      designChallenge: 'Present freshly baked breads, cupcakes, macarons, millet cookies, brownies, and customized chocolates in a warm visual storefront with quick category discovery and search.',
      keyFeatures: [
        'Category strip across Breads, Cup Cakes, Macarons, Millet Bread, Muffins, and Desserts',
        'Header product search bar, account access, and live cart counter',
        'Visual-first hero banner anchored by a direct Shop Now call to action'
      ],
      image: './images/projects/smake.webp',
      captureNote: 'Showing existing verified SMAKE storefront preview (fresh live capture pending).',
      liveUrl: 'https://smake.in/',
      nextId: 'jbk-it',
      nextTitle: 'JBK IT TECHNOLOGIES'
    },
    'jbk-it': {
      id: 'jbk-it',
      title: 'JBK IT TECHNOLOGIES',
      type: 'WEBSITE REDESIGN',
      number: '07',
      domain: 'jbkittechnologies.com',
      role: 'Web Design & WordPress Redesign',
      tools: 'WordPress · Elementor · Responsive Web Design',
      summary: 'Multi-branch career training website for Accounting, Tally Prime, GST, Excel, and SAP FICO across Hyderabad centers.',
      designChallenge: 'Surface branch contact numbers across Ameerpet, Dilsukhnagar, and Mehdipatnam alongside detailed curriculum checklists without overwhelming first-time students.',
      keyFeatures: [
        'Top branch bar displaying Ameerpet, Dilsukhnagar, and Mehdipatnam phone numbers plus WhatsApp CTA',
        'Hero module checklist covering Accounting Fundamentals, Tally Prime & GST, Excel, and SAP FICO',
        'Course highlights strip paired with Google rating, student count, and placement support blocks'
      ],
      image: './images/projects/jbk-it.webp',
      liveUrl: 'https://jbkittechnologies.com/',
      nextId: 'maac-kphb',
      nextTitle: 'MAAC KPHB'
    },
    'maac-kphb': {
      id: 'maac-kphb',
      title: 'MAAC KPHB',
      type: 'WEBSITE REDESIGN',
      number: '08',
      domain: 'maackphb.com',
      role: 'Web Design & WordPress Redesign',
      tools: 'WordPress · Elementor · Responsive Web Design',
      summary: 'Animation, VFX, gaming, and multimedia training institute website built around structured course tracks and direct inquiry paths.',
      designChallenge: 'Organize specialized 3D Animation, VFX, Gaming, and Multimedia programs into scannable dropdown paths while keeping demo/batch inquiries immediately accessible on desktop and mobile.',
      keyFeatures: [
        'Structured Courses dropdown covering Animation, VFX, Gaming, and Multimedia tracks',
        '3D character hero spotlighting career pathways with a direct Explore Courses CTA',
        'Persistent New Batches & WhatsApp Channel tabs plus a mobile Call/Chat/Location bar'
      ],
      image: './images/projects/maac-kphb.webp',
      mobileImage: './images/projects/maac-kphb-mobile.webp',
      liveUrl: 'https://maackphb.com/',
      nextId: 'maynu-clinics',
      nextTitle: 'MAYNU CLINICS'
    }
  };

  const modal = document.getElementById('project-modal');
  const modalContent = document.getElementById('project-modal-content');
  const modalBackdrop = document.querySelector('.project-modal-backdrop');
  const modalCloseBtn = document.getElementById('project-modal-close') || document.querySelector('.modal-close-btn');
  let lastModalTrigger = null;

  function renderCaseStudyShowcase(project) {
    const hasMobile = Boolean(project.mobileImage);
    const showcaseClass = hasMobile ? 'case-study-showcase case-study-showcase--with-mobile' : 'case-study-showcase';
    return `
      <div class="${showcaseClass}">
        <div class="browser-frame browser-frame--modal">
          <div class="browser-frame-bar" aria-hidden="true">
            <div class="browser-frame-dots"><span></span><span></span><span></span></div>
            <div class="browser-frame-url">${project.domain}</div>
          </div>
          <div class="browser-frame-viewport">
            <img src="${project.image}" alt="${project.title} — Desktop Homepage Screenshot" loading="lazy" />
          </div>
        </div>
        ${hasMobile ? `
          <div class="case-study-mobile-panel">
            <div class="mobile-frame">
              <div class="mobile-frame-notch" aria-hidden="true"></div>
              <div class="mobile-frame-viewport">
                <img src="${project.mobileImage}" alt="${project.title} — Mobile Homepage Screenshot" loading="lazy" />
              </div>
            </div>
          </div>
        ` : ''}
      </div>
      ${project.captureNote ? `<p class="case-study-capture-note">${project.captureNote}</p>` : ''}
    `;
  }

  function openProjectModal(projectId, triggerEl) {
    const project = projectData[projectId];
    if (!project || !modal || !modalContent) return;

    const wasOpen = modal.classList.contains('is-open');
    if (triggerEl) {
      lastModalTrigger = triggerEl;
    } else if (!wasOpen) {
      const active = document.activeElement;
      if (active && active !== document.body) {
        lastModalTrigger = active;
      }
    }

    modalContent.innerHTML = `
      <div class="project-case-study">
        <!-- 1. PROJECT HEADER -->
        <div class="case-study-header">
          <div class="case-study-top-meta">
            <div class="case-study-tag-group">
              <span class="case-study-number">${project.number}</span>
              <span class="case-study-type">${project.type}</span>
            </div>
            <span class="case-study-badge">Case Study</span>
          </div>
          <div class="case-study-header-row">
            <div class="case-study-header-main">
              <h2 id="project-modal-title" class="case-study-title" tabindex="-1">${project.title}</h2>
              <p class="case-study-summary">${project.summary}</p>
            </div>
            <div class="case-study-header-cta">
              <a href="${project.liveUrl}" target="_blank" rel="noopener noreferrer" class="case-study-live-btn">
                <span>VISIT LIVE WEBSITE</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>
              </a>
            </div>
          </div>
        </div>

        <!-- 2. LARGE WEBSITE SCREENSHOTS -->
        ${renderCaseStudyShowcase(project)}

        <!-- 3. CONFIRMED ROLE + TOOLS -->
        <div class="case-study-meta-grid">
          <div class="case-study-meta-box">
            <span class="case-study-meta-label">CONFIRMED ROLE</span>
            <p class="case-study-meta-value">${project.role}</p>
          </div>
          <div class="case-study-meta-box">
            <span class="case-study-meta-label">TOOLS</span>
            <p class="case-study-meta-value">${project.tools}</p>
          </div>
        </div>

        <!-- 4. THE DESIGN CHALLENGE -->
        <div class="case-study-section">
          <h3 class="case-study-heading">01 / DESIGN CHALLENGE</h3>
          <p class="case-study-body">${project.designChallenge}</p>
        </div>

        <!-- 5. SPECIFIC FEATURES -->
        <div class="case-study-section">
          <h3 class="case-study-heading">02 / SPECIFIC FEATURES</h3>
          <div class="case-study-features-grid case-study-features-grid--compact">
            ${project.keyFeatures.map((feat) => `
              <div class="case-study-feature-item">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                <span>${feat}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- 6. ACTIONS (NEXT PROJECT + VISIT LIVE WEBSITE) -->
        <div class="case-study-actions">
          <button data-next-project="${project.nextId}" class="case-study-next-btn">
            <span>NEXT PROJECT (${project.nextTitle})</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
          </button>
          <a href="${project.liveUrl}" target="_blank" rel="noopener noreferrer" class="case-study-live-btn">
            <span>VISIT LIVE WEBSITE</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>
          </a>
        </div>
      </div>
    `;

    // Hook Next Project button inside modal
    const nextBtn = modalContent.querySelector('[data-next-project]');
    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const nextId = nextBtn.getAttribute('data-next-project');
        if (nextId) {
          const dialog = modal.querySelector('.project-modal-dialog');
          if (dialog) dialog.scrollTop = 0;
          openProjectModal(nextId);
        }
      });
    }

    const dialog = modal.querySelector('.project-modal-dialog');
    if (dialog) dialog.scrollTop = 0;

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    if (!wasOpen && modalCloseBtn) {
      modalCloseBtn.focus({ preventScroll: true });
    } else {
      const modalTitle = document.getElementById('project-modal-title');
      if (modalTitle) {
        modalTitle.focus({ preventScroll: true });
      } else if (modalCloseBtn) {
        modalCloseBtn.focus({ preventScroll: true });
      }
    }
  }

  function closeProjectModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastModalTrigger && typeof lastModalTrigger.focus === 'function' && document.contains(lastModalTrigger)) {
      lastModalTrigger.focus();
    }
    lastModalTrigger = null;
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeProjectModal);
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', closeProjectModal);
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modal && modal.classList.contains('is-open')) {
        closeProjectModal();
      }
      if (mobileMenu && mobileMenu.classList.contains('is-open')) {
        closeMobileMenu();
      }
    } else if (e.key === 'Tab' && modal && modal.classList.contains('is-open')) {
      const focusable = Array.from(
        modal.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
      ).filter((el) => el.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && (document.activeElement === first || !modal.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !modal.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Attach modal trigger to "Explore Project" buttons and image cards
  const projectCards = document.querySelectorAll('article[data-project-id]');
  projectCards.forEach((card) => {
    const projectId = card.getAttribute('data-project-id');
    const exploreBtn = card.querySelector('button[data-action="explore"]');
    const imageContainer = card.querySelector('.project-card-image-wrap');

    if (exploreBtn) {
      exploreBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openProjectModal(projectId, exploreBtn);
      });
    }

    if (imageContainer) {
      imageContainer.addEventListener('click', () => {
        openProjectModal(projectId, exploreBtn || imageContainer);
      });
    }
  });

  /* ==========================================================================
     10. Cinematic Dark Storm & Electric-Blue Lightning Atmosphere Controller
     - Master Reference: Dark Storm + Electric Blue Lightning + Deep Navy Atmosphere
     - Smooth slow breathing & gentle ambient glow pulse (Zero rapid flash / strobe)
     - Desktop Mouse Parallax for background depth (Website content does NOT move)
     - Auto-pausing on tab inactivity
     - Strict prefers-reduced-motion accessibility
     ========================================================================== */
  function initStormAtmosphere() {
    if (prefersReducedMotion) return;

    const bgImage = document.querySelector('.storm-bg-image') || document.querySelector('.lightning-base');
    const glowLayer = document.querySelector('.storm-bg-glow') || document.querySelector('.lightning-glow');
    const cloudsLayer = document.querySelector('.storm-bg-clouds') || document.querySelector('.lightning-clouds');

    let isTabActive = !document.hidden;
    let pulseTimeoutId = null;

    /* ------------------------------------------------------------------------
       A. Occasional Soft Atmospheric Glow Breathing Pulse (No Flash, No Strobe)
       ------------------------------------------------------------------------ */
    function triggerSoftGlowPulse() {
      if (!isTabActive || prefersReducedMotion || !glowLayer) {
        scheduleNextPulse();
        return;
      }

      // Smoothly pulse the ambient electric-blue glow without sudden flashes
      glowLayer.style.transition = 'opacity 1.8s ease-in-out';
      glowLayer.style.opacity = '0.70';

      setTimeout(() => {
        if (glowLayer) {
          glowLayer.style.transition = 'opacity 2.8s ease-in-out';
          glowLayer.style.opacity = '0.52';
        }
      }, 2000);

      scheduleNextPulse();
    }

    function scheduleNextPulse() {
      if (pulseTimeoutId) clearTimeout(pulseTimeoutId);
      // Gentle, occasional interval between 12s and 22s
      const nextDelay = 12000 + Math.random() * 10000;
      pulseTimeoutId = setTimeout(triggerSoftGlowPulse, nextDelay);
    }

    scheduleNextPulse();

    /* ------------------------------------------------------------------------
       B. Subtle Desktop Mouse Parallax (Website content does NOT move)
       ------------------------------------------------------------------------ */
    const isDesktopPointer = window.innerWidth >= 1024 && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const heroTypo = document.getElementById('hero-poster-typography');
    const heroGlow = document.querySelector('.hero-character-ambient-glow');
    const heroSpotlight = document.querySelector('.hero-ambient-spotlight');

    if (isDesktopPointer && bgImage) {
      let targetX = 0;
      let targetY = 0;
      let currentX = 0;
      let currentY = 0;
      let isTicking = false;

      window.addEventListener('mousemove', (e) => {
        if (!isTabActive || prefersReducedMotion) return;
        const normX = (e.clientX / window.innerWidth) - 0.5;
        const normY = (e.clientY / window.innerHeight) - 0.5;
        // Subtle shift: max 12px horizontal, 8px vertical
        targetX = normX * -12;
        targetY = normY * -8;

        if (!isTicking) {
          isTicking = true;
          requestAnimationFrame(updateParallax);
        }
      }, { passive: true });

      function updateParallax() {
        if (prefersReducedMotion) return;
        // Smooth lerp easing
        currentX += (targetX - currentX) * 0.05;
        currentY += (targetY - currentY) * 0.05;

        if (bgImage) {
          bgImage.style.transform = `scale(1.03) translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
        }
        if (glowLayer) {
          glowLayer.style.transform = `translate3d(${(currentX * 1.5).toFixed(2)}px, ${(currentY * 1.5).toFixed(2)}px, 0)`;
        }
        if (cloudsLayer) {
          cloudsLayer.style.transform = `translate3d(${(currentX * 0.8).toFixed(2)}px, ${(currentY * 0.8).toFixed(2)}px, 0)`;
        }
        if (heroTypo) {
          heroTypo.style.transform = `translate3d(${(currentX * 0.18).toFixed(2)}px, ${(currentY * 0.18).toFixed(2)}px, 0)`;
        }
        if (heroGlow) {
          heroGlow.style.transform = `translate(-50%, -30%) translate3d(${(currentX * -0.7).toFixed(2)}px, ${(currentY * -0.7).toFixed(2)}px, 0)`;
        }
        if (heroSpotlight) {
          heroSpotlight.style.transform = `translate3d(${(currentX * 0.8).toFixed(2)}px, ${(currentY * 0.8).toFixed(2)}px, 0)`;
        }

        if (Math.abs(targetX - currentX) > 0.04 || Math.abs(targetY - currentY) > 0.04) {
          requestAnimationFrame(updateParallax);
        } else {
          isTicking = false;
        }
      }
    }

    /* ------------------------------------------------------------------------
       C. Page Visibility Lifecycle
       ------------------------------------------------------------------------ */
    document.addEventListener('visibilitychange', () => {
      isTabActive = !document.hidden;
      if (isTabActive) {
        scheduleNextPulse();
      } else {
        if (pulseTimeoutId) clearTimeout(pulseTimeoutId);
      }
    });
  }

  /* ==========================================================================
     11. Initialization on DOM Ready
     ========================================================================== */
  function init() {
    initScrollReveals();
    updateProgressBar();
    updateActiveNav();
    initStormAtmosphere();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
