/* ============================================================
 *  EMAILJS CONFIGURATION
 *  --------------------------------------------------------
 *  Replace the three placeholder values below with your own
 *  credentials from https://www.emailjs.com/
 *
 *  Step-by-step:
 *    1. Create a free EmailJS account at emailjs.com
 *    2. Add an Email Service (e.g. Gmail) ──► copy the Service ID
 *    3. Create an Email Template           ──► copy the Template ID
 *       Suggested template variables to use in your template body:
 *         {{from_name}}   – sender's full name
 *         {{phone}}       – sender's phone number
 *         {{reply_to}}    – sender's email address
 *         {{contact_pref}}– preferred contact method
 *         {{message}}     – project description
 *    4. Account → API Keys               ──► copy the Public Key
 * ============================================================ */
const EMAILJS_PUBLIC_KEY  = 'YOUR_PUBLIC_KEY';   // ← replace
const EMAILJS_SERVICE_ID  = 'YOUR_SERVICE_ID';   // ← replace
const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';  // ← replace


(function () {
  'use strict';

  // Initialise EmailJS with your public key
  emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });

  // ── Dynamic copyright year ──────────────────────────────
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ── Header: transparent → solid on scroll ──────────────
  const header = document.getElementById('site-header');

  function updateHeader() {
    header.classList.toggle('scrolled', window.scrollY > 10);
  }

  // Apply immediately on load (in case user refreshes mid-page)
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  // ── Mobile nav toggle ────────────────────────────────────
  const toggle   = document.querySelector('.nav__toggle');
  const navLinks = document.getElementById('nav-links');

  toggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Close nav when any nav link is clicked (smooth-scroll to section)
  navLinks.querySelectorAll('.nav__link').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Close nav when clicking outside the header
  document.addEventListener('click', (e) => {
    if (!header.contains(e.target)) {
      navLinks.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });

  function initCarousel({
    rootId,
    trackId,
    dotsId,
    slideSelector,
    prevSelector,
    nextSelector,
    dotClass,
    dotActiveClass,
    dotLabel,
    thumbSelector,
    thumbActiveClass,
    interval = 7000,
  }) {
    const carousel = document.getElementById(rootId);
    const track = document.getElementById(trackId);
    const dotsWrap = dotsId ? document.getElementById(dotsId) : null;
    if (!carousel || !track) return;

    const slides = Array.from(track.querySelectorAll(slideSelector));
    const prevBtn = carousel.querySelector(prevSelector);
    const nextBtn = carousel.querySelector(nextSelector);
    const thumbs = thumbSelector ? Array.from(carousel.querySelectorAll(thumbSelector)) : [];
    const total = slides.length;
    let current = 0;
    let autoTimer = null;

    if (total === 0) return;

    slides.forEach((slide, index) => {
      slide.setAttribute('aria-label', `${index + 1} of ${total}`);
    });

    const dots = dotsWrap ? slides.map((_, index) => {
      const dot = document.createElement('button');
      dot.className = dotClass;
      dot.type = 'button';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-selected', 'false');
      dot.setAttribute('aria-label', `${dotLabel} ${index + 1}`);
      dot.dataset.index = String(index);
      dotsWrap.appendChild(dot);
      return dot;
    }) : [];

    function goTo(index, wrap = true) {
      if (wrap) {
        index = ((index % total) + total) % total;
      } else if (index < 0 || index >= total) {
        return;
      }

      current = index;
      track.style.transform = `translateX(-${current * 100}%)`;

      dots.forEach((dot, dotIndex) => {
        const active = dotIndex === current;
        dot.classList.toggle(dotActiveClass, active);
        dot.setAttribute('aria-selected', String(active));
      });

      thumbs.forEach((thumb, thumbIndex) => {
        const active = thumbIndex === current;
        if (thumbActiveClass) {
          thumb.classList.toggle(thumbActiveClass, active);
        }
        thumb.setAttribute('aria-current', active ? 'true' : 'false');
      });
    }

    function startAuto() {
      stopAuto();
      autoTimer = setInterval(() => goTo(current + 1), interval);
    }

    function stopAuto() {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        goTo(current - 1);
        startAuto();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        goTo(current + 1);
        startAuto();
      });
    }

    dots.forEach(dot => {
      dot.addEventListener('click', () => {
        goTo(parseInt(dot.dataset.index, 10));
        startAuto();
      });
    });

    thumbs.forEach((thumb, index) => {
      thumb.addEventListener('click', () => {
        goTo(index, false);
        startAuto();
      });
    });

    carousel.addEventListener('mouseenter', stopAuto);
    carousel.addEventListener('mouseleave', startAuto);
    carousel.addEventListener('focusin', stopAuto);
    carousel.addEventListener('focusout', (e) => {
      if (!carousel.contains(e.relatedTarget)) {
        startAuto();
      }
    });

    carousel.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        goTo(current - 1);
        startAuto();
      }
      if (e.key === 'ArrowRight') {
        goTo(current + 1);
        startAuto();
      }
    });

    let touchStartX = 0;
    carousel.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });

    carousel.addEventListener('touchend', (e) => {
      const delta = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(delta) > 40) {
        goTo(delta > 0 ? current + 1 : current - 1);
        startAuto();
      }
    }, { passive: true });

    goTo(0, false);
    startAuto();
  }

  initCarousel({
    rootId: 'hero-carousel',
    trackId: 'hero-carousel-track',
    dotsId: 'hero-carousel-dots',
    slideSelector: '.hero-carousel__slide',
    prevSelector: '.hero-carousel__btn--prev',
    nextSelector: '.hero-carousel__btn--next',
    dotClass: 'hero-carousel__dot',
    dotActiveClass: 'hero-carousel__dot--active',
    dotLabel: 'Featured photo',
    interval: 7000,
  });

  initCarousel({
    rootId: 'gallery-showcase',
    trackId: 'gallery-carousel-track',
    dotsId: null,
    slideSelector: '.gallery-carousel__slide',
    prevSelector: '.gallery-carousel__btn--prev',
    nextSelector: '.gallery-carousel__btn--next',
    dotClass: 'gallery-carousel__dot',
    dotActiveClass: 'gallery-carousel__dot--active',
    dotLabel: 'Project photo',
    thumbSelector: '.gallery-thumb',
    thumbActiveClass: 'gallery-thumb--active',
    interval: 6500,
  });

  initCarousel({
    rootId: 'process-carousel',
    trackId: 'process-carousel-track',
    dotsId: 'process-carousel-dots',
    slideSelector: '.gallery-process-carousel__slide',
    prevSelector: '.gallery-process-carousel__btn--prev',
    nextSelector: '.gallery-process-carousel__btn--next',
    dotClass: 'gallery-carousel__dot',
    dotActiveClass: 'gallery-carousel__dot--active',
    dotLabel: 'Process step',
    interval: 3000,
  });

  const form      = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');
  const statusEl  = document.getElementById('form-status');

  if (!form) return;

  // Helper: mark a field as invalid with a message
  function setError(input, message) {
    input.classList.add('invalid');
    const errorEl = input.closest('.form-group').querySelector('.form-error');
    if (errorEl) errorEl.textContent = message;
  }

  // Helper: clear an invalid state from a field
  function clearError(input) {
    input.classList.remove('invalid');
    const errorEl = input.closest('.form-group').querySelector('.form-error');
    if (errorEl) errorEl.textContent = '';
  }

  // Validate all required fields; returns true if the form is valid
  function validateForm() {
    let valid = true;

    const nameField    = form.elements['name'];
    const phoneField   = form.elements['phone'];
    const emailField   = form.elements['email'];
    const messageField = form.elements['message'];

    clearError(nameField);
    clearError(emailField);
    clearError(messageField);

    if (!nameField.value.trim()) {
      setError(nameField, 'Please enter your full name.');
      valid = false;
    }

    // Require at least one of phone or email
    const hasPhone = phoneField.value.trim().length > 0;
    const hasEmail = emailField.value.trim().length > 0;

    if (!hasPhone && !hasEmail) {
      setError(emailField, 'Please provide a phone number or email so we can reach you.');
      valid = false;
    } else if (hasEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value.trim())) {
      setError(emailField, 'Please enter a valid email address.');
      valid = false;
    }

    if (!messageField.value.trim()) {
      setError(messageField, 'Please describe your project so we can better assist you.');
      valid = false;
    }

    return valid;
  }

  // Live re-validation: clear errors as the user types / corrects input
  ['name', 'email', 'message'].forEach(fieldName => {
    const el = form.elements[fieldName];
    if (!el) return;
    el.addEventListener('input', () => clearError(el));
    el.addEventListener('blur',  () => {
      if (el.classList.contains('invalid')) validateForm();
    });
  });

  // Form submission handler
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Reset status banner
    statusEl.textContent = '';
    statusEl.className   = 'form-status';

    if (!validateForm()) return;

    // Prevent double-submit while request is in flight
    submitBtn.disabled = true;
    submitBtn.classList.add('btn--loading');

    /*
     * Template parameters — these keys must match the variable names
     * in your EmailJS email template (e.g. {{from_name}}, {{phone}} …)
     */
    const templateParams = {
      from_name:    form.elements['name'].value.trim(),
      phone:        form.elements['phone'].value.trim()        || 'Not provided',
      reply_to:     form.elements['email'].value.trim()        || 'Not provided',
      contact_pref: form.elements['contact_pref'].value,
      message:      form.elements['message'].value.trim(),
    };

    try {
      await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams);

      statusEl.textContent = '✓ Message sent! We\'ll be in touch with you soon.';
      statusEl.classList.add('success');
      form.reset();
    } catch (err) {
      console.error('EmailJS error:', err);
      statusEl.textContent = 'Something went wrong. Please try again, or contact us directly.';
      statusEl.classList.add('error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.classList.remove('btn--loading');
    }
  });

})();
