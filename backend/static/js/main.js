(() => {
  const onReady = (fn) => {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn, { once: true });
      return;
    }
    fn();
  };

  const initNavToggle = () => {
    const toggle = document.querySelector('[data-nav-toggle]');
    const nav = document.querySelector('[data-nav]');
    const drawer = document.querySelector('[data-nav-drawer]');
    const backdrop = document.querySelector('[data-nav-backdrop]');
    const closeButtons = document.querySelectorAll('[data-nav-close]');
    if (!toggle || !nav || !drawer) return;

    const setOpen = (open) => {
      nav.classList.toggle('is-open', open);
      drawer.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('nav-is-open', open);
    };

    const close = () => setOpen(false);

    toggle.addEventListener('click', () => {
      setOpen(!nav.classList.contains('is-open'));
    });

    closeButtons.forEach((button) => {
      button.addEventListener('click', close);
    });

    if (backdrop) {
      backdrop.addEventListener('click', close);
    }

    nav.querySelectorAll('a[href]').forEach((link) => {
      link.addEventListener('click', () => {
        if (window.matchMedia('(max-width: 1024px)').matches) {
          close();
        }
      });
    });

    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        close();
      }
    });
  };

  const initHeroSlider = () => {
    const slider = document.querySelector('[data-hero-slider]');
    if (!slider) return;

    const slides = Array.from(slider.querySelectorAll('[data-slide]'));
    const dots = Array.from(document.querySelectorAll('[data-slide-dot]'));
    if (slides.length <= 1) return;

    let index = 0;

    const show = (nextIndex) => {
      index = nextIndex;
      slides.forEach((slide, slideIndex) => {
        slide.classList.toggle('is-active', slideIndex === index);
      });
      dots.forEach((dot, dotIndex) => {
        dot.classList.toggle('is-active', dotIndex === index);
      });
    };

    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        show(Number(dot.dataset.slideDot || 0));
      });
    });

    window.setInterval(() => {
      show((index + 1) % slides.length);
    }, 7000);
  };

  const initStickyHeader = () => {
    const header = document.querySelector('.site-header');
    if (!header) return;

    const update = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
  };

  const initAccordion = () => {
    document.querySelectorAll('[data-accordion] details').forEach((item) => {
      item.addEventListener('toggle', () => {
        if (!item.open) return;
        document.querySelectorAll('[data-accordion] details').forEach((other) => {
          if (other !== item) other.open = false;
        });
      });
    });
  };

  onReady(() => {
    initNavToggle();
    initHeroSlider();
    initAccordion();
    initStickyHeader();
  });
})();
