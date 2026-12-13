/* ==========================================================================
   Mudanya Balık Evi — Etkileşimler, Günlük Tezgâh Filtresi & Rezervasyon
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'mudanya_balik_evi_reservations_v1';

  /* ------------------------------------------------------------------------
     1. Sticky Header & Mobil Menü
     ------------------------------------------------------------------------ */
  const header = document.querySelector('.site-header');
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');

  window.addEventListener('scroll', () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  });

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Bugünün Tezgâhı — Günde 1 Menü (3 Menü Arasında Her Gün Otomatik Değişir)
     ------------------------------------------------------------------------ */
  const todayDateDisplay = document.getElementById('todayDateDisplay');
  const catchCountDisplay = document.getElementById('catchCountDisplay');
  const menuGroups = Array.from(document.querySelectorAll('[data-menu-group]'));
  const filterButtons = document.querySelectorAll('.filter-btn');

  // Belirli bir tarih için 0, 1 veya 2 indeksli menüyü belirler (her gün otomatik değişir)
  const getMenuIndexForDate = (dateObj) => {
    const startOfYear = new Date(dateObj.getFullYear(), 0, 0);
    const diff = dateObj - startOfYear;
    const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
    return Math.abs(dayOfYear) % Math.max(menuGroups.length, 1);
  };

  const activeMenuGroupId = menuGroups[getMenuIndexForDate(new Date())]?.dataset.menuGroup || 'menu-1';
  let activeFilter = 'hepsi';

  if (todayDateDisplay) {
    const now = new Date();
    const formatted = now.toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'long',
      weekday: 'long',
    });
    todayDateDisplay.textContent = `${formatted} · 08:30`;
  }

  const getActiveMenuElement = () =>
    menuGroups.find((g) => g.dataset.menuGroup === activeMenuGroupId) || menuGroups[0];

  const updateCatchCount = () => {
    const activeGroup = getActiveMenuElement();
    if (!activeGroup || !catchCountDisplay) return;
    const totalCards = activeGroup.querySelectorAll('.catch-card').length;
    const visibleCards = activeGroup.querySelectorAll('.catch-card:not(.is-hidden)').length;
    if (visibleCards === totalCards) {
      catchCountDisplay.textContent = `${totalCards} taze lezzet bugün tezgâhta`;
    } else {
      catchCountDisplay.textContent = `Seçili kategoride ${visibleCards} lezzet`;
    }
  };

  const applyFilterToActiveMenu = () => {
    const activeGroup = getActiveMenuElement();
    if (!activeGroup) return;
    activeGroup.querySelectorAll('.catch-card').forEach((card) => {
      const category = card.dataset.category || 'balik';
      const show = activeFilter === 'hepsi' || category === selectedFilterValue();
      card.classList.toggle('is-hidden', !show);
    });
    updateCatchCount();
  };

  const selectedFilterValue = () => activeFilter;

  if (menuGroups.length > 0) {
    menuGroups.forEach((group) => {
      group.hidden = group.dataset.menuGroup !== activeMenuGroupId;
    });
    applyFilterToActiveMenu();

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.filter;

        filterButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });

        applyFilterToActiveMenu();
      });
    });
  }

  /* ------------------------------------------------------------------------
     2b. Sabit Menü Sekmeleri (Mezeler, Salatalar, Çorba & Tatlı, Yan Ürünler, İçecekler)
     ------------------------------------------------------------------------ */
  const menuTabs = document.querySelectorAll('.menu-tab');
  const menuPanels = document.querySelectorAll('.menu-panel');

  menuTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.menuTab;

      menuTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      menuPanels.forEach((panel) => {
        const isMatch = panel.dataset.menuPanel === target;
        panel.hidden = !isMatch;
        panel.classList.toggle('is-active', isMatch);
      });
    });
  });

  /* ------------------------------------------------------------------------
     3. Teras / Salon Kısayol Butonları (Galeri Kartlarından Rezervasyona)
     ------------------------------------------------------------------------ */
  const reservationSection = document.getElementById('rezervasyon');

  document.querySelectorAll('.select-area-shortcut').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetArea = btn.dataset.area;
      const radio = document.querySelector(`input[name="area"][value="${targetArea}"]`);
      if (radio) {
        radio.checked = true;
        radio.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (reservationSection) {
        reservationSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  /* ------------------------------------------------------------------------
     4. Rezervasyon Formu & Canlı Özet
     ------------------------------------------------------------------------ */
  const form = document.getElementById('reservationForm');
  const dateInput = document.getElementById('resDate');
  const pickTodayBtn = document.getElementById('pickTodayBtn');
  const pickTomorrowBtn = document.getElementById('pickTomorrowBtn');
  const tomorrowMenuCard = document.getElementById('tomorrowMenuCard');
  const tomorrowMenuBadge = document.getElementById('tomorrowMenuBadge');
  const tomorrowMenuTitle = document.getElementById('tomorrowMenuTitle');
  const tomorrowMenuDate = document.getElementById('tomorrowMenuDate');
  const tomorrowMenuList = document.getElementById('tomorrowMenuList');
  const guestsInput = document.getElementById('resGuests');
  const guestMinus = document.getElementById('guestMinus');
  const guestPlus = document.getElementById('guestPlus');
  const timeSlots = document.querySelectorAll('.time-slot');
  const timeInput = document.getElementById('resTime');
  const nameInput = document.getElementById('resName');
  const phoneInput = document.getElementById('resPhone');
  const noteInput = document.getElementById('resNote');

  const sumArea = document.getElementById('sumArea');
  const sumDate = document.getElementById('sumDate');
  const sumTime = document.getElementById('sumTime');
  const sumGuests = document.getElementById('sumGuests');

  const confirmationCard = document.getElementById('confirmationCard');
  const confirmGuestName = document.getElementById('confirmGuestName');
  const confirmCode = document.getElementById('confirmCode');
  const confirmDetails = document.getElementById('confirmDetails');
  const newReservationBtn = document.getElementById('newReservationBtn');

  const savedResBox = document.getElementById('savedResBox');
  const savedResList = document.getElementById('savedResList');

  // Tarihi bugün (veya saat 21:00 sonrasıysa yarın) olarak ayarla
  const formatISODate = (dateObj) => {
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const formatTurkishDate = (isoStr) => {
    if (!isoStr) return '—';
    const [y, m, d] = isoStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      weekday: 'short',
    });
  };

  const getTodayISO = () => formatISODate(new Date());

  const getTomorrowISO = () => {
    const t = new Date();
    t.setDate(t.getDate() + 1);
    return formatISODate(t);
  };

  if (dateInput) {
    const today = new Date();
    const minDate = formatISODate(today);
    dateInput.min = minDate;

    const defaultDate = new Date(today);
    if (today.getHours() >= 21) {
      defaultDate.setDate(defaultDate.getDate() + 1);
    }
    dateInput.value = formatISODate(defaultDate);
  }

  const updateTomorrowMenuVisibility = () => {
    if (!dateInput) return;
    const selected = dateInput.value;
    const todayISO = getTodayISO();
    const tomorrowISO = getTomorrowISO();

    if (pickTodayBtn) {
      pickTodayBtn.classList.toggle('is-active', selected === todayISO);
    }
    if (pickTomorrowBtn) {
      pickTomorrowBtn.classList.toggle('is-active', selected === tomorrowISO);
    }

    if (!tomorrowMenuCard) return;

    const populateMenuForDate = (isoDate) => {
      if (!tomorrowMenuList || menuGroups.length === 0) return;
      const [y, m, d] = isoDate.split('-').map(Number);
      const targetDate = new Date(y, m - 1, d);
      const targetGroup = menuGroups[getMenuIndexForDate(targetDate)];
      if (!targetGroup) return;

      const cards = targetGroup.querySelectorAll('.catch-card');
      tomorrowMenuList.innerHTML = '';
      cards.forEach((card) => {
        const title = card.querySelector('.catch-card__title')?.textContent?.trim() || '';
        const price = card.querySelector('.catch-card__price')?.textContent?.trim() || '';
        if (!title) return;
        const li = document.createElement('li');
        const span = document.createElement('span');
        span.textContent = title;
        const strong = document.createElement('strong');
        strong.textContent = price;
        li.appendChild(span);
        li.appendChild(strong);
        tomorrowMenuList.appendChild(li);
      });

      if (tomorrowMenuTitle && targetGroup.dataset.menuTitle) {
        tomorrowMenuTitle.textContent = targetGroup.dataset.menuTitle;
      }
    };

    if (selected === tomorrowISO) {
      tomorrowMenuCard.hidden = false;
      if (tomorrowMenuBadge) tomorrowMenuBadge.textContent = 'Yarının Tezgâhı';
      populateMenuForDate(selected);
      if (tomorrowMenuDate) tomorrowMenuDate.textContent = `${formatTurkishDate(selected)} için planlanan menü`;
    } else if (selected && selected > tomorrowISO) {
      tomorrowMenuCard.hidden = false;
      if (tomorrowMenuBadge) tomorrowMenuBadge.textContent = 'Seçili Günün Tezgâhı';
      populateMenuForDate(selected);
      if (tomorrowMenuDate) {
        tomorrowMenuDate.textContent = `${formatTurkishDate(selected)} için tahmini menü (o sabah kesinleşir)`;
      }
    } else {
      tomorrowMenuCard.hidden = true;
    }
  };

  if (pickTodayBtn && dateInput) {
    pickTodayBtn.addEventListener('click', () => {
      dateInput.value = getTodayISO();
      updateSummary();
    });
  }

  if (pickTomorrowBtn && dateInput) {
    pickTomorrowBtn.addEventListener('click', () => {
      dateInput.value = getTomorrowISO();
      updateSummary();
    });
  }

  const getSelectedArea = () => {
    const checked = document.querySelector('input[name="area"]:checked');
    return checked ? checked.value : 'Teras';
  };

  const updateSummary = () => {
    const area = getSelectedArea();
    if (sumArea) {
      sumArea.textContent =
        area === 'Teras' ? 'Teras (Deniz Kenarı · 18 kişi)' : 'Salon (İç Mekân · 22 kişi)';
    }
    if (sumDate && dateInput) {
      sumDate.textContent = formatTurkishDate(dateInput.value);
    }
    if (sumTime && timeInput) {
      sumTime.textContent = timeInput.value || '—';
    }
    if (sumGuests && guestsInput) {
      sumGuests.textContent = `${guestsInput.value} kişi`;
    }
    updateTomorrowMenuVisibility();
  };

  document.querySelectorAll('input[name="area"]').forEach((radio) => {
    radio.addEventListener('change', updateSummary);
  });

  if (dateInput) {
    dateInput.addEventListener('change', updateSummary);
  }

  if (guestMinus && guestPlus && guestsInput) {
    guestMinus.addEventListener('click', () => {
      const current = parseInt(guestsInput.value, 10) || 2;
      if (current > 1) {
        guestsInput.value = String(current - 1);
        updateSummary();
      }
    });

    guestPlus.addEventListener('click', () => {
      const current = parseInt(guestsInput.value, 10) || 2;
      if (current < 12) {
        guestsInput.value = String(current + 1);
        updateSummary();
      }
    });
  }

  timeSlots.forEach((slot) => {
    slot.addEventListener('click', () => {
      timeSlots.forEach((s) => s.classList.remove('is-selected'));
      slot.classList.add('is-selected');
      if (timeInput) {
        timeInput.value = slot.dataset.time;
      }
      updateSummary();
    });
  });

  updateSummary();

  /* Kayıtlı Rezervasyonlar (localStorage) */
  const loadReservations = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const saveReservations = (list) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Depolama doluysa sessizce geç
    }
  };

  const renderSavedReservations = () => {
    if (!savedResBox || !savedResList) return;
    const list = loadReservations();
    if (list.length === 0) {
      savedResBox.hidden = true;
      savedResList.innerHTML = '';
      return;
    }

    savedResBox.hidden = false;
    savedResList.innerHTML = '';

    list.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'saved-res-item';

      const info = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = `${item.code} · ${item.area} (${item.guests} kişi)`;

      const span = document.createElement('span');
      span.textContent = `${formatTurkishDate(item.date)} · ${item.time}`;

      info.appendChild(strong);
      info.appendChild(span);

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'cancel-res-btn';
      cancelBtn.textContent = 'İptal Et';
      cancelBtn.addEventListener('click', () => {
        const updated = loadReservations().filter((r) => r.code !== item.code);
        saveReservations(updated);
        renderSavedReservations();
      });

      li.appendChild(info);
      li.appendChild(cancelBtn);
      savedResList.appendChild(li);
    });
  };

  renderSavedReservations();

  /* Form Doğrulama ve Gönderim */
  const setError = (id, message) => {
    const el = document.getElementById(id);
    if (el) el.textContent = message;
  };

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      // Önceki hataları temizle
      setError('dateError', '');
      setError('timeError', '');
      setError('nameError', '');
      setError('phoneError', '');

      const area = getSelectedArea();
      const date = dateInput ? dateInput.value : '';
      const time = timeInput ? timeInput.value : '';
      const guests = guestsInput ? parseInt(guestsInput.value, 10) : 2;
      const name = nameInput ? nameInput.value.trim() : '';
      const phone = phoneInput ? phoneInput.value.trim() : '';
      const note = noteInput ? noteInput.value.trim() : '';

      let hasError = false;

      if (!date) {
        setError('dateError', 'Lütfen bir tarih seçin.');
        hasError = true;
      }

      if (!time) {
        setError('timeError', 'Lütfen bir saat seçin.');
        hasError = true;
      }

      if (name.length < 2) {
        setError('nameError', 'Lütfen adınızı ve soyadınızı yazın.');
        hasError = true;
      }

      const digitsOnly = phone.replace(/\D/g, '');
      if (digitsOnly.length < 10) {
        setError('phoneError', 'Geçerli bir telefon numarası girin (en az 10 hane).');
        hasError = true;
      }

      if (hasError) return;

      const code = `MBE-${Math.floor(1000 + Math.random() * 9000)}`;
      const reservation = { code, area, date, time, guests, name, phone, note };

      const existing = loadReservations();
      existing.unshift(reservation);
      saveReservations(existing.slice(0, 5));
      renderSavedReservations();

      if (confirmationCard && confirmGuestName && confirmCode && confirmDetails) {
        confirmGuestName.textContent = `Teşekkürler, ${name}!`;
        confirmCode.textContent = code;
        confirmDetails.innerHTML = `
          <strong>Alan:</strong> ${area}<br />
          <strong>Tarih &amp; Saat:</strong> ${formatTurkishDate(date)} · ${time}<br />
          <strong>Kişi Sayısı:</strong> ${guests} kişi<br />
          <strong>Telefon:</strong> ${phone}
          ${note ? `<br /><strong>Notunuz:</strong> ${note.replace(/</g, '&lt;')}` : ''}
        `;
        confirmationCard.hidden = false;
        confirmationCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  if (newReservationBtn && form && confirmationCard) {
    newReservationBtn.addEventListener('click', () => {
      confirmationCard.hidden = true;
      if (nameInput) nameInput.value = '';
      if (phoneInput) phoneInput.value = '';
      if (noteInput) noteInput.value = '';
      if (nameInput) nameInput.focus();
    });
  }

  /* ------------------------------------------------------------------------
     5. Fotoğraf Büyütme (Lightbox)
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  const openLightbox = (src, caption) => {
    if (!lightbox || !lightboxImg || !lightboxCaption) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || 'Mudanya Balık Evi';
    lightboxCaption.textContent = caption || '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-lightbox-src]').forEach((el) => {
    el.addEventListener('click', () => {
      openLightbox(el.dataset.lightboxSrc, el.dataset.lightboxTitle);
    });
  });

  document.querySelectorAll('.space-card__media img').forEach((img) => {
    img.addEventListener('click', () => {
      openLightbox(img.src, img.dataset.lightboxTitle || img.alt);
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && !lightbox.hidden) {
      closeLightbox();
    }
  });

  /* ------------------------------------------------------------------------
     6. Alt Bilgi Yılı
     ------------------------------------------------------------------------ */
  const footerYear = document.getElementById('footerYear');
  if (footerYear) {
    footerYear.textContent = String(new Date().getFullYear());
  }
})();
