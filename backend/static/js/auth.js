(() => {
  const LOGIN_ENDPOINT = '/api/v1/auth/otp/request';
  const VERIFY_ENDPOINT = '/api/v1/auth/otp/verify';
  const LOGIN_PAGE = '/login/';
  const OTP_PAGE = '/otp/';
  const STORAGE_PREFIX = 'auth:otp:';
  const LAST_PHONE_KEY = 'auth:last-phone';

  const DIGIT_MAP = {
    '۰': '0',
    '۱': '1',
    '۲': '2',
    '۳': '3',
    '۴': '4',
    '۵': '5',
    '۶': '6',
    '۷': '7',
    '۸': '8',
    '۹': '9',
    '٠': '0',
    '١': '1',
    '٢': '2',
    '٣': '3',
    '٤': '4',
    '٥': '5',
    '٦': '6',
    '٧': '7',
    '٨': '8',
    '٩': '9',
  };

  const onReady = (fn) => {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn, { once: true });
      return;
    }
    fn();
  };

  const toLatinDigits = (value) => String(value ?? '').replace(/[۰-۹٠-٩]/g, (digit) => DIGIT_MAP[digit] || digit);

  const normalizePhone = (value) => {
    const digits = toLatinDigits(value).replace(/\D/g, '');
    if (digits.startsWith('98') && digits.length === 12) {
      return `0${digits.slice(2)}`;
    }
    if (digits.startsWith('0098') && digits.length === 14) {
      return `0${digits.slice(4)}`;
    }
    return digits.slice(0, 11);
  };

  const isValidPhone = (value) => /^09\d{9}$/.test(normalizePhone(value));

  const formatPhone = (value) => {
    const phone = normalizePhone(value);
    if (phone.length !== 11) return toPersianDigits(phone);
    return toPersianDigits(`${phone.slice(0, 4)} ${phone.slice(4, 7)} ${phone.slice(7)}`);
  };

  const toPersianDigits = (value) => String(value ?? '').replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);

  const escapeHtml = (value) =>
    String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const parseJson = async (response) => {
    const text = await response.text();
    if (!text) return {};
    try {
      return JSON.parse(text);
    } catch {
      return { detail: text };
    }
  };

  const extractErrorMessage = (payload, fallback) => {
    if (!payload) return fallback;
    if (typeof payload === 'string') return payload;
    if (payload.detail) {
      if (typeof payload.detail === 'string') return payload.detail;
      if (Array.isArray(payload.detail)) return payload.detail.join(' ');
    }
    if (payload.message) return payload.message;
    if (payload.errors && typeof payload.errors === 'object') {
      return Object.values(payload.errors)
        .flat()
        .filter(Boolean)
        .join(' ');
    }
    return fallback;
  };

  const setLoadingState = (button, isLoading, loadingLabel) => {
    if (!button) return;
    const label = button.querySelector('[data-submit-label]');
    const original = button.dataset.originalLabel || label?.textContent || button.textContent || '';
    if (!button.dataset.originalLabel) {
      button.dataset.originalLabel = original;
    }
    button.classList.toggle('is-loading', isLoading);
    button.disabled = isLoading;
    button.setAttribute('aria-busy', String(isLoading));
    if (label) {
      label.textContent = isLoading ? loadingLabel : button.dataset.originalLabel;
    }
  };

  const setError = (element, message) => {
    if (!element) return;
    if (!message) {
      element.textContent = '';
      element.hidden = true;
      return;
    }
    element.textContent = message;
    element.hidden = false;
  };

  const clearOtpState = (phone) => {
    if (!phone) return;
    localStorage.removeItem(`${STORAGE_PREFIX}${phone}`);
  };

  const saveOtpState = (phone, cooldownSeconds, flow) => {
    if (!phone) return;
    const payload = {
      phone,
      flow: flow || 'login',
      expiresAt: Date.now() + Number(cooldownSeconds || 60) * 1000,
    };
    localStorage.setItem(`${STORAGE_PREFIX}${phone}`, JSON.stringify(payload));
    localStorage.setItem(LAST_PHONE_KEY, phone);
  };

  const readOtpState = (phone) => {
    if (!phone) return null;
    try {
      const raw = localStorage.getItem(`${STORAGE_PREFIX}${phone}`);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const getCountdownSeconds = (expiresAt) => Math.max(0, Math.ceil((Number(expiresAt) - Date.now()) / 1000));

  const updateCountdownLabel = (target, seconds) => {
    if (!target) return;
    const safeSeconds = Math.max(0, Number(seconds) || 0);
    const minutes = String(Math.floor(safeSeconds / 60)).padStart(2, '0');
    const remaining = String(safeSeconds % 60).padStart(2, '0');
    target.textContent = toPersianDigits(`${minutes}:${remaining}`);
  };

  const activateOtpTimer = ({ phone, initialSeconds, countdownValue, resendButton, timerLabel, flow }) => {
    let expiresAt = Number(initialSeconds) > 0 ? Date.now() + Number(initialSeconds) * 1000 : Date.now();
    const saved = readOtpState(phone);
    if (saved?.expiresAt) {
      expiresAt = Number(saved.expiresAt);
    } else if (phone) {
      saveOtpState(phone, Number(initialSeconds) || 60, flow || 'login');
      expiresAt = Date.now() + (Number(initialSeconds) || 60) * 1000;
    }

    let intervalId = null;
    const tick = () => {
      const seconds = getCountdownSeconds(expiresAt);
      updateCountdownLabel(countdownValue, seconds);
      if (seconds <= 0) {
        resendButton.disabled = false;
        timerLabel?.classList.add('is-hidden');
        clearInterval(intervalId);
        intervalId = null;
      } else {
        resendButton.disabled = true;
        timerLabel?.classList.remove('is-hidden');
      }
    };

    tick();
    intervalId = window.setInterval(tick, 1000);

    return {
      restart(nextSeconds) {
        expiresAt = Date.now() + Number(nextSeconds || 60) * 1000;
        saveOtpState(phone, nextSeconds || 60, flow || 'login');
        if (intervalId) window.clearInterval(intervalId);
        resendButton.disabled = true;
        timerLabel?.classList.remove('is-hidden');
        intervalId = window.setInterval(tick, 1000);
        tick();
      },
    };
  };

  const initLoginPage = () => {
    const form = document.querySelector('[data-auth-login-form]');
    if (!form) return;

    const phoneInput = form.querySelector('[data-auth-phone]');
    const phoneError = form.querySelector('[data-field-error="phone"]');
    const formError = form.querySelector('[data-form-error]');
    const submitButton = form.querySelector('[data-submit-button]');

    if (!phoneInput || !submitButton) return;

    phoneInput.addEventListener('input', () => {
      phoneInput.value = normalizePhone(phoneInput.value);
      setError(phoneError, '');
      setError(formError, '');
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      setError(phoneError, '');
      setError(formError, '');

      const phone = normalizePhone(phoneInput.value);
      phoneInput.value = phone;

      if (!isValidPhone(phone)) {
        setError(phoneError, 'شماره موبایل ایرانی معتبر وارد کنید.');
        phoneInput.focus();
        return;
      }

      setLoadingState(submitButton, true, 'در حال ارسال...');

      try {
        const response = await fetch(LOGIN_ENDPOINT, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          credentials: 'same-origin',
          body: JSON.stringify({ phone, flow: 'login' }),
        });
        const payload = await parseJson(response);

        if (!response.ok) {
          throw new Error(extractErrorMessage(payload, 'ارسال کد با خطا مواجه شد.'));
        }

        const cooldownSeconds = Number(payload.cooldown_seconds || 60);
        saveOtpState(phone, cooldownSeconds, 'login');
        window.location.href = `${OTP_PAGE}?phone=${encodeURIComponent(phone)}&flow=login`;
      } catch (error) {
        setError(formError, error.message || 'ارسال کد با خطا مواجه شد.');
      } finally {
        setLoadingState(submitButton, false, 'در حال ارسال...');
      }
    });
  };

  const initOtpPage = () => {
    const form = document.querySelector('[data-auth-otp-form]');
    if (!form) return;

    const phoneInput = form.querySelector('[data-auth-phone-value]');
    const phoneDisplay = form.querySelector('[data-auth-phone-display]');
    const codeValueInput = form.querySelector('[data-auth-code-value]');
    const submitButton = form.querySelector('[data-submit-button]');
    const resendButton = form.querySelector('[data-resend-button]');
    const countdownValue = form.querySelector('[data-countdown-value]');
    const countdownLabel = form.querySelector('[data-countdown]');
    const formError = form.querySelector('[data-form-error]');
    const successState = form.querySelector('[data-success-state]');
    const codeError = form.querySelector('[data-field-error="code"]');
    const digits = Array.from(form.querySelectorAll('[data-otp-digit]'));
    const params = new URLSearchParams(window.location.search);

    const phone = normalizePhone(phoneInput?.value || params.get('phone') || localStorage.getItem(LAST_PHONE_KEY));
    const flow = params.get('flow') || form.querySelector('input[name="flow"]')?.value || 'login';

    if (!phone || !isValidPhone(phone)) {
      window.location.replace(LOGIN_PAGE);
      return;
    }

    if (phoneInput) phoneInput.value = phone;
    if (phoneDisplay) phoneDisplay.textContent = formatPhone(phone);
    localStorage.setItem(LAST_PHONE_KEY, phone);

    const timer = activateOtpTimer({
      phone,
      initialSeconds: Number(form.dataset.countdownSeconds || 60),
      countdownValue,
      resendButton,
      timerLabel: countdownLabel,
      flow,
    });

    const focusDigit = (index) => {
      if (index < 0 || index >= digits.length) return;
      digits[index].focus();
      digits[index].select?.();
    };

    const readCode = () => digits.map((input) => normalizePhone(input.value).replace(/\D/g, '').slice(-1)).join('');
    const fillCode = (value, startIndex = 0) => {
      const chars = toLatinDigits(value).replace(/\D/g, '').slice(0, digits.length).split('');
      digits.forEach((input, index) => {
        const next = chars[index - startIndex] || '';
        if (index < startIndex || !next) return;
        input.value = next;
        input.classList.toggle('is-filled', Boolean(next));
      });
      const nextIndex = Math.min(startIndex + chars.length, digits.length - 1);
      if (chars.length >= digits.length - startIndex) {
        focusDigit(digits.length - 1);
      } else {
        focusDigit(nextIndex);
      }
      if (codeValueInput) codeValueInput.value = readCode();
    };

    const clearErrors = () => {
      setError(formError, '');
      setError(codeError, '');
      digits.forEach((input) => input.classList.remove('is-error'));
      if (successState) successState.hidden = true;
    };

    digits.forEach((input, index) => {
      input.value = '';
      input.addEventListener('focus', () => input.select?.());
      input.addEventListener('input', () => {
        const value = normalizePhone(input.value).replace(/\D/g, '').slice(-1);
        input.value = value;
        input.classList.toggle('is-filled', Boolean(value));
        clearErrors();

        if (value && index < digits.length - 1) {
          focusDigit(index + 1);
        }
        if (codeValueInput) codeValueInput.value = readCode();
      });

      input.addEventListener('keydown', (event) => {
        if (event.key === 'Backspace' && !input.value && index > 0) {
          focusDigit(index - 1);
          event.preventDefault();
        }
        if (event.key === 'ArrowLeft' && index > 0) {
          focusDigit(index - 1);
          event.preventDefault();
        }
        if (event.key === 'ArrowRight' && index < digits.length - 1) {
          focusDigit(index + 1);
          event.preventDefault();
        }
      });
    });

    form.addEventListener('paste', (event) => {
      const pasted = event.clipboardData?.getData('text') || '';
      const digitsOnly = toLatinDigits(pasted).replace(/\D/g, '').slice(0, digits.length);
      if (!digitsOnly) return;
      event.preventDefault();
      fillCode(digitsOnly, 0);
      clearErrors();
    });

    focusDigit(0);

    resendButton?.addEventListener('click', async () => {
      if (resendButton.disabled) return;
      setLoadingState(resendButton, true, 'در حال ارسال...');
      try {
        const response = await fetch(LOGIN_ENDPOINT, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          credentials: 'same-origin',
          body: JSON.stringify({ phone, flow }),
        });
        const payload = await parseJson(response);

        if (!response.ok) {
          throw new Error(extractErrorMessage(payload, 'ارسال دوباره کد با خطا مواجه شد.'));
        }

        const cooldownSeconds = Number(payload.cooldown_seconds || 60);
        timer.restart(cooldownSeconds);
        setError(formError, '');
        if (successState) {
          successState.innerHTML = '<strong>کد جدید ارسال شد.</strong><p>لطفا کد تازه را وارد کنید.</p>';
          successState.hidden = false;
        }
      } catch (error) {
        setError(formError, error.message || 'ارسال دوباره کد با خطا مواجه شد.');
      } finally {
        setLoadingState(resendButton, false, 'در حال ارسال...');
      }
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearErrors();

      const code = readCode();
      if (!/^\d{6}$/.test(code)) {
        setError(codeError, 'کد ۶ رقمی را کامل وارد کنید.');
        digits.forEach((input) => input.classList.add('is-error'));
        focusDigit(digits.findIndex((input) => !input.value));
        return;
      }

      if (codeValueInput) codeValueInput.value = code;

      setLoadingState(submitButton, true, 'در حال تایید...');

      try {
        const response = await fetch(VERIFY_ENDPOINT, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          credentials: 'same-origin',
          body: JSON.stringify({ phone, code, flow }),
        });
        const payload = await parseJson(response);

        if (!response.ok) {
          const message = extractErrorMessage(payload, 'تایید کد با خطا مواجه شد.');
          if (/کد|OTP|رمز/i.test(message)) {
            setError(codeError, message);
            digits.forEach((input) => input.classList.add('is-error'));
          } else {
            setError(formError, message);
          }
          return;
        }

        setError(formError, '');
        if (successState) {
          successState.innerHTML = '<strong>ورود موفقیت‌آمیز بود.</strong><p>در حال انتقال به صفحه اصلی...</p>';
          successState.hidden = false;
        }
        clearOtpState(phone);
        window.setTimeout(() => {
          window.location.href = '/';
        }, 900);
      } catch (error) {
        setError(formError, error.message || 'تایید کد با خطا مواجه شد.');
      } finally {
        setLoadingState(submitButton, false, 'در حال تایید...');
      }
    });
  };

  onReady(() => {
    initLoginPage();
    initOtpPage();
  });
})();
