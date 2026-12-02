(function () {
  'use strict';

  var header = document.getElementById('site-header');
  var menuToggle = document.getElementById('menu-toggle');
  var mobileMenu = document.getElementById('mobile-menu');
  var menuIcon = menuToggle ? menuToggle.querySelector('[data-menu-icon]') : null;
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  function setMenuLinksFocusable(enabled) {
    if (!mobileMenu) return;
    mobileMenu.querySelectorAll('a, button').forEach(function (el) {
      if (enabled) {
        el.removeAttribute('tabindex');
      } else {
        el.setAttribute('tabindex', '-1');
      }
    });
  }

  function closeMenu(restoreFocus) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menu de navegação');
    mobileMenu.classList.add('hidden');
    mobileMenu.setAttribute('aria-hidden', 'true');
    if (menuIcon) menuIcon.textContent = 'menu';
    setMenuLinksFocusable(false);
    if (restoreFocus) menuToggle.focus();
  }

  function openMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Fechar menu de navegação');
    mobileMenu.classList.remove('hidden');
    mobileMenu.setAttribute('aria-hidden', 'false');
    if (menuIcon) menuIcon.textContent = 'close';
    setMenuLinksFocusable(true);
    var first = mobileMenu.querySelector('a, button');
    if (first) first.focus({ preventScroll: true });
  }

  if (menuToggle && mobileMenu) {
    setMenuLinksFocusable(false);
    mobileMenu.setAttribute('aria-hidden', 'true');
    menuToggle.addEventListener('click', function () {
      var isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { closeMenu(false); });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        closeMenu();
        menuToggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (menuToggle.getAttribute('aria-expanded') !== 'true') return;
      if (mobileMenu.contains(event.target) || menuToggle.contains(event.target)) return;
      closeMenu();
    });

    var desktopQuery = window.matchMedia('(min-width: 1024px)');
    var handleDesktop = function (event) {
      if (event.matches) closeMenu(false);
    };
    if (desktopQuery.addEventListener) {
      desktopQuery.addEventListener('change', handleDesktop);
    } else if (desktopQuery.addListener) {
      desktopQuery.addListener(handleDesktop);
    }
  }

  var progress = document.getElementById('scroll-progress');
  var navBar = document.getElementById('main-nav-bar');
  var scrollTicking = false;
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link[href^="#"]'));
  var navSections = navLinks.map(function (link) {
    return document.querySelector(link.getAttribute('href'));
  }).filter(Boolean).sort(function (a, b) {
    return (a.getBoundingClientRect().top + window.scrollY) - (b.getBoundingClientRect().top + window.scrollY);
  });

  function updateActiveNav() {
    if (!navLinks.length) return;
    var marker = window.scrollY + 160;
    var currentId = navSections.length ? navSections[0].id : '';

    navSections.forEach(function (section) {
      if (section.getBoundingClientRect().top + window.scrollY <= marker) {
        currentId = section.id;
      }
    });

    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      currentId = navSections[navSections.length - 1].id;
    }

    navLinks.forEach(function (link) {
      if (link.getAttribute('href') === '#' + currentId) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function updateScrollState() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (progress) progress.style.transform = 'scaleX(' + ratio + ')';
    if (navBar) navBar.classList.toggle('is-scrolled', window.scrollY > 8);
    updateActiveNav();
    scrollTicking = false;
  }

  window.addEventListener('scroll', function () {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollState);
    }
  }, { passive: true });

  updateScrollState();

  var revealItems = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));

  document.querySelectorAll('[data-reveal-group]').forEach(function (group) {
    var children = Array.prototype.slice.call(group.querySelectorAll(':scope > [data-reveal]'));
    children.forEach(function (child, index) {
      child.style.setProperty('--reveal-delay', Math.min(index * 70, 350) + 'ms');
    });
  });

  if ('IntersectionObserver' in window && !prefersReduced.matches) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add('is-visible');
    });
  }

  window.__concreforteRevealReady = true;

  window.__concreforteHeroReady = true;

  var heroTagline = document.querySelector('.hero-tagline');

  function revealHeroTagline() {
    if (heroTagline) heroTagline.classList.add('is-visible');
  }

  var heroAnimation = document.getElementById('hero-animation');
  if (!heroAnimation || !heroAnimation.getContext) {
    revealHeroTagline();
  } else {
    var heroCtx = heroAnimation.getContext('2d');
    var heroFrameSrcs = [];
    var heroImages = [];
    var heroReady = false;
    var heroStarted = false;
    for (var i = 0; i <= 37; i++) {
      heroFrameSrcs.push('concre/images/hero-animation-extract/Concrete_mixer_truck_stops_95a306c6_1080p_' + String(i).padStart(3, '0') + '.webp');
    }


    function drawHeroFrame(index) {
      var img = heroImages[index];
      if (!img) return;
      if (heroAnimation.width !== img.naturalWidth || heroAnimation.height !== img.naturalHeight) {
        heroAnimation.width = img.naturalWidth;
        heroAnimation.height = img.naturalHeight;
      }
      heroCtx.clearRect(0, 0, heroAnimation.width, heroAnimation.height);
      heroCtx.drawImage(img, 0, 0);
    }

    function startHeroPlayback() {
      if (heroStarted || !heroReady || prefersReduced.matches) return;
      heroStarted = true;
      var duration = 2200;
      var start = null;
      function step(ts) {
        if (!start) start = ts;
        var progress = Math.min((ts - start) / duration, 1);
        var frame = Math.min(Math.floor(progress * (heroImages.length - 1)), heroImages.length - 1);
        drawHeroFrame(frame);
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          revealHeroTagline();
        }
      }
      requestAnimationFrame(step);
    }

    heroImages = heroFrameSrcs.map(function (src) {
      var img = new Image();
      img.decoding = 'async';
      img.src = src;
      return img;
    });

    Promise.all(heroImages.map(function (img) {
      if (img.decode) return img.decode().catch(function () { return img; });
      return new Promise(function (resolve) {
        if (img.complete) resolve(img);
        else img.onload = function () { resolve(img); };
      });
    })).then(function () {
      heroReady = true;
      if (prefersReduced.matches) {
        drawHeroFrame(heroImages.length - 1);
        revealHeroTagline();
      } else {
        drawHeroFrame(0);
        if (heroAnimation.dataset.inview === '1') startHeroPlayback();
      }
    }).catch(function () {
      heroReady = true;
      drawHeroFrame(heroImages.length - 1);
      revealHeroTagline();
    });

    if (!prefersReduced.matches && 'IntersectionObserver' in window) {
      var heroAnimObserver = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) {
          heroAnimation.dataset.inview = '1';
          startHeroPlayback();
          heroAnimObserver.disconnect();
        }
      }, { threshold: 0.15 });
      heroAnimObserver.observe(heroAnimation);
    } else if (!prefersReduced.matches) {
      heroAnimation.dataset.inview = '1';
      startHeroPlayback();
    }

    if (prefersReduced.addEventListener) {
      prefersReduced.addEventListener('change', function (e) {
        if (e.matches && heroReady) {
          drawHeroFrame(heroImages.length - 1);
          revealHeroTagline();
        }
      });
    }
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  var detailsInput = document.getElementById('lead-details');
  var detailsCounter = document.getElementById('details-counter');
  var nameInput = document.getElementById('lead-name');
  var phoneInput = document.getElementById('lead-phone');
  var cityInput = document.getElementById('lead-city');
  var volumeInput = document.getElementById('lead-volume');
  var nameError = document.getElementById('name-error');
  var phoneError = document.getElementById('phone-error');
  var quoteSubmitBtn = document.getElementById('quote-submit-btn');
  var quoteSuccessCard = document.getElementById('quote-success-card');
  var quoteWaLink = document.getElementById('quote-wa-link');
  var quoteCopyBtn = document.getElementById('quote-copy-btn');
  var copyBtnText = document.getElementById('copy-btn-text');
  var quoteResetBtn = document.getElementById('quote-reset-btn');
  var isSubmitting = false;
  var lastGeneratedMessage = '';

  function cleanPhoneDigits(value) {
    var digits = String(value || '').replace(/\D/g, '');
    if (digits.indexOf('55') === 0 && (digits.length === 12 || digits.length === 13)) {
      digits = digits.slice(2);
    }
    return digits.slice(0, 11);
  }

  // Máscara e validação inteligente de telefone BR (suporta colar com +55)
  function formatPhoneBR(value) {
    var digits = cleanPhoneDigits(value);
    if (!digits) return '';
    if (digits.length <= 2) return '(' + digits;
    if (digits.length <= 6) return '(' + digits.slice(0, 2) + ') ' + digits.slice(2);
    if (digits.length <= 10) return '(' + digits.slice(0, 2) + ') ' + digits.slice(2, 6) + '-' + digits.slice(6);
    return '(' + digits.slice(0, 2) + ') ' + digits.slice(2, 7) + '-' + digits.slice(7);
  }

  function isValidPhoneBR(value) {
    var digits = cleanPhoneDigits(value);
    if (digits.length < 10 || digits.length > 11) return false;
    var ddd = parseInt(digits.slice(0, 2), 10);
    if (ddd < 11 || ddd > 99) return false;
    // Evita repetição de mesmo dígito (ex: 1111111111)
    if (/^(\d)\1+$/.test(digits)) return false;
    return true;
  }

  if (phoneInput) {
    phoneInput.addEventListener('input', function () {
      phoneInput.value = formatPhoneBR(phoneInput.value);
      if (phoneError) phoneError.classList.add('hidden');
      phoneInput.classList.remove('is-invalid');
      phoneInput.setAttribute('aria-invalid', 'false');
      saveDraft();
    });
  }

  if (nameInput) {
    nameInput.addEventListener('input', function () {
      if (nameError) nameError.classList.add('hidden');
      nameInput.classList.remove('is-invalid');
      nameInput.setAttribute('aria-invalid', 'false');
      saveDraft();
    });
  }

  function updateDetailsCounter() {
    if (!detailsInput || !detailsCounter) return;
    var len = detailsInput.value.length;
    var max = detailsInput.getAttribute('maxlength') || 300;
    detailsCounter.textContent = len + ' / ' + max;
    saveDraft();
  }

  if (detailsInput) {
    detailsInput.addEventListener('input', updateDetailsCounter);
  }

  if (cityInput) cityInput.addEventListener('input', saveDraft);
  if (volumeInput) volumeInput.addEventListener('input', saveDraft);

  // Chips de preenchimento rápido
  document.querySelectorAll('[data-quick-chip]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      if (!detailsInput) return;
      var text = chip.getAttribute('data-quick-chip');
      var current = detailsInput.value.trim();
      if (!current) {
        detailsInput.value = text;
      } else if (current.indexOf(text) === -1) {
        detailsInput.value = current + ', ' + text;
      }
      chip.classList.toggle('is-selected');
      updateDetailsCounter();
      detailsInput.focus();
    });
  });

  // Rascunho em sessionStorage (resiliência contra refresh acidental)
  function saveDraft() {
    try {
      var draft = {
        name: nameInput ? nameInput.value : '',
        phone: phoneInput ? phoneInput.value : '',
        city: cityInput ? cityInput.value : '',
        volume: volumeInput ? volumeInput.value : '',
        details: detailsInput ? detailsInput.value : ''
      };
      sessionStorage.setItem('concreforte_quote_draft', JSON.stringify(draft));
    } catch (e) {}
  }

  function restoreDraft() {
    try {
      var saved = sessionStorage.getItem('concreforte_quote_draft');
      if (!saved) return;
      var draft = JSON.parse(saved);
      if (nameInput && draft.name && !nameInput.value) nameInput.value = draft.name;
      if (phoneInput && draft.phone && !phoneInput.value) phoneInput.value = draft.phone;
      if (cityInput && draft.city && !cityInput.value) cityInput.value = draft.city;
      if (volumeInput && draft.volume && !volumeInput.value) volumeInput.value = draft.volume;
      if (detailsInput && draft.details && !detailsInput.value) {
        detailsInput.value = draft.details;
        updateDetailsCounter();
      }
    } catch (e) {}
  }

  restoreDraft();

  // Submissão hardened com tratamento de erros, a11y e contingência
  var form = document.getElementById('quote-form');
  var formStatus = document.getElementById('form-status');

  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (isSubmitting) return;

      var nameVal = (nameInput ? nameInput.value : '').trim();
      var phoneVal = (phoneInput ? phoneInput.value : '').trim();
      var cityVal = (cityInput ? cityInput.value : '').trim();
      var volumeVal = (volumeInput ? volumeInput.value : '').trim();
      var detailsVal = (detailsInput ? detailsInput.value : '').trim();

      var hasError = false;

      // Validação do Nome
      if (!nameVal || nameVal.length < 3 || !/^[A-Za-zÀ-ÖØ-öø-ÿ\s\.\-']{3,}$/.test(nameVal)) {
        if (nameError) nameError.classList.remove('hidden');
        if (nameInput) {
          nameInput.classList.add('is-invalid');
          nameInput.setAttribute('aria-invalid', 'true');
          if (!hasError) nameInput.focus();
        }
        hasError = true;
      }

      // Validação do Telefone
      if (!isValidPhoneBR(phoneVal)) {
        if (phoneError) phoneError.classList.remove('hidden');
        if (phoneInput) {
          phoneInput.classList.add('is-invalid');
          phoneInput.setAttribute('aria-invalid', 'true');
          if (!hasError) phoneInput.focus();
        }
        hasError = true;
      }

      if (hasError) return;

      isSubmitting = true;

      // Estado de loading do botão
      if (quoteSubmitBtn) {
        quoteSubmitBtn.disabled = true;
        quoteSubmitBtn.setAttribute('aria-busy', 'true');
        quoteSubmitBtn.classList.add('btn-loading');
        var btnText = quoteSubmitBtn.querySelector('.btn-text');
        var btnIcon = quoteSubmitBtn.querySelector('.btn-icon');
        if (btnText) btnText.textContent = 'Gerando solicitação...';
        if (btnIcon) btnIcon.innerHTML = '<span class="spinner" aria-hidden="true"></span>';
      }

      // Monta mensagem estruturada e sanitizada
      var lines = [
        '*Solicitação de Orçamento - Concreforte*',
        '',
        '• *Nome:* ' + nameVal,
        '• *Telefone/WhatsApp:* ' + phoneVal
      ];

      if (cityVal) lines.push('• *Local da Obra:* ' + cityVal);
      if (volumeVal) lines.push('• *Volume Estimado:* ' + volumeVal);
      if (detailsVal) lines.push('• *Especificações:* ' + detailsVal);

      lines.push('');
      lines.push('Aguardando retorno da equipe comercial. Obrigado!');

      lastGeneratedMessage = lines.join('\n');
      var waUrl = 'https://wa.me/5581999456289?text=' + encodeURIComponent(lastGeneratedMessage);

      // Atualiza link de contingência
      if (quoteWaLink) quoteWaLink.href = waUrl;

      // Exibe card de sucesso
      if (quoteSuccessCard) {
        quoteSuccessCard.classList.remove('hidden');
        quoteSuccessCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      if (formStatus) {
        formStatus.textContent = '';
      }

      // Dispara abertura segura
      try {
        var win = window.open(waUrl, '_blank', 'noopener,noreferrer');
        if (!win || win.closed || typeof win.closed === 'undefined') {
          // Bloqueador de popup ativo; o card de contingência visível guia o usuário
          if (formStatus) {
            formStatus.textContent = 'Se a janela do WhatsApp não abriu automaticamente, use o botão verde acima.';
          }
        }
      } catch (e) {
        if (formStatus) {
          formStatus.textContent = 'Clique no botão verde acima para iniciar a conversa no WhatsApp.';
        }
      }

      // Limpa rascunho após sucesso
      try { sessionStorage.removeItem('concreforte_quote_draft'); } catch (e) {}

      // Reabilita após 3s
      window.setTimeout(function () {
        isSubmitting = false;
        if (quoteSubmitBtn) {
          quoteSubmitBtn.disabled = false;
          quoteSubmitBtn.removeAttribute('aria-busy');
          quoteSubmitBtn.classList.remove('btn-loading');
          var textEl = quoteSubmitBtn.querySelector('.btn-text');
          var iconEl = quoteSubmitBtn.querySelector('.btn-icon');
          if (textEl) textEl.textContent = 'Enviar solicitação de cotação';
          if (iconEl) iconEl.textContent = 'send';
        }
      }, 3000);
    });
  }

  // Copiar mensagem para área de transferência com fallback
  if (quoteCopyBtn) {
    quoteCopyBtn.addEventListener('click', function () {
      if (!lastGeneratedMessage) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastGeneratedMessage).then(function () {
          if (copyBtnText) copyBtnText.textContent = 'Mensagem copiada!';
          window.setTimeout(function () {
            if (copyBtnText) copyBtnText.textContent = 'Copiar texto da mensagem';
          }, 3000);
        }).catch(fallbackCopy);
      } else {
        fallbackCopy();
      }

      function fallbackCopy() {
        var ta = document.createElement('textarea');
        ta.value = lastGeneratedMessage;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          if (copyBtnText) copyBtnText.textContent = 'Mensagem copiada!';
          window.setTimeout(function () {
            if (copyBtnText) copyBtnText.textContent = 'Copiar texto da mensagem';
          }, 3000);
        } catch (err) {}
        document.body.removeChild(ta);
      }
    });
  }

  // Botão para resetar e enviar nova solicitação
  if (quoteResetBtn) {
    quoteResetBtn.addEventListener('click', function () {
      if (form) form.reset();
      if (quoteSuccessCard) quoteSuccessCard.classList.add('hidden');
      if (nameError) nameError.classList.add('hidden');
      if (phoneError) phoneError.classList.add('hidden');
      if (nameInput) nameInput.classList.remove('is-invalid');
      if (phoneInput) phoneInput.classList.remove('is-invalid');
      document.querySelectorAll('.quick-chip.is-selected').forEach(function (c) {
        c.classList.remove('is-selected');
      });
      updateDetailsCounter();
      if (nameInput) nameInput.focus();
    });
  }

  var productTrack = document.getElementById('product-track');
  if (productTrack) {
    productTrack.addEventListener('keydown', function (event) {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      var amount = productTrack.clientWidth * 0.8;
      productTrack.scrollBy({
        left: event.key === 'ArrowRight' ? amount : -amount,
        behavior: prefersReduced.matches ? 'auto' : 'smooth'
      });
    });
  }
})();
