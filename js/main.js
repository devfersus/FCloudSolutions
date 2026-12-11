/**
 * FCloudSolutions — main.js
 * Módulos: navbar, counters, FAQ, scroll animations, WhatsApp widget, smooth scroll
 */

'use strict';

/* ============================================================
   MÓDULO 1: NAVBAR — glassmorphism + mobile toggle
   ============================================================ */
function initNavbar() {
  const navbar  = document.getElementById('navbar');
  const toggle  = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!navbar) return;

  /* Glassmorphism al hacer scroll */
  const THRESHOLD = 60;
  let ticking = false;

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(function () {
        navbar.classList.toggle('navbar--scrolled', window.scrollY > THRESHOLD);
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  /* Mobile menu toggle */
  if (toggle && mobileMenu) {
    toggle.addEventListener('click', function () {
      const isOpen = mobileMenu.classList.contains('open');
      mobileMenu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(!isOpen));
      mobileMenu.setAttribute('aria-hidden', String(isOpen));
    });

    /* Cerrar menú móvil al hacer clic en un enlace */
    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileMenu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
      });
    });

    /* Cerrar con Escape */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        mobileMenu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
        toggle.focus();
      }
    });
  }
}


/* ============================================================
   MÓDULO 2: ANIMATED COUNTERS — stats section
   ============================================================ */
function animateCounter(el) {
  var target   = parseInt(el.dataset.target, 10);
  var suffix   = el.dataset.suffix || '';
  var duration = 2000;
  var startTime = null;

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function step(timestamp) {
    if (!startTime) startTime = timestamp;
    var elapsed  = timestamp - startTime;
    var progress = Math.min(elapsed / duration, 1);
    var eased    = easeOutCubic(progress);
    el.textContent = Math.floor(eased * target) + suffix;

    if (progress < 1) {
      window.requestAnimationFrame(step);
    } else {
      el.textContent = target + suffix;
    }
  }

  window.requestAnimationFrame(step);
}

function initCounters() {
  var numbers = document.querySelectorAll('.stats__number[data-target]');
  if (!numbers.length) return;

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  numbers.forEach(function (n) { observer.observe(n); });
}


/* ============================================================
   MÓDULO 3: FAQ ACCORDION
   ============================================================ */
function initFAQ() {
  var items = document.querySelectorAll('.faq-item');
  if (!items.length) return;

  items.forEach(function (item) {
    var btn    = item.querySelector('.faq-item__question');
    var answer = item.querySelector('.faq-item__answer');
    if (!btn || !answer) return;

    btn.addEventListener('click', function () {
      var isOpen = item.classList.contains('faq-item--open');

      /* Cerrar todos */
      items.forEach(function (i) {
        i.classList.remove('faq-item--open');
        var q = i.querySelector('.faq-item__question');
        var a = i.querySelector('.faq-item__answer');
        if (q) q.setAttribute('aria-expanded', 'false');
        if (a) a.style.maxHeight = '0';
      });

      /* Abrir el clickeado si estaba cerrado */
      if (!isOpen) {
        item.classList.add('faq-item--open');
        btn.setAttribute('aria-expanded', 'true');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });
}


/* ============================================================
   MÓDULO 4: SCROLL FADE-IN ANIMATIONS
   ============================================================ */
function initScrollAnimations() {
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var elements = document.querySelectorAll('.fade-in');
  if (!elements.length) return;

  /* Si usuario prefiere movimiento reducido, mostrar todo de inmediato */
  if (prefersReduced) {
    elements.forEach(function (el) { el.classList.add('visible'); });
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var delay = parseInt(entry.target.dataset.delay, 10) || 0;
        setTimeout(function () {
          entry.target.classList.add('visible');
        }, delay);
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
  });

  elements.forEach(function (el) { observer.observe(el); });
}


/* ============================================================
   MÓDULO 5: WHATSAPP WIDGET
   ============================================================ */
function initWhatsAppWidget() {
  var widget    = document.getElementById('wa-widget');
  var toggleBtn = document.getElementById('wa-toggle-btn');
  var panel     = document.getElementById('wa-panel');
  var closeBtn  = document.getElementById('wa-close-btn');
  var chatLink  = document.getElementById('wa-chat-link');
  if (!widget || !toggleBtn || !panel) return;

  var WA_NUMBER  = '51992315829';
  var WA_MESSAGE = encodeURIComponent('¡Hola! Me gustaría saber más sobre sus servicios web.');

  /* Configurar el enlace de chat */
  if (chatLink) {
    chatLink.href = 'https://wa.me/' + WA_NUMBER + '?text=' + WA_MESSAGE;
  }

  var isOpen = false;

  function openPanel() {
    isOpen = true;
    panel.classList.add('wa-widget__panel--open');
    panel.setAttribute('aria-hidden', 'false');
    toggleBtn.setAttribute('aria-expanded', 'true');
  }

  function closePanel() {
    isOpen = false;
    panel.classList.remove('wa-widget__panel--open');
    panel.setAttribute('aria-hidden', 'true');
    toggleBtn.setAttribute('aria-expanded', 'false');
  }

  toggleBtn.addEventListener('click', function () {
    if (isOpen) { closePanel(); } else { openPanel(); }
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      closePanel();
    });
  }

  /* Cerrar con Escape */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen) { closePanel(); }
  });

  /* Cerrar al hacer clic fuera */
  document.addEventListener('click', function (e) {
    if (isOpen && !widget.contains(e.target)) { closePanel(); }
  });

  /* Aparecer después de 3 segundos */
  setTimeout(function () {
    widget.classList.add('wa-widget--visible');
  }, 3000);
}


/* ============================================================
   MÓDULO 6: SMOOTH SCROLL para anchor links
   ============================================================ */
function initSmoothScroll() {
  var promoBar = document.getElementById('promoBar');
  var PROMO_HEIGHT = promoBar && !promoBar.hidden ? 44 : 0;
  var NAVBAR_OFFSET = 80 + PROMO_HEIGHT;

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var href = link.getAttribute('href');
      var targetId = href ? href.slice(1) : '';
      if (!targetId) return;

      var target = document.getElementById(targetId);
      if (!target) return;

      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.scrollY - NAVBAR_OFFSET;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });
}


/* ============================================================
   MÓDULO 7: PROMO BAR — cerrar + ajuste de offset
   ============================================================ */
function initPromoBar() {
  var promoBar  = document.getElementById('promoBar');
  var closeBtn  = document.getElementById('promoClose');
  if (!promoBar) return;

  /* Activar clase en body para ajustar navbar y hero */
  document.body.classList.add('has-promo');

  if (closeBtn) {
    closeBtn.addEventListener('click', function () {
      promoBar.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      promoBar.style.opacity = '0';
      promoBar.style.transform = 'translateY(-100%)';
      document.body.classList.remove('has-promo');
      promoBar.setAttribute('aria-hidden', 'true');
      setTimeout(function () { promoBar.style.display = 'none'; }, 320);
    });
  }
}


/* ============================================================
   MÓDULO 8: HERO QUICK FORM — WhatsApp con nombre personalizado
   ============================================================ */
function initHeroForm() {
  var input = document.getElementById('heroName');
  var btn   = document.getElementById('heroWaBtn');
  if (!input || !btn) return;

  var BASE = 'https://wa.me/51992315829?text=';

  function buildUrl() {
    var name = input.value.trim();
    var msg  = name
      ? '¡Hola! Soy ' + name + ' y me gustaría cotizar una página web para mi negocio.'
      : '¡Hola! Me gustaría saber más sobre sus servicios web.';
    return BASE + encodeURIComponent(msg);
  }

  btn.addEventListener('click', function (e) {
    e.preventDefault();
    window.open(buildUrl(), '_blank', 'noopener,noreferrer');
  });

  /* Enter key inside input */
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      window.open(buildUrl(), '_blank', 'noopener,noreferrer');
    }
  });
}


/* ============================================================
   INICIO — DOMContentLoaded
   ============================================================ */
document.addEventListener('DOMContentLoaded', function () {
  initPromoBar();
  initNavbar();
  initCounters();
  initFAQ();
  initScrollAnimations();
  initWhatsAppWidget();
  initSmoothScroll();
  initHeroForm();
});
