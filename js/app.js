(function () {
  "use strict";

  var DATA = window.TIBET_DATA;
  var LOOKS = DATA.LOOKS;
  var SHOP_CATEGORIES = DATA.SHOP_CATEGORIES || [];
  var SHOP_ITEMS = DATA.SHOP_ITEMS || [];
  var ANGLES = DATA.ANGLES;
  var ANGLE_LABELS = DATA.ANGLE_LABELS;
  var STORAGE_KEY = "tibet_drop01_cart_v1";
  var FAVS_KEY = "tibet_favs_v1";

  var state = {
    activeLookIdx: 0,
    activeItemId: null,
    angleDeg: 0,
    selectedSize: "M",
    autoRotate: false,
    autoRafId: null,
    lastFrameTime: 0,
    isDragging: false,
    dragAxisLocked: null,
    dragStartX: 0,
    dragStartY: 0,
    dragStartAngle: 0,
    isZoomed: false,
    activeView: "explore",
    shopCategory: "all",
    shopSort: "featured",
    collectionFilter: "all",
    collectionSort: "featured",
    favorites: loadFavorites(),
    cart: loadCart(),
    orderConfirmed: false
  };

  var els = {
    heroImage: document.getElementById("hero-image"),
    sceneStage: document.getElementById("scene-stage"),
    hotspotsLayer: document.getElementById("hotspots-layer"),
    brandHomeBtn: document.getElementById("brand-home-btn"),
    navLinks: Array.prototype.slice.call(document.querySelectorAll(".nav-link")),
    openCartBtn: document.getElementById("open-cart-btn"),
    cartCount: document.getElementById("cart-count"),

    modal360: document.getElementById("modal-360"),
    turntableStage: document.getElementById("turntable-stage"),
    turntableFrame: document.getElementById("turntable-frame"),
    turnImgA: document.getElementById("turn-img-a"),
    turnImgB: document.getElementById("turn-img-b"),
    angleBadge: document.getElementById("viewer-angle-badge"),
    angleBtns: Array.prototype.slice.call(document.querySelectorAll(".angle-btn")),
    toggleAutoBtn: document.getElementById("toggle-autorotate"),
    toggleZoomBtn: document.getElementById("toggle-zoom"),
    prevLookBtn: document.getElementById("prev-look-btn"),
    nextLookBtn: document.getElementById("next-look-btn"),
    lookCounter: document.getElementById("look-counter"),

    personTag: document.getElementById("viewer-person-tag"),
    backToLookBtn: document.getElementById("back-to-look-btn"),
    garmentTitle: document.getElementById("viewer-garment-title"),
    garmentPrice: document.getElementById("viewer-price"),
    garmentDesc: document.getElementById("viewer-description"),
    specsGrid: document.getElementById("viewer-specs"),
    lookItemsSection: document.getElementById("look-items-section"),
    lookItemsList: document.getElementById("look-items-list"),
    sizeOptions: document.getElementById("size-options"),
    addToCartBtn: document.getElementById("add-to-cart-btn"),

    modalAtelier: document.getElementById("modal-atelier"),
    atelierToCollectionBtn: document.getElementById("atelier-to-collection-btn"),

    cartDrawer: document.getElementById("cart-drawer"),
    cartBody: document.getElementById("cart-body"),
    cartFooter: document.getElementById("cart-footer"),
    cartSubtotal: document.getElementById("cart-subtotal"),
    checkoutBtn: document.getElementById("checkout-btn"),

    shopView: document.getElementById("shop-view"),
    shopCategories: document.getElementById("shop-categories"),
    shopHeading: document.getElementById("shop-heading"),
    shopCount: document.getElementById("shop-count"),
    shopSort: document.getElementById("shop-sort"),
    shopGrid: document.getElementById("shop-grid"),

    collectionView: document.getElementById("collection-view"),
    collectionFilters: document.getElementById("collection-filters"),
    collectionHeading: document.getElementById("collection-heading"),
    collectionCount: document.getElementById("collection-count"),
    collectionSort: document.getElementById("collection-sort"),
    collectionGrid: document.getElementById("collection-grid"),

    mobileLooksGrid: document.getElementById("mobile-looks-grid"),
    mobileToShopBtn: document.getElementById("mobile-to-shop-btn")
  };

  function loadFavorites() {
    try {
      var raw = window.localStorage.getItem(FAVS_KEY);
      var favorites = raw ? JSON.parse(raw) : [];
      return Array.isArray(favorites) ? favorites : [];
    } catch (e) {
      return [];
    }
  }

  function saveFavorites() {
    try {
      window.localStorage.setItem(FAVS_KEY, JSON.stringify(state.favorites));
    } catch (e) {
      /* ignore */
    }
  }

  function loadCart() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var cart = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(cart)) return [];
      return cart.filter(function (item) {
        return item && typeof item.id === "string" && typeof item.size === "string" &&
          Number.isSafeInteger(item.qty) && item.qty > 0;
      });
    } catch (e) {
      return [];
    }
  }

  function saveCart() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
    } catch (e) {
      /* ignore storage unavailability */
    }
  }

  function normalizeAngle(deg) {
    return ((deg % 360) + 360) % 360;
  }

  function syncSceneRatio() {
    if (!els.heroImage || !els.sceneStage) return;
    if (els.heroImage.naturalWidth && els.heroImage.naturalHeight) {
      var ratio = els.heroImage.naturalWidth / els.heroImage.naturalHeight;
      els.sceneStage.style.setProperty("--img-ratio", String(ratio));
    }
  }

  function buildInvisibleHotspots() {
    els.hotspotsLayer.innerHTML = "";
    LOOKS.forEach(function (look, idx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "person-hitbox";
      btn.style.left = look.hitbox.left + "%";
      btn.style.top = look.hitbox.top + "%";
      btn.style.width = look.hitbox.width + "%";
      btn.style.height = look.hitbox.height + "%";
      btn.setAttribute("aria-label", "Explorar look " + look.index + " en 360°");
      btn.addEventListener("click", function () {
        openLookViewer(idx);
      });
      els.hotspotsLayer.appendChild(btn);
    });
  }

  function buildMobileHomeLooks() {
    if (!els.mobileLooksGrid) return;
    els.mobileLooksGrid.innerHTML = "";
    LOOKS.forEach(function (look, idx) {
      var card = document.createElement("button");
      card.type = "button";
      card.className = "mobile-look-card";
      card.innerHTML =
        '<div class="mobile-look-media">' +
          '<img src="' + look.angles[0] + '" alt="' + look.garment + " — Look " + look.index + '">' +
          '<span class="mobile-look-tag">LOOK ' + look.index + "</span>" +
        "</div>" +
        '<div class="mobile-look-body">' +
          '<span class="mobile-look-title">' + look.garment + "</span>" +
          '<span class="mobile-look-price">€' + look.price + ",00</span>" +
        "</div>";
      card.addEventListener("click", function () {
        openLookViewer(idx);
      });
      els.mobileLooksGrid.appendChild(card);
    });
  }

  var COLLECTION_FILTERS = [
    { id: "all", label: "Todos los Looks" },
    { id: "sets", label: "Conjuntos" },
    { id: "single", label: "Pieza única" }
  ];

  function renderCollectionFilters() {
    if (!els.collectionFilters) return;
    els.collectionFilters.innerHTML = "";
    COLLECTION_FILTERS.forEach(function (f) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "shop-cat-btn" + (state.collectionFilter === f.id ? " is-active" : "");
      btn.textContent = f.label;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", state.collectionFilter === f.id ? "true" : "false");
      btn.addEventListener("click", function () {
        state.collectionFilter = f.id;
        renderCollectionFilters();
        buildCollectionGrid();
      });
      els.collectionFilters.appendChild(btn);
    });
  }

  function viewInShop(item) {
    state.shopCategory = item.category;
    openShopView();
    var card = Array.from(els.shopGrid.children).find(function (node) {
      return node.dataset.productId === item.id;
    });
    if (card) card.scrollIntoView({ block: "center" });
    openLookViewer(item.lookIdx, item.itemId);
    els.modal360.querySelector(".viewer-card").scrollTop = 0;
    els.modal360.querySelector(".viewer-info-col").scrollTop = 0;
  }

  function buildCollectionGrid() {
    if (!els.collectionGrid) return;
    var activeFilter = COLLECTION_FILTERS.find(function (f) { return f.id === state.collectionFilter; }) || COLLECTION_FILTERS[0];
    var indexed = LOOKS.map(function (look, idx) {
      return { look: look, idx: idx };
    }).filter(function (entry) {
      var hasSet = entry.look.items && entry.look.items.length > 0;
      if (state.collectionFilter === "sets") return hasSet;
      if (state.collectionFilter === "single") return !hasSet;
      return true;
    });

    if (state.collectionSort === "price-asc") {
      indexed.sort(function (a, b) { return a.look.price - b.look.price; });
    } else if (state.collectionSort === "price-desc") {
      indexed.sort(function (a, b) { return b.look.price - a.look.price; });
    }

    if (els.collectionHeading && activeFilter) els.collectionHeading.textContent = activeFilter.label;
    if (els.collectionCount) els.collectionCount.textContent = "(" + indexed.length + ")";

    els.collectionGrid.innerHTML = "";
    indexed.forEach(function (entry) {
      var look = entry.look;
      var idx = entry.idx;
      var card = document.createElement("article");
      card.className = "shop-card";
      var isFav = state.favorites.indexOf(look.id) !== -1;

      var dotsHtml = ANGLES.map(function (ang) {
        return '<button type="button" class="shop-dot-btn' + (ang === 0 ? " is-active" : "") + '" data-ang="' + ang + '" aria-label="Vista ' + ang + '°"></button>';
      }).join("");

      var metaText = look.items && look.items.length ? (look.items.length + " prendas combinadas") : "Pieza única";

      card.innerHTML =
        '<div class="shop-card-media collection-card-media">' +
          '<img class="shop-card-img" src="' + look.angles[0] + '" alt="' + look.garment + " — Look " + look.index + '">' +
          '<span class="shop-badge-new">LOOK ' + look.index + "</span>" +
          '<button type="button" class="shop-fav-btn' + (isFav ? " is-fav" : "") + '" aria-label="Guardar favorito">' + (isFav ? "★" : "☆") + "</button>" +
          '<div class="shop-dots">' + dotsHtml + "</div>" +
          '<button type="button" class="shop-badge-360" aria-label="Explorar look en 360°">360°</button>' +
        "</div>" +
        '<div class="shop-card-info">' +
          '<h3 class="shop-card-title">' + look.garment + "</h3>" +
          '<div class="shop-card-price">€' + look.price + ",00</div>" +
          '<span class="collection-card-meta">' + metaText + "</span>" +
        "</div>";

      var imgEl = card.querySelector(".shop-card-img");
      var titleEl = card.querySelector(".shop-card-title");
      var badge360 = card.querySelector(".shop-badge-360");
      var favBtn = card.querySelector(".shop-fav-btn");
      var dotBtns = Array.prototype.slice.call(card.querySelectorAll(".shop-dot-btn"));

      function openDetail() {
        openLookViewer(idx);
      }

      imgEl.addEventListener("click", openDetail);
      titleEl.addEventListener("click", openDetail);
      badge360.addEventListener("click", function (e) {
        e.stopPropagation();
        openDetail();
      });

      dotBtns.forEach(function (dBtn) {
        dBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          var ang = Number(dBtn.getAttribute("data-ang"));
          imgEl.src = look.angles[ang];
          dotBtns.forEach(function (b) { b.classList.toggle("is-active", b === dBtn); });
        });
      });

      favBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        var pos = state.favorites.indexOf(look.id);
        if (pos === -1) state.favorites.push(look.id);
        else state.favorites.splice(pos, 1);
        saveFavorites();
        var nowFav = state.favorites.indexOf(look.id) !== -1;
        favBtn.classList.toggle("is-fav", nowFav);
        favBtn.textContent = nowFav ? "★" : "☆";
      });

      var single = SHOP_ITEMS.find(function (item) { return item.id === look.id; });
      if (single) {
        var link = document.createElement("button");
        link.type = "button";
        link.className = "collection-shop-link";
        link.textContent = "Ver en tienda →";
        link.setAttribute("aria-label", "Ver en tienda · " + single.garment);
        link.addEventListener("click", function () { viewInShop(single); });
        card.querySelector(".shop-card-info").appendChild(link);
      }
      els.collectionGrid.appendChild(card);
    });
  }

  function preloadAngles(anglesMap) {
    ANGLES.forEach(function (a) {
      var img = new Image();
      img.src = anglesMap[a];
    });
  }

  function getActiveProduct() {
    var look = LOOKS[state.activeLookIdx];
    if (state.activeItemId && look.items && look.items.length) {
      var found = look.items.find(function (it) { return it.id === state.activeItemId; });
      if (found) return found;
    }
    return look;
  }

  function findCatalogEntry(id) {
    for (var i = 0; i < LOOKS.length; i++) {
      var look = LOOKS[i];
      if (look.id === id) {
        return {
          id: look.id,
          garment: look.garment,
          price: look.price,
          thumb: look.angles[0],
          subtitle: "Look " + look.index
        };
      }
      if (look.items && look.items.length) {
        for (var j = 0; j < look.items.length; j++) {
          var item = look.items[j];
          if (item.id === id) {
            return {
              id: item.id,
              garment: item.garment,
              price: item.price,
              thumb: item.thumb || item.angles[0],
              subtitle: "Look " + look.index + " · Prenda individual"
            };
          }
        }
      }
    }
    var fallback = LOOKS[0];
    return {
      id: fallback.id,
      garment: fallback.garment,
      price: fallback.price,
      thumb: fallback.angles[0],
      subtitle: "Look " + fallback.index
    };
  }

  function setNavActive(target) {
    els.navLinks.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-nav") === target);
    });
  }

  function setActivePage(view) {
    state.activeView = view;
    if (view === "explore") document.getElementById("top").scrollTop = 0;
    els.shopView.hidden = view !== "shop";
    els.collectionView.hidden = view !== "collection";
    document.body.classList.toggle("is-shop-open", view === "shop" || view === "collection");
    setNavActive(view);
  }

  function closeAllModals(keepPage) {
    if (state.orderConfirmed) {
      state.orderConfirmed = false;
      renderCart();
    }
    stopAutoRotate();
    els.modal360.hidden = true;
    els.modalAtelier.hidden = true;
    els.cartDrawer.hidden = true;
    if (keepPage === false) {
      setActivePage("explore");
    } else {
      setNavActive(state.activeView);
    }
  }

  function openModal(modalEl, navKey) {
    closeAllModals(true);
    modalEl.hidden = false;
    if (navKey) setNavActive(navKey);
  }

  function openShopView() {
    closeAllModals(true);
    setActivePage("shop");
    els.shopView.scrollTop = 0;
    renderShopCategories();
    renderShopGrid();
  }

  function openCollectionView() {
    closeAllModals(true);
    setActivePage("collection");
    els.collectionView.scrollTop = 0;
    renderCollectionFilters();
    buildCollectionGrid();
  }

  function renderShopCategories() {
    if (!els.shopCategories) return;
    els.shopCategories.innerHTML = "";
    SHOP_CATEGORIES.forEach(function (cat) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "shop-cat-btn" + (state.shopCategory === cat.id ? " is-active" : "");
      btn.textContent = cat.label;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", state.shopCategory === cat.id ? "true" : "false");
      btn.addEventListener("click", function () {
        state.shopCategory = cat.id;
        els.shopView.scrollTop = 0;
        renderShopCategories();
        renderShopGrid();
      });
      els.shopCategories.appendChild(btn);
    });
  }

  function addItemToCart(productId, size) {
    state.orderConfirmed = false;
    var existing = state.cart.find(function (item) {
      return item.id === productId && item.size === size;
    });
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({ id: productId, size: size, qty: 1 });
    }
    saveCart();
    renderCart();
  }

  function renderShopGrid() {
    if (!els.shopGrid) return;
    var activeCat = SHOP_CATEGORIES.find(function (c) { return c.id === state.shopCategory; }) || SHOP_CATEGORIES[0];
    var list = SHOP_ITEMS.filter(function (it) {
      return state.shopCategory === "all" || it.category === state.shopCategory;
    }).slice();

    if (state.shopSort === "price-asc") {
      list.sort(function (a, b) { return a.price - b.price; });
    } else if (state.shopSort === "price-desc") {
      list.sort(function (a, b) { return b.price - a.price; });
    }

    if (els.shopHeading && activeCat) els.shopHeading.textContent = activeCat.label;
    if (els.shopCount) els.shopCount.textContent = "(" + list.length + ")";

    els.shopGrid.innerHTML = "";
    list.forEach(function (item) {
      var card = document.createElement("article");
      card.className = "shop-card";
      card.dataset.productId = item.id;
      var activeAngle = item.defaultAngle || 0;
      var isFav = state.favorites.indexOf(item.id) !== -1;
      var slides = (item.cardSlides && item.cardSlides.length)
        ? item.cardSlides
        : ANGLES.map(function (ang) { return item.angles[ang]; });
      var initialIdx = (item.cardSlides && item.cardSlides.length) ? 0 : Math.max(0, ANGLES.indexOf(activeAngle));

      var dotsHtml = slides.map(function (src, sIdx) {
        return '<button type="button" class="shop-dot-btn' + (sIdx === initialIdx ? " is-active" : "") + '" data-slide="' + sIdx + '" aria-label="Vista ' + (sIdx + 1) + '"></button>';
      }).join("");

      var sizesHtml = item.sizes.map(function (sz) {
        return '<button type="button" class="shop-qsize-btn" data-size="' + sz + '">' + sz + "</button>";
      }).join("");

      card.innerHTML =
        '<div class="shop-card-media">' +
          '<img class="shop-card-img" src="' + slides[initialIdx] + '" alt="' + item.garment + '">' +
          (item.isNew ? '<span class="shop-badge-new">NUEVO</span>' : "") +
          '<button type="button" class="shop-fav-btn' + (isFav ? " is-fav" : "") + '" aria-label="Guardar favorito">' + (isFav ? "★" : "☆") + "</button>" +
          '<div class="shop-dots">' + dotsHtml + "</div>" +
          '<button type="button" class="shop-quick-btn" aria-label="Añadir rápido">+</button>' +
          '<div class="shop-quick-sizes" hidden>' + sizesHtml + "</div>" +
        "</div>" +
        '<div class="shop-card-info">' +
          '<h3 class="shop-card-title">' + item.garment + "</h3>" +
          '<div class="shop-card-price">€' + item.price + ",00</div>" +
          '<span class="shop-swatch" style="background:' + item.colorHex + '" title="' + item.colorName + '"></span>' +
        "</div>";

      var mediaEl = card.querySelector(".shop-card-media");
      var imgEl = card.querySelector(".shop-card-img");
      var titleEl = card.querySelector(".shop-card-title");
      var favBtn = card.querySelector(".shop-fav-btn");
      var quickBtn = card.querySelector(".shop-quick-btn");
      var quickSizes = card.querySelector(".shop-quick-sizes");
      var dotBtns = Array.prototype.slice.call(card.querySelectorAll(".shop-dot-btn"));

      function openDetail() {
        openLookViewer(item.lookIdx, item.itemId);
      }

      imgEl.addEventListener("click", openDetail);
      titleEl.addEventListener("click", openDetail);

      dotBtns.forEach(function (dBtn) {
        dBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          var sIdx = Number(dBtn.getAttribute("data-slide"));
          imgEl.src = slides[sIdx];
          dotBtns.forEach(function (b) { b.classList.toggle("is-active", b === dBtn); });
        });
      });

      favBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        var pos = state.favorites.indexOf(item.id);
        if (pos === -1) state.favorites.push(item.id);
        else state.favorites.splice(pos, 1);
        saveFavorites();
        var nowFav = state.favorites.indexOf(item.id) !== -1;
        favBtn.classList.toggle("is-fav", nowFav);
        favBtn.textContent = nowFav ? "★" : "☆";
      });

      quickBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        quickSizes.hidden = !quickSizes.hidden;
      });

      quickSizes.addEventListener("click", function (e) {
        e.stopPropagation();
      });

      card.querySelectorAll(".shop-qsize-btn").forEach(function (sBtn) {
        sBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          var sz = sBtn.getAttribute("data-size");
          addItemToCart(item.id, sz);
          quickSizes.innerHTML = '<span class="shop-quick-toast">Añadido (' + sz + ") ✓</span>";
          window.setTimeout(function () {
            quickSizes.hidden = true;
            quickSizes.innerHTML = sizesHtml;
            renderShopGrid();
          }, 900);
        });
      });

      mediaEl.addEventListener("mouseleave", function () {
        if (!quickSizes.hidden) quickSizes.hidden = true;
      });

      els.shopGrid.appendChild(card);
    });
  }

  function renderLookItemsList(look) {
    var shopLinks = state.activeView !== "shop";
    var items = shopLinks ? SHOP_ITEMS.filter(function (item) {
      return item.lookIdx === state.activeLookIdx;
    }) : (look.items || []);
    if (!items.length) {
      els.lookItemsSection.hidden = true;
      els.lookItemsList.innerHTML = "";
      return;
    }

    els.lookItemsSection.hidden = false;
    els.lookItemsList.innerHTML = "";

    els.lookItemsSection.querySelector(".look-items-label").textContent =
      shopLinks && items.length === 1 ? "PRENDA DE ESTE LOOK" : "PRENDAS DE ESTE LOOK";
    items.forEach(function (item) {
      var thumb = item.thumb || (item.cardSlides && item.cardSlides[0]) || item.angles[item.defaultAngle || 0];
      var row = document.createElement("button");
      row.type = "button";
      row.className = "look-item-row" + (state.activeItemId === item.id ? " is-active" : "");
      row.innerHTML =
        '<img class="look-item-thumb" src="' + thumb + '" alt="' + item.garment + '">' +
        '<span class="look-item-meta">' +
          '<span class="look-item-name">' + item.garment + "</span>" +
          '<span class="look-item-price">' + item.price + (shopLinks ? " € · Ver en tienda" : " €") + "</span>" +
        "</span>" +
        '<span class="look-item-arrow" aria-hidden="true">→</span>';

      row.addEventListener("click", function () {
        if (shopLinks) return viewInShop(item);
        if (state.activeItemId === item.id) return;
        selectLookItem(item.id);
      });
      els.lookItemsList.appendChild(row);
    });
  }

  // La ficha conserva los datos de la prenda, pero muestra el look de cuerpo entero.
  function viewerAngles(product) {
    return state.activeView === "shop" ? LOOKS[state.activeLookIdx].angles : product.angles;
  }

  function renderActiveViewerProduct() {
    var look = LOOKS[state.activeLookIdx];
    var product = getActiveProduct();
    var isSingle = Boolean(state.activeItemId && product !== look);

    els.turntableStage.classList.toggle("full-look", state.activeView === "shop");
    preloadAngles(viewerAngles(product));

    els.backToLookBtn.hidden = !isSingle;
    els.personTag.textContent = state.activeView === "shop" && !look.items?.length ? "TIENDA · PRENDA INDIVIDUAL" : isSingle ? ("LOOK " + look.index + " · PRENDA INDIVIDUAL") : ("LOOK " + look.index);
    els.garmentTitle.textContent = product.garment;
    els.garmentPrice.textContent = product.price + " €";
    els.garmentDesc.textContent = product.description;
    els.lookCounter.textContent = look.index + " / 0" + LOOKS.length;

    els.specsGrid.innerHTML = product.specs.map(function (s) {
      return '<div class="spec-item"><dt>' + s.label + "</dt><dd>" + s.value + "</dd></div>";
    }).join("");

    renderLookItemsList(look);
    renderSizeOptions(product.sizes);
    renderTurntable();
  }

  function selectLookItem(itemId) {
    var look = LOOKS[state.activeLookIdx];
    var item = look.items && look.items.find(function (it) { return it.id === itemId; });
    if (!item) return;
    stopAutoRotate();
    state.activeItemId = item.id;
    state.angleDeg = typeof item.defaultAngle === "number" ? item.defaultAngle : 0;
    state.isZoomed = false;
    els.toggleZoomBtn.setAttribute("aria-pressed", "false");
    els.turntableStage.classList.remove("is-zoomed");
    renderActiveViewerProduct();
  }

  function returnToFullLook() {
    stopAutoRotate();
    state.activeItemId = null;
    state.angleDeg = 0;
    state.isZoomed = false;
    els.toggleZoomBtn.setAttribute("aria-pressed", "false");
    els.turntableStage.classList.remove("is-zoomed");
    renderActiveViewerProduct();
  }

  function openLookViewer(idx, initialItemId) {
    state.activeLookIdx = (idx + LOOKS.length) % LOOKS.length;
    state.activeItemId = null;
    state.angleDeg = 0;
    state.isZoomed = false;
    els.toggleZoomBtn.setAttribute("aria-pressed", "false");
    els.turntableStage.classList.remove("is-zoomed");

    if (initialItemId) {
      var look = LOOKS[state.activeLookIdx];
      var match = look.items && look.items.find(function (it) { return it.id === initialItemId; });
      if (match) {
        state.activeItemId = match.id;
        state.angleDeg = typeof match.defaultAngle === "number" ? match.defaultAngle : 0;
      }
    }

    renderActiveViewerProduct();
    openModal(els.modal360, state.activeView === "shop" ? "shop" : "collection");
    els.turntableStage.focus({ preventScroll: true });
  }

  function renderSizeOptions(sizes) {
    if (sizes.indexOf(state.selectedSize) === -1) {
      state.selectedSize = sizes[1] || sizes[0];
    }
    els.sizeOptions.innerHTML = "";
    sizes.forEach(function (size) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "size-btn" + (size === state.selectedSize ? " is-selected" : "");
      btn.textContent = size;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", size === state.selectedSize ? "true" : "false");
      btn.addEventListener("click", function () {
        state.selectedSize = size;
        renderSizeOptions(sizes);
      });
      els.sizeOptions.appendChild(btn);
    });
  }

  function renderTurntable() {
    var product = getActiveProduct();
    var deg = normalizeAngle(state.angleDeg);
    var sector = Math.floor(deg / 90) % 4;
    var baseAngle = ANGLES[sector];
    var nextAngle = ANGLES[(sector + 1) % 4];
    var t = (deg - baseAngle) / 90;

    var angles = viewerAngles(product);
    var srcA = angles[baseAngle];
    var srcB = angles[nextAngle];

    if (els.turnImgA.getAttribute("src") !== srcA) {
      els.turnImgA.src = srcA;
      els.turnImgA.alt = product.garment + " (" + baseAngle + "°)";
    }
    if (els.turnImgB.getAttribute("src") !== srcB) {
      els.turnImgB.src = srcB;
      els.turnImgB.alt = product.garment + " (" + nextAngle + "°)";
    }

    // Mezcla suave entre ángulos adyacentes + sutil giro 3D de perspectiva
    els.turnImgA.style.opacity = String(1 - t);
    els.turnImgB.style.opacity = String(t);

    var tiltDeg = (t - 0.5) * 6;
    if (!state.isZoomed) {
      els.turntableFrame.style.transform = "rotateY(" + (-tiltDeg).toFixed(2) + "deg)";
    }

    var nearestAngle = ANGLES[Math.round(deg / 90) % 4];
    var roundedDeg = Math.round(deg) % 360;
    els.angleBadge.textContent = roundedDeg + "° · " + ANGLE_LABELS[nearestAngle];

    els.angleBtns.forEach(function (btn) {
      var btnAng = Number(btn.getAttribute("data-angle"));
      btn.classList.toggle("is-active", btnAng === nearestAngle);
    });
  }

  function startAutoRotate() {
    if (state.autoRotate) return;
    state.autoRotate = true;
    state.lastFrameTime = performance.now();
    els.toggleAutoBtn.setAttribute("aria-pressed", "true");

    function step(now) {
      if (!state.autoRotate) return;
      var dt = Math.min(64, now - state.lastFrameTime);
      state.lastFrameTime = now;
      if (!state.isDragging) {
        state.angleDeg = normalizeAngle(state.angleDeg + dt * 0.05);
        renderTurntable();
      }
      state.autoRafId = window.requestAnimationFrame(step);
    }
    state.autoRafId = window.requestAnimationFrame(step);
  }

  function stopAutoRotate() {
    state.autoRotate = false;
    if (state.autoRafId) {
      window.cancelAnimationFrame(state.autoRafId);
      state.autoRafId = null;
    }
    if (els.toggleAutoBtn) {
      els.toggleAutoBtn.setAttribute("aria-pressed", "false");
    }
  }

  function toggleZoom(clientX, clientY) {
    state.isZoomed = !state.isZoomed;
    els.toggleZoomBtn.setAttribute("aria-pressed", state.isZoomed ? "true" : "false");
    els.turntableStage.classList.toggle("is-zoomed", state.isZoomed);
    if (!state.isZoomed) {
      els.turntableFrame.style.transformOrigin = "50% 50%";
      renderTurntable();
    } else {
      updateZoomOrigin(clientX, clientY);
    }
  }

  function updateZoomOrigin(clientX, clientY) {
    if (!state.isZoomed) return;
    var rect = els.turntableStage.getBoundingClientRect();
    var px = typeof clientX === "number" ? ((clientX - rect.left) / rect.width) * 100 : 50;
    var py = typeof clientY === "number" ? ((clientY - rect.top) / rect.height) * 100 : 45;
    px = Math.max(10, Math.min(90, px));
    py = Math.max(10, Math.min(90, py));
    els.turntableFrame.style.transformOrigin = px.toFixed(1) + "% " + py.toFixed(1) + "%";
    els.turntableFrame.style.transform = "scale(1.65)";
  }

  function renderCart() {
    var totalQty = state.cart.reduce(function (acc, item) { return acc + item.qty; }, 0);
    els.cartCount.textContent = String(totalQty);

    if (state.orderConfirmed) {
      els.cartBody.innerHTML =
        '<div class="order-confirm-box">' +
          "<h3>SIMULACIÓN COMPLETADA</h3>" +
          "<p>No se ha enviado ningún pedido. Tus prendas siguen en el carrito.</p>" +
          '<button type="button" id="continue-exploring-btn" class="primary-cta">SEGUIR EXPLORANDO</button>' +
        "</div>";
      els.cartFooter.hidden = true;
      document.getElementById("continue-exploring-btn").addEventListener("click", function () {
        state.orderConfirmed = false;
        closeAllModals();
        renderCart();
      });
      return;
    }

    if (state.cart.length === 0) {
      els.cartBody.innerHTML =
        '<div class="cart-empty">' +
          "<p>Tu carrito está vacío. Pulsa sobre cualquier persona en la panorámica para ver cada prenda en 360°.</p>" +
          '<button type="button" id="empty-to-collection-btn" class="look-card-btn">VER COLECCIÓN</button>' +
        "</div>";
      els.cartFooter.hidden = true;
      document.getElementById("empty-to-collection-btn").addEventListener("click", function () {
        openCollectionView();
      });
      return;
    }

    els.cartFooter.hidden = false;
    var subtotal = 0;
    els.cartBody.innerHTML = "";

    state.cart.forEach(function (item, idx) {
      var entry = findCatalogEntry(item.id);
      subtotal += entry.price * item.qty;

      var row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML =
        '<img class="cart-item-img" src="' + entry.thumb + '" alt="' + entry.garment + '">' +
        '<div class="cart-item-info">' +
          '<div class="cart-item-top">' +
            '<h4 class="cart-item-title">' + entry.garment + "</h4>" +
            '<button type="button" class="cart-remove-btn" aria-label="Eliminar">×</button>' +
          "</div>" +
          '<div class="cart-item-meta">' + entry.subtitle + " · Talla " + item.size + "</div>" +
          '<div class="cart-item-bottom">' +
            '<div class="qty-controls">' +
              '<button type="button" class="qty-btn" data-delta="-1" aria-label="Reducir cantidad">−</button>' +
              '<span class="qty-val">' + item.qty + "</span>" +
              '<button type="button" class="qty-btn" data-delta="1" aria-label="Aumentar cantidad">+</button>' +
            "</div>" +
            '<span class="cart-item-price">' + (entry.price * item.qty) + " €</span>" +
          "</div>" +
        "</div>";

      row.querySelector(".cart-remove-btn").addEventListener("click", function () {
        state.cart.splice(idx, 1);
        saveCart();
        renderCart();
      });

      row.querySelectorAll(".qty-btn").forEach(function (qBtn) {
        qBtn.addEventListener("click", function () {
          var delta = Number(qBtn.getAttribute("data-delta"));
          item.qty += delta;
          if (item.qty <= 0) state.cart.splice(idx, 1);
          saveCart();
          renderCart();
        });
      });

      els.cartBody.appendChild(row);
    });

    els.cartSubtotal.textContent = subtotal + " €";
  }

  function addCurrentLookToCart() {
    var product = getActiveProduct();
    addItemToCart(product.id, state.selectedSize);

    els.addToCartBtn.classList.add("is-added");
    els.addToCartBtn.textContent = "AÑADIDO AL CARRITO ✓";
    window.setTimeout(function () {
      els.addToCartBtn.classList.remove("is-added");
      els.addToCartBtn.textContent = "AÑADIR AL CARRITO";
    }, 1400);
  }

  function bindEvents() {
    if (els.heroImage.complete) {
      syncSceneRatio();
    } else {
      els.heroImage.addEventListener("load", syncSceneRatio);
    }

    els.brandHomeBtn.addEventListener("click", function (e) {
      e.preventDefault();
      closeAllModals(false);
    });

    els.navLinks.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.getAttribute("data-nav");
        if (target === "explore") closeAllModals(false);
        else if (target === "shop") openShopView();
        else if (target === "atelier") openModal(els.modalAtelier, "atelier");
        else if (target === "collection") openCollectionView();
      });
    });

    if (els.shopSort) {
      els.shopSort.addEventListener("change", function () {
        state.shopSort = els.shopSort.value;
        renderShopGrid();
      });
    }

    if (els.collectionSort) {
      els.collectionSort.addEventListener("change", function () {
        state.collectionSort = els.collectionSort.value;
        buildCollectionGrid();
      });
    }

    els.openCartBtn.addEventListener("click", function () {
      renderCart();
      openModal(els.cartDrawer, null);
    });

    document.querySelectorAll("[data-close-modal]").forEach(function (el) {
      el.addEventListener("click", closeAllModals);
    });

    els.atelierToCollectionBtn.addEventListener("click", function () {
      openCollectionView();
    });

    els.backToLookBtn.addEventListener("click", returnToFullLook);

    els.prevLookBtn.addEventListener("click", function () {
      openLookViewer(state.activeLookIdx - 1);
    });

    els.nextLookBtn.addEventListener("click", function () {
      openLookViewer(state.activeLookIdx + 1);
    });

    els.angleBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        stopAutoRotate();
        state.angleDeg = Number(btn.getAttribute("data-angle"));
        renderTurntable();
      });
    });

    els.toggleAutoBtn.addEventListener("click", function () {
      if (state.autoRotate) stopAutoRotate();
      else startAutoRotate();
    });

    els.toggleZoomBtn.addEventListener("click", function () {
      toggleZoom();
    });

    // Arrastre con puntero / táctil para giro continuo 360° (sin bloquear scroll vertical en móvil)
    els.turntableStage.addEventListener("pointerdown", function (e) {
      if (state.isZoomed) return;
      state.isDragging = true;
      state.dragAxisLocked = null;
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;
      state.dragStartAngle = state.angleDeg;
      if (e.pointerType !== "touch") {
        els.turntableStage.setPointerCapture(e.pointerId);
      }
    });

    els.turntableStage.addEventListener("pointermove", function (e) {
      if (state.isZoomed) {
        updateZoomOrigin(e.clientX, e.clientY);
        return;
      }
      if (!state.isDragging) return;
      var dx = e.clientX - state.dragStartX;
      var dy = e.clientY - state.dragStartY;
      if (!state.dragAxisLocked) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        state.dragAxisLocked = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
      }
      if (state.dragAxisLocked === "y") return;
      state.angleDeg = normalizeAngle(state.dragStartAngle + dx * 0.65);
      renderTurntable();
    });

    function endDrag(e) {
      if (!state.isDragging) return;
      state.isDragging = false;
      state.dragAxisLocked = null;
      if (e && e.pointerId !== undefined) {
        try {
          els.turntableStage.releasePointerCapture(e.pointerId);
        } catch (err) {
          /* ignore */
        }
      }
    }

    els.turntableStage.addEventListener("pointerup", endDrag);
    els.turntableStage.addEventListener("pointercancel", endDrag);

    // Rueda del ratón para girar suavemente
    els.turntableStage.addEventListener("wheel", function (e) {
      e.preventDefault();
      stopAutoRotate();
      var delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      state.angleDeg = normalizeAngle(state.angleDeg + delta * 0.22);
      renderTurntable();
    }, { passive: false });

    // Teclado en el escenario 360° y Escape global
    els.turntableStage.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        stopAutoRotate();
        state.angleDeg = normalizeAngle(state.angleDeg + 15);
        renderTurntable();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stopAutoRotate();
        state.angleDeg = normalizeAngle(state.angleDeg - 15);
        renderTurntable();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeAllModals();
    });

    els.addToCartBtn.addEventListener("click", addCurrentLookToCart);

    if (els.mobileToShopBtn) {
      els.mobileToShopBtn.addEventListener("click", openShopView);
    }

    els.checkoutBtn.addEventListener("click", function () {
      if (state.cart.length === 0) return;
      state.orderConfirmed = true;
      renderCart();
    });
  }

  function init() {
    bindEvents();
    buildInvisibleHotspots();
    buildMobileHomeLooks();
    renderCart();
  }

  init();
})();
