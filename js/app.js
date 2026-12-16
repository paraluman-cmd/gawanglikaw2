/* Lucky Loops PH — catalogue, product dialog and basket. Vanilla JS, no dependencies. */

(function () {
  "use strict";

  var peso = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  });

  function formatPrice(value) {
    return peso.format(value);
  }

  function initials(name) {
    return name
      .split(" ")
      .filter(function (word) {
        return /^[A-Za-z]/.test(word);
      })
      .slice(0, 2)
      .map(function (word) {
        return word.charAt(0).toUpperCase();
      })
      .join("");
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function findProduct(id) {
    return PRODUCTS.filter(function (product) {
      return product.id === id;
    })[0];
  }

  function findSize(id) {
    return SIZES.filter(function (size) {
      return size.id === id;
    })[0];
  }

  function findColour(name) {
    return ROPE_COLORS.filter(function (colour) {
      return colour.name === name;
    })[0];
  }

  var MIN_PRICE = Math.min.apply(
    null,
    SIZES.map(function (size) {
      return size.price;
    }),
  );

  /* ---------- basket state ---------- */

  var STORAGE_KEY = "luckyloops-basket-v1";
  var basket = loadBasket();

  function loadBasket() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];

      return parsed
        .map(function (item) {
          if (!item || !findProduct(item.productId) || !findSize(item.sizeId)) return null;
          if (!findColour(item.colour)) return null;
          var qty = Math.max(1, Math.min(99, parseInt(item.qty, 10) || 1));
          return {
            productId: item.productId,
            sizeId: item.sizeId,
            colour: item.colour,
            qty: qty,
          };
        })
        .filter(Boolean);
    } catch (error) {
      return [];
    }
  }

  function saveBasket() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(basket));
    } catch (error) {
      /* private mode / file:// — basket still works for this visit */
    }
  }

  function addItem(product, sizeId, colour) {
    var index = -1;
    basket.forEach(function (item, i) {
      if (item.productId === product.id && item.sizeId === sizeId && item.colour === colour) {
        index = i;
      }
    });

    if (index !== -1) {
      basket[index].qty = Math.min(99, basket[index].qty + 1);
    } else {
      basket.push({ productId: product.id, sizeId: sizeId, colour: colour, qty: 1 });
    }

    saveBasket();
    renderBasket();
  }

  function removeItem(index) {
    basket.splice(index, 1);
    saveBasket();
    renderBasket();
  }

  function changeQty(index, delta) {
    var item = basket[index];
    if (!item) return;

    var next = item.qty + delta;
    if (next < 1) {
      removeItem(index);
      return;
    }

    item.qty = Math.min(99, next);
    saveBasket();
    renderBasket();
  }

  function basketTotal() {
    return basket.reduce(function (sum, item) {
      var size = findSize(item.sizeId);
      return sum + (size ? size.price * item.qty : 0);
    }, 0);
  }

  function basketCount() {
    return basket.reduce(function (sum, item) {
      return sum + item.qty;
    }, 0);
  }

  /* ---------- shipping location ---------- */

  var LOCATION_KEY = "luckyloops-location-v1";
  var selectedProvince = "";
  var selectedCity = "";

  try {
    var savedLocation = JSON.parse(window.localStorage.getItem(LOCATION_KEY) || "{}");
    if (savedLocation && typeof savedLocation === "object") {
      selectedProvince = String(savedLocation.province || "");
      selectedCity = String(savedLocation.city || "");
    }
  } catch (error) {
    /* old format or private mode */
  }

  function citiesFor(province) {
    if (typeof PH_LOCATIONS === "undefined" || !province) return [];
    return PH_LOCATIONS[province] || [];
  }

  function cityDisplayName(province, city) {
    var entry = citiesFor(province).filter(function (c) {
      return c[1] === city;
    })[0];
    return entry ? entry[0] : city;
  }

  function prettyPlace(name) {
    return String(name || "")
      .toLowerCase()
      .replace(/[()]/g, " ")
      .replace(/[-\s]+/g, " ")
      .trim()
      .replace(/\b[a-z]/g, function (ch) {
        return ch.toUpperCase();
      });
  }

  function locationLabel() {
    if (!selectedProvince) return "";
    if (!selectedCity) return prettyPlace(selectedProvince);
    return cityDisplayName(selectedProvince, selectedCity) + ", " + prettyPlace(selectedProvince);
  }

  // Drop a saved choice that is no longer in the data.
  if (!citiesFor(selectedProvince).length) {
    selectedProvince = "";
    selectedCity = "";
  } else if (
    selectedCity &&
    !citiesFor(selectedProvince).some(function (c) {
      return c[1] === selectedCity;
    })
  ) {
    selectedCity = "";
  }

  function saveLocation() {
    try {
      if (selectedProvince) {
        window.localStorage.setItem(
          LOCATION_KEY,
          JSON.stringify({ province: selectedProvince, city: selectedCity }),
        );
      } else {
        window.localStorage.removeItem(LOCATION_KEY);
      }
    } catch (error) {
      /* private mode / file:// */
    }
  }

  function shippingInsurance(total) {
    if (typeof SHIPPING === "undefined") return 0;
    if (total <= SHIPPING.insuranceIncludedUpTo) return SHIPPING.insurance;
    return Math.floor(total / SHIPPING.insuranceStep);
  }

  function destinationRate() {
    if (selectedCity && typeof JNT_RATES !== "undefined" && typeof JNT_RATES[selectedCity] === "number") {
      return JNT_RATES[selectedCity];
    }
    return typeof SHIPPING === "undefined" ? 70 : SHIPPING.baseFee;
  }

  function shippingFee() {
    if (!selectedProvince || !selectedCity) return null;
    if (SHOP.freeShippingFrom && basketTotal() >= SHOP.freeShippingFrom) return 0;
    return destinationRate() + shippingInsurance(basketTotal());
  }

  function grandTotal() {
    var fee = shippingFee();
    return basketTotal() + (fee || 0);
  }

  /* ---------- shop settings ---------- */

  function applyLogo() {
    if (!SHOP.logo) return;
    document.querySelectorAll("[data-logo]").forEach(function (mark) {
      mark.innerHTML = "";
      var img = document.createElement("img");
      img.src = SHOP.logo;
      img.alt = "";
      mark.appendChild(img);
    });
  }

  function applySettings() {
    document.querySelectorAll("[data-setting]").forEach(function (node) {
      var value = SHOP[node.dataset.setting];
      if (value) node.textContent = value;
    });

    var year = document.getElementById("year");
    if (year) year.textContent = String(new Date().getFullYear());

    document.querySelectorAll("[data-link]").forEach(function (link) {
      var url = SHOP[link.dataset.link];

      if (!url) {
        // No link configured yet: keep the call to action working by
        // pointing it at the ordering steps, but hide extra footer links.
        if (link.closest(".footer-contact")) {
          link.hidden = true;
          return;
        }
        link.setAttribute("href", "#how-to-order");
        return;
      }

      if (link.dataset.link === "email") {
        link.setAttribute("href", "mailto:" + url);
      } else {
        link.setAttribute("href", url);
        link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener noreferrer");
      }
    });
  }

  /* ---------- hero photo ---------- */

  function setupHeroPhoto() {
    var hero = document.querySelector(".hero");
    if (!hero || !SHOP.heroImage) return;

    var img = new Image();
    img.className = "hero-photo";
    img.alt = "";
    img.decoding = "async";
    img.style.objectPosition = SHOP.heroImagePosition || "center";
    img.onload = function () {
      hero.classList.add("has-photo");
      hero.insertBefore(img, hero.firstElementChild);

      // The photo replaces the logo plate on the right side of the hero.
      var plate = hero.querySelector(".hero-logo");
      if (plate) plate.remove();
    };
    img.src = SHOP.heroImage;
  }

  /* ---------- rope colours ---------- */

  function renderColours() {
    var host = document.getElementById("colour-list");
    if (!host || typeof ROPE_COLORS === "undefined") return;
    host.innerHTML = "";

    document.querySelectorAll("[data-colour-count]").forEach(function (node) {
      node.textContent = String(ROPE_COLORS.length);
    });

    ROPE_COLORS.forEach(function (colour, index) {
      var item = document.createElement("li");
      var swatch = el("span", "swatch");
      swatch.style.setProperty("--swatch", colour.hex);
      swatch.setAttribute("aria-hidden", "true");
      swatch.dataset.swatchIndex = String(index);
      item.appendChild(swatch);
      item.appendChild(el("span", "swatch-name", colour.name));
      host.appendChild(item);
    });

    applySwatchSprite(host);
  }

  /* Real cord crops: one 6 × 3 sprite, each circle shows its own cell. */
  function applySwatchSprite(host) {
    if (!SHOP.swatchSprite) return;

    var probe = new Image();
    probe.onload = function () {
      var absolute = new URL(SHOP.swatchSprite, document.baseURI).href;
      document.documentElement.style.setProperty("--swatch-sprite", 'url("' + absolute + '")');

      host.querySelectorAll(".swatch").forEach(function (swatch) {
        var index = Number(swatch.dataset.swatchIndex || 0);
        var col = index % 6;
        var row = Math.floor(index / 6);
        swatch.classList.add("has-photo");
        swatch.style.backgroundPosition = col * 20 + "% " + row * 50 + "%";
      });
    };
    probe.src = SHOP.swatchSprite;
  }

  /* ---------- filtering ---------- */

  var query = "";

  function visibleProducts() {
    var term = query.trim().toLowerCase();
    return PRODUCTS.filter(function (product) {
      if (!term) return true;
      var haystack = [product.name, product.blurb, product.crystal, Object.values(product.specs).join(" ")]
        .join(" ")
        .toLowerCase();
      return haystack.indexOf(term) !== -1;
    }).sort(function (a, b) {
      // Available crystals first (A–Z), sold-out ones grouped at the bottom.
      var sa = a.soldOut ? 1 : 0;
      var sb = b.soldOut ? 1 : 0;
      if (sa !== sb) return sa - sb;
      return a.name.localeCompare(b.name);
    });
  }

  /* ---------- catalogue ---------- */

  function applyArt(node, product) {
    var tones =
      typeof CRYSTAL_TONES !== "undefined" ? CRYSTAL_TONES[product.id] : null;
    node.style.setProperty(
      "--art-a",
      tones ? tones[0] : "hsl(" + product.hue + " 32% 62%)",
    );
    node.style.setProperty(
      "--art-b",
      tones ? tones[1] : "hsl(" + (product.hue + 24) + " 28% 38%)",
    );
    node.style.setProperty("--art-hue", String(product.hue));
  }

  function artFor(product) {
    var art = el("div", "card-art");
    applyArt(art, product);

    if (product.image) {
      var img = document.createElement("img");
      img.src = product.image;
      img.alt = product.name;
      img.loading = "lazy";
      art.appendChild(img);
    } else {
      var mark = el("span", "loop-mark", initials(product.name));
      mark.setAttribute("aria-hidden", "true");
      art.appendChild(mark);
    }

    return art;
  }

  function renderCard(product) {
    var card = el("button", "card" + (product.soldOut ? " is-soldout" : ""));
    card.type = "button";
    card.setAttribute("aria-label", "View " + product.name);

    var art = artFor(product);
    if (product.soldOut) {
      art.appendChild(el("span", "badge badge-soldout", "Sold out"));
    } else if (product.badge) {
      art.appendChild(el("span", "badge", product.badge));
    }
    card.appendChild(art);

    var body = el("div", "card-body");
    body.appendChild(el("span", "card-cat", "Adjustable macramé"));
    body.appendChild(el("span", "card-name", product.name));

    var benefits = typeof CRYSTAL_BENEFITS !== "undefined" && CRYSTAL_BENEFITS[product.id];
    if (benefits) {
      var list = el("dl", "card-benefits");
      [
        ["Physical", benefits.physical],
        ["Emotional", benefits.emotional],
        ["Spiritual", benefits.spiritual],
      ].forEach(function (pair) {
        list.appendChild(el("dt", "benefit-label", pair[0]));
        list.appendChild(el("dd", "benefit-text", pair[1]));
      });
      body.appendChild(list);
    }

    card.appendChild(body);
    card.addEventListener("click", function () {
      openProduct(product);
    });

    return card;
  }

  function renderGrid() {
    var grid = document.getElementById("product-grid");
    var empty = document.getElementById("empty");
    var count = document.getElementById("result-count");
    if (!grid) return;

    var list = visibleProducts();
    grid.innerHTML = "";

    var dividerShown = false;
    list.forEach(function (product) {
      if (product.soldOut && !dividerShown) {
        grid.appendChild(el("p", "grid-divider", "Restocking soon"));
        dividerShown = true;
      }
      grid.appendChild(renderCard(product));
    });

    if (empty) empty.hidden = list.length > 0;

    if (count) {
      if (list.length === 0) {
        count.textContent = "No pieces found.";
      } else if (!query) {
        var restocking = list.filter(function (product) {
          return product.soldOut;
        }).length;
        count.textContent =
          list.length +
          " crystals · from " +
          formatPrice(MIN_PRICE) +
          (restocking ? " · " + restocking + " restocking" : "");
      } else {
        count.textContent = list.length + " of " + PRODUCTS.length + " pieces shown";
      }
    }
  }

  /* ---------- product dialog ---------- */

  var dialog = document.getElementById("product-dialog");
  var lastFocused = null;
  var currentProduct = null;
  var dialogSizeID = SIZES[0].id;
  var dialogColour = ROPE_COLORS[0].name;

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function shadeHex(hex, percent) {
    var clean = String(hex || "").replace("#", "");
    if (clean.length === 3) {
      clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    }
    if (clean.length !== 6) return hex;
    var num = parseInt(clean, 16);
    var r = (num >> 16) & 255;
    var g = (num >> 8) & 255;
    var b = num & 255;
    var t = percent < 0 ? 0 : 255;
    var p = Math.abs(percent) / 100;
    r = Math.round((t - r) * p + r);
    g = Math.round((t - g) * p + g);
    b = Math.round((t - b) * p + b);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  // Bounding boxes (normalized) for photo-composite preview alignment.
  // rope_* = transparent hole; bead_* = visible bead area.
  var PREVIEW_MAP = {
    // Rope transparent-hole targets (normalized; measured from rope PNG alpha).
    "rope_antique_gold.png": { cx: 0.5206, cy: 0.4723, w: 0.1309, h: 0.1252 },
    "rope_azure.png": { cx: 0.522, cy: 0.4683, w: 0.1268, h: 0.1268 },
    "rope_black.png": { cx: 0.5244, cy: 0.4756, w: 0.122, h: 0.122 },
    "rope_champagne.png": { cx: 0.5243, cy: 0.4865, w: 0.1297, h: 0.1297 },
    "rope_coral_blush.png": { cx: 0.4962, cy: 0.481, w: 0.1316, h: 0.1316 },
    "rope_crimson.png": { cx: 0.5197, cy: 0.5169, w: 0.1404, h: 0.1348 },
    "rope_deep_forest.png": { cx: 0.5037, cy: 0.4914, w: 0.1425, h: 0.1376 },
    "rope_fuchsia.png": { cx: 0.5235, cy: 0.458, w: 0.1366, h: 0.1309 },
    "rope_indigo.png": { cx: 0.5165, cy: 0.4709, w: 0.1418, h: 0.1418 },
    "rope_lavender.png": { cx: 0.4688, cy: 0.4712, w: 0.1394, h: 0.1346 },
    "rope_marigold.png": { cx: 0.5, cy: 0.4919, w: 0.1459, h: 0.1514 },
    "rope_mauve.png": { cx: 0.5024, cy: 0.4856, w: 0.1298, h: 0.125 },
    "rope_mint.png": { cx: 0.5165, cy: 0.4608, w: 0.1316, h: 0.1316 },
    "rope_oxblood.png": { cx: 0.5253, cy: 0.448, w: 0.144, h: 0.1387 },
    "rope_petal.png": { cx: 0.5278, cy: 0.4708, w: 0.1427, h: 0.1427 },
    "rope_sea_glass.png": { cx: 0.5089, cy: 0.4709, w: 0.1367, h: 0.1316 },
    "rope_violet.png": { cx: 0.5157, cy: 0.4558, w: 0.1439, h: 0.1439 },
    // Bead overlay bounding boxes (normalized).
    "bead_amethyst.png": { cx: 0.4688, cy: 0.4736, w: 0.1346, h: 0.1346 },
    "bead_black_moonstone.png": { cx: 0.5268, cy: 0.478, w: 0.122, h: 0.122 },
    "bead_blue_lace_agate.png": { cx: 0.5152, cy: 0.4722, w: 0.1392, h: 0.1392 },
    "bead_blue_selenite.png": { cx: 0.5152, cy: 0.4595, w: 0.1291, h: 0.1291 },
    "bead_carnelian_money_coin.png": { cx: 0.5212, cy: 0.4737, w: 0.1284, h: 0.1258 },
    "bead_citrine.png": { cx: 0.5014, cy: 0.4932, w: 0.1486, h: 0.1486 },
    "bead_golden_ruti.png": { cx: 0.5228, cy: 0.4916, w: 0.1322, h: 0.1322 },
    "bead_green_aventurine.png": { cx: 0.5089, cy: 0.4696, w: 0.1316, h: 0.1291 },
    "bead_labradorite.png": { cx: 0.522, cy: 0.4683, w: 0.1268, h: 0.1268 },
    "bead_lapis_lazuli.png": { cx: 0.5122, cy: 0.4939, w: 0.1268, h: 0.1244 },
    "bead_madagascar_rose_quartz.png": { cx: 0.5148, cy: 0.4596, w: 0.1207, h: 0.1232 },
    "bead_obsidian_money_coin.png": { cx: 0.5237, cy: 0.475, w: 0.1284, h: 0.1284 },
    "bead_orange_carnelian.png": { cx: 0.4962, cy: 0.4823, w: 0.1316, h: 0.1291 },
    "bead_peach_cat_eyes.png": { cx: 0.5104, cy: 0.4887, w: 0.1088, h: 0.0816 },
    "bead_pink_selenite.png": { cx: 0.5292, cy: 0.4693, w: 0.1398, h: 0.1398 },
    "bead_purple_agate.png": { cx: 0.5157, cy: 0.4558, w: 0.1439, h: 0.1439 },
    "bead_red_carnelian.png": { cx: 0.5211, cy: 0.5154, w: 0.1376, h: 0.1376 },
    "bead_red_jasper.png": { cx: 0.5267, cy: 0.4493, w: 0.136, h: 0.136 },
    "bead_rhodonite.png": { cx: 0.5235, cy: 0.458, w: 0.1309, h: 0.1309 },
    "bead_rose_quartz.png": { cx: 0.5012, cy: 0.4856, w: 0.1274, h: 0.125 },
    "bead_selenite.png": { cx: 0.5243, cy: 0.4878, w: 0.1297, h: 0.127 },
    "bead_strawberry_quartz.png": { cx: 0.519, cy: 0.4566, w: 0.1436, h: 0.1436 },
    "bead_taiwan_green_jade.png": { cx: 0.5049, cy: 0.4902, w: 0.1351, h: 0.1351 },
    "bead_yellow_fluorite.png": { cx: 0.5225, cy: 0.4854, w: 0.1432, h: 0.1432 }
  };

  function renderBraceletPreview() {
    var stage = document.getElementById("preview-stage");
    var caption = document.getElementById("preview-caption");
    if (!stage || !currentProduct) return;

    var colour =
      ROPE_COLORS.filter(function (c) {
        return c.name === dialogColour;
      })[0] || ROPE_COLORS[0];
    var tone =
      (typeof CRYSTAL_TONES !== "undefined" &&
        (CRYSTAL_TONES[currentProduct.id] || CRYSTAL_TONES[currentProduct.tone])) || [
        "#d8d0dd",
        "#8a7a96",
      ];

    var ropeSlug = colour.name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
    var beadSlug = String(currentProduct.id || "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
    var ropePng = "images/ropes/rope_" + ropeSlug + ".png";
    var ropeJpg = "images/ropes/rope_" + ropeSlug + ".jpg";
    var ropeSrc = ropePng;
    var beadSrc = "images/beads/bead_" + beadSlug + ".png";

    // Try photo composite first (Option 2). Fall back to SVG demo (Option 1).
    stage.innerHTML =
      '<div class="preview-photo" id="preview-photo">' +
        '<img class="preview-base" id="preview-base" alt="" src="' + escapeHtml(ropeSrc) + '">' +
        '<img class="preview-bead" id="preview-bead" alt="" src="' + escapeHtml(beadSrc) + '">' +
      "</div>";

    var base = document.getElementById("preview-base");
    var bead = document.getElementById("preview-bead");

    // Fit bead into the rope's transparent hole when map data exists.
    var ropeKeyPng = "rope_" + ropeSlug + ".png";
    var ropeKeyJpg = "rope_" + ropeSlug + ".jpg";
    var beadKey = "bead_" + beadSlug + ".png";
    var ropeBox = PREVIEW_MAP[ropeKeyPng] || PREVIEW_MAP[ropeKeyJpg] || { cx: 0.5, cy: 0.5, w: 0.22, h: 0.22 };
    var beadBox = PREVIEW_MAP[beadKey];
    if (bead && ropeBox && beadBox && beadBox.w > 0 && beadBox.h > 0) {
      // Map the bead's bounding box onto the rope hole, per-axis, so it fits
      // each rope's own position/size (and each photo's own aspect ratio).
      // Slight oversize so the bead fully covers the hole (no white gap).
      var cover = 1.05;
      var sx = (ropeBox.w / beadBox.w) * cover;
      var sy = (ropeBox.h / beadBox.h) * cover;
      var tx = (ropeBox.cx - 0.5 - (beadBox.cx - 0.5) * sx) * 100;
      var ty = (ropeBox.cy - 0.5 - (beadBox.cy - 0.5) * sy) * 100;
      bead.style.transformOrigin = "50% 50%";
      bead.style.transform =
        "translate(" + tx.toFixed(2) + "%, " + ty.toFixed(2) + "%) scale(" + sx.toFixed(4) + ", " + sy.toFixed(4) + ")";
    }

    if (base) {
      base.onerror = function () {
        // If PNG missing, try JPG once; otherwise fall back to SVG demo.
        if (base.getAttribute("data-tried-jpg") !== "1") {
          base.setAttribute("data-tried-jpg", "1");
          base.src = ropeJpg;
          return;
        }
        renderBraceletPreviewSvg(stage, colour, tone);
      };
    }
    if (bead) {
      bead.onerror = function () {
        bead.style.display = "none";
      };
    }

    if (caption) {
      caption.innerHTML =
        "<strong>" + escapeHtml(currentProduct.name) + "</strong> · " + escapeHtml(colour.name) + " cord";
    }
  }

  function renderBraceletPreviewSvg(stage, colour, tone) {
    var rope = colour.hex;
    var ropeDark = shadeHex(rope, -35);
    var ropeLight = shadeHex(rope, 30);
    var beadA = tone[0];
    var beadB = tone[1];
    var id = "pv" + String(Math.random()).slice(2, 8);

    stage.innerHTML =
      '<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' +
      escapeHtml(colour.name) +
      " cord with " +
      escapeHtml(currentProduct ? currentProduct.name : "stone") +
      ' bead preview">' +
      "<defs>" +
      '<linearGradient id="' + id + 'g" x1="0" y1="0" x2="0.3" y2="1">' +
      '<stop offset="0%" stop-color="' + ropeLight + '"/>' +
      '<stop offset="100%" stop-color="' + ropeDark + '"/>' +
      "</linearGradient>" +
      '<radialGradient id="' + id + 'b" cx="35%" cy="30%" r="75%">' +
      '<stop offset="0%" stop-color="' + beadA + '" stop-opacity="0.95"/>' +
      '<stop offset="100%" stop-color="' + beadB + '"/>' +
      "</radialGradient>" +
      '<filter id="' + id + 's" x="-10%" y="-20%" width="130%" height="160%">' +
      '<feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity="0.22"/>' +
      "</filter>" +
      "</defs>" +
      '<g filter="url(#' + id + 's)">' +
      '<path d="M30 118 C70 118 95 92 140 92 L180 92 C225 92 250 118 290 118" fill="none" stroke="url(#' +
      id +
      'g)" stroke-width="14" stroke-linecap="round"/>' +
      '<path d="M30 118 C70 118 95 92 140 92 L180 92 C225 92 250 118 290 118" fill="none" stroke="' +
      ropeLight +
      '" stroke-width="3" stroke-linecap="round" opacity="0.35" stroke-dasharray="2 5"/>' +
      '<circle cx="44" cy="118" r="7" fill="' + rope + '" stroke="' + ropeDark + '" stroke-width="1"/>' +
      '<circle cx="276" cy="118" r="7" fill="' + rope + '" stroke="' + ropeDark + '" stroke-width="1"/>' +
      '<path d="M24 118 L10 104 M24 118 L10 132" stroke="' + rope + '" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M296 118 L310 104 M296 118 L310 132" stroke="' + rope + '" stroke-width="4" stroke-linecap="round"/>' +
      '<ellipse cx="160" cy="108" rx="24" ry="8" fill="#000" opacity="0.10"/>' +
      '<circle cx="160" cy="84" r="22" fill="url(#' + id + 'b)" stroke="rgba(255,255,255,0.35)" stroke-width="1"/>' +
      '<ellipse cx="160" cy="84" rx="22" ry="6" fill="none" stroke="rgba(0,0,0,0.10)" stroke-width="0.8"/>' +
      '<ellipse cx="152" cy="76" rx="7" ry="5" fill="rgba(255,255,255,0.45)"/>' +
      "</g>" +
      "</svg>";
  }

  function renderDialogDetails() {
    if (!currentProduct) return;
    var details = document.getElementById("dialog-details");
    if (!details) return;
    details.innerHTML = "";

    var size = findSize(dialogSizeID);
    var specs = {
      Crystal: currentProduct.specs.Crystal || currentProduct.name,
      "Rope color": dialogColour,
      Closure: currentProduct.specs.Closure || "Adjustable slider",
      Size: size ? size.label : (currentProduct.specs.Size || ""),
    };

    Object.keys(specs).forEach(function (label) {
      var item = document.createElement("li");
      item.appendChild(el("span", "", label));
      item.appendChild(el("span", "", specs[label]));
      details.appendChild(item);
    });
  }

  function renderDialogStones() {
    var host = document.getElementById("dialog-stones");
    if (!host) return;
    host.innerHTML = "";

    var list = PRODUCTS.slice().sort(function (a, b) {
      if (Boolean(a.soldOut) !== Boolean(b.soldOut)) return a.soldOut ? 1 : -1;
      return a.name.localeCompare(b.name);
    });

    list.forEach(function (product) {
      var tone =
        (typeof CRYSTAL_TONES !== "undefined" && (CRYSTAL_TONES[product.id] || CRYSTAL_TONES[product.tone])) || [
          "#d8d0dd",
          "#8a7a96",
        ];
      var button = el("button", "stone-pick" + (product.soldOut ? " is-soldout" : ""));
      button.type = "button";
      button.style.setProperty("--stone-a", tone[0]);
      button.style.setProperty("--stone-b", tone[1]);
      button.setAttribute("aria-label", product.name + (product.soldOut ? " (sold out)" : ""));
      button.setAttribute("title", product.name + (product.soldOut ? " (restocking)" : ""));
      button.setAttribute("aria-pressed", String(currentProduct && currentProduct.id === product.id));
      if (currentProduct && currentProduct.id === product.id) button.classList.add("is-selected");

      button.appendChild(el("span", "stone-dot"));
      button.appendChild(el("span", "stone-label", product.name));

      button.addEventListener("click", function () {
        selectDialogProduct(product);
      });

      host.appendChild(button);
    });
  }

  function selectDialogProduct(product) {
    currentProduct = product;
    document.getElementById("dialog-title").textContent = product.name;
    document.getElementById("dialog-blurb").textContent = product.blurb;
    document.getElementById("dialog-stone-name").textContent =
      product.name + (product.soldOut ? " (restocking soon)" : "");

    renderDialogDetails();

    var add = document.getElementById("dialog-add");
    if (add) {
      add.disabled = Boolean(product.soldOut);
      add.textContent = product.soldOut ? "Sold out — restocking soon" : "Add to basket";
    }

    renderDialogStones();
    renderBraceletPreview();
  }

  function renderDialogSizes() {
    var host = document.getElementById("dialog-sizes");
    if (!host) return;
    host.innerHTML = "";

    SIZES.forEach(function (size) {
      var button = el("button", "filter");
      button.type = "button";
      button.setAttribute("aria-pressed", String(size.id === dialogSizeID));
      button.setAttribute("aria-label", size.label + " — " + formatPrice(size.price));
      button.appendChild(el("span", "", size.label));
      button.appendChild(el("span", "filter-price", formatPrice(size.price)));
      button.addEventListener("click", function () {
        dialogSizeID = size.id;
        renderDialogSizes();
        document.getElementById("dialog-price").textContent = formatPrice(size.price);
        renderDialogDetails();
      });
      host.appendChild(button);
    });
  }

  function renderDialogColours() {
    var host = document.getElementById("dialog-colours");
    if (!host) return;
    host.innerHTML = "";

    ROPE_COLORS.forEach(function (colour, index) {
      var button = el("button", "swatch swatch-pick");
      button.type = "button";
      button.style.setProperty("--swatch", colour.hex);
      button.dataset.swatchIndex = String(index);
      button.setAttribute("aria-label", colour.name);
      button.setAttribute("title", colour.name);
      button.setAttribute("aria-pressed", String(colour.name === dialogColour));

      if (colour.name === dialogColour) button.classList.add("is-selected");

      button.addEventListener("click", function () {
        dialogColour = colour.name;
        renderDialogColours();
        document.getElementById("dialog-colour-name").textContent = colour.name;
        renderBraceletPreview();
        renderDialogDetails();
      });

      host.appendChild(button);
    });

    applySwatchSprite(host);
  }

  function openProduct(product) {
    if (!dialog) return;

    currentProduct = product;
    dialogSizeID = SIZES[0].id;
    dialogColour = ROPE_COLORS[0].name;

    document.getElementById("dialog-category").textContent = "Adjustable macramé";
    document.getElementById("dialog-title").textContent = product.name;
    document.getElementById("dialog-price").textContent = formatPrice(findSize(dialogSizeID).price);
    document.getElementById("dialog-blurb").textContent = product.blurb;
    document.getElementById("dialog-colour-name").textContent = dialogColour;
    document.getElementById("dialog-stone-name").textContent =
      product.name + (product.soldOut ? " (restocking soon)" : "");

    renderDialogStones();
    renderDialogSizes();
    renderDialogColours();

    renderBraceletPreview();

    renderDialogDetails();

    lastFocused = document.activeElement;

    var add = document.getElementById("dialog-add");
    if (add) {
      add.disabled = Boolean(product.soldOut);
      add.textContent = product.soldOut
        ? "Sold out — restocking soon"
        : "Add to basket";
    }

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    document.documentElement.style.overflow = "hidden";
  }

  function closeProduct() {
    if (!dialog) return;
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
    document.documentElement.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  /* ---------- basket drawer ---------- */

  var drawer = document.getElementById("cart-drawer");
  var backdrop = document.getElementById("cart-backdrop");
  var drawerOpen = false;
  var lastCartFocus = null;
  var backdropTimer = null;

  function openCart() {
    if (!drawer) return;
    window.clearTimeout(backdropTimer);

    lastCartFocus = document.activeElement;
    drawerOpen = true;
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");

    if (backdrop) {
      backdrop.hidden = false;
      window.requestAnimationFrame(function () {
        backdrop.classList.add("is-open");
      });
    }

    document.documentElement.style.overflow = "hidden";

    var close = drawer.querySelector("[data-close-cart]");
    if (close) close.focus();
  }

  function closeCart() {
    if (!drawer) return;

    drawerOpen = false;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    document.documentElement.style.overflow = "";

    if (backdrop) {
      backdrop.classList.remove("is-open");
      backdropTimer = window.setTimeout(function () {
        backdrop.hidden = true;
      }, 260);
    }

    if (lastCartFocus && typeof lastCartFocus.focus === "function") lastCartFocus.focus();
  }

  function updateBadge() {
    var badge = document.getElementById("cart-count");
    var count = basketCount();
    if (badge) {
      badge.textContent = String(count);
      badge.hidden = count === 0;
    }

    var opener = document.querySelector("[data-open-cart]");
    if (opener) {
      opener.setAttribute(
        "aria-label",
        count === 0 ? "Open basket" : "Open basket, " + count + (count === 1 ? " item" : " items"),
      );
    }
  }

  function renderBasket() {
    var list = document.getElementById("cart-items");
    var empty = document.getElementById("cart-empty");
    var total = document.getElementById("cart-total");
    if (!list) return;

    list.innerHTML = "";

    basket.forEach(function (item, index) {
      var product = findProduct(item.productId);
      var size = findSize(item.sizeId);
      if (!product || !size) return;

      var line = el("li", "cart-item");

      var main = el("div", "cart-item-main");
      var head = el("div", "cart-item-head");

      var colour = findColour(item.colour);
      var swatch = el("span", "swatch swatch-mini");
      swatch.style.setProperty("--swatch", colour ? colour.hex : "#ccc");
      swatch.dataset.swatchIndex = String(
        ROPE_COLORS.findIndex(function (c) {
          return c.name === item.colour;
        }),
      );
      swatch.setAttribute("aria-hidden", "true");
      head.appendChild(swatch);

      var text = el("div", "cart-item-text");
      text.appendChild(el("span", "cart-item-name", product.name));
      text.appendChild(el("span", "cart-item-meta", size.label + " · " + item.colour));
      head.appendChild(text);
      main.appendChild(head);
      line.appendChild(main);

      var remove = el("button", "cart-remove", "×");
      remove.type = "button";
      remove.setAttribute("aria-label", "Remove " + product.name);
      remove.addEventListener("click", function () {
        removeItem(index);
      });
      line.appendChild(remove);

      var foot = el("div", "cart-item-foot");
      var qty = el("div", "cart-qty");

      var minus = el("button", "", "−");
      minus.type = "button";
      minus.setAttribute("aria-label", "One less " + product.name);
      minus.addEventListener("click", function () {
        changeQty(index, -1);
      });

      var value = el("span", "", String(item.qty));

      var plus = el("button", "", "+");
      plus.type = "button";
      plus.setAttribute("aria-label", "One more " + product.name);
      plus.addEventListener("click", function () {
        changeQty(index, 1);
      });

      qty.appendChild(minus);
      qty.appendChild(value);
      qty.appendChild(plus);
      foot.appendChild(qty);
      foot.appendChild(el("span", "cart-line-price", formatPrice(size.price * item.qty)));
      line.appendChild(foot);

      list.appendChild(line);
    });

    var hasItems = basket.length > 0;
    if (empty) empty.hidden = hasItems;
    list.hidden = !hasItems;
    applySwatchSprite(list);

    var shipping = document.getElementById("cart-shipping-note");
    var subtotalNode = document.getElementById("cart-subtotal");
    var feeNode = document.getElementById("cart-shipping-fee");

    var hasLocation = Boolean(selectedProvince && selectedCity);
    var fee = shippingFee();
    var minimum = SHOP.freeShippingFrom || 0;

    if (subtotalNode) subtotalNode.textContent = formatPrice(basketTotal());
    if (feeNode) {
      feeNode.textContent = !hasItems
        ? "₱0"
        : !hasLocation
          ? "Choose city"
          : fee === 0
            ? "Free"
            : formatPrice(fee);
    }
    if (total) total.textContent = formatPrice(grandTotal());

    var hint = document.getElementById("cart-shipping-hint");
    if (hint) {
      if (hasItems && hasLocation && fee > 0) {
        hint.textContent =
          "J&T " +
          formatPrice(destinationRate()) +
          " + " +
          formatPrice(shippingInsurance(basketTotal())) +
          " insurance";
        hint.hidden = false;
      } else {
        hint.hidden = true;
      }
    }

    if (shipping) {
      shipping.classList.toggle("is-free", hasItems && fee === 0);
      if (!hasItems || !hasLocation) {
        shipping.textContent = "Choose your province and city to see the shipping fee.";
      } else if (fee === 0) {
        shipping.textContent = "Free shipping on this order.";
      } else if (minimum) {
        shipping.textContent =
          "Shipping to " +
          locationLabel() +
          ": " +
          formatPrice(fee) +
          " · J&T. " +
          formatPrice(minimum - basketTotal()) +
          " more for free shipping.";
      } else {
        shipping.textContent =
          "Shipping to " + locationLabel() + ": " + formatPrice(fee) + " · J&T.";
      }
    }

    var provinceSelect = document.getElementById("cart-province");
    var citySelect = document.getElementById("cart-city");
    if (provinceSelect && citySelect) {
      provinceSelect.value = selectedProvince;

      var cities = citiesFor(selectedProvince);
      citySelect.innerHTML = "";
      var placeholder = document.createElement("option");
      placeholder.value = "";
      placeholder.textContent = cities.length ? "Choose city…" : "Choose province first";
      citySelect.appendChild(placeholder);

      cities.forEach(function (city) {
        var option = document.createElement("option");
        option.value = city[1];
        option.textContent = city[0];
        citySelect.appendChild(option);
      });

      citySelect.disabled = cities.length === 0;
      citySelect.value = selectedCity;
    }

    var save = document.getElementById("cart-save");
    var copy = document.getElementById("cart-copy");
    var clear = document.getElementById("cart-clear");
    if (save) save.disabled = !hasItems;
    if (copy) copy.disabled = !hasItems;
    if (clear) clear.hidden = !hasItems;

    updateBadge();
  }

  /* ---------- share the order ---------- */

  function orderText() {
    var lines = ["Hi Lucky Loops PH! I'd like to order:", ""];

    basket.forEach(function (item, index) {
      var product = findProduct(item.productId);
      var size = findSize(item.sizeId);
      if (!product || !size) return;
      lines.push(
        index +
          1 +
          ". " +
          item.qty +
          "× " +
          product.name +
          " — " +
          size.label +
          " — " +
          item.colour +
          " — " +
          formatPrice(size.price * item.qty),
      );
    });

    var hasLocation = Boolean(selectedProvince && selectedCity);
    var fee = shippingFee();

    lines.push("", "Bracelets: " + formatPrice(basketTotal()));
    if (hasLocation) {
      lines.push(
        "Shipping to " + locationLabel() + ": " + (fee === 0 ? "Free" : formatPrice(fee)),
      );
      lines.push("Total: " + formatPrice(grandTotal()));
    } else {
      lines.push("Shipping: to be confirmed (tell us your province and city).");
      lines.push("Total (bracelets): " + formatPrice(basketTotal()));
    }
    lines.push("(No online checkout — send this summary to us on Instagram or Facebook to confirm.)");
    return lines.join("\n");
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }

    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-1000px";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();

      var ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (error) {
        ok = false;
      }

      document.body.removeChild(area);
      if (ok) resolve();
      else reject(new Error("copy failed"));
    });
  }

  var toastTimer = null;

  function toast(message) {
    var node = document.getElementById("toast");
    if (!node) return;
    node.textContent = message;
    node.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      node.classList.remove("is-visible");
    }, 2200);
  }

  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      if (!src) {
        reject(new Error("no image"));
        return;
      }
      var img = new Image();
      img.onload = function () {
        resolve(img);
      };
      img.onerror = function () {
        reject(new Error("image failed"));
      };
      img.src = src;
    });
  }

  function wrapLines(ctx, text, x, y, maxWidth, lineHeight) {
    var words = text.split(" ");
    var line = "";
    var currentY = y;

    words.forEach(function (word) {
      var test = line ? line + " " + word : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, currentY);
        line = word;
        currentY += lineHeight;
      } else {
        line = test;
      }
    });

    if (line) ctx.fillText(line, x, currentY);
    return currentY + lineHeight;
  }

  function renderOrderCard(logo) {
    return new Promise(function (resolve, reject) {
      var width = 1080;
      var height = Math.max(960, 740 + basket.length * 82);
      var canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      var ctx = canvas.getContext("2d");

      // ivory background + inset gold rule
      ctx.fillStyle = "#fbf7f0";
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = "#c9a44c";
      ctx.lineWidth = 2;
      ctx.strokeRect(36, 36, width - 72, height - 72);

      var y = 96;

      if (logo) {
        var box = 210;
        ctx.drawImage(logo, (width - box) / 2, y, box, box);
        y += box + 46;
      } else {
        ctx.beginPath();
        ctx.arc(width / 2, y + 80, 78, 0, Math.PI * 2);
        ctx.fillStyle = "#4e020b";
        ctx.fill();
        ctx.strokeStyle = "#c9a44c";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "#e2c684";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "56px Marcellus, Georgia, serif";
        ctx.fillText("LL", width / 2, y + 82);
        y += 210;

        ctx.fillStyle = "#4e020b";
        ctx.font = "44px Marcellus, Georgia, serif";
        ctx.fillText("LUCKY LOOPS PH", width / 2, y);
        y += 34;
        ctx.fillStyle = "#756162";
        ctx.font = "21px Jost, Arial, sans-serif";
        ctx.fillText("MACRAMÉ & NATURAL CRYSTALS", width / 2, y);
        y += 40;
        ctx.textBaseline = "alphabetic";
      }

      ctx.strokeStyle = "#c9a44c";
      ctx.beginPath();
      ctx.moveTo(90, y);
      ctx.lineTo(width - 90, y);
      ctx.stroke();
      y += 52;

      ctx.textAlign = "left";
      ctx.fillStyle = "#a7832f";
      ctx.font = "20px Jost, Arial, sans-serif";
      ctx.fillText("ORDER SUMMARY", 90, y);

      var date = new Date().toLocaleDateString("en-PH", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
      ctx.textAlign = "right";
      ctx.fillStyle = "#756162";
      ctx.fillText(date, width - 90, y);
      y += 54;

      basket.forEach(function (item) {
        var product = findProduct(item.productId);
        var size = findSize(item.sizeId);
        if (!product || !size) return;

        ctx.textAlign = "left";
        ctx.fillStyle = "#2b1119";
        ctx.font = "31px Marcellus, Georgia, serif";
        ctx.fillText(item.qty + "× " + product.name, 90, y);

        ctx.textAlign = "right";
        ctx.fillStyle = "#4e020b";
        ctx.font = "26px Jost, Arial, sans-serif";
        ctx.fillText(formatPrice(size.price * item.qty), width - 90, y);
        y += 32;

        ctx.textAlign = "left";
        ctx.fillStyle = "#756162";
        ctx.font = "22px Jost, Arial, sans-serif";
        ctx.fillText(size.label + " · " + item.colour, 90, y);
        y += 50;
      });

      ctx.strokeStyle = "#e7dbca";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(90, y);
      ctx.lineTo(width - 90, y);
      ctx.stroke();
      y += 48;

      var hasLocation = Boolean(selectedProvince && selectedCity);
      var fee = shippingFee();

      ctx.textAlign = "left";
      ctx.fillStyle = "#756162";
      ctx.font = "20px Jost, Arial, sans-serif";
      ctx.fillText("SHIPPING", 90, y);

      ctx.textAlign = "right";
      ctx.fillText(
        hasLocation
          ? (fee === 0 ? "Free" : formatPrice(fee)) + " · " + locationLabel()
          : "To be confirmed",
        width - 90,
        y,
      );
      y += 38;

      ctx.textAlign = "left";
      ctx.fillStyle = "#756162";
      ctx.font = "20px Jost, Arial, sans-serif";
      ctx.fillText("TOTAL", 90, y);

      ctx.textAlign = "right";
      ctx.fillStyle = "#4e020b";
      ctx.font = "46px Marcellus, Georgia, serif";
      ctx.fillText(formatPrice(grandTotal()), width - 90, y + 2);

      var footer = height - 222;
      ctx.textAlign = "center";

      ctx.fillStyle = "#4e020b";
      ctx.font = "22px Jost, Arial, sans-serif";
      ctx.fillText("Message us to order · instagram.com/luckyloopsph", width / 2, footer);

      ctx.fillStyle = "#756162";
      ctx.font = "20px Jost, Arial, sans-serif";
      ctx.fillText("facebook.com/luckyloopsph", width / 2, footer + 36);
      ctx.fillText("Handmade in 1–2 days (3–5 for sold-out colour) · GCash or Maya · J&T", width / 2, footer + 72);
      ctx.fillText(
        hasLocation
          ? "Shipping estimate for " + locationLabel() + ". Final fee confirmed on message."
          : "Choose your province and city in the basket for a shipping estimate.",
        width / 2,
        footer + 108,
      );
      ctx.fillText("No online checkout — send this screenshot to us on Instagram or Facebook.", width / 2, footer + 144);

      try {
        canvas.toBlob(function (blob) {
          if (blob) resolve(blob);
          else reject(new Error("could not export"));
        }, "image/png");
      } catch (error) {
        reject(error);
      }
    });
  }

  function downloadBlob(blob) {
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = "lucky-loops-order.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 4000);
  }

  function saveOrderImage() {
    if (!basket.length) {
      toast("Your basket is empty");
      return;
    }

    loadImage(SHOP.logoFull || SHOP.logo)
      .then(function (logo) {
        return renderOrderCard(logo).catch(function () {
          // file:// can taint the canvas ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â draw the monogram instead.
          return renderOrderCard(null);
        });
      })
      .then(function (blob) {
        downloadBlob(blob);
        toast("Order image saved");
      })
      .catch(function () {
        toast("Could not save the image ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â screenshot the basket instead");
      });
  }

  function showCopyFallback() {
    var copyDialog = document.getElementById("copy-dialog");
    var area = document.getElementById("copy-text");
    if (!copyDialog || !area) return;

    area.value = orderText();
    if (typeof copyDialog.showModal === "function") copyDialog.showModal();
    else copyDialog.setAttribute("open", "");

    area.focus();
    area.select();
  }

  /* ---------- navigation ---------- */

  function setupNavigation() {
    var toggle = document.querySelector(".nav-toggle");
    var mobile = document.getElementById("site-nav-mobile");
    if (!toggle || !mobile) return;

    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      mobile.hidden = open;
    });

    mobile.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        toggle.setAttribute("aria-expanded", "false");
        mobile.hidden = true;
      });
    });
  }

  function setupSearch() {
    var input = document.getElementById("search");
    if (input) {
      input.addEventListener("input", function () {
        query = input.value;
        renderGrid();
      });
    }

    var clear = document.getElementById("clear-filters");
    if (clear) {
      clear.addEventListener("click", function () {
        query = "";
        var field = document.getElementById("search");
        if (field) field.value = "";
        renderGrid();
      });
    }
  }

  function setupDialog() {
    if (!dialog) return;

    document.querySelectorAll("[data-close-dialog]").forEach(function (button) {
      button.addEventListener("click", closeProduct);
    });

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) closeProduct();
    });

    dialog.addEventListener("cancel", function (event) {
      event.preventDefault();
      closeProduct();
    });

    var add = document.getElementById("dialog-add");
    if (add) {
      add.addEventListener("click", function () {
        if (!currentProduct) return;
        addItem(currentProduct, dialogSizeID, dialogColour);
        toast("Added to basket");
        closeProduct();
        openCart();
      });
    }
  }

  function setupBasket() {
    document.querySelectorAll("[data-open-cart]").forEach(function (button) {
      button.addEventListener("click", openCart);
    });

    var provinceSelect = document.getElementById("cart-province");
    var citySelect = document.getElementById("cart-city");
    if (provinceSelect && typeof PH_LOCATIONS !== "undefined") {
      Object.keys(PH_LOCATIONS)
        .sort()
        .forEach(function (province) {
          var option = document.createElement("option");
          option.value = province;
          option.textContent = prettyPlace(province);
          provinceSelect.appendChild(option);
        });
      provinceSelect.value = selectedProvince;

      provinceSelect.addEventListener("change", function () {
        selectedProvince = provinceSelect.value;
        selectedCity = "";
        saveLocation();
        renderBasket();
      });

      if (citySelect) {
        citySelect.addEventListener("change", function () {
          selectedCity = citySelect.value;
          saveLocation();
          renderBasket();
        });
      }
    }

    document.querySelectorAll("[data-close-cart]").forEach(function (button) {
      button.addEventListener("click", closeCart);
    });

    if (backdrop) {
      backdrop.addEventListener("click", closeCart);
    }

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && drawerOpen) closeCart();
    });

    var save = document.getElementById("cart-save");
    if (save) save.addEventListener("click", saveOrderImage);

    var copy = document.getElementById("cart-copy");
    if (copy) {
      copy.addEventListener("click", function () {
        if (!basket.length) {
          toast("Your basket is empty");
          return;
        }
        copyText(orderText())
          .then(function () {
            toast("Order copied ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â paste it in Messenger");
          })
          .catch(function () {
            showCopyFallback();
          });
      });
    }

    var clear = document.getElementById("cart-clear");
    if (clear) {
      clear.addEventListener("click", function () {
        if (!basket.length) return;
        if (window.confirm("Clear your basket?")) {
          basket = [];
          saveBasket();
          renderBasket();
          toast("Basket cleared");
        }
      });
    }

    var copyDialog = document.getElementById("copy-dialog");
    if (copyDialog) {
      document.querySelectorAll("[data-close-copy]").forEach(function (button) {
        button.addEventListener("click", function () {
          if (typeof copyDialog.close === "function") copyDialog.close();
          else copyDialog.removeAttribute("open");
        });
      });

      copyDialog.addEventListener("click", function (event) {
        if (event.target === copyDialog) copyDialog.close();
      });

      copyDialog.addEventListener("cancel", function () {
        if (typeof copyDialog.close === "function") copyDialog.close();
      });
    }

    var again = document.getElementById("copy-again");
    if (again) {
      again.addEventListener("click", function () {
        var area = document.getElementById("copy-text");
        if (!area) return;
        copyText(area.value)
          .then(function () {
            toast("Copied");
          })
          .catch(function () {
            area.focus();
            area.select();
            toast("Press Ctrl+C to copy");
          });
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    applyLogo();
    applySettings();
    setupHeroPhoto();
    renderColours();
    renderGrid();
    renderBasket();
    setupNavigation();
    setupSearch();
    setupDialog();
    setupBasket();
  });
})();
