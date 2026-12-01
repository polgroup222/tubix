(function () {
  var C = window.TUBIX || {};

  // Phone & Telegram from config
  document.querySelectorAll('[data-phone-link]').forEach(function (a) { if (C.phoneTel) a.href = 'tel:' + C.phoneTel; });
  document.querySelectorAll('[data-phone-text]').forEach(function (el) { if (C.phoneText) el.textContent = C.phoneText; });
  document.querySelectorAll('[data-tg-link]').forEach(function (a) { if (C.telegram) a.href = C.telegram; a.target = '_blank'; a.rel = 'noopener'; });
  document.getElementById('year').textContent = new Date().getFullYear();

  // Товари: тюбінг + польська камера (комплект). Ціни за розмірами змінюйте тут.
  var PRICES = { 100: 1850, 120: 2100 };
  var products = [
    { name: 'Веб-неон', desc: 'Темний фон, кольорові «павутинки»', imgs: ['img/p/web-1.jpg', 'img/p/web-2.jpg'] },
    { name: 'Соцмережі рожевий', desc: 'Яскравий рожевий принт для дівчат', imgs: ['img/p/pink-1.jpg', 'img/p/pink-2.jpg'] },
    { name: 'Соцмережі чорний', desc: 'Чорний принт зі значками', imgs: ['img/p/black-1.jpg', 'img/p/black-2.jpg'] },
    { name: 'Нео-промені', desc: 'Темний тюбінг з кольоровими променями', imgs: ['img/p/rays-1.jpg', 'img/p/rays-2.jpg'] },
    { name: 'Соти', desc: 'Сині соти на чорному', imgs: ['img/p/hex-1.jpg'] },
    { name: 'Гейм-космос', desc: 'Синій космос з ігровими героями', imgs: ['img/p/game-1.jpg'] },
    { name: 'Графіті', desc: 'Яскраві мазки фарби', imgs: ['img/p/paint-1.jpg'] }
  ];
  var sel = products.map(function () { return 100; });
  var fmt = function (n) { return n.toLocaleString('uk-UA').replace(/\s/g, ' ') + ' ₴'; };
  document.getElementById('products').innerHTML = products.map(function (p, i) {
    return '<article class="prod" data-i="' + i + '">' +
      '<div class="prod-img"><img src="' + p.imgs[0] + '" alt="Тюбінг ' + p.name + '">' +
      '<i class="badge badge-size" data-size>100 см</i></div>' +
      (p.imgs.length > 1 ? '<div class="thumbs">' + p.imgs.map(function (u, k) { return '<button type="button" data-th="' + k + '" class="' + (k ? '' : 'on') + '"><img src="' + u + '" alt=""></button>'; }).join('') + '</div>' : '') +
      '<div class="prod-body"><h3>Тюбінг «' + p.name + '»</h3><p class="load">' + p.desc + '<br>Комплект: чохол + якісна камера (Польща)</p>' +
      '<div class="size-pick">' + [100, 120].map(function (z) { return '<button type="button" data-sz="' + z + '" class="' + (z === 100 ? 'on' : '') + '">' + z + ' см</button>'; }).join('') + '</div>' +
      '<div class="price"><b data-price>' + fmt(PRICES[100]) + '</b></div>' +
      '<button class="btn btn-orange btn-block" data-buy="' + i + '">Купити</button></div></article>';
  }).join('');

  document.getElementById('products').addEventListener('click', function (e) {
    var card = e.target.closest('.prod'); if (!card) return;
    var i = +card.dataset.i;
    var sz = e.target.closest('[data-sz]');
    if (sz) {
      sel[i] = +sz.dataset.sz;
      card.querySelectorAll('[data-sz]').forEach(function (b) { b.classList.toggle('on', b === sz); });
      card.querySelector('[data-price]').textContent = fmt(PRICES[sel[i]]);
      card.querySelector('[data-size]').textContent = sel[i] + ' см';
    }
    var th = e.target.closest('[data-th]');
    if (th) {
      card.querySelector('.prod-img img').src = products[i].imgs[+th.dataset.th];
      card.querySelectorAll('[data-th]').forEach(function (b) { b.classList.toggle('on', b === th); });
    }
  });

  var chosen = '', qty = 1;
  function setQty(n) {
    qty = Math.max(1, Math.min(99, n));
    document.querySelectorAll('[data-qty] output').forEach(function (o) { o.textContent = qty; });
  }
  document.addEventListener('click', function (e) {
    var q = e.target.closest('[data-q]');
    if (q) setQty(qty + (+q.dataset.q));
  });
  var modal = document.getElementById('modal');
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-buy]');
    if (!b) return;
    var p = products[+b.dataset.buy];
    chosen = 'Тюбінг «' + p.name + '», ' + sel[+b.dataset.buy] + ' см — ' + fmt(PRICES[sel[+b.dataset.buy]]);
    setQty(1);
    document.getElementById('m-title').textContent = 'Тюбінг «' + p.name + '», ' + sel[+b.dataset.buy] + ' см';
    modal.hidden = false;
  });
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  window.closeModal = function () { modal.hidden = true; };
  window.toForm = function () {
    closeModal();
    document.getElementById('f-product').value = chosen;
    var pk = document.getElementById('picked');
    pk.textContent = 'Обраний товар: ' + chosen; pk.hidden = false;
    document.getElementById('order').scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(function () { document.getElementById('f-phone').focus(); }, 500);
  };

  // Close mobile menu on link click
  document.querySelectorAll('#nav a').forEach(function (a) { a.addEventListener('click', function () { document.getElementById('nav').classList.remove('open'); }); });

  // Form
  var form = document.getElementById('order');
  var msg = document.getElementById('form-msg');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var fd = new FormData(form);
    var phone = (fd.get('Телефон') || '').replace(/[^\d+]/g, '');
    var name = (fd.get("Ім'я") || '').trim();
    var email = (fd.get('Пошта') || '').trim();
    msg.className = 'form-msg';
    if (phone.replace(/\D/g, '').length < 10) { msg.textContent = 'Вкажіть, будь ласка, номер телефону.'; msg.classList.add('err'); return; }
    if (!name) { msg.textContent = "Вкажіть, будь ласка, ім'я."; msg.classList.add('err'); return; }
    if (email && !/^\S+@\S+\.\S+$/.test(email)) { msg.textContent = 'Перевірте адресу пошти.'; msg.classList.add('err'); return; }
    if (fd.get('_honey')) return;

    if (!C.orderUrl) {
      msg.innerHTML = 'Форма ще не підключена. Зателефонуйте нам: <a href="tel:' + C.phoneTel + '">' + C.phoneText + '</a>';
      msg.classList.add('err'); return;
    }
    var btn = form.querySelector('button[type=submit]');
    btn.disabled = true; btn.textContent = 'Надсилаємо…';
    fetch(C.orderUrl.replace(/\/$/, '') + '/order', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: fd.get('Телефон'), email: email, name: name, product: fd.get('Товар') || '', qty: qty, website: fd.get('_honey') || '' })
    }).then(function (r) { return r.json(); }).then(function (r) {
      if (!r.ok) throw new Error(r.error);
      form.reset(); setQty(1); chosen = ''; document.getElementById('picked').hidden = true;
      msg.textContent = 'Дякуємо! Заявку прийнято, ми скоро передзвонимо.'; msg.classList.add('ok');
    }).catch(function () {
      msg.innerHTML = 'Не вдалося надіслати. Зателефонуйте нам: <a href="tel:' + C.phoneTel + '">' + C.phoneText + '</a>'; msg.classList.add('err');
    }).finally(function () { btn.disabled = false; btn.textContent = 'Надіслати заявку'; });
  });
})();
