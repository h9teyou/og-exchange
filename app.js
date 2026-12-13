(function () {
  "use strict";

  var SLIDES = [
    {
      id: "jordan-black",
      img: "assets/shoes/jordan-black.webp",
      word: "JORDAN",
      name: "Jordan 1 Low",
      colorway: "Inside Out — Black",
      shop: "Купить пару",
      desc:
        "Легендарный низкий силуэт из фактурной кожи с «вывернутой» многослойной конструкцией и винтажной подошвой."
    },
    {
      id: "cloudsolo-sand",
      img: "assets/shoes/cloudsolo-sand-burgundy.webp",
      word: "SOLO",
      name: "Cloudsolo",
      colorway: "Sand Burgundy",
      shop: "Купить пару",
      desc:
        "Скульптурный раннер LOEWE × On из песочно-бордового меша с амортизирующей подошвой CloudTec."
    },
    {
      id: "cloudventure-black",
      img: "assets/shoes/cloudventure-black.webp",
      word: "CLOUD",
      name: "Cloudventure",
      colorway: "Black",
      shop: "Купить пару",
      desc:
        "Трейловый раннер в техническом меше с цепким протектором Missiongrip и скоростными шипами."
    },
    {
      id: "jordan-obsidian",
      img: "assets/shoes/jordan-obsidian.webp",
      word: "JORDAN",
      name: "Jordan 1 Low",
      colorway: "Inside Out — Obsidian",
      shop: "Купить пару",
      desc:
        "Легендарный низкий силуэт из фактурной кожи с «вывернутой» многослойной конструкцией и винтажной подошвой."
    },
    {
      id: "cloudventure-waterproof",
      img: "assets/shoes/cloudventure-waterproof-black.webp",
      word: "CLOUD",
      name: "Cloudventure WP",
      colorway: "Black",
      shop: "Купить пару",
      desc:
        "Водонепроницаемый трейловый раннер в герметичном техническом меше с цепким протектором и скоростными шипами."
    }
  ];

  var PRICE = 4500;
  var SIZES = [36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46];
  var DEFAULT_SIZE = 42;
  var MAX_QTY = 9;
  var CART_KEY = "og-cart";

  var PLAY_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"></path></svg>';
  var PAUSE_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="14" y="4" width="4" height="16" rx="1"></rect><rect x="6" y="4" width="4" height="16" rx="1"></rect></svg>';

  var card = document.getElementById("card");
  var stage = document.querySelector(".stage");
  var wordStack = document.getElementById("wordStack");
  var heroTitle = document.getElementById("heroTitle");
  var qvThumb = document.getElementById("qvThumb");
  var qvName = document.getElementById("qvName");
  var qvColor = document.getElementById("qvColor");
  var qvHeart = document.getElementById("qvHeart");
  var counter = document.getElementById("counter");
  var playBtn = document.getElementById("playBtn");
  var prevBtn = document.getElementById("prevBtn");
  var nextBtn = document.getElementById("nextBtn");
  var shopLabel = document.getElementById("shopLabel");
  var shopBtn = document.getElementById("shopBtn");
  var qvAdd = document.getElementById("qvAdd");
  var footerDesc = document.getElementById("footerDesc");
  var rulerTicks = document.getElementById("rulerTicks");
  var rulerLabels = document.getElementById("rulerLabels");
  var ring = document.getElementById("ring");
  var bagBtn = document.getElementById("bagBtn");
  var cartBadge = document.getElementById("cartBadge");
  var catalog = document.getElementById("catalog");
  var cartList = document.getElementById("cartList");
  var cartEmpty = document.getElementById("cartEmpty");
  var cartCount = document.getElementById("cartCount");
  var cartTotal = document.getElementById("cartTotal");
  var cartCard = document.getElementById("cartCard");
  var checkoutForm = document.getElementById("checkoutForm");
  var checkoutSubmit = document.getElementById("checkoutSubmit");
  var orderSuccess = document.getElementById("orderSuccess");
  var orderNumber = document.getElementById("orderNumber");
  var newOrderBtn = document.getElementById("newOrderBtn");
  var toast = document.getElementById("toast");
  var themeButtons = Array.prototype.slice.call(
    document.querySelectorAll(".theme-toggle")
  );

  var SVG_NS = "http://www.w3.org/2000/svg";
  var RING_CX = 800;
  var RING_CY = 1260;
  var RING_START = 206;
  var RING_SWEEP = 128;
  var ADVANCE_MS = 6000;

  var current = 0;
  var playing = true;
  var advanceTimer = null;
  var descTimer = null;
  var ringElapsed = 0;
  var lastFrame = 0;
  var marker = null;

  /* ------------------------------------------------------------ ring */

  function polar(angleDeg, radius) {
    var a = (angleDeg * Math.PI) / 180;
    return {
      x: RING_CX + Math.cos(a) * radius,
      y: RING_CY + Math.sin(a) * radius
    };
  }

  function lineAt(angle, r1, r2) {
    var p1 = polar(angle, r1);
    var p2 = polar(angle, r2);
    var line = document.createElementNS(SVG_NS, "line");
    line.setAttribute("x1", p1.x.toFixed(2));
    line.setAttribute("y1", p1.y.toFixed(2));
    line.setAttribute("x2", p2.x.toFixed(2));
    line.setAttribute("y2", p2.y.toFixed(2));
    return line;
  }

  function buildRing() {
    var frag = document.createDocumentFragment();
    for (var i = 0; i < 65; i++) {
      var angle = RING_START + i * 2;
      var major = i % 5 === 0;
      var line = lineAt(angle, 1010, major ? 1038 : 1030);
      line.setAttribute("class", "tick" + (major ? " major" : ""));
      frag.appendChild(line);
    }
    marker = lineAt(RING_START, 1004, 1044);
    marker.setAttribute("class", "marker");
    frag.appendChild(marker);
    ring.appendChild(frag);
  }

  function setMarker(angle) {
    if (!marker) return;
    var p1 = polar(angle, 1004);
    var p2 = polar(angle, 1044);
    marker.setAttribute("x1", p1.x.toFixed(2));
    marker.setAttribute("y1", p1.y.toFixed(2));
    marker.setAttribute("x2", p2.x.toFixed(2));
    marker.setAttribute("y2", p2.y.toFixed(2));
  }

  function ringFrame(ts) {
    if (!lastFrame) lastFrame = ts;
    var dt = Math.min(120, ts - lastFrame);
    lastFrame = ts;
    if (playing) ringElapsed += dt;
    var angle =
      RING_START + ((ringElapsed % ADVANCE_MS) / ADVANCE_MS) * RING_SWEEP;
    setMarker(angle);
    requestAnimationFrame(ringFrame);
  }

  /* ----------------------------------------------------------- ruler */

  function buildRuler() {
    var i;
    var tickFrag = document.createDocumentFragment();
    for (i = 0; i <= 28; i++) {
      var tick = document.createElement("span");
      tick.style.left = (i / 28) * 100 + "%";
      tick.className = i % 5 === 0 ? "major" : "minor";
      tickFrag.appendChild(tick);
    }
    rulerTicks.appendChild(tickFrag);

    var labelFrag = document.createDocumentFragment();
    for (i = 0; i <= 25; i += 5) {
      var label = document.createElement("span");
      label.style.left = (i / 28) * 100 + "%";
      label.textContent = String(i);
      labelFrag.appendChild(label);
    }
    rulerLabels.appendChild(labelFrag);
  }

  /* ------------------------------------------------------------ word */

  var measurer = document.createElement("div");
  measurer.className = "word-measure";
  measurer.setAttribute("aria-hidden", "true");
  document.body.appendChild(measurer);

  function wordBaseSize() {
    return Math.min(window.innerWidth * 0.186, 24 * 16);
  }

  function measureWord(word, fontSize) {
    measurer.style.fontSize = fontSize + "px";
    measurer.textContent = word;
    return measurer.getBoundingClientRect().width;
  }

  function fitFontSize(word) {
    var base = wordBaseSize();
    if (!stage) return base;
    var target = stage.clientWidth * 0.92;
    var width = measureWord(word, base);
    if (!width) return base;
    if (width <= target) return base;
    return Math.max(base * 0.3, (base * target) / width);
  }

  function buildWordLayer(word) {
    var layer = document.createElement("div");
    layer.className = "word";
    layer.dataset.word = word;
    layer.style.fontSize = fitFontSize(word) + "px";
    for (var i = 0; i < word.length; i++) {
      var span = document.createElement("span");
      span.textContent = word.charAt(i);
      layer.appendChild(span);
    }
    return layer;
  }

  function showWord(word) {
    var oldLayers = Array.prototype.slice.call(
      wordStack.querySelectorAll(".word")
    );
    oldLayers.forEach(function (layer) {
      var spans = Array.prototype.slice.call(layer.children);
      spans.forEach(function (span, i) {
        span.style.transition =
          "transform .35s cubic-bezier(.4,0,1,1) " +
          i * 16 +
          "ms, opacity .35s cubic-bezier(.4,0,1,1) " +
          i * 16 +
          "ms, filter .35s cubic-bezier(.4,0,1,1) " +
          i * 16 +
          "ms";
        span.style.opacity = "0";
        span.style.filter = "blur(12px)";
        span.style.transform = "translateY(-25%)";
      });
      window.setTimeout(function () {
        if (layer.parentNode) layer.parentNode.removeChild(layer);
      }, 680);
    });

    var layer = buildWordLayer(word);
    wordStack.appendChild(layer);
    var spans = Array.prototype.slice.call(layer.children);
    spans.forEach(function (span) {
      span.style.transition = "none";
      span.style.opacity = "0";
      span.style.filter = "blur(10px)";
      span.style.transform = "translateY(35%)";
    });

    void layer.offsetWidth;

    window.requestAnimationFrame(function () {
      spans.forEach(function (span, i) {
        span.style.transition =
          "transform .72s cubic-bezier(.16,1,.3,1) " +
          i * 60 +
          "ms, opacity .5s cubic-bezier(.4,0,.2,1) " +
          i * 60 +
          "ms, filter .5s cubic-bezier(.4,0,.2,1) " +
          i * 60 +
          "ms";
        span.style.opacity = "1";
        span.style.filter = "blur(0px)";
        span.style.transform = "translateY(0%)";
      });
    });
  }

  function refitWords() {
    var layers = wordStack.querySelectorAll(".word");
    for (var i = 0; i < layers.length; i++) {
      var layer = layers[i];
      var word = layer.dataset.word;
      if (!word) continue;
      layer.style.fontSize = fitFontSize(word) + "px";
    }
  }

  /* Vertical placement: tuck the oversized word behind the shoe so the
     sneaker overlaps roughly the lower 40% of the letters, while keeping
     the visible top part clear of the header. */

  var TALLEST_SHOE = 729 / 1496; /* h/w of the tallest source image */
  var WORD_OVERLAP = 0.4; /* share of the letter height hidden by the shoe */
  var wordShift = 0;
  var fontMetrics = null;

  function readFontMetrics() {
    if (fontMetrics) return fontMetrics;
    var metrics = { baseline: 0.8304, cap: 0.15855 };
    try {
      var ctx = document.createElement("canvas").getContext("2d");
      ctx.font = '600 1000px "Bricolage Grotesque", ui-sans-serif, sans-serif';
      var m = ctx.measureText("H");
      if (m.fontBoundingBoxAscent && m.fontBoundingBoxDescent) {
        var half =
          (1000 - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2;
        metrics.baseline = (half + m.fontBoundingBoxAscent) / 1000;
        metrics.cap =
          (half + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent) / 1000;
      }
    } catch (error) {
      /* keep the measured fallbacks */
    }
    fontMetrics = metrics;
    return metrics;
  }

  function positionWord() {
    if (!stage || !card || !wordStack) return;
    var layer = wordStack.querySelector(".word");
    if (!layer) return;

    var F = parseFloat(window.getComputedStyle(layer).fontSize);
    var layerRect = layer.getBoundingClientRect();
    var cardRect = card.getBoundingClientRect();
    if (!F || !layerRect.height || !cardRect.width) return;

    var pad = parseFloat(window.getComputedStyle(layer).paddingBottom) || 0;
    var naturalTop =
      layerRect.top - wordShift + (layerRect.height - pad - F) / 2;

    var m = readFontMetrics();
    var header = document.querySelector(".site-header");
    var headerBottom = header ? header.getBoundingClientRect().bottom : 0;
    var shoeTop = cardRect.bottom - cardRect.width * TALLEST_SHOE;
    var capHeight = F * (m.baseline - m.cap);
    var baseline = shoeTop + capHeight * WORD_OVERLAP;
    var limit = headerBottom + 24 + capHeight;
    if (baseline < limit) baseline = limit;

    wordShift = baseline - F * m.baseline - naturalTop;
    wordStack.style.setProperty("--word-shift", wordShift.toFixed(2) + "px");
  }

  /* ------------------------------------------------------------ shoes */

  var shadowEl = document.querySelector(".shoe-shadow");
  var floatPeriod = 6000;
  var floatStart = 0;
  var lastFloatY = 0;
  var reducedMotion = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;

  function applyFloat(y) {
    lastFloatY = y;
    var floats = document.querySelectorAll(".shoe-float");
    for (var i = 0; i < floats.length; i++) {
      floats[i].style.transform =
        "translate3d(0," + y.toFixed(2) + "px,0)";
    }
    if (shadowEl) {
      shadowEl.style.transform = "scaleX(" + (1 + 0.06 * (y / 8)).toFixed(4) + ")";
    }
  }

  function floatFrame(ts) {
    if (!floatStart) floatStart = ts;
    if (reducedMotion && reducedMotion.matches) {
      applyFloat(0);
    } else {
      var phase = ((ts - floatStart) % floatPeriod) / floatPeriod;
      applyFloat(-4 + 4 * Math.cos(phase * Math.PI * 2));
    }
    window.requestAnimationFrame(floatFrame);
  }

  function createShoeLayer(slide) {
    var layer = document.createElement("div");
    layer.className = "shoe-layer";
    var float = document.createElement("div");
    float.className = "shoe-float";
    float.style.transform =
      "translate3d(0," + lastFloatY.toFixed(2) + "px,0)";
    var img = document.createElement("img");
    img.src = slide.img;
    img.alt = "";
    img.draggable = false;
    float.appendChild(img);
    layer.appendChild(float);
    return layer;
  }

  function initShoe() {
    var layer = createShoeLayer(SLIDES[0]);
    layer.classList.add("current");
    card.appendChild(layer);
  }

  function changeShoe(prevIndex, nextIndex, direction) {
    var oldLayer = card.querySelector(".shoe-layer.current");
    var layer = createShoeLayer(SLIDES[nextIndex]);

    layer.style.transition = "none";
    layer.style.opacity = "0";
    layer.style.transform =
      "translateX(" +
      (direction > 0 ? 30 : -30) +
      "%) scale(.92) rotate(" +
      (direction > 0 ? -8 : 8) +
      "deg)";
    card.appendChild(layer);
    void layer.offsetWidth;

    layer.style.transition =
      "transform .72s cubic-bezier(.16,1,.3,1), opacity .62s cubic-bezier(.4,0,.2,1)";
    layer.style.opacity = "1";
    layer.style.transform = "none";
    layer.classList.add("current");

    if (oldLayer) {
      oldLayer.classList.remove("current");
      oldLayer.style.transition =
        "transform .62s cubic-bezier(.16,1,.3,1), opacity .55s cubic-bezier(.4,0,.2,1)";
      oldLayer.style.opacity = "0";
      oldLayer.style.transform =
        "translateX(" +
        (direction > 0 ? -30 : 30) +
        "%) scale(.92) rotate(" +
        (direction > 0 ? 8 : -8) +
        "deg)";
      window.setTimeout(function () {
        if (oldLayer.parentNode) oldLayer.parentNode.removeChild(oldLayer);
      }, 800);
    }
  }

  /* ------------------------------------------------------------- copy */

  function updateQuickview(slide) {
    qvThumb.src = slide.img;
    qvName.textContent = slide.name;
    qvColor.textContent = slide.colorway + " · EU 36-46";
    card.setAttribute("aria-label", "Быстрый просмотр " + slide.name);
    heroTitle.textContent = slide.name + ", " + slide.colorway;
    shopLabel.textContent = slide.shop;
  }

  function updateDescription(slide) {
    window.clearTimeout(descTimer);
    footerDesc.style.opacity = "0";
    footerDesc.style.transform = "translateY(6px)";
    descTimer = window.setTimeout(function () {
      footerDesc.innerHTML =
        '<a href="#">' + slide.name + '.</a> ' + slide.desc;
      footerDesc.style.opacity = "1";
      footerDesc.style.transform = "none";
    }, 180);
  }

  /* -------------------------------------------------------- order/ cart */

  var cart = loadCart();
  var toastTimer = null;

  function formatPrice(value) {
    return String(value) + "\u00a0₽";
  }

  function plural(n, forms) {
    var mod10 = n % 10;
    var mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return forms[0];
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
      return forms[1];
    }
    return forms[2];
  }

  function slideById(id) {
    for (var i = 0; i < SLIDES.length; i++) {
      if (SLIDES[i].id === id) return SLIDES[i];
    }
    return null;
  }

  function loadCart() {
    try {
      var raw = window.localStorage.getItem(CART_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(function (line) {
          return (
            line &&
            slideById(line.id) &&
            SIZES.indexOf(Number(line.size)) !== -1 &&
            Number(line.qty) > 0
          );
        })
        .map(function (line) {
          return {
            id: line.id,
            size: Number(line.size),
            qty: Math.min(MAX_QTY, Math.max(1, Number(line.qty) || 1))
          };
        });
    } catch (error) {
      return [];
    }
  }

  function saveCart() {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (error) {
      /* ignore */
    }
    renderCart();
  }

  function cartQtyTotal() {
    return cart.reduce(function (sum, line) {
      return sum + line.qty;
    }, 0);
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("visible");
    }, 2200);
  }

  function pressBadge() {
    if (!cartBadge) return;
    cartBadge.classList.remove("pulse");
    void cartBadge.offsetWidth;
    cartBadge.classList.add("pulse");
  }

  function scrollToOrder() {
    var section = document.getElementById("order");
    if (!section) return;
    var reduced = reducedMotion && reducedMotion.matches;
    section.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "start"
    });
  }

  function addToCart(id, size, qty, shouldScroll) {
    var slide = slideById(id);
    if (!slide) return;
    size = SIZES.indexOf(Number(size)) !== -1 ? Number(size) : DEFAULT_SIZE;
    qty = Math.min(MAX_QTY, Math.max(1, qty || 1));

    var line = null;
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].id === id && cart[i].size === size) {
        line = cart[i];
        break;
      }
    }
    if (line) {
      line.qty = Math.min(MAX_QTY, line.qty + qty);
    } else {
      cart.push({ id: id, size: size, qty: qty });
    }

    if (orderSuccess) orderSuccess.hidden = true;
    if (cartCard) cartCard.hidden = false;
    if (checkoutForm) checkoutForm.hidden = false;

    saveCart();
    pressBadge();
    showToast(slide.name + ", размер " + size + " — в корзине");
    if (shouldScroll !== false) scrollToOrder();
  }

  function renderCart() {
    if (!cartList) return;
    var totalQty = cartQtyTotal();
    var totalPrice = 0;

    if (cartBadge) {
      cartBadge.hidden = totalQty === 0;
      cartBadge.textContent = String(totalQty);
    }
    if (bagBtn) {
      bagBtn.setAttribute(
        "aria-label",
        totalQty === 0
          ? "Корзина, 0 товаров"
          : "Корзина, " +
              totalQty +
              " " +
              plural(totalQty, ["товар", "товара", "товаров"])
      );
    }
    if (cartCount) cartCount.textContent = String(totalQty);

    cartList.innerHTML = "";
    cart.forEach(function (line) {
      var slide = slideById(line.id);
      if (!slide) return;
      totalPrice += PRICE * line.qty;

      var li = document.createElement("li");
      li.className = "cart-item";
      li.dataset.id = line.id;
      li.dataset.size = String(line.size);
      li.innerHTML =
        '<div class="cart-thumb"><img src="' +
        slide.img +
        '" alt="" draggable="false"></div>' +
        '<div class="cart-item-info">' +
        '<p class="cart-item-name">' +
        slide.name +
        "</p>" +
        '<p class="cart-item-meta">' +
        slide.colorway +
        " · EU " +
        line.size +
        "</p>" +
        '<div class="qty">' +
        '<button type="button" class="qty-btn" data-act="dec" aria-label="Уменьшить количество">−</button>' +
        '<span class="qty-value">' +
        line.qty +
        "</span>" +
        '<button type="button" class="qty-btn" data-act="inc" aria-label="Увеличить количество">+</button>' +
        "</div>" +
        "</div>" +
        '<div class="cart-item-side">' +
        '<span class="cart-item-price">' +
        formatPrice(PRICE * line.qty) +
        "</span>" +
        '<button type="button" class="cart-remove" data-act="remove" aria-label="Удалить ' +
        slide.name +
        ", размер " +
        line.size +
        '">×</button>' +
        "</div>";
      cartList.appendChild(li);
    });

    var empty = cart.length === 0;
    cartList.hidden = empty;
    if (cartEmpty) cartEmpty.hidden = !empty;
    if (cartTotal) cartTotal.innerHTML = formatPrice(totalPrice);
    if (checkoutSubmit) checkoutSubmit.disabled = empty;
  }

  function buildCatalog() {
    if (!catalog) return;
    var bagIcon =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 10a4 4 0 0 1-8 0"></path><path d="M3.103 6.034h17.794"></path><path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z"></path></svg>';
    var frag = document.createDocumentFragment();

    SLIDES.forEach(function (slide) {
      var article = document.createElement("article");
      article.className = "product";
      article.dataset.id = slide.id;

      var chips = SIZES.map(function (size) {
        return (
          '<button type="button" class="size-chip" data-size="' +
          size +
          '" aria-pressed="' +
          (size === DEFAULT_SIZE) +
          '">' +
          size +
          "</button>"
        );
      }).join("");

      article.innerHTML =
        '<div class="product-media">' +
        '<span class="product-tag">' +
        slide.word +
        "</span>" +
        '<img src="' +
        slide.img +
        '" alt="' +
        slide.name +
        " — " +
        slide.colorway +
        '" loading="lazy" draggable="false">' +
        "</div>" +
        '<div class="product-body">' +
        '<div class="product-row">' +
        "<div>" +
        '<h3 class="product-name">' +
        slide.name +
        "</h3>" +
        '<p class="product-meta">' +
        slide.colorway +
        "</p>" +
        "</div>" +
        '<span class="product-price">' +
        formatPrice(PRICE) +
        "</span>" +
        "</div>" +
        '<p class="product-label">Размер (EU)</p>' +
        '<div class="sizes" role="group" aria-label="Размер ' +
        slide.name +
        '">' +
        chips +
        "</div>" +
        '<button type="button" class="product-add" data-size="' +
        DEFAULT_SIZE +
        '">' +
        bagIcon +
        "В корзину" +
        "</button>" +
        "</div>";

      frag.appendChild(article);
    });

    catalog.innerHTML = "";
    catalog.appendChild(frag);
  }

  /* ------------------------------------------------------------ checkout */

  var FIELD_RULES = {
    name: function (value) {
      return value.trim().length >= 2;
    },
    phone: function (value) {
      return phoneDigits(value).length === 11;
    },
    city: function (value) {
      return value.trim().length >= 2;
    },
    address: function (value) {
      return value.trim().length >= 5;
    }
  };

  function phoneDigits(value) {
    var digits = String(value || "").replace(/\D/g, "");
    if (digits.charAt(0) === "8") digits = "7" + digits.slice(1);
    if (digits && digits.charAt(0) !== "7") digits = "7" + digits;
    return digits;
  }

  function formatPhone(value) {
    var raw = String(value || "").replace(/\D/g, "");
    if (raw === "8") return "8";
    var digits = phoneDigits(value);
    if (digits.length <= 1) return "";
    digits = digits.slice(0, 11);
    var rest = digits.slice(1);
    var out = "+7";
    if (rest.length > 0) out += " (" + rest.slice(0, 3);
    if (rest.length >= 3) out += ")";
    if (rest.length > 3) out += " " + rest.slice(3, 6);
    if (rest.length > 6) out += "-" + rest.slice(6, 8);
    if (rest.length > 8) out += "-" + rest.slice(8, 10);
    return out;
  }

  function fieldWrap(name) {
    return checkoutForm
      ? checkoutForm.querySelector('[data-field="' + name + '"]')
      : null;
  }

  function validateField(name) {
    var wrap = fieldWrap(name);
    if (!wrap) return true;
    var input = wrap.querySelector(".input");
    var rule = FIELD_RULES[name];
    var ok = rule ? rule(input ? input.value : "") : true;
    wrap.classList.toggle("invalid", !ok);
    if (input) input.setAttribute("aria-invalid", String(!ok));
    return ok;
  }

  function initCheckout() {
    if (!checkoutForm) return;

    var phoneInput = document.getElementById("orderPhone");
    if (phoneInput) {
      phoneInput.addEventListener("input", function () {
        phoneInput.value = formatPhone(phoneInput.value);
      });
    }

    Array.prototype.forEach.call(
      checkoutForm.querySelectorAll(".input"),
      function (input) {
        input.addEventListener("input", function () {
          var wrap = input.closest(".field");
          if (
            wrap &&
            wrap.classList.contains("invalid") &&
            FIELD_RULES[wrap.dataset.field]
          ) {
            validateField(wrap.dataset.field);
          }
        });
      }
    );

    checkoutForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (cart.length === 0) {
        showToast("Сначала добавьте товар в корзину");
        return;
      }

      var valid = true;
      Object.keys(FIELD_RULES).forEach(function (name) {
        if (!validateField(name)) valid = false;
      });
      if (!valid) {
        var first = checkoutForm.querySelector(".field.invalid .input");
        if (first) first.focus();
        return;
      }

      var code = "OG-" + String(Math.floor(10000 + Math.random() * 89999));
      if (orderNumber) orderNumber.textContent = code;

      cart = [];
      saveCart();
      checkoutForm.reset();
      Array.prototype.forEach.call(
        checkoutForm.querySelectorAll(".field.invalid"),
        function (wrap) {
          wrap.classList.remove("invalid");
        }
      );
      if (checkoutForm) checkoutForm.hidden = true;
      if (cartCard) cartCard.hidden = true;
      if (orderSuccess) orderSuccess.hidden = false;
      showToast("Заказ " + code + " оформлен");

      if (orderSuccess) {
        var reduced = reducedMotion && reducedMotion.matches;
        orderSuccess.scrollIntoView({
          behavior: reduced ? "auto" : "smooth",
          block: "center"
        });
      }
    });

    if (newOrderBtn) {
      newOrderBtn.addEventListener("click", function () {
        if (orderSuccess) orderSuccess.hidden = true;
        if (cartCard) cartCard.hidden = false;
        if (checkoutForm) checkoutForm.hidden = false;
        var nameInput = document.getElementById("orderName");
        if (nameInput) nameInput.focus({ preventScroll: true });
        scrollToOrder();
      });
    }
  }

  if (catalog) {
    catalog.addEventListener("click", function (event) {
      var chip = event.target.closest(".size-chip");
      if (chip) {
        var product = chip.closest(".product");
        var chips = product.querySelectorAll(".size-chip");
        for (var i = 0; i < chips.length; i++) {
          chips[i].setAttribute("aria-pressed", String(chips[i] === chip));
        }
        return;
      }

      var add = event.target.closest(".product-add");
      if (add) {
        var article = add.closest(".product");
        if (!article) return;
        var active = article.querySelector('.size-chip[aria-pressed="true"]');
        addToCart(
          article.dataset.id,
          active ? Number(active.dataset.size) : DEFAULT_SIZE,
          1,
          false
        );
      }
    });
  }

  if (cartList) {
    cartList.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-act]");
      if (!btn) return;
      var item = btn.closest(".cart-item");
      if (!item) return;
      var id = item.dataset.id;
      var size = Number(item.dataset.size);
      var act = btn.dataset.act;

      for (var i = 0; i < cart.length; i++) {
        if (cart[i].id === id && cart[i].size === size) {
          if (act === "inc") cart[i].qty = Math.min(MAX_QTY, cart[i].qty + 1);
          else if (act === "dec") cart[i].qty -= 1;
          else if (act === "remove") cart[i].qty = 0;
          if (cart[i].qty <= 0) cart.splice(i, 1);
          break;
        }
      }
      saveCart();
    });
  }

  /* --------------------------------------------------------- slideshow */

  function scheduleAdvance() {
    window.clearTimeout(advanceTimer);
    if (!playing) return;
    advanceTimer = window.setTimeout(function () {
      goTo(current + 1, 1);
    }, ADVANCE_MS);
  }

  function goTo(index, direction) {
    var total = SLIDES.length;
    var next = ((index % total) + total) % total;
    if (next === current) return;

    var prev = current;
    current = next;

    counter.textContent = current + 1 + " / " + total;
    ringElapsed = 0;
    setMarker(RING_START);

    updateQuickview(SLIDES[current]);
    showWord(SLIDES[current].word);
    changeShoe(prev, current, direction);
    updateDescription(SLIDES[current]);

    scheduleAdvance();
  }

  function renderPlayButton() {
    playBtn.innerHTML = playing ? PAUSE_ICON : PLAY_ICON;
    playBtn.setAttribute(
      "aria-label",
      playing ? "Пауза" : "Воспроизвести"
    );
    playBtn.setAttribute("aria-pressed", String(playing));
  }

  /* ------------------------------------------------------------- drag */

  var drag = null;

  card.addEventListener("pointerdown", function (event) {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    if (event.target.closest("button, a")) return;

    drag = {
      startX: event.clientX,
      lastX: event.clientX,
      moved: 0,
      pointerId: event.pointerId
    };
    card.classList.add("dragging");
    card.style.transition = "none";
    try {
      card.setPointerCapture(event.pointerId);
    } catch (error) {
      /* ignore */
    }
  });

  card.addEventListener("pointermove", function (event) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    var dx = event.clientX - drag.startX;
    drag.lastX = event.clientX;
    drag.moved = Math.max(drag.moved, Math.abs(dx));
    card.style.transform = "translateX(" + dx * 0.75 + "px)";
  });

  function endDrag(event) {
    if (!drag || (event && event.pointerId !== drag.pointerId)) return;
    var moved = drag.moved;
    var pointerId = drag.pointerId;
    drag = null;
    card.classList.remove("dragging");
    card.style.transition = "transform .26s cubic-bezier(.4,0,.2,1)";
    card.style.transform = "";
    window.setTimeout(function () {
      card.style.transition = "";
    }, 280);
    try {
      card.releasePointerCapture(pointerId);
    } catch (error) {
      /* ignore */
    }
    if (event && event.type === "pointerup" && moved < 5) {
      card.focus({ preventScroll: true });
    }
  }

  card.addEventListener("pointerup", endDrag);
  card.addEventListener("pointercancel", endDrag);

  card.addEventListener("click", function (event) {
    if (drag) return;
    if (event.target.closest("button, a")) return;
    card.focus({ preventScroll: true });
  });

  /* --------------------------------------------------------- handlers */

  playBtn.addEventListener("click", function () {
    playing = !playing;
    lastFrame = 0;
    renderPlayButton();
    scheduleAdvance();
  });

  prevBtn.addEventListener("click", function () {
    goTo(current - 1, -1);
  });

  nextBtn.addEventListener("click", function () {
    goTo(current + 1, 1);
  });

  qvHeart.addEventListener("click", function (event) {
    event.stopPropagation();
    var pressed = qvHeart.getAttribute("aria-pressed") === "true";
    qvHeart.setAttribute("aria-pressed", String(!pressed));
  });

  if (shopBtn) {
    shopBtn.addEventListener("click", function () {
      var slide = SLIDES[current];
      addToCart(slide.id, DEFAULT_SIZE, 1, true);
    });
  }

  if (qvAdd) {
    qvAdd.addEventListener("click", function (event) {
      event.stopPropagation();
      var slide = SLIDES[current];
      addToCart(slide.id, DEFAULT_SIZE, 1, true);
    });
  }

  if (bagBtn) {
    bagBtn.addEventListener("click", function () {
      scrollToOrder();
    });
  }

  /* ------------------------------------------------------------- theme */

  function currentTheme() {
    return document.documentElement.dataset.theme === "dark"
      ? "dark"
      : "light";
  }

  function syncThemeButtons() {
    var dark = currentTheme() === "dark";
    themeButtons.forEach(function (btn) {
      btn.setAttribute(
        "aria-label",
        dark ? "Включить светлую тему" : "Включить тёмную тему"
      );
      btn.setAttribute("aria-pressed", String(dark));
    });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#111827" : "#f3f4f6");
  }

  function applyTheme(next) {
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem("og-theme", next);
    } catch (error) {
      /* ignore */
    }
    syncThemeButtons();
  }

  function toggleTheme(event) {
    var next = currentTheme() === "dark" ? "light" : "dark";
    var root = document.documentElement;
    var reduced =
      reducedMotion && reducedMotion.matches ? true : false;

    var button = event && event.currentTarget;
    if (
      !document.startViewTransition ||
      reduced ||
      typeof button === "undefined"
    ) {
      root.classList.add("theme-switching");
      void root.offsetWidth;
      applyTheme(next);
      window.setTimeout(function () {
        root.classList.remove("theme-switching");
      }, 900);
      return;
    }

    var rect = button.getBoundingClientRect();
    var x = rect.left + rect.width / 2;
    var y = rect.top + rect.height / 2;
    var radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    try {
      var transition = document.startViewTransition(function () {
        applyTheme(next);
      });
      transition.ready
        .then(function () {
          root.animate(
            {
              clipPath: [
                "circle(0px at " + x + "px " + y + "px)",
                "circle(" + radius + "px at " + x + "px " + y + "px)"
              ]
            },
            {
              duration: 820,
              easing: "cubic-bezier(.22,1,.36,1)",
              pseudoElement: "::view-transition-new(root)"
            }
          );
        })
        .catch(function () {
          /* ignore */
        });
    } catch (error) {
      root.classList.add("theme-switching");
      void root.offsetWidth;
      applyTheme(next);
      window.setTimeout(function () {
        root.classList.remove("theme-switching");
      }, 900);
    }
  }

  themeButtons.forEach(function (btn) {
    btn.addEventListener("click", toggleTheme);
  });

  window.addEventListener("resize", function () {
    window.clearTimeout(window.__ogResizeTimer);
    window.__ogResizeTimer = window.setTimeout(function () {
      refitWords();
      positionWord();
    }, 120);
  });

  /* -------------------------------------------------------------- boot */

  function boot() {
    buildRing();
    buildRuler();
    buildCatalog();
    initShoe();
    renderPlayButton();
    renderCart();
    initCheckout();
    showWord(SLIDES[0].word);
    updateQuickview(SLIDES[0]);
    syncThemeButtons();

    SLIDES.forEach(function (slide) {
      var img = new Image();
      img.src = slide.img;
    });

    setMarker(RING_START);
    requestAnimationFrame(ringFrame);
    requestAnimationFrame(floatFrame);
    scheduleAdvance();
  }

  var booted = false;
  function start() {
    if (booted) return;
    booted = true;
    boot();
    refitWords();
    positionWord();
  }

  if (document.fonts && document.fonts.ready) {
    Promise.race([
      document.fonts.ready,
      new Promise(function (resolve) {
        window.setTimeout(resolve, 600);
      })
    ]).then(start);
  } else {
    start();
  }
})();
