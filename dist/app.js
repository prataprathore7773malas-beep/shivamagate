// Shivam Crystal Agate — cart, WhatsApp checkout, product gallery, filters
(function () {
  'use strict';

  var WA_NUMBER = '919712377693';
  var STORE_KEY = 'sca_cart_v1';

  // ---------- cart state ----------
  function readCart() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function writeCart(items) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(items));
    } catch (e) {}
  }

  var cart = readCart();

  function inr(n) {
    return '₹' + Number(n || 0).toLocaleString('en-IN');
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ---------- product lookup ----------
  var productMap = null;
  function loadProducts() {
    if (productMap) return Promise.resolve(productMap);
    return fetch('/products.json')
      .then(function (r) { return r.json(); })
      .then(function (list) {
        productMap = {};
        list.forEach(function (p) { productMap[p.id] = p; });
        return productMap;
      })
      .catch(function () { productMap = {}; return productMap; });
  }

  // ---------- ui: count, toast ----------
  function updateCount() {
    var el = document.getElementById('cartCount');
    if (!el) return;
    var n = cart.reduce(function (s, l) { return s + l.qty; }, 0);
    el.textContent = n > 99 ? '99+' : String(n);
    el.dataset.zero = n === 0 ? '1' : '0';
  }

  var toastTimer;
  function toast(msg) {
    var el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-on'); }, 2200);
  }

  // ---------- cart drawer ----------
  function buildDrawer() {
    if (document.getElementById('cartDrawer')) return;
    var overlay = document.createElement('div');
    overlay.className = 'cart-overlay';
    overlay.id = 'cartOverlay';

    var drawer = document.createElement('aside');
    drawer.className = 'cart-drawer';
    drawer.id = 'cartDrawer';
    drawer.setAttribute('aria-label', 'Shopping cart');
    drawer.innerHTML =
      '<div class="cart-head">' +
        '<h2>Your cart</h2>' +
        '<button class="icon-btn" id="cartClose" aria-label="Close cart">' +
          '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
        '</button>' +
      '</div>' +
      '<div class="cart-items" id="cartItems"></div>' +
      '<div class="cart-foot" id="cartFoot"></div>';

    document.body.appendChild(overlay);
    document.body.appendChild(drawer);

    overlay.addEventListener('click', closeCart);
    drawer.querySelector('#cartClose').addEventListener('click', closeCart);

    drawer.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-cart-act]');
      if (!btn) return;
      var id = btn.getAttribute('data-id');
      var act = btn.getAttribute('data-cart-act');
      if (act === 'inc') changeQty(id, 1);
      else if (act === 'dec') changeQty(id, -1);
      else if (act === 'rm') removeLine(id);
    });
  }

  function openCart() {
    buildDrawer();
    renderCart();
    document.getElementById('cartOverlay').classList.add('is-open');
    document.getElementById('cartDrawer').classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    var o = document.getElementById('cartOverlay');
    var d = document.getElementById('cartDrawer');
    if (o) o.classList.remove('is-open');
    if (d) d.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  function renderCart() {
    var itemsEl = document.getElementById('cartItems');
    var footEl = document.getElementById('cartFoot');
    if (!itemsEl) return;

    if (!cart.length) {
      itemsEl.innerHTML = '<p class="cart-empty">Your cart is empty.<br>Add a few pieces and send them to us on WhatsApp.</p>';
      footEl.innerHTML = '';
      return;
    }

    loadProducts().then(function (map) {
      var total = 0;
      var html = cart.map(function (line) {
        var p = map[line.id] || { name: 'Item', price: '', priceValue: 0, image: '', unit: '' };
        var amt = (p.priceValue || 0) * line.qty;
        total += amt;
        return (
          '<div class="cart-line">' +
            (p.image ? '<img src="' + esc(p.image) + '" alt="" loading="lazy">' : '<div></div>') +
            '<div>' +
              '<h3>' + esc(p.name) + '</h3>' +
              '<div class="meta">' + esc(p.price) + ' / ' + esc(p.unit) + '</div>' +
              '<div class="qty-sm">' +
                '<button data-cart-act="dec" data-id="' + esc(line.id) + '" aria-label="Decrease">−</button>' +
                '<span>' + line.qty + '</span>' +
                '<button data-cart-act="inc" data-id="' + esc(line.id) + '" aria-label="Increase">+</button>' +
              '</div>' +
              '<button class="rm" data-cart-act="rm" data-id="' + esc(line.id) + '">Remove</button>' +
            '</div>' +
            '<div class="amt">' + inr(amt) + '</div>' +
          '</div>'
        );
      }).join('');

      itemsEl.innerHTML = html;
      footEl.innerHTML =
        '<div class="cart-total"><span>Estimated total</span><span>' + inr(total) + '</span></div>' +
        '<p class="cart-note">Indicative only — final price and shipping are confirmed on WhatsApp.</p>' +
        '<a class="btn wa-btn" href="' + waLink(map) + '" target="_blank" rel="noopener">' +
          waIcon() + 'Send cart on WhatsApp' +
        '</a>';
    });
  }

  function waIcon() {
    return '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.87 9.87 0 004.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0012.04 2zm0 18.15h-.01a8.2 8.2 0 01-4.18-1.15l-.3-.18-3.11.82.83-3.04-.2-.31a8.17 8.17 0 01-1.25-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 012.41 5.83c0 4.54-3.7 8.23-8.25 8.23zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.11-.22-.17-.47-.29z"/></svg>';
  }

  function waLink(map) {
    var lines = ['Hello Shivam Crystal Agate, I would like to order:', ''];
    var total = 0;
    cart.forEach(function (line, i) {
      var p = map[line.id] || { name: 'Item', priceValue: 0, unit: '' };
      var amt = (p.priceValue || 0) * line.qty;
      total += amt;
      lines.push(
        (i + 1) + '. ' + p.name +
        ' — qty ' + line.qty +
        ' × ' + inr(p.priceValue) + (p.unit ? '/' + p.unit : '') +
        ' = ' + inr(amt)
      );
    });
    lines.push('', 'Estimated total: ' + inr(total), '', 'Please confirm availability, final price and shipping to my pin code.');
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  function addToCart(id, qty) {
    var line = cart.find(function (l) { return l.id === id; });
    if (line) line.qty += qty;
    else cart.push({ id: id, qty: qty });
    writeCart(cart);
    updateCount();
    loadProducts().then(function (map) {
      toast((map[id] ? map[id].name : 'Item') + ' added to cart');
    });
    if (document.getElementById('cartDrawer').classList.contains('is-open')) renderCart();
  }

  function changeQty(id, delta) {
    var line = cart.find(function (l) { return l.id === id; });
    if (!line) return;
    line.qty += delta;
    if (line.qty <= 0) cart = cart.filter(function (l) { return l.id !== id; });
    writeCart(cart);
    updateCount();
    renderCart();
  }

  function removeLine(id) {
    cart = cart.filter(function (l) { return l.id !== id; });
    writeCart(cart);
    updateCount();
    renderCart();
  }

  // ---------- global clicks ----------
  document.addEventListener('click', function (e) {
    var addBtn = e.target.closest('[data-add]');
    if (addBtn) {
      e.preventDefault();
      var qty = 1;
      var inputId = addBtn.getAttribute('data-qty-input');
      if (inputId) {
        var input = document.getElementById(inputId);
        qty = Math.max(1, parseInt(input && input.value, 10) || 1);
      }
      addToCart(addBtn.getAttribute('data-add'), qty);
      return;
    }

    if (e.target.closest('#cartBtn')) {
      e.preventDefault();
      openCart();
      return;
    }

    var qtyBtn = e.target.closest('[data-qty]');
    if (qtyBtn) {
      var inp = document.getElementById('qty');
      if (inp) {
        var v = (parseInt(inp.value, 10) || 1) + parseInt(qtyBtn.getAttribute('data-qty'), 10);
        inp.value = Math.max(1, v);
      }
      return;
    }

    var thumb = e.target.closest('.thumb');
    if (thumb) {
      var main = document.getElementById('pdpImg');
      if (main) main.src = thumb.getAttribute('data-img');
      document.querySelectorAll('.thumb').forEach(function (t) { t.classList.remove('is-on'); });
      thumb.classList.add('is-on');
      return;
    }

    var chip = e.target.closest('#filters .chip');
    if (chip) {
      var cat = chip.getAttribute('data-cat');
      document.querySelectorAll('#filters .chip').forEach(function (c) { c.classList.remove('is-on'); });
      chip.classList.add('is-on');
      document.querySelectorAll('#shopGrid .grid-item').forEach(function (item) {
        item.hidden = cat !== 'all' && item.getAttribute('data-cat') !== cat;
      });
      return;
    }

    var navToggle = e.target.closest('#navToggle');
    if (navToggle) {
      var nav = document.getElementById('nav');
      var open = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      return;
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeCart();
  });

  // deep link from shop filters: /shop.html?cat=hand-bracelet
  document.addEventListener('DOMContentLoaded', function () {
    updateCount();
    var params = new URLSearchParams(location.search);
    var cat = params.get('cat');
    if (cat && document.getElementById('filters')) {
      var chip = document.querySelector('#filters .chip[data-cat="' + cat + '"]');
      if (chip) chip.click();
    }
  });
})();
