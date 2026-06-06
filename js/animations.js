/**
 * PyEvren — GSAP Animasyon Sistemi
 */
import gsap from 'gsap';

export function animatePageEnter(container) {
  if (!container) return;

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  tl.from(container.querySelectorAll('.nav'), {
    y: -30,
    opacity: 0,
    duration: 0.5
  });

  tl.from(container.querySelectorAll('.hero-badge, .page-badge'), {
    y: 20,
    opacity: 0,
    duration: 0.5
  }, '-=0.2');

  tl.from(container.querySelectorAll('.hero-title, .page-title, .map-header h2'), {
    y: 40,
    opacity: 0,
    duration: 0.7
  }, '-=0.3');

  tl.from(container.querySelectorAll('.hero-subtitle, .map-header p, .page-subtitle'), {
    y: 25,
    opacity: 0,
    duration: 0.5
  }, '-=0.4');

  tl.from(container.querySelectorAll('.hero-actions, .progress-overview'), {
    y: 20,
    opacity: 0,
    duration: 0.5
  }, '-=0.3');

  tl.from(container.querySelectorAll('.feature-card, .planet-card, .progress-stat'), {
    y: 30,
    opacity: 0,
    duration: 0.5,
    stagger: 0.08
  }, '-=0.2');

  tl.from(container.querySelectorAll('.lesson-panel.active > *'), {
    x: -20,
    opacity: 0,
    duration: 0.4,
    stagger: 0.1
  }, '-=0.1');

  return tl;
}

export function animateStepChange(panel) {
  if (!panel) return;
  gsap.fromTo(panel,
    { opacity: 0, x: 30 },
    { opacity: 1, x: 0, duration: 0.45, ease: 'power2.out' }
  );
}

export function animateModalOpen(modal) {
  if (!modal) return;
  const overlay = modal;
  const content = modal.querySelector('.modal');

  gsap.set(overlay, { display: 'flex' });
  gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.3 });
  gsap.fromTo(content,
    { scale: 0.8, y: 40, opacity: 0 },
    { scale: 1, y: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.4)' }
  );
  gsap.from(content.querySelector('.modal-icon'), {
    scale: 0,
    rotation: -180,
    duration: 0.6,
    ease: 'back.out(2)',
    delay: 0.15
  });
}

export function animateModalClose(modal, onComplete) {
  if (!modal) return;
  gsap.to(modal.querySelector('.modal'), {
    scale: 0.9,
    y: 20,
    opacity: 0,
    duration: 0.25,
    ease: 'power2.in'
  });
  gsap.to(modal, {
    opacity: 0,
    duration: 0.25,
    onComplete: () => {
      modal.classList.remove('visible');
      if (onComplete) onComplete();
    }
  });
}

export function animateSuccessXP(element) {
  if (!element) return;
  gsap.fromTo(element,
    { scale: 0.5, opacity: 0 },
    { scale: 1, opacity: 1, duration: 0.6, ease: 'elastic.out(1, 0.5)' }
  );
}

export function animateCardHover(card, entering) {
  gsap.to(card, {
    y: entering ? -8 : 0,
    scale: entering ? 1.02 : 1,
    duration: 0.3,
    ease: 'power2.out'
  });
}

export function animateLoadingHide(screen) {
  if (!screen) return;
  gsap.to(screen, {
    opacity: 0,
    duration: 0.6,
    ease: 'power2.inOut',
    onComplete: () => {
      screen.classList.add('hidden');
    }
  });
}

export function animateProgressBar(bar, percent) {
  if (!bar) return;
  gsap.to(bar, {
    width: `${percent}%`,
    duration: 0.8,
    ease: 'power2.out'
  });
}

export function animateToast(toast) {
  gsap.fromTo(toast,
    { x: 100, opacity: 0 },
    { x: 0, opacity: 1, duration: 0.4, ease: 'power3.out' }
  );
}

export function animateTypewriter(element, text, speed = 25) {
  if (!element) return;
  element.textContent = '';
  let i = 0;
  const interval = setInterval(() => {
    element.textContent += text[i];
    i++;
    if (i >= text.length) clearInterval(interval);
  }, speed);
  return () => clearInterval(interval);
}

export function staggerReveal(elements, delay = 0.1) {
  gsap.from(elements, {
    y: 24,
    opacity: 0,
    duration: 0.5,
    stagger: delay,
    ease: 'power2.out'
  });
}

export function floatElement(element) {
  if (!element) return;
  gsap.to(element, {
    y: '-=12',
    duration: 2,
    ease: 'sine.inOut',
    yoyo: true,
    repeat: -1
  });
}
