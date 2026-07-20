(() => {
  const onReady = (fn) => {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn, { once: true });
      return;
    }
    fn();
  };

  const toPersianDigits = (value) => String(value).replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);

  const formatPrice = (value) => {
    const amount = Math.max(0, Math.round(Number(value) || 0));
    return `${toPersianDigits(amount.toLocaleString('en-US').replace(/,/g, '٬'))} تومان`;
  };

  const parseNumber = (value) => {
    const numeric = Number(String(value ?? '').replace(/[^\d-]/g, ''));
    return Number.isFinite(numeric) ? numeric : 0;
  };

  const loadProductData = () => {
    const script = document.getElementById('product-detail-data');
    if (!script) return null;
    try {
      return JSON.parse(script.textContent || '{}');
    } catch {
      return null;
    }
  };

  const initGallery = (root) => {
    const mainImage = root.querySelector('[data-gallery-main]');
    const thumbs = Array.from(root.querySelectorAll('[data-gallery-thumb]'));
    if (!mainImage || thumbs.length === 0) return;

    const setActive = (thumb) => {
      thumbs.forEach((item) => item.classList.toggle('is-active', item === thumb));
      mainImage.src = thumb.dataset.gallerySrc || mainImage.src;
      mainImage.alt = thumb.dataset.galleryAlt || mainImage.alt;
    };

    thumbs.forEach((thumb) => {
      thumb.addEventListener('click', () => setActive(thumb));
    });
  };

  const initTabs = (root) => {
    const buttons = Array.from(root.querySelectorAll('[data-tab-button]'));
    const panels = Array.from(root.querySelectorAll('[data-tab-panel]'));
    if (!buttons.length || !panels.length) return;

    const activate = (name) => {
      buttons.forEach((button) => {
        const active = button.dataset.tabButton === name;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-selected', String(active));
      });

      panels.forEach((panel) => {
        const active = panel.dataset.tabPanel === name;
        panel.hidden = !active;
        panel.classList.toggle('is-active', active);
      });
    };

    buttons.forEach((button) => {
      button.addEventListener('click', () => activate(button.dataset.tabButton || 'description'));
      button.addEventListener('keydown', (event) => {
        const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
        if (!keys.includes(event.key)) return;
        event.preventDefault();
        const currentIndex = buttons.indexOf(button);
        let nextIndex = currentIndex;
        if (event.key === 'Home') nextIndex = 0;
        if (event.key === 'End') nextIndex = buttons.length - 1;
        if (event.key === 'ArrowRight') nextIndex = Math.max(0, currentIndex - 1);
        if (event.key === 'ArrowLeft') nextIndex = Math.min(buttons.length - 1, currentIndex + 1);
        const nextButton = buttons[nextIndex];
        nextButton?.focus();
        activate(nextButton?.dataset.tabButton || 'description');
      });
    });

    activate(buttons[0].dataset.tabButton || 'description');
  };

  const initQuantity = (root, updatePricing) => {
    const display = root.querySelector('[data-quantity-display]');
    const hiddenInput = root.querySelector('[data-quantity-input]');
    const increase = root.querySelector('[data-quantity-increase]');
    const decrease = root.querySelector('[data-quantity-decrease]');
    if (!display || !hiddenInput || !increase || !decrease) return;

    let quantity = 1;

    const setQuantity = (nextValue) => {
      quantity = Math.max(1, Math.min(99, Number(nextValue) || 1));
      display.value = String(quantity);
      hiddenInput.value = String(quantity);
      updatePricing(quantity);
    };

    increase.addEventListener('click', () => setQuantity(quantity + 1));
    decrease.addEventListener('click', () => setQuantity(quantity - 1));
    setQuantity(quantity);
  };

  const initOptionPicker = (root, updatePricing) => {
    const picker = root.querySelector('[data-option-picker]');
    if (!picker) return;

    const trigger = picker.querySelector('[data-option-trigger]');
    const menu = picker.querySelector('[data-option-menu]');
    const label = picker.querySelector('[data-option-trigger-label]');
    const hiddenInput = picker.querySelector('[data-option-input]');
    const items = Array.from(picker.querySelectorAll('[data-option-item]'));
    if (!trigger || !menu || !label || !hiddenInput || !items.length) return;

    const state = {
      open: false,
      currentIndex: Math.max(0, items.findIndex((item) => item.classList.contains('is-selected'))),
    };

    const close = () => {
      if (!state.open) return;
      state.open = false;
      picker.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
      window.setTimeout(() => {
        if (!state.open) menu.hidden = true;
      }, 180);
    };

    const open = () => {
      if (state.open) return;
      state.open = true;
      menu.hidden = false;
      picker.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      const target = items[state.currentIndex] || items[0];
      target?.focus();
    };

    const selectItem = (item) => {
      const nextIndex = items.indexOf(item);
      if (nextIndex < 0) return;

      state.currentIndex = nextIndex;
      items.forEach((button) => {
        const selected = button === item;
        button.classList.toggle('is-selected', selected);
        button.setAttribute('aria-selected', String(selected));
      });

      hiddenInput.value = item.dataset.optionId || '';
      label.textContent = item.dataset.optionLabel || '';
      updatePricing({
        label: item.dataset.optionLabel || '',
        basePrice: parseNumber(item.dataset.optionBasePrice),
        finalPrice: parseNumber(item.dataset.optionFinalPrice),
      });
      close();
    };

    trigger.addEventListener('click', () => {
      if (state.open) {
        close();
      } else {
        open();
      }
    });

    trigger.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        open();
      }
    });

    items.forEach((item, index) => {
      item.addEventListener('click', () => selectItem(item));
      item.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          selectItem(item);
          return;
        }
        if (event.key === 'Escape') {
          event.preventDefault();
          close();
          trigger.focus();
          return;
        }
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
          event.preventDefault();
          const next = items[Math.min(items.length - 1, index + 1)];
          next?.focus();
        }
        if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
          event.preventDefault();
          const next = items[Math.max(0, index - 1)];
          next?.focus();
        }
        if (event.key === 'Home') {
          event.preventDefault();
          items[0]?.focus();
        }
        if (event.key === 'End') {
          event.preventDefault();
          items[items.length - 1]?.focus();
        }
      });
    });

    document.addEventListener('pointerdown', (event) => {
      if (!picker.contains(event.target)) {
        close();
      }
    });

    const initial = items[state.currentIndex] || items[0];
    if (initial) {
      hiddenInput.value = initial.dataset.optionId || '';
      label.textContent = initial.dataset.optionLabel || label.textContent || '';
      updatePricing({
        label: initial.dataset.optionLabel || '',
        basePrice: parseNumber(initial.dataset.optionBasePrice),
        finalPrice: parseNumber(initial.dataset.optionFinalPrice),
      });
    }
  };

  const initPurchaseCard = (root, data) => {
    const currentUnitPrice = root.querySelector('[data-current-unit-price]');
    const oldUnitPrice = root.querySelector('[data-old-unit-price]');
    const discountPercentage = root.querySelector('[data-discount-percentage]');
    const savingsTotal = root.querySelector('[data-savings-total]');
    const finalTotal = root.querySelector('[data-final-total-price]');
    const selectedOption = root.querySelector('[data-selected-option]');
    const buyButton = root.querySelector('[data-buy-button]');
    const buyButtonLabel = buyButton?.dataset.buyButtonLabel || 'ادامه خرید';
    const stockStatus = data?.stock_status || '';
    let quantity = 1;
    let currentSelection = {
      label: data?.selected_option_label || '',
      basePrice: Number(data?.old_price || data?.price || 0),
      finalPrice: Number(data?.price || 0),
    };

    const render = () => {
      const currentPrice = currentSelection.finalPrice || currentSelection.basePrice;
      const oldPrice = currentSelection.basePrice || currentPrice;
      const discount = oldPrice > 0 ? Math.max(0, Math.round(((oldPrice - currentPrice) / oldPrice) * 100)) : 0;
      const savings = Math.max(0, (oldPrice - currentPrice) * quantity);
      const total = currentPrice * quantity;

      if (currentUnitPrice) currentUnitPrice.textContent = formatPrice(currentPrice);
      if (oldUnitPrice) oldUnitPrice.textContent = formatPrice(oldPrice);
      if (discountPercentage) discountPercentage.textContent = `${toPersianDigits(discount)}%`;
      if (savingsTotal) savingsTotal.textContent = formatPrice(savings);
      if (finalTotal) finalTotal.textContent = formatPrice(total);
      if (selectedOption) selectedOption.textContent = currentSelection.label || 'انتخاب گزینه';
      if (buyButton) {
        const suffix = currentSelection.label ? ` ${currentSelection.label}` : '';
        buyButton.textContent = `${buyButtonLabel}${suffix}`;
        const isSoldOut = stockStatus === 'out_of_stock';
        buyButton.disabled = isSoldOut;
        buyButton.classList.toggle('is-disabled', isSoldOut);
        if (isSoldOut) {
          buyButton.textContent = 'ناموجود';
        }
      }
    };

    const setQuantity = (nextValue) => {
      quantity = Math.max(1, Math.min(99, Number(nextValue) || 1));
      render();
    };

    initQuantity(root, setQuantity);

    return {
      updateSelection(nextSelection) {
        currentSelection = {
          label: nextSelection.label || currentSelection.label,
          basePrice: Number(nextSelection.basePrice || currentSelection.basePrice),
          finalPrice: Number(nextSelection.finalPrice || nextSelection.basePrice || currentSelection.finalPrice),
        };
        render();
      },
    };
  };

  const initShare = (root, data) => {
    const button = root.querySelector('[data-share-button]');
    if (!button) return;

    button.addEventListener('click', async () => {
      const payload = {
        title: data?.title || document.title,
        text: `${data?.title || document.title} - ${document.title}`,
        url: data?.url || window.location.href,
      };

      try {
        if (navigator.share) {
          await navigator.share(payload);
          return;
        }
        await navigator.clipboard.writeText(payload.url);
        button.textContent = 'لینک کپی شد';
        window.setTimeout(() => {
          button.textContent = 'اشتراک‌گذاری';
        }, 1800);
      } catch {
        button.textContent = 'اشتراک‌گذاری ناموفق';
        window.setTimeout(() => {
          button.textContent = 'اشتراک‌گذاری';
        }, 1800);
      }
    });
  };

  const initWishlist = (root) => {
    const button = root.querySelector('[data-wishlist-button]');
    if (!button) return;

    button.addEventListener('click', () => {
      const active = button.classList.toggle('is-active');
      button.textContent = active ? 'در لیست علاقه‌مندی است' : 'افزودن به علاقه‌مندی';
    });
  };

  const renderRecentlyViewed = (root, data) => {
    const list = root.querySelector('[data-recently-viewed-list]');
    const empty = root.querySelector('[data-recently-viewed-empty]');
    if (!list || !data) return;

    const storageKey = 'yespanel_recently_viewed_products';
    let items = [];
    try {
      items = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (!Array.isArray(items)) items = [];
    } catch {
      items = [];
    }

    const current = {
      slug: data.slug,
      title: data.title,
      url: data.url,
      image: data.image,
      price: data.price,
      category: data.category || '',
      brand: data.brand || '',
      badge_text: data.badge_text || '',
    };

    items = [current, ...items.filter((item) => item.slug !== current.slug)].slice(0, 6);
    try {
      localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      // Ignore storage quota or privacy-mode failures.
    }

    const renderItems = items.filter((item) => item.slug !== current.slug).slice(0, 4);
    if (!renderItems.length) {
      if (empty) empty.hidden = false;
      list.querySelectorAll('.product-detail__recent-card').forEach((node) => node.remove());
      return;
    }

    if (empty) empty.hidden = true;
    list.querySelectorAll('.product-detail__recent-card').forEach((node) => node.remove());

    renderItems.forEach((item) => {
      const card = document.createElement('a');
      card.className = 'product-detail__recent-card';
      card.href = item.url || '#';
      const media = document.createElement('div');
      media.className = 'product-detail__recent-card-media';
      const image = document.createElement('img');
      image.src = item.image || '';
      image.alt = item.title || '';
      image.loading = 'lazy';
      image.decoding = 'async';
      media.appendChild(image);

      const body = document.createElement('div');
      body.className = 'product-detail__recent-card-body';
      const meta = document.createElement('p');
      meta.className = 'product-detail__recent-card-meta';
      meta.textContent = item.category || item.brand || '';
      const title = document.createElement('h3');
      title.className = 'product-detail__recent-card-title';
      title.textContent = item.title || '';
      const price = document.createElement('div');
      price.className = 'product-detail__recent-card-price';
      price.textContent = formatPrice(item.price || 0);
      body.append(meta, title, price);

      card.append(media, body);
      list.appendChild(card);
    });
  };

  onReady(() => {
    const root = document.querySelector('[data-product-page]');
    if (!root) return;

    const data = loadProductData() || {};
    const purchaseCard = initPurchaseCard(root, data);

    initGallery(root);
    initTabs(root);
    initOptionPicker(root, (nextSelection) => purchaseCard.updateSelection(nextSelection));
    initShare(root, data);
    initWishlist(root);
    renderRecentlyViewed(root, data);
  });
})();
