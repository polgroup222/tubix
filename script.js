(function () {
  var C = window.TUBIX || {};

  // Phone & Telegram from config
  document.querySelectorAll('[data-phone-link]').forEach(function (a) { if (C.phoneTel) a.href = 'tel:' + C.phoneTel; });
  document.querySelectorAll('[data-phone-text]').forEach(function (el) { if (C.phoneText) el.textContent = C.phoneText; });
  document.querySelectorAll('[data-tg-link]').forEach(function (a) { if (C.telegram) a.href = C.telegram; a.target = '_blank'; a.rel = 'noopener'; });
  document.getElementById('year').textContent = new Date().getFullYear();

  // Products (edit names, prices, images here)
  var products = [
    { name: 'Тюбінг TUBIX Classic', size: '100 см', sale: true, load: 120, colors: ['#e53935', '#2ea8e0', '#22a35a', '#ffc21f', '#e84a8a'], price: 1650, old: 1990, img: 'img/tube-red.svg' },
    { name: 'Тюбінг TUBIX Pro', size: '120 см', sale: true, load: 150, colors: ['#2ea8e0', '#ff7a1a', '#222', '#e53935'], price: 1690, old: 1990, img: 'img/tube-blue.svg' },
    { name: 'Тюбінг TUBIX Junior', size: '70 см', sale: true, load: 40, colors: ['#22a35a', '#2ea8e0', '#e84a8a'], price: 690, old: 850, img: 'img/tube-green.svg' },
    { name: 'Санки TUBIX Glide', size: '80 см', sale: true, load: 70, colors: ['#1d3fa8', '#e53935'], price: 650, old: 790, img: 'img/sled-blue.svg' },
    { name: 'Тюбінг TUBIX Kids', size: '80 см', sale: true, load: 60, colors: ['#e84a8a', '#ffc21f', '#22a35a', '#2ea8e0'], price: 790, old: 990, img: 'img/tube-pink.svg' },
    { name: 'Санки TUBIX Slide', size: '90 см', sale: true, load: 80, colors: ['#e53935', '#2ea8e0', '#22a35a'], price: 590, old: 750, img: 'img/sled-red.svg' }
  ];
  var fmt = function (n) { return n.toLocaleString('uk-UA').replace(/\s/g, ' ') + ' ₴'; };
  document.getElementById('products').innerHTML = products.map(function (p, i) {
    return '<article class="prod">' +
      '<div class="prod-img"><img src="' + p.img + '" alt="' + p.name + '">' +
      '<i class="badge badge-size">' + p.size + '</i>' + (p.sale ? '<i class="badge badge-sale">Акція</i>' : '') + '</div>' +
      '<div class="prod-body"><h3>' + p.name + '</h3><p class="load">Макс. навантаження: ' + p.load + ' кг</p>' +
      '<div class="dots">' + p.colors.map(function (c) { return '<span style="background:' + c + '"></span>'; }).join('') + '</div>' +
      '<div class="price"><b>' + fmt(p.price) + '</b>' + (p.old ? '<s>' + fmt(p.old) + '</s>' : '') + '</div>' +
      '<button class="btn btn-orange btn-block" data-buy="' + i + '">Купити</button></div></article>';
  }).join('');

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
    chosen = p.name + ' (' + p.size + ') — ' + fmt(p.price);
    setQty(1);
    document.getElementById('m-title').textContent = p.name;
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
