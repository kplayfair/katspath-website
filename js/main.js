/**
 * Katherine & Jeremy Wedding Website
 * Main JavaScript - Navigation, animations, and interactivity
 */

document.addEventListener('DOMContentLoaded', function() {
  initNavigation();
  initScrollEffects();
  initFAQAccordion();
  initGalleryLightbox();
  initFadeInAnimations();
});

/**
 * Navigation functionality
 */
function initNavigation() {
  const nav = document.querySelector('.nav');
  const navToggle = document.querySelector('.nav__toggle');
  const navLinks = document.querySelector('.nav__links');
  const navClose = document.querySelector('.nav__close');

  // Scroll effect for navigation
  let lastScroll = 0;
  window.addEventListener('scroll', function() {
    const currentScroll = window.pageYOffset;

    if (currentScroll > 50) {
      nav.classList.add('nav--scrolled');
    } else {
      nav.classList.remove('nav--scrolled');
    }

    lastScroll = currentScroll;
  });

  // Mobile menu toggle
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function() {
      navLinks.classList.add('nav__links--open');
      document.body.style.overflow = 'hidden';
    });
  }

  if (navClose && navLinks) {
    navClose.addEventListener('click', function() {
      navLinks.classList.remove('nav__links--open');
      document.body.style.overflow = '';
    });
  }

  // Close menu when clicking a link
  const links = document.querySelectorAll('.nav__link');
  links.forEach(function(link) {
    link.addEventListener('click', function() {
      if (navLinks) {
        navLinks.classList.remove('nav__links--open');
        document.body.style.overflow = '';
      }
    });
  });
}

/**
 * Smooth scroll for anchor links
 */
function initScrollEffects() {
  document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
}

/**
 * FAQ Accordion
 */
function initFAQAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(function(item) {
    const question = item.querySelector('.faq-item__question');

    if (question) {
      question.addEventListener('click', function() {
        // Close other items
        faqItems.forEach(function(otherItem) {
          if (otherItem !== item) {
            otherItem.classList.remove('faq-item--open');
          }
        });

        // Toggle current item
        item.classList.toggle('faq-item--open');
      });
    }
  });
}

/**
 * Gallery Lightbox
 */
function initGalleryLightbox() {
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.querySelector('.lightbox');
  const lightboxImage = document.querySelector('.lightbox__image');
  const lightboxClose = document.querySelector('.lightbox__close');

  if (!lightbox) return;

  galleryItems.forEach(function(item) {
    item.addEventListener('click', function() {
      const img = item.querySelector('img');
      if (img && lightboxImage) {
        lightboxImage.src = img.src;
        lightboxImage.alt = img.alt;
        lightbox.classList.add('lightbox--open');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  function closeLightbox() {
    lightbox.classList.remove('lightbox--open');
    document.body.style.overflow = '';
  }

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  lightbox.addEventListener('click', function(e) {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  // Close on escape key
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && lightbox.classList.contains('lightbox--open')) {
      closeLightbox();
    }
  });
}

/**
 * Fade in animations on scroll
 */
function initFadeInAnimations() {
  const fadeElements = document.querySelectorAll('.fade-in');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('fade-in--visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    fadeElements.forEach(function(el) {
      observer.observe(el);
    });
  } else {
    // Fallback for older browsers
    fadeElements.forEach(function(el) {
      el.classList.add('fade-in--visible');
    });
  }
}
