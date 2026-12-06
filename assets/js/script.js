/* ==========================================================================
   DIGITALNEST | PREMIUM IMMERSIVE SPATIAL EXPERIENCE STUDIO
   VANILLA INTERACTION & MOTION CONTROLLER
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initAtmosphericTracker();
  initScrollObserver();
  initServicesDirectory();
  initExhibitionTabs();
  initHeaderThemeSwitcher();
  initContactForm();
  initExternalLinks();
  initIframeShields();
  initFaqAccordion();
});

function initAtmosphericTracker() {
  const spotlight = document.getElementById('ambient-spotlight');
  const revolvingBackdrop = document.querySelector('.hero-revolving-backdrop');
  const contactSection = document.getElementById('contact');

  if (!spotlight && !revolvingBackdrop && !contactSection) return;

  document.addEventListener('mousemove', (e) => {
    const mouseX = e.clientX;
    const mouseY = e.clientY;

    // Direct update of the spotlight variables to keep reactive ambient lighting perfectly under the cursor
    if (spotlight) {
      spotlight.style.setProperty('--mouse-x', `${mouseX}px`);
      spotlight.style.setProperty('--mouse-y', `${mouseY}px`);
    }

    // Update revolving backdrop parallax
    if (revolvingBackdrop) {
      const backdropDriftX = (mouseX / window.innerWidth - 0.5) * -40; // Horizontal drift opposite to mouse
      const backdropDriftY = (mouseY / window.innerHeight - 0.5) * -15; // Vertical drift opposite to mouse
      revolvingBackdrop.style.setProperty('--drift-x', `${backdropDriftX}px`);
      revolvingBackdrop.style.setProperty('--drift-y', `${backdropDriftY}px`);
    }

    // Update spatial room drift variables for contact section
    if (contactSection) {
      const driftX = (mouseX / window.innerWidth - 0.5) * 60; // Up to 30px translation left/right
      const driftY = (mouseY / window.innerHeight - 0.5) * 30; // Up to 15px translation up/down
      contactSection.style.setProperty('--drift-x', `${driftX}px`);
      contactSection.style.setProperty('--drift-y', `${driftY}px`);
    }
  });
}



/**
 * 4. Cinematic Scroll Revel Observer (staggered editorial fade reveals)
 */
function initScrollObserver() {
  const revealElements = document.querySelectorAll('.reveal-block');
  if (!revealElements.length) return;

  // Progressive enhancement fallback if IntersectionObserver is unavailable
  if (!('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('active'));
    return;
  }

  try {
    const options = {
      root: null, // Viewport-relative
      threshold: 0.08,
      rootMargin: '0px 0px -40px 0px' // Trigger slightly before scrolling inside viewport
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
        }
      });
    }, options);

    revealElements.forEach((el) => {
      observer.observe(el);
    });
  } catch (e) {
    revealElements.forEach((el) => el.classList.add('active'));
  }
}

/**
 * 5. Interactive Services Directory Switcher (viewfinder preview mapping)
 */
function initServicesDirectory() {
  const rows = document.querySelectorAll('.service-row');

  rows.forEach((row) => {
    const handleSwitch = () => {
      if (row.classList.contains('active')) return;

      const serviceNum = row.getAttribute('data-service');

      // Deactivate currently active row and image pane
      document.querySelectorAll('.service-row.active').forEach(el => el.classList.remove('active'));
      document.querySelectorAll('.service-pane-img.active').forEach(el => el.classList.remove('active'));

      // Activate selected elements
      row.classList.add('active');
      const activeImg = document.querySelector(`.service-pane-img[data-service="${serviceNum}"]`);
      if (activeImg) {
        activeImg.classList.add('active');
      }
    };

    row.addEventListener('mouseenter', handleSwitch);
    row.addEventListener('click', handleSwitch);
  });
}


/**
 * 6. Interactive Cinematic Portfolio Exhibition Selector Navigation
 */
function initExhibitionTabs() {
  const buttons = document.querySelectorAll('.exhibit-node-btn');

  buttons.forEach((btn) => {
    const handleSwitch = () => {
      if (btn.classList.contains('active')) return;

      const projectNum = btn.getAttribute('data-project');

      // Deactivate all active nav nodes, exhibit info sheets, and viewports
      document.querySelectorAll('.exhibit-node-btn.active').forEach(el => el.classList.remove('active'));
      document.querySelectorAll('.exhibit-info.active').forEach(el => el.classList.remove('active'));
      document.querySelectorAll('.viewport-item.active').forEach(el => el.classList.remove('active'));

      // Activate targeted navigation node
      btn.classList.add('active');

      // Activate targeted exhibit description
      const details = document.getElementById(`details-project-${projectNum}`);
      if (details) details.classList.add('active');

      // Activate targeted panoramic viewport and re-center
      const viewport = document.getElementById(`viewport-project-${projectNum}`);
      if (viewport) {
        viewport.classList.add('active');

        // Align to the leftmost of the 360 panorama viewport wrapper
        const wrapper = viewport.querySelector('.pan-image-wrapper');
        if (wrapper) {
          wrapper.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
          wrapper.style.transform = 'translateX(0px)';
        }
      }
    };

    btn.addEventListener('click', handleSwitch);
    btn.addEventListener('mouseenter', handleSwitch);
  });
}

/**
 * 7. Dynamic Header Theme Switcher (toggles dark-theme based on active section)
 */
function initHeaderThemeSwitcher() {
  const header = document.querySelector('.site-header');
  const sections = document.querySelectorAll('section');
  if (!header) return;

  const observerOptions = {
    root: null,
    // Trigger when a section occupies the top 80px of the viewport
    rootMargin: '-80px 0px -80% 0px',
    threshold: 0
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const isDark = entry.target.id === 'portfolio' || entry.target.id === 'mid-cta';
        if (isDark) {
          header.classList.add('in-dark-section');
        } else {
          header.classList.remove('in-dark-section');
        }
      }
    });
  }, observerOptions);

  sections.forEach((sec) => {
    sectionObserver.observe(sec);
  });
}

/**
 * 8. Contact Form Handler — attempt EmailJS then fallback to mailto
 */
function initContactForm() {
  const form = document.getElementById('contact-form') || document.querySelector('.studio-form');
  if (!form) return;

  const statusEl = document.getElementById('contact-status');
  const submitBtn = form.querySelector('.btn-form-submit');

    // Configure these with values from your EmailJS dashboard (public key/user id, service id, template id)
    const EMAILJS_USER_ID = 'F7wq-DYlKYGmIWp0Y';
    const EMAILJS_SERVICE_ID = 'service_cqhbkds';
    // Two templates: owner notification and sender confirmation
    const EMAILJS_TEMPLATE_OWNER = 'template_b4ao3qr';
    const EMAILJS_TEMPLATE_SENDER = 'template_0okwyyq';

    // Diagnostics: inform developer in UI/console about EmailJS configuration
    if (statusEl) {
      if (EMAILJS_SERVICE_ID === 'YOUR_SERVICE_ID' || EMAILJS_TEMPLATE_OWNER === 'YOUR_TEMPLATE_ID') {
        statusEl.textContent = 'EmailJS not configured — replace IDs in script.js to enable direct send.';
        console.info('EmailJS placeholders present. Set EMAILJS_USER_ID, EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_OWNER, EMAILJS_TEMPLATE_SENDER in script.js');
      } else {
        statusEl.textContent = '';
        console.info('EmailJS IDs provided. Will use REST API to send emails.');
      }
    }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (submitBtn) submitBtn.disabled = true;
    if (statusEl) statusEl.textContent = 'Sending…';

    const templateParams = {
      from_name: form.querySelector('[name="from_name"]')?.value || '',
      from_email: form.querySelector('[name="from_email"]')?.value || '',
      message: form.querySelector('[name="message"]')?.value || '',
      page: location.href,
    };

      const configured = EMAILJS_SERVICE_ID !== 'YOUR_SERVICE_ID' && EMAILJS_TEMPLATE_OWNER !== 'YOUR_TEMPLATE_ID';

      if (configured) {
        // Send owner notification first, then a confirmation to the sender
        const ownerPayload = {
          service_id: EMAILJS_SERVICE_ID,
          template_id: EMAILJS_TEMPLATE_OWNER,
          user_id: EMAILJS_USER_ID === 'YOUR_EMAILJS_USER_ID' ? undefined : EMAILJS_USER_ID,
          template_params: templateParams
        };

        console.log('Sending owner notification via EmailJS REST API...', ownerPayload);

        fetch('https://api.emailjs.com/api/v1.0/email/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(ownerPayload)
        })
          .then((res) => {
            if (!res.ok) return res.text().then(text => Promise.reject(new Error(text || res.statusText)));
            return res.json().catch(() => ({}));
          })
          .then(() => {
            console.log('Owner notification sent');
            // After owner notification succeeds, send confirmation to the submitter
            const senderParams = Object.assign({}, templateParams, { to_email: templateParams.from_email });
            const senderPayload = {
              service_id: EMAILJS_SERVICE_ID,
              template_id: EMAILJS_TEMPLATE_SENDER,
              user_id: EMAILJS_USER_ID === 'YOUR_EMAILJS_USER_ID' ? undefined : EMAILJS_USER_ID,
              template_params: senderParams
            };

            console.log('Sending sender confirmation via EmailJS REST API...', senderPayload);
            return fetch('https://api.emailjs.com/api/v1.0/email/send', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(senderPayload)
            });
          })
          .then((res) => {
            if (!res || !res.ok) {
              // If the previous then returned a fetch response, check it
              if (res && !res.ok) return res.text().then(text => Promise.reject(new Error(text || res.statusText)));
            }
            console.log('Sender confirmation sent (if configured)');
            if (statusEl) statusEl.textContent = 'Inquiry sent — thank you.';
            form.reset();
          })
          .catch((err) => {
            console.error('EmailJS REST error', err);
            if (statusEl) statusEl.textContent = 'Send failed. Opening email client as fallback.';
            setTimeout(() => fallbackMailto(templateParams), 700);
          })
          .finally(() => { if (submitBtn) submitBtn.disabled = false; });
      } else {
        console.log('EmailJS not configured — using mailto fallback', templateParams);
        if (statusEl) statusEl.textContent = 'Opening mail client...';
        fallbackMailto(templateParams);
        if (submitBtn) submitBtn.disabled = false;
      }
  });

  function fallbackMailto(params) {
    const subject = `Website Inquiry from ${params.from_name || 'Anonymous'}`;
    const body = `Name: ${params.from_name}\nEmail: ${params.from_email || ''}\n\nMessage:\n${params.message}\n\nPage: ${location.href}`;
    window.location.href = `mailto:sham.digitalnest@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
}

/**
 * 9. Premium Mobile Slide-Over Navigation Overlay Interaction
 */
function initMobileMenu() {
  const trigger = document.querySelector('.mobile-menu-trigger');
  const overlay = document.querySelector('.mobile-menu-overlay');
  const links = document.querySelectorAll('.mobile-nav-link');
  const inquireBtn = document.querySelector('.mobile-inquire-btn');

  if (!trigger || !overlay) return;

  const toggleMenu = () => {
    const isOpen = overlay.classList.contains('active');
    if (isOpen) {
      overlay.classList.remove('active');
      trigger.classList.remove('active');
      overlay.setAttribute('aria-hidden', 'true');
      trigger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    } else {
      overlay.classList.add('active');
      trigger.classList.add('active');
      overlay.setAttribute('aria-hidden', 'false');
      trigger.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden'; // Lock background scrolling
    }
  };

  trigger.addEventListener('click', toggleMenu);

  const closeBtn = document.querySelector('.mobile-menu-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', toggleMenu);
  }

  // Close overlay on nav link selection
  links.forEach((link) => {
    link.addEventListener('click', () => {
      if (overlay.classList.contains('active')) {
        toggleMenu();
      }
    });
  });

  // Close overlay on Inquire CTA selection
  if (inquireBtn) {
    inquireBtn.addEventListener('click', () => {
      if (overlay.classList.contains('active')) {
        toggleMenu();
      }
    });
  }

  // Close overlay on Escape key press
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('active')) {
      toggleMenu();
      trigger.focus();
    }
  });
}

/**
 * 10. Premium Dynamic Link Target Controller
 * Ensures all external & action hyperlinks open in a new browser tab with strict security attributes
 */
function initExternalLinks() {
  const links = document.querySelectorAll('a');
  links.forEach((link) => {
    const href = link.getAttribute('href');
    // Open only actual external URLs (starting with http/https and not pointing to our own domain) in a new tab
    if (href && (href.startsWith('http://') || href.startsWith('https://'))) {
      if (!href.includes(window.location.hostname)) {
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
      }
    }
  });
}

/**
 * Helper to manage background inert state when a modal is active
 */
function setBackgroundInert(isInert, modal) {
  if (!modal) return;
  const siblings = Array.from(document.body.children);
  siblings.forEach(el => {
    if (el !== modal && el.tagName !== 'SCRIPT' && el.tagName !== 'STYLE' && el.tagName !== 'NOSCRIPT') {
      if (isInert) {
        if (!el.hasAttribute('data-modal-inert-saved')) {
          el.setAttribute('data-modal-inert-saved', el.hasAttribute('inert') ? 'true' : 'false');
        }
        el.inert = true;
        el.setAttribute('inert', '');
      } else {
        const wasInert = el.getAttribute('data-modal-inert-saved');
        if (wasInert === 'true') {
          el.inert = true;
          el.setAttribute('inert', '');
        } else {
          el.inert = false;
          el.removeAttribute('inert');
        }
        el.removeAttribute('data-modal-inert-saved');
      }
    }
  });
}

/**
 * 11. Premium Google Maps streetview iframe activation shield
 * Solves viewport hijacks, enables perfect cursor tracking, and provides fully accessible modal focus containment
 */
function initIframeShields() {
  const containers = document.querySelectorAll('.iframe-embed-container');
  const modal = document.getElementById('spatial-tour-modal');
  // Guard: if no embed containers exist (e.g. on portfolio page), do not attach competing modal handlers
  if (!containers.length || !modal) return;

  const modalIframe = modal.querySelector('.modal-iframe');
  const modalLabel = modal.querySelector('.modal-label');
  const closeBtn = modal.querySelector('.modal-close-btn');
  let lastFocusedElement = null;

  // Keydown listener for modal focus trap and escape dismissal
  const handleModalKeydown = (e) => {
    if (!modal.classList.contains('active-modal')) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
      return;
    }

    if (e.key === 'Tab') {
      const focusableSelectors = [
        'a[href]',
        'button:not([disabled])',
        'textarea:not([disabled])',
        'input:not([disabled])',
        'select:not([disabled])',
        '[tabindex]:not([tabindex="-1"])',
        'iframe'
      ].join(', ');

      const focusables = Array.from(modal.querySelectorAll(focusableSelectors))
        .filter(el => el.offsetParent !== null || el.getClientRects().length > 0);

      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }

      const firstFocusable = focusables[0];
      const lastFocusable = focusables[focusables.length - 1];

      if (e.shiftKey) {
        // Shift + Tab: cycle to last if currently on first or focus escaped
        if (document.activeElement === firstFocusable || !modal.contains(document.activeElement)) {
          e.preventDefault();
          lastFocusable.focus();
        }
      } else {
        // Tab: cycle to first if currently on last or focus escaped
        if (document.activeElement === lastFocusable || !modal.contains(document.activeElement)) {
          e.preventDefault();
          firstFocusable.focus();
        }
      }
    }
  };

  const openModal = (embedUrl, label, triggerEl) => {
    lastFocusedElement = triggerEl || document.activeElement;

    if (modalIframe) {
      modalIframe.setAttribute('src', embedUrl);
    }
    if (modalLabel && label) {
      modalLabel.textContent = `Spatial Exhibition / ${label}`;
    }
    const fullscreenBtn = modal.querySelector('.modal-fullscreen-btn');
    if (fullscreenBtn) {
      fullscreenBtn.setAttribute('href', getDirectMapsUrl(embedUrl));
    }

    // Set background elements inert before opening modal
    setBackgroundInert(true, modal);

    modal.classList.add('active-modal');
    modal.setAttribute('aria-hidden', 'false');
    modal.inert = false;
    modal.removeAttribute('inert');
    document.body.style.overflow = 'hidden';

    // Attach focus containment trap
    document.addEventListener('keydown', handleModalKeydown);

    if (closeBtn) {
      closeBtn.focus();
    }
  };

  const closeModal = () => {
    modal.classList.remove('active-modal');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    // Remove focus trap listener
    document.removeEventListener('keydown', handleModalKeydown);

    // Restore background elements to non-inert
    setBackgroundInert(false, modal);

    if (modalIframe) {
      modalIframe.setAttribute('src', '');
    }
    const fullscreenBtn = modal.querySelector('.modal-fullscreen-btn');
    if (fullscreenBtn) {
      fullscreenBtn.setAttribute('href', '#');
    }
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  };

  containers.forEach(container => {
    const shield = container.querySelector('.iframe-interaction-shield');
    const embedUrl = container.getAttribute('data-src');
    const label = container.closest('.viewport-item')?.querySelector('.chrome-label')?.textContent;

    if (!shield || !embedUrl) return;

    // Ensure keyboard accessibility on viewport shields
    if (!shield.hasAttribute('role')) shield.setAttribute('role', 'button');
    if (!shield.hasAttribute('tabindex')) shield.setAttribute('tabindex', '0');
    if (!shield.hasAttribute('aria-label')) {
      shield.setAttribute('aria-label', `Open interactive 360 tour: ${label || 'view'}`);
    }

    shield.addEventListener('click', () => {
      openModal(embedUrl, label, shield);
    });

    shield.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openModal(embedUrl, label, shield);
      }
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });
}

/**
 * Parses a Google Maps embed URL and returns the direct Google Maps page URL.
 */
function getDirectMapsUrl(embedUrl) {
  if (!embedUrl || !embedUrl.includes('google.com/maps')) {
    return embedUrl;
  }
  
  // 1. Street View / Pano embed (contains !6m8!1m7!1s)
  if (embedUrl.includes('!6m8') && embedUrl.includes('!1s')) {
    try {
      const panoMatch = embedUrl.match(/!1s([^!]+)/);
      const latMatch = embedUrl.match(/!1d([^!]+)/);
      const lngMatch = embedUrl.match(/!2d([^!]+)/);
      const headingMatch = embedUrl.match(/!3f([^!]+)/);
      const pitchMatch = embedUrl.match(/!4f([^!]+)/);
      
      if (panoMatch && latMatch && lngMatch) {
        const pano = panoMatch[1];
        const lat = latMatch[1];
        const lng = lngMatch[1];
        let directUrl = `https://www.google.com/maps/@?api=1&map_action=pano&pano=${pano}&viewpoint=${lat},${lng}`;
        if (headingMatch) {
          directUrl += `&heading=${headingMatch[1]}`;
        }
        if (pitchMatch) {
          directUrl += `&pitch=${pitchMatch[1]}`;
        }
        return directUrl;
      }
    } catch (e) {
      console.error('Error parsing Street View embed URL:', e);
    }
  }
  
  // 2. Search / Place embed (contains !2s followed by place name/query)
  if (embedUrl.includes('!2s')) {
    try {
      const queryMatch = embedUrl.match(/!2s([^!]+)/);
      if (queryMatch) {
        const queryName = decodeURIComponent(queryMatch[1].replace(/\+/g, ' '));
        return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(queryName)}`;
      }
    } catch (e) {
      console.error('Error parsing Place embed URL:', e);
    }
  }

  return embedUrl;
}

/**
 * 12. Interactive FAQ Accordion Controller
 * Handles toggling, height transitions, ARIA attributes, and icon changes.
 */
function initFaqAccordion() {
  const headers = document.querySelectorAll('.accordion-header');

  headers.forEach((header) => {
    header.addEventListener('click', () => {
      const item = header.parentElement;
      const content = item.querySelector('.accordion-content');
      const icon = header.querySelector('.accordion-icon');
      const isOpen = item.classList.contains('active');

      // Close all other items for a clean single-open accordion feel
      document.querySelectorAll('.accordion-item.active').forEach((activeItem) => {
        if (activeItem !== item) {
          activeItem.classList.remove('active');
          const activeContent = activeItem.querySelector('.accordion-content');
          const activeHeader = activeItem.querySelector('.accordion-header');
          const activeIcon = activeItem.querySelector('.accordion-icon');
          if (activeContent) activeContent.style.maxHeight = null;
          if (activeHeader) activeHeader.setAttribute('aria-expanded', 'false');
          if (activeContent) activeContent.setAttribute('aria-hidden', 'true');
          if (activeIcon) activeIcon.textContent = 'add';
        }
      });

      // Toggle current item
      if (isOpen) {
        item.classList.remove('active');
        content.style.maxHeight = null;
        header.setAttribute('aria-expanded', 'false');
        content.setAttribute('aria-hidden', 'true');
        icon.textContent = 'add';
      } else {
        item.classList.add('active');
        content.style.maxHeight = content.scrollHeight + 'px';
        header.setAttribute('aria-expanded', 'true');
        content.setAttribute('aria-hidden', 'false');
        icon.textContent = 'close';
      }
    });
  });

  // Handle Show More / Show Less toggle
  const toggleBtn = document.getElementById('faq-toggle-more-btn');
  const moreWrapper = document.getElementById('faq-more-wrapper');
  if (toggleBtn && moreWrapper) {
    // Synchronize initial inert state with collapsed state
    if (!moreWrapper.classList.contains('active')) {
      moreWrapper.inert = true;
      moreWrapper.setAttribute('inert', '');
    }
    toggleBtn.addEventListener('click', () => {
      const isShowing = moreWrapper.classList.contains('active');
      if (isShowing) {
        // Set to current scrollHeight first to enable transition from current state to 0
        moreWrapper.style.maxHeight = moreWrapper.scrollHeight + 'px';
        moreWrapper.offsetHeight; // Force reflow
        moreWrapper.classList.remove('active');
        moreWrapper.style.maxHeight = '0px';
        moreWrapper.style.opacity = '0';
        toggleBtn.textContent = 'Show More Questions';
        toggleBtn.setAttribute('aria-expanded', 'false');
        moreWrapper.inert = true;
        moreWrapper.setAttribute('inert', '');
      } else {
        moreWrapper.inert = false;
        moreWrapper.removeAttribute('inert');
        moreWrapper.classList.add('active');
        moreWrapper.style.maxHeight = moreWrapper.scrollHeight + 'px';
        moreWrapper.style.opacity = '1';
        toggleBtn.textContent = 'Show Less Questions';
        toggleBtn.setAttribute('aria-expanded', 'true');
        // Set height to none after transition to allow child accordions to expand freely
        setTimeout(() => {
          if (moreWrapper.classList.contains('active')) {
            moreWrapper.style.maxHeight = 'none';
          }
        }, 500);
      }
    });
  }
}
