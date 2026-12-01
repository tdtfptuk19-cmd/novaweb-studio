/**
 * NovaWeb Studio & Demo Showcase - Shared JavaScript
 * Clean Vanilla JS (no build step required, zero console errors)
 */
(function () {
  'use strict';

  function formatVND(amount) {
    return new Intl.NumberFormat('vi-VN').format(amount) + 'đ';
  }

  const TARGET_EMAIL = 'lapradehocmas@gmail.com';
  const FORMSUBMIT_ENDPOINT = 'https://formsubmit.co/ajax/' + TARGET_EMAIL;

  function buildMailtoHref(subject, lines) {
    return (
      'mailto:' + TARGET_EMAIL +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(lines.join('\n'))
    );
  }

  function buildMailtoFallbackHtml(mailtoHref, sentOk) {
    const statusNote = sentOk
      ? '<span style="color: #059669; font-weight: 600;">Thông tin đã được gửi trực tiếp tới ' + TARGET_EMAIL + '.</span>'
      : '<span style="color: #b45309; font-weight: 600;">Đã ghi nhận thông tin. Nếu cần gửi gấp, bạn có thể bấm nút bên dưới để gửi qua Gmail:</span>';
    return (
      '<div style="margin-top: 10px; padding-top: 10px; border-top: 1px solid rgba(0,0,0,0.08);">' +
        '<div style="font-size: 13px; margin-bottom: 8px;">' + statusNote + '</div>' +
        '<a href="' + escapeHtml(mailtoHref) + '" class="btn btn-outline" style="font-size: 13px; padding: 6px 12px;">Gửi qua Gmail (dự phòng)</a>' +
      '</div>'
    );
  }

  async function submitToFormSubmit(form, payload) {
    const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');
    const originalText = submitBtn ? submitBtn.textContent : '';
    const originalDisabled = submitBtn ? submitBtn.disabled : false;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Đang gửi...';
    }

    try {
      const res = await fetch(FORMSUBMIT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(Object.assign({
          _template: 'table',
          _captcha: 'false'
        }, payload))
      });

      if (!res.ok) return false;
      const data = await res.json().catch(function () { return null; });
      return !data || data.success === true || data.success === 'true';
    } catch (err) {
      return false;
    } finally {
      if (submitBtn) {
        submitBtn.disabled = originalDisabled;
        submitBtn.textContent = originalText;
      }
    }
  }

  /* ------------------------------------------------------------------------
     1. Mobile Navigation Toggle (All Pages)
     ------------------------------------------------------------------------ */
  const mobileToggle = document.querySelector('[data-mobile-toggle]');
  const navLinks = document.querySelector('[data-nav-links]');
  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', function () {
      const isOpen = navLinks.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. NovaWeb Homepage: FAQ, Package Select, Consultation Modal + Mailto
     ------------------------------------------------------------------------ */
  const faqItems = document.querySelectorAll('.faq-item');
  if (faqItems.length > 0) {
    faqItems.forEach(function (item) {
      const btn = item.querySelector('.faq-question');
      if (!btn) return;
      btn.addEventListener('click', function () {
        const isOpen = item.classList.contains('open');
        faqItems.forEach(function (other) {
          other.classList.remove('open');
        });
        if (!isOpen) {
          item.classList.add('open');
        }
      });
    });
  }

  const packageSelect = document.getElementById('nw-package');
  document.querySelectorAll('[data-select-package]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const pkg = btn.getAttribute('data-select-package');
      if (packageSelect && pkg) {
        packageSelect.value = pkg;
      }
      const formSection = document.getElementById('tu-van');
      if (formSection) {
        formSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  const consultForm = document.getElementById('nw-consult-form');
  const consultModal = document.getElementById('nw-modal');
  const modalSummary = document.getElementById('nw-modal-summary');
  const gmailBtn = document.getElementById('nw-gmail-btn');
  const closeModalBtns = document.querySelectorAll('[data-close-modal]');

  if (consultForm && consultModal) {
    consultForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const name = document.getElementById('nw-name').value.trim();
      const phone = document.getElementById('nw-phone').value.trim();
      const business = document.getElementById('nw-business').value.trim();
      const pkg = document.getElementById('nw-package').value;
      const note = document.getElementById('nw-note').value.trim();

      const mailSubject = '[NovaWeb] Yêu cầu tư vấn mới từ ' + name + ' (' + pkg + ')';
      const bodyLines = [
        'Chào NovaWeb Studio,',
        '',
        'Tôi muốn đăng ký tư vấn thiết kế Website & Tự động hóa đơn hàng trong 48h:',
        '- Họ và tên: ' + name,
        '- Số điện thoại / Zalo: ' + phone,
        '- Tên Shop / Ngành nghề: ' + business,
        '- Gói dịch vụ quan tâm: ' + pkg,
        '- Yêu cầu thêm: ' + (note || 'Tư vấn chi tiết theo mẫu demo'),
        '',
        'Mong nhận được phản hồi sớm!'
      ];

      const sentOk = await submitToFormSubmit(consultForm, {
        _subject: mailSubject,
        'Nguồn form': 'NovaWeb Studio - Trang chủ',
        'Họ và tên': name,
        'Số điện thoại / Zalo': phone,
        'Tên Shop / Ngành nghề': business,
        'Gói dịch vụ quan tâm': pkg,
        'Yêu cầu thêm': note || 'Không có'
      });

      if (modalSummary) {
        const statusHtml = sentOk
          ? '<div style="margin-top:8px; color:#059669; font-weight:600;">Đã gửi thông báo trực tiếp tới ' + TARGET_EMAIL + '.</div>'
          : '<div style="margin-top:8px; color:#b45309; font-weight:600;">Bạn có thể bấm nút bên dưới để gửi nhanh qua Gmail.</div>';

        modalSummary.innerHTML =
          '<div><strong>Khách hàng:</strong> ' + escapeHtml(name) + ' (' + escapeHtml(phone) + ')</div>' +
          '<div><strong>Ngành hàng / Shop:</strong> ' + escapeHtml(business) + '</div>' +
          '<div><strong>Gói quan tâm:</strong> ' + escapeHtml(pkg) + '</div>' +
          (note ? '<div><strong>Ghi chú:</strong> ' + escapeHtml(note) + '</div>' : '') +
          statusHtml;
      }

      if (gmailBtn) {
        gmailBtn.setAttribute('href', buildMailtoHref(mailSubject, bodyLines));
      }

      consultModal.classList.add('active');
      consultModal.setAttribute('aria-hidden', 'false');
    });

    closeModalBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        consultModal.classList.remove('active');
        consultModal.setAttribute('aria-hidden', 'true');
      });
    });

    consultModal.addEventListener('click', function (e) {
      if (e.target === consultModal) {
        consultModal.classList.remove('active');
        consultModal.setAttribute('aria-hidden', 'true');
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Demo 1: Lumiére Spa & Clinic (demo-spa.html)
     ------------------------------------------------------------------------ */
  const spaFilterBtns = document.querySelectorAll('[data-spa-filter]');
  const spaCards = document.querySelectorAll('[data-spa-category]');
  if (spaFilterBtns.length > 0 && spaCards.length > 0) {
    spaFilterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const cat = btn.getAttribute('data-spa-filter');
        spaFilterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');

        spaCards.forEach(function (card) {
          const cardCat = card.getAttribute('data-spa-category');
          card.style.display = (cat === 'all' || cat === cardCat) ? '' : 'none';
        });
      });
    });
  }

  const spaServiceSelect = document.getElementById('spa-service');
  document.querySelectorAll('[data-book-service]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const srv = btn.getAttribute('data-book-service');
      if (spaServiceSelect && srv) {
        spaServiceSelect.value = srv;
      }
      const target = document.getElementById('dat-lich');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  const spaForm = document.getElementById('spa-booking-form');
  const spaConfirm = document.getElementById('spa-confirm-banner');
  const spaConfirmText = document.getElementById('spa-confirm-text');
  if (spaForm && spaConfirm && spaConfirmText) {
    spaForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const brandName = document.body.getAttribute('data-brand-name') || 'Lumiére Spa & Clinic';
      const brandCode = document.body.getAttribute('data-brand-code') || 'LUM';
      const name = document.getElementById('spa-name').value.trim();
      const phone = document.getElementById('spa-phone').value.trim();
      const service = document.getElementById('spa-service').value;
      const date = document.getElementById('spa-date').value;
      const time = document.getElementById('spa-time').value;
      const code = brandCode + '-' + Math.floor(1000 + Math.random() * 9000);

      const mailSubject = '[' + brandName + '] Đặt lịch từ ' + name + ' (' + code + ')';
      const mailtoHref = buildMailtoHref(mailSubject, [
        'Đặt lịch ' + brandName + ':',
        '- Mã đặt lịch: ' + code,
        '- Khách hàng: ' + name,
        '- Số điện thoại: ' + phone,
        '- Dịch vụ: ' + service,
        '- Ngày hẹn: ' + date,
        '- Giờ hẹn: ' + time
      ]);

      const sentOk = await submitToFormSubmit(spaForm, {
        _subject: mailSubject,
        'Nguồn form': brandName,
        'Mã đặt lịch': code,
        'Họ và tên': name,
        'Số điện thoại': phone,
        'Dịch vụ': service,
        'Ngày hẹn': date,
        'Giờ hẹn': time
      });

      spaConfirmText.innerHTML =
        'Mã đặt lịch: <strong>' + code + '</strong><br>' +
        'Khách hàng: <strong>' + escapeHtml(name) + '</strong> (' + escapeHtml(phone) + ')<br>' +
        'Dịch vụ: <strong>' + escapeHtml(service) + '</strong> — Thời gian: <strong>' +
        escapeHtml(date) + ' lúc ' + escapeHtml(time) + '</strong>.<br>' +
        'Chuyên viên ' + escapeHtml(brandName) + ' sẽ nhắn Zalo xác nhận trước giờ hẹn 30 phút.' +
        buildMailtoFallbackHtml(mailtoHref, sentOk);

      spaConfirm.classList.add('active');
      spaForm.reset();
    });
  }

  /* ------------------------------------------------------------------------
     4. Demo 2: Phố Cà Phê & Bakery (demo-cafe.html)
     ------------------------------------------------------------------------ */
  const cafeFilterBtns = document.querySelectorAll('[data-cafe-filter]');
  const cafeItems = document.querySelectorAll('[data-cafe-category]');
  if (cafeFilterBtns.length > 0 && cafeItems.length > 0) {
    cafeFilterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const cat = btn.getAttribute('data-cafe-filter');
        cafeFilterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');

        cafeItems.forEach(function (item) {
          item.style.display = (cat === 'all' || item.getAttribute('data-cafe-category') === cat) ? '' : 'none';
        });
      });
    });
  }

  const cartContainer = document.getElementById('cafe-cart-items');
  const cartTotalEl = document.getElementById('cafe-cart-total');
  const cartCountEl = document.getElementById('cafe-cart-count');
  const cafeOrderForm = document.getElementById('cafe-order-form');
  const cafeConfirm = document.getElementById('cafe-confirm-banner');
  const cafeConfirmText = document.getElementById('cafe-confirm-text');

  if (cartContainer && cartTotalEl) {
    const defaultItemAttr = cartContainer.getAttribute('data-default-item');
    let cart = [];
    if (defaultItemAttr === 'none') {
      cart = [];
    } else if (cartContainer.hasAttribute('data-default-id')) {
      cart = [{
        id: cartContainer.getAttribute('data-default-id'),
        name: cartContainer.getAttribute('data-default-name') || 'Món nổi bật',
        price: parseInt(cartContainer.getAttribute('data-default-price'), 10) || 0,
        qty: 1
      }];
    } else {
      cart = [
        { id: 'c1', name: 'Bạc Xỉu Kem Muối', price: 45000, qty: 1 }
      ];
    }

    function renderCart() {
      if (cart.length === 0) {
        cartContainer.innerHTML = '<p style="color: var(--text-muted); font-size: 14px; text-align:center; padding: 16px 0;">Giỏ hàng đang trống. Hãy chọn món bên cạnh!</p>';
        cartTotalEl.textContent = '0đ';
        if (cartCountEl) cartCountEl.textContent = '0';
        return;
      }

      let total = 0;
      let count = 0;
      cartContainer.innerHTML = '';

      cart.forEach(function (item) {
        total += item.price * item.qty;
        count += item.qty;

        const row = document.createElement('div');
        row.className = 'cart-item';
        row.innerHTML =
          '<div>' +
            '<div style="font-weight:600;">' + escapeHtml(item.name) + '</div>' +
            '<div style="color:var(--text-muted); font-size:13px;">' + formatVND(item.price) + '</div>' +
          '</div>' +
          '<div class="qty-controls">' +
            '<button type="button" class="qty-btn" data-qty-dec="' + item.id + '" aria-label="Giảm">-</button>' +
            '<span style="min-width:18px; text-align:center; font-weight:600;">' + item.qty + '</span>' +
            '<button type="button" class="qty-btn" data-qty-inc="' + item.id + '" aria-label="Tăng">+</button>' +
          '</div>';
        cartContainer.appendChild(row);
      });

      cartTotalEl.textContent = formatVND(total);
      if (cartCountEl) cartCountEl.textContent = String(count);

      cartContainer.querySelectorAll('[data-qty-inc]').forEach(function (b) {
        b.addEventListener('click', function () {
          const id = b.getAttribute('data-qty-inc');
          const found = cart.find(function (i) { return i.id === id; });
          if (found) { found.qty += 1; renderCart(); }
        });
      });

      cartContainer.querySelectorAll('[data-qty-dec]').forEach(function (b) {
        b.addEventListener('click', function () {
          const id = b.getAttribute('data-qty-dec');
          const idx = cart.findIndex(function (i) { return i.id === id; });
          if (idx > -1) {
            cart[idx].qty -= 1;
            if (cart[idx].qty <= 0) cart.splice(idx, 1);
            renderCart();
          }
        });
      });
    }

    document.querySelectorAll('[data-add-cart]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-add-cart');
        const name = btn.getAttribute('data-item-name');
        const price = parseInt(btn.getAttribute('data-item-price'), 10) || 0;
        const existing = cart.find(function (i) { return i.id === id; });
        if (existing) {
          existing.qty += 1;
        } else {
          cart.push({ id: id, name: name, price: price, qty: 1 });
        }
        renderCart();
      });
    });

    renderCart();

    if (cafeOrderForm && cafeConfirm && cafeConfirmText) {
      cafeOrderForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const brandName = document.body.getAttribute('data-brand-name') || 'Phố Cà Phê & Bakery';
        const brandCode = document.body.getAttribute('data-brand-code') || 'PHO';
        const name = document.getElementById('cafe-name').value.trim();
        const phone = document.getElementById('cafe-phone').value.trim();
        const mode = document.getElementById('cafe-mode').value;
        const note = document.getElementById('cafe-note').value.trim();

        const total = cart.reduce(function (sum, i) { return sum + i.price * i.qty; }, 0);
        const itemsText = cart.length > 0
          ? cart.map(function (i) { return i.name + ' x' + i.qty; }).join(', ')
          : 'Chỉ đặt bàn trước';
        const code = brandCode + '-' + Math.floor(1000 + Math.random() * 9000);

        const mailSubject = '[' + brandName + '] Đơn hàng mới từ ' + name + ' (' + code + ')';
        const mailtoHref = buildMailtoHref(mailSubject, [
          'Đơn hàng ' + brandName + ':',
          '- Mã đơn: ' + code + ' (' + mode + ')',
          '- Khách hàng: ' + name,
          '- Số điện thoại: ' + phone,
          '- Chi tiết món: ' + itemsText,
          '- Tổng thanh toán: ' + formatVND(total),
          '- Ghi chú: ' + (note || 'Không có')
        ]);

        const sentOk = await submitToFormSubmit(cafeOrderForm, {
          _subject: mailSubject,
          'Nguồn form': brandName,
          'Mã đơn': code,
          'Hình thức': mode,
          'Khách hàng': name,
          'Số điện thoại': phone,
          'Chi tiết món': itemsText,
          'Tổng thanh toán': formatVND(total),
          'Ghi chú': note || 'Không có'
        });

        cafeConfirmText.innerHTML =
          'Mã đơn: <strong>' + code + '</strong> (' + escapeHtml(mode) + ')<br>' +
          'Khách hàng: <strong>' + escapeHtml(name) + '</strong> — ' + escapeHtml(phone) + '<br>' +
          'Chi tiết: <strong>' + escapeHtml(itemsText) + '</strong><br>' +
          'Tổng thanh toán: <strong>' + formatVND(total) + '</strong>' +
          (note ? '<br>Ghi chú: ' + escapeHtml(note) : '') +
          buildMailtoFallbackHtml(mailtoHref, sentOk);

        cafeConfirm.classList.add('active');
        cart = [];
        renderCart();
        cafeOrderForm.reset();
      });
    }
  }

  /* ------------------------------------------------------------------------
     5. Demo 3: An Cư Homes - Real Estate Filter & Inquiry (demo-bds.html)
     ------------------------------------------------------------------------ */
  const bdsArea = document.getElementById('bds-filter-area');
  const bdsType = document.getElementById('bds-filter-type');
  const bdsPrice = document.getElementById('bds-filter-price');
  const bdsReset = document.getElementById('bds-filter-reset');
  const bdsCards = document.querySelectorAll('[data-bds-card]');
  const bdsCount = document.getElementById('bds-result-count');
  const bdsEmpty = document.getElementById('bds-empty-state');

  function filterProperties() {
    if (!bdsCards.length) return;
    const areaVal = bdsArea ? bdsArea.value : 'all';
    const typeVal = bdsType ? bdsType.value : 'all';
    const priceVal = bdsPrice ? bdsPrice.value : 'all';

    let visible = 0;
    bdsCards.forEach(function (card) {
      const cArea = card.getAttribute('data-area');
      const cType = card.getAttribute('data-type');
      const cPrice = parseFloat(card.getAttribute('data-price')) || 0;

      const matchArea = (areaVal === 'all' || cArea === areaVal);
      const matchType = (typeVal === 'all' || cType === typeVal);
      let matchPrice = true;
      if (priceVal === 'under4') matchPrice = cPrice < 4;
      else if (priceVal === '4to8') matchPrice = cPrice >= 4 && cPrice <= 8;
      else if (priceVal === 'over8') matchPrice = cPrice > 8;

      if (matchArea && matchType && matchPrice) {
        card.style.display = '';
        visible += 1;
      } else {
        card.style.display = 'none';
      }
    });

    if (bdsCount) bdsCount.textContent = String(visible);
    if (bdsEmpty) bdsEmpty.style.display = visible === 0 ? 'block' : 'none';
  }

  if (bdsArea && bdsType && bdsPrice) {
    [bdsArea, bdsType, bdsPrice].forEach(function (sel) {
      sel.addEventListener('change', filterProperties);
    });
  }

  if (bdsReset) {
    bdsReset.addEventListener('click', function () {
      if (bdsArea) bdsArea.value = 'all';
      if (bdsType) bdsType.value = 'all';
      if (bdsPrice) bdsPrice.value = 'all';
      filterProperties();
    });
  }

  const bdsProjectInput = document.getElementById('bds-project');
  document.querySelectorAll('[data-select-property]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const prop = btn.getAttribute('data-select-property');
      if (bdsProjectInput && prop) {
        bdsProjectInput.value = prop;
      }
      const target = document.getElementById('dang-ky');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  const bdsForm = document.getElementById('bds-inquiry-form');
  const bdsConfirm = document.getElementById('bds-confirm-banner');
  const bdsConfirmText = document.getElementById('bds-confirm-text');
  if (bdsForm && bdsConfirm && bdsConfirmText) {
    bdsForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const name = document.getElementById('bds-name').value.trim();
      const phone = document.getElementById('bds-phone').value.trim();
      const project = document.getElementById('bds-project').value.trim() || 'Tất cả dự án phù hợp';
      const date = document.getElementById('bds-date').value;

      const mailSubject = '[Demo BĐS] Yêu cầu tư vấn từ ' + name;
      const mailtoHref = buildMailtoHref(mailSubject, [
        'Yêu cầu tư vấn An Cư Homes:',
        '- Khách hàng: ' + name,
        '- Số điện thoại: ' + phone,
        '- Sản phẩm quan tâm: ' + project,
        '- Lịch hẹn xem nhà dự kiến: ' + (date || 'Chưa chọn')
      ]);

      const sentOk = await submitToFormSubmit(bdsForm, {
        _subject: mailSubject,
        'Nguồn form': 'Demo An Cư Homes (BĐS)',
        'Họ và tên': name,
        'Số điện thoại': phone,
        'Sản phẩm quan tâm': project,
        'Lịch hẹn xem nhà': date || 'Chưa chọn'
      });

      bdsConfirmText.innerHTML =
        'Chuyên viên An Cư Homes đã tiếp nhận yêu cầu của <strong>' + escapeHtml(name) + '</strong> (' + escapeHtml(phone) + ').<br>' +
        'Sản phẩm quan tâm: <strong>' + escapeHtml(project) + '</strong><br>' +
        (date ? 'Lịch hẹn xem nhà dự kiến: <strong>' + escapeHtml(date) + '</strong>.<br>' : '') +
        'Bảng giá chi tiết PDF & mặt bằng căn hộ đang được gửi qua Zalo của bạn.' +
        buildMailtoFallbackHtml(mailtoHref, sentOk);

      bdsConfirm.classList.add('active');
      bdsForm.reset();
    });
  }

  /* ------------------------------------------------------------------------
     6. Digital Products Page (san-pham-so.html)
     ------------------------------------------------------------------------ */
  const dpProductSelect = document.getElementById('dp-product');
  document.querySelectorAll('[data-select-digital-product]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const prod = btn.getAttribute('data-select-digital-product');
      if (dpProductSelect && prod) {
        dpProductSelect.value = prod;
      }
      const target = document.getElementById('dat-mua');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  const dpForm = document.getElementById('dp-order-form');
  const dpModal = document.getElementById('dp-modal');
  const dpModalSummary = document.getElementById('dp-modal-summary');
  const dpGmailBtn = document.getElementById('dp-gmail-btn');
  const closeDpModalBtns = document.querySelectorAll('[data-close-dp-modal]');

  if (dpForm && dpModal) {
    dpForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const product = document.getElementById('dp-product').value;
      const name = document.getElementById('dp-name').value.trim();
      const email = document.getElementById('dp-email').value.trim();
      const phone = document.getElementById('dp-phone').value.trim();
      const note = document.getElementById('dp-note').value.trim();

      const mailSubject = '[NovaWeb Sản phẩm số] Đơn mua ' + product + ' - ' + name;
      const bodyLines = [
        'Chào NovaWeb Studio,',
        '',
        'Tôi muốn đặt mua Sản phẩm số:',
        '- Sản phẩm: ' + product,
        '- Họ và tên: ' + name,
        '- Email nhận file: ' + email,
        '- Số điện thoại / Zalo: ' + phone,
        '- Ghi chú / Ngành hàng: ' + (note || 'Không có'),
        '',
        'Vui lòng gửi hướng dẫn thanh toán và link tải file cho tôi nhé!'
      ];

      const sentOk = await submitToFormSubmit(dpForm, {
        _subject: mailSubject,
        'Nguồn form': 'NovaWeb Studio - Trang Sản phẩm số',
        'Sản phẩm đặt mua': product,
        'Họ và tên': name,
        'Email nhận file': email,
        'Số điện thoại / Zalo': phone,
        'Ghi chú': note || 'Không có'
      });

      if (dpModalSummary) {
        const statusHtml = sentOk
          ? '<div style="margin-top:8px; color:#059669; font-weight:600;">Đơn đặt mua đã được gửi trực tiếp tới ' + TARGET_EMAIL + '.</div>'
          : '<div style="margin-top:8px; color:#b45309; font-weight:600;">Bạn có thể bấm nút bên dưới để gửi nhanh xác nhận qua Gmail.</div>';

        dpModalSummary.innerHTML =
          '<div><strong>Sản phẩm:</strong> ' + escapeHtml(product) + '</div>' +
          '<div><strong>Khách hàng:</strong> ' + escapeHtml(name) + ' (' + escapeHtml(phone) + ')</div>' +
          '<div><strong>Email nhận file:</strong> ' + escapeHtml(email) + '</div>' +
          (note ? '<div><strong>Ghi chú:</strong> ' + escapeHtml(note) + '</div>' : '') +
          statusHtml;
      }

      if (dpGmailBtn) {
        dpGmailBtn.setAttribute('href', buildMailtoHref(mailSubject, bodyLines));
      }

      dpModal.classList.add('active');
      dpModal.setAttribute('aria-hidden', 'false');
      dpForm.reset();
    });

    closeDpModalBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        dpModal.classList.remove('active');
        dpModal.setAttribute('aria-hidden', 'true');
      });
    });

    dpModal.addEventListener('click', function (e) {
      if (e.target === dpModal) {
        dpModal.classList.remove('active');
        dpModal.setAttribute('aria-hidden', 'true');
      }
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
})();
