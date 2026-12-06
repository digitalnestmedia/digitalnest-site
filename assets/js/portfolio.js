/* ==========================================================================
   DIGITALNEST | PORTFOLIO ARCHIVE CONTROLLER
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initPortfolioFilters();
  initPortfolioModal();
});

/**
 * 1. Category Filtering with Smooth Animations
 */
function initPortfolioFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const portfolioItems = document.querySelectorAll('.portfolio-item');

  if (filterBtns.length === 0 || portfolioItems.length === 0) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active class from all buttons
      filterBtns.forEach(b => b.classList.remove('active'));
      // Add active class to clicked button
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      portfolioItems.forEach(item => {
        const itemCategory = item.getAttribute('data-category');

        if (filterValue === 'all' || itemCategory === filterValue) {
          // Temporarily keep block, start fade-in
          item.classList.remove('filtered-out');
          
          // Re-trigger reveal block animations
          setTimeout(() => {
            item.style.opacity = '1';
            item.style.transform = 'scale(1)';
          }, 50);
        } else {
          // Fade-out and scale-down
          item.style.opacity = '0';
          item.style.transform = 'scale(0.95)';
          
          // Hide from DOM layout after transition completes (500ms)
          setTimeout(() => {
            if (btn.getAttribute('data-filter') === filterValue) {
              item.classList.add('filtered-out');
            }
          }, 450);
        }
      });
    });
  });
}

/**
 * Helper to manage background inert state when portfolio modal is active
 */
function setPortfolioBackgroundInert(isInert, modal) {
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
 * 2. Dedicated Modal Loader for Customized Virtual Tours with Focus Containment
 */
function initPortfolioModal() {
  const modal = document.getElementById('spatial-tour-modal');
  if (!modal) return;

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

  const openModal = (embedUrl, title, categoryLabel, directMapsUrl, triggerEl) => {
    lastFocusedElement = triggerEl || document.activeElement;

    if (modalIframe) {
      modalIframe.setAttribute('src', embedUrl);
    }
    if (modalLabel && title) {
      modalLabel.textContent = `${categoryLabel} Exhibition / ${title}`;
    }

    const fullscreenBtn = modal.querySelector('.modal-fullscreen-btn');
    if (fullscreenBtn) {
      fullscreenBtn.setAttribute('href', directMapsUrl || getDirectMapsUrl(embedUrl));
    }

    // Set background elements inert before opening modal
    setPortfolioBackgroundInert(true, modal);

    modal.classList.add('active-modal');
    modal.setAttribute('aria-hidden', 'false');
    modal.inert = false;
    modal.removeAttribute('inert');
    document.body.style.overflow = 'hidden'; // Lock background scrolling

    // Attach focus containment trap
    document.addEventListener('keydown', handleModalKeydown);

    if (closeBtn) {
      closeBtn.focus();
    }
  };

  const closeModal = () => {
    modal.classList.remove('active-modal');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = ''; // Restore scrolling

    // Remove focus trap listener
    document.removeEventListener('keydown', handleModalKeydown);

    // Restore background elements to non-inert
    setPortfolioBackgroundInert(false, modal);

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

  // Select all interactive launchers
  const launchers = document.querySelectorAll('.btn-open-tour, .card-viewport-shield');

  launchers.forEach(launcher => {
    // If it's a shield div, ensure keyboard accessibility
    if (launcher.classList.contains('card-viewport-shield')) {
      if (!launcher.hasAttribute('role')) launcher.setAttribute('role', 'button');
      if (!launcher.hasAttribute('tabindex')) launcher.setAttribute('tabindex', '0');
      const title = launcher.getAttribute('data-title') || 'Virtual Tour';
      if (!launcher.hasAttribute('aria-label')) {
        launcher.setAttribute('aria-label', `Explore ${title} Custom Tour`);
      }

      launcher.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          launcher.click();
        }
      });
    }

    launcher.addEventListener('click', (e) => {
      e.preventDefault();

      let embedUrl = launcher.getAttribute('data-src');
      let title = launcher.getAttribute('data-title');
      
      const card = launcher.closest('.portfolio-item');
      if (!card) return;

      const categoryLabel = card.querySelector('.card-category')?.textContent || 'Spatial';

      // Fallback if launcher doesn't hold data attributes directly
      if (!embedUrl) {
        const primaryBtn = card.querySelector('.btn-card-primary');
        if (primaryBtn) {
          embedUrl = primaryBtn.getAttribute('data-src');
          title = primaryBtn.getAttribute('data-title');
        }
      }

      if (!embedUrl) return;

      const directMapsUrl = launcher.getAttribute('data-maps-url');
      openModal(embedUrl, title, categoryLabel, directMapsUrl, launcher);
    });
  });

  // Handle Close Action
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
