/* ==========================================================================
   NaCl Restaurant — Burhanpur
   Main Application Script (js/main.js)
   Reads all content from window.NACL_DATA (js/data.js).
   ========================================================================== */

(function () {
  "use strict";

  const data = window.NACL_DATA;
  if (!data) {
    console.error("NaCl data (window.NACL_DATA) failed to load.");
    return;
  }

  function esc(val) {
    return String(val == null ? "" : val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(raw, allowContactSchemes) {
    const val = String(raw == null ? "" : raw).trim();
    if (!val) return "";
    if (/^(#|\/(?!\/)|\.\/|\.\.\/)/.test(val)) return val;
    if (/^(https?:)?\/\//i.test(val)) return val.startsWith("//") ? `https:${val}` : val;
    if (allowContactSchemes && /^(mailto:|tel:)/i.test(val)) return val;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(val)) return val;
    return "";
  }

  function wireMediaFallbacks(root) {
    if (!root) return;
    root.querySelectorAll("img").forEach((img) => {
      if (img.dataset.fallbackWired) return;
      img.dataset.fallbackWired = "1";
      img.addEventListener("error", () => {
        img.remove();
      });
    });
  }

  /* ------------------------------------------------------------------------
     1. Hydrate Sticky Navigation & Mobile Drawer from js/data.js
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const brandLogo = document.getElementById("nav-brand-logo");
    const brandWordmark = document.getElementById("nav-brand-wordmark");
    const navList = document.getElementById("nav-links");
    const navCta = document.getElementById("nav-cta");
    const mobileToggle = document.getElementById("nav-mobile-toggle");
    const mobileDrawer = document.getElementById("mobile-drawer");
    const mobileLinksList = document.getElementById("mobile-drawer-links");
    const mobileMeta = document.getElementById("mobile-drawer-meta");

    const rest = data.restaurant || {};
    const nav = data.navigation || {};
    const navLinks = Array.isArray(nav.links) ? nav.links : [];
    const navCtaCfg = nav.cta || { label: "Book a Table", href: "#booking" };

    if (brandLogo && rest.logo) {
      const logoUrl = safeUrl(rest.logo, false);
      if (logoUrl) brandLogo.src = logoUrl;
      brandLogo.alt = `${rest.name || "NaCl Restaurant"} logo`;
    }

    if (brandWordmark) {
      brandWordmark.textContent = rest.shortName || "NaCl";
    }

    if (navCta) {
      navCta.setAttribute("href", safeUrl(navCtaCfg.href, false) || "#booking");
      const labelEl = navCta.querySelector("[data-cta-label]");
      if (labelEl) {
        labelEl.textContent = navCtaCfg.label || "Book a Table";
      }
    }

    if (navList) {
      navList.innerHTML = "";
      navLinks.forEach((link, idx) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.className = "nav-link" + (idx === 0 ? " is-active" : "");
        const href = safeUrl(link.href, false) || "#hero";
        a.href = href;
        a.textContent = link.label || "";
        a.dataset.navTarget = href.replace(/^#/, "");
        li.appendChild(a);
        navList.appendChild(li);
      });
    }

    if (mobileLinksList) {
      mobileLinksList.innerHTML = "";
      const allMobileLinks = [
        ...navLinks,
        { label: navCtaCfg.label || "Book a Table", href: navCtaCfg.href || "#booking" }
      ];
      allMobileLinks.forEach((link, idx) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.className = "mobile-drawer-link" + (idx === 0 ? " is-active" : "");
        const href = safeUrl(link.href, false) || "#hero";
        a.href = href;
        a.dataset.navTarget = href.replace(/^#/, "");

        const labelSpan = document.createElement("span");
        labelSpan.textContent = link.label || "";
        const arrowSpan = document.createElement("span");
        arrowSpan.setAttribute("aria-hidden", "true");
        arrowSpan.textContent = "→";
        a.appendChild(labelSpan);
        a.appendChild(arrowSpan);

        a.addEventListener("click", () => closeDrawer());
        li.appendChild(a);
        mobileLinksList.appendChild(li);
      });
    }

    if (mobileMeta) {
      const phoneStr = String(rest.phone || "");
      const cleanTel = phoneStr.replace(/[^\d+]/g, "");
      const ohSummary = (data.openingHours && data.openingHours.summary) || "";
      mobileMeta.innerHTML = `
        <div><strong>${esc(ohSummary)}</strong></div>
        <div>${esc(rest.address || "")}</div>
        ${phoneStr ? `<div><a href="tel:${esc(cleanTel)}">${esc(phoneStr)}</a></div>` : ""}
      `;
    }

    function openDrawer() {
      if (!mobileDrawer || !mobileToggle) return;
      mobileDrawer.classList.add("is-open");
      mobileDrawer.setAttribute("aria-hidden", "false");
      mobileToggle.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
    }

    function closeDrawer() {
      if (!mobileDrawer || !mobileToggle) return;
      mobileDrawer.classList.remove("is-open");
      mobileDrawer.setAttribute("aria-hidden", "true");
      mobileToggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    }

    if (mobileToggle && mobileDrawer) {
      mobileToggle.addEventListener("click", () => {
        const isOpen = mobileDrawer.classList.contains("is-open");
        if (isOpen) {
          closeDrawer();
        } else {
          openDrawer();
        }
      });

      mobileDrawer.addEventListener("click", (event) => {
        if (event.target === mobileDrawer) {
          closeDrawer();
        }
      });

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && mobileDrawer.classList.contains("is-open")) {
          closeDrawer();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Active Section Scroll-Spy for Sticky Nav & Mobile Drawer
     ------------------------------------------------------------------------ */
  function initScrollSpy() {
    const desktopLinks = Array.from(document.querySelectorAll(".nav-link[data-nav-target]"));
    const mobileLinks = Array.from(document.querySelectorAll(".mobile-drawer-link[data-nav-target]"));
    const allTargets = new Set([
      ...desktopLinks.map((el) => el.dataset.navTarget),
      ...mobileLinks.map((el) => el.dataset.navTarget)
    ]);
    const targets = Array.from(allTargets)
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (!targets.length || typeof IntersectionObserver === "undefined") return;

    function setActiveId(id) {
      desktopLinks.forEach((link) => {
        link.classList.toggle("is-active", link.dataset.navTarget === id);
      });
      mobileLinks.forEach((link) => {
        link.classList.toggle("is-active", link.dataset.navTarget === id);
      });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          setActiveId(entry.target.id);
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0.01 }
    );

    targets.forEach((section) => observer.observe(section));
  }

  /* ------------------------------------------------------------------------
     3. Hydrate Ticker Strip & 10 Section Placeholders + Footer from js/data.js
     ------------------------------------------------------------------------ */
  function initTicker() {
    const track = document.getElementById("marquee-track");
    if (!track || !Array.isArray(data.marqueeItems) || !data.marqueeItems.length) return;

    const repeated = [...data.marqueeItems, ...data.marqueeItems];
    track.innerHTML = repeated
      .map(
        (text) =>
          `<span class="ticker-item">${esc(text)}<span class="ticker-star" aria-hidden="true">✦</span></span>`
      )
      .join("");
  }

  function getSectionDataPreview(sectionId) {
    const dishes = Array.isArray(data.dishes) ? data.dishes : [];
    const cocktails = Array.isArray(data.cocktails) ? data.cocktails : [];
    const offers = Array.isArray(data.offers) ? data.offers : [];
    const rest = data.restaurant || {};
    const cur = rest.currency || "₹";

    switch (sectionId) {
      case "hero":
        return [
          `Tagline: ${rest.tagline || ""}`,
          `${dishes.length} Signature Dishes Loaded`,
          (data.openingHours && data.openingHours.summary) || ""
        ];
      case "set-table":
        return [
          dishes.length
            ? `${dishes.length} Pre-Order Plates (${cur}${dishes[0].price}–${cur}${Math.max(...dishes.map((d) => Number(d.price) || 0))})`
            : "Pre-Order Plates",
          "Live Quantity & ₹ Total"
        ];
      case "kitchen":
        return ["Kitchen Video Slot", `${((data.kitchen && data.kitchen.combos) || []).length} Curated Combo Cards`];
      case "dining-strips":
        return ["Expandable Dining Photo Strips", "Curated Venue Atmosphere"];
      case "cocktails":
        return [
          `${cocktails.length} Craft Drinks & Coolers Loaded`,
          cocktails.length ? `From ${cur}${Math.min(...cocktails.map((c) => Number(c.price) || 0))}` : "Bar Menu"
        ];
      case "offers":
        return [
          `${offers.length} Active Offers Loaded`,
          offers[0] ? offers[0].title : ""
        ].filter(Boolean);
      case "menu-book":
        return ["Interactive 3D Page-Flip Menu", "All Dishes & Cocktails Synced from js/data.js"];
      case "fire-steam":
        return ["Interactive Fire & Steam Comparison Slider", "Video & Dual-Station Controls"];
      case "booking":
        return [
          `Seating Zones: ${(rest.seatingZones || []).join(" · ")}`,
          `Direct Phone: ${rest.phone || ""}`
        ];
      default:
        return [];
    }
  }

  function formatHour24(hourFloat) {
    const normalized = ((Number(hourFloat) || 0) % 24 + 24) % 24;
    const hrs = Math.floor(normalized);
    const mins = Math.round((normalized - hrs) * 60);
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
  }

  function isValidOpenRange(dayCfg) {
    return Boolean(
      dayCfg &&
      !dayCfg.closed &&
      !/closed/i.test(dayCfg.hours || "") &&
      Array.isArray(dayCfg.open24hIndex) &&
      dayCfg.open24hIndex.length >= 2 &&
      Number.isFinite(Number(dayCfg.open24hIndex[0])) &&
      Number.isFinite(Number(dayCfg.open24hIndex[1]))
    );
  }

  function getOpeningStatusLabel() {
    const days = data.openingHours && data.openingHours.days;
    const summary = (data.openingHours && data.openingHours.summary) || "OPEN DAILY";
    if (!Array.isArray(days) || days.length !== 7) {
      return summary;
    }
    const now = new Date();
    const mapIdx = (now.getDay() + 6) % 7;
    const today = days[mapIdx];
    const hourFloat = now.getHours() + now.getMinutes() / 60;

    if (isValidOpenRange(today)) {
      const openH = Number(today.open24hIndex[0]);
      const rawCloseH = Number(today.open24hIndex[1]);
      const closeH = rawCloseH <= openH ? rawCloseH + 24 : rawCloseH;
      const effectiveHour = hourFloat < openH && rawCloseH <= openH ? hourFloat + 24 : hourFloat;
      if (effectiveHour >= openH && effectiveHour < closeH) {
        return `OPEN NOW · UNTIL ${formatHour24(rawCloseH)}`;
      }
      if (hourFloat < openH) {
        return `CLOSED · OPENS AT ${formatHour24(openH)} (${today.day.slice(0, 3).toUpperCase()})`;
      }
    }

    for (let offset = 1; offset <= 7; offset += 1) {
      const nextDay = days[(mapIdx + offset) % 7];
      if (isValidOpenRange(nextDay)) {
        const nextOpen = formatHour24(Number(nextDay.open24hIndex[0]));
        return `CLOSED · OPENS AT ${nextOpen} (${String(nextDay.day || "").slice(0, 3).toUpperCase()})`;
      }
    }

    return "TEMPORARILY CLOSED";
  }

  function attachProgressiveDishImage(container, dish) {
    if (!container || !dish || !dish.image) return;
    const primarySrc = safeUrl(dish.imageThumb || dish.image, false);
    const fullSrc = safeUrl(dish.image, false);
    if (!primarySrc) return;

    const img = document.createElement("img");
    img.alt = dish.name || "";
    img.decoding = "async";
    img.onerror = () => img.remove();
    img.src = primarySrc;
    container.prepend(img);

    if (dish.imageThumb && fullSrc && primarySrc !== fullSrc) {
      const hiRes = new Image();
      hiRes.src = fullSrc;
      const swap = () => {
        if (img.isConnected) img.src = fullSrc;
      };
      if (typeof hiRes.decode === "function") {
        hiRes.decode().then(swap).catch(() => {});
      } else {
        hiRes.onload = swap;
      }
    }
  }

  function extractYouTubeId(url) {
    if (!url || typeof url !== "string") return "";
    const trimmed = url.trim();
    const match = trimmed.match(
      /(?:(?:www\.|m\.)?(?:youtube\.com|youtube-nocookie\.com)\/(?:watch\?.*?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i
    );
    return match ? match[1] : "";
  }

  function buildHeroMarkup() {
    const dishes = Array.isArray(data.dishes) ? data.dishes : [];
    const rest = data.restaurant || {};
    const cur = rest.currency || "₹";
    const firstDish = dishes[0] || {
      number: "01",
      name: "Chef's Selection",
      titleTop: "CHEF'S",
      titleHighlight: "SELECTION",
      category: "Signature",
      diet: "veg",
      price: 0,
      shortDesc: "Explore our curated seasonal plates crafted fresh daily."
    };
    const openLabel = getOpeningStatusLabel();

    return `
      <section id="hero" class="section-shell section-shell--hero surface-ember" aria-labelledby="hero-dish-title">
        <div class="hero-bg-glow" aria-hidden="true"></div>
        <div class="container">
          <div class="hero-layout">
            <div class="hero-copy">
              <div class="hero-brand-line">${esc(rest.subtitle || "")}</div>

              <div class="hero-dish-meta tabular-nums">
                <span id="hero-dish-counter">01 / ${String(Math.max(1, dishes.length)).padStart(2, "0")}</span>
                <span class="hero-dish-meta-divider" aria-hidden="true"></span>
                <span id="hero-dish-category" class="hero-dish-meta-cat">${esc(firstDish.category || "")}</span>
              </div>

              <h1 id="hero-dish-title" class="hero-dish-title">
                <span id="hero-title-top" class="hero-dish-title-top">${esc(firstDish.titleTop || "")}</span>
                <span id="hero-title-highlight" class="hero-dish-title-highlight">${esc(firstDish.titleHighlight || "")}</span>
              </h1>

              <p id="hero-dish-desc" class="hero-dish-desc">${esc(firstDish.shortDesc || "")}</p>

              <div class="hero-price-row">
                <span
                  id="hero-diet-mark"
                  class="diet-mark ${firstDish.diet === "non-veg" ? "diet-mark--non-veg" : ""}"
                  aria-label="${firstDish.diet === "non-veg" ? "Non-vegetarian" : "Vegetarian"}"
                  title="${firstDish.diet === "non-veg" ? "Non-vegetarian" : "Vegetarian"}"
                ></span>
                <span id="hero-dish-price" class="hero-price tabular-nums">${esc(cur)}${Number(firstDish.price) || 0}</span>
                <button id="hero-view-dish" class="btn-view-dish" type="button"${dishes.length ? "" : " disabled"}>
                  <span>VIEW THE DISH</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>

              <div class="hero-controls-row" role="group" aria-label="Signature dishes navigation">
                <button id="hero-prev" class="hero-arrow-btn" type="button" aria-label="Previous dish"${dishes.length < 2 ? " disabled" : ""}>←</button>
                <div id="hero-dashes" class="hero-dashes"></div>
                <button id="hero-next" class="hero-arrow-btn" type="button" aria-label="Next dish"${dishes.length < 2 ? " disabled" : ""}>→</button>
              </div>

              <p class="hero-hint">
                <span class="hero-hint-ring" aria-hidden="true"></span>
                <span>DRAG THE TABLE · TAP THE DISH TO SEE WHAT'S INSIDE</span>
              </p>
            </div>

            <div class="hero-table-stage">
              <div class="table-stage-viewport">
                <div id="table-wheel-anchor" class="table-wheel-anchor" aria-label="Interactive rotating dining table">
                  <div id="table-wheel" class="table-wheel">
                    <svg class="table-ring-svg" viewBox="0 0 500 500" aria-hidden="true">
                      <defs>
                        <path
                          id="nacl-table-circle"
                          d="M 250, 250 m -205, 0 a 205,205 0 1,1 410,0 a 205,205 0 1,1 -410,0"
                        />
                      </defs>
                      <circle cx="250" cy="250" r="236"></circle>
                      <circle cx="250" cy="250" r="172"></circle>
                      <text class="table-ring-text">
                        <textPath href="#nacl-table-circle" startOffset="0%">
                          BURHANPUR · REAL FOOD · SALT &amp; FIRE · NACL KITCHEN ·
                        </textPath>
                      </text>
                    </svg>
                    <div id="table-plates-layer"></div>
                  </div>
                </div>
              </div>

              <div class="hero-open-pill" aria-label="Opening hours status">
                <span class="hero-open-icon" aria-hidden="true"></span>
                <span id="hero-open-label">${esc(openLabel)}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- View Dish Zoom & Flying Ingredient Sprites Overlay -->
        <div id="dish-inspector" class="dish-inspector" aria-hidden="true">
          <div class="dish-inspector-card" role="dialog" aria-modal="true" aria-labelledby="inspector-title">
            <button id="inspector-close" class="dish-inspector-close" type="button" aria-label="Close dish details">✕</button>

            <div class="dish-inspector-stage">
              <div id="inspector-sprites"></div>
              <div class="dish-inspector-plate">
                <div id="inspector-plate-inner" class="plate-inner"></div>
              </div>
            </div>

            <div class="dish-inspector-info">
              <div class="hero-dish-meta tabular-nums">
                <span id="inspector-index">01 / ${String(Math.max(1, dishes.length)).padStart(2, "0")}</span>
                <span class="hero-dish-meta-divider" aria-hidden="true"></span>
                <span id="inspector-category" class="hero-dish-meta-cat"></span>
              </div>
              <h2 id="inspector-title" class="hero-dish-title dish-inspector-title">
                <span id="inspector-title-top" class="hero-dish-title-top"></span>
                <span id="inspector-title-highlight" class="hero-dish-title-highlight"></span>
              </h2>
              <p id="inspector-desc" class="hero-dish-desc dish-inspector-desc"></p>
              <p id="inspector-notes" class="dish-inspector-notes"></p>
              <div class="hero-price-row dish-inspector-price-row">
                <span id="inspector-diet" class="diet-mark"></span>
                <span id="inspector-price" class="hero-price tabular-nums"></span>
              </div>
              <div class="dish-inspector-actions">
                <a id="inspector-preorder-link" href="#set-table" class="btn-view-dish">
                  <span>PRE-ORDER THIS DISH</span>
                  <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
      <div class="ticker-strip" aria-label="Restaurant highlights">
        <div id="marquee-track" class="ticker-track"></div>
      </div>
    `;
  }

  function buildSetTableMarkup() {
    return `
      <section id="set-table" class="section-shell set-table-section surface-white" aria-labelledby="heading-set-table">
        <div class="container set-table-container">
          <div class="set-table-grid">
            <!-- Left: Big Round Table -->
            <div class="set-table-board-col">
              <div class="set-table-round" aria-label="Your dining table preview">
                <div class="set-table-cloth">
                  <div id="set-table-empty-hint" class="set-table-empty-hint">
                    <p class="set-table-empty-title">Your Table Awaits</p>
                    <p class="set-table-empty-sub">Tap + beside any dish to set it on the table.</p>
                  </div>
                  <div id="set-table-plates-layer" class="set-table-plates-layer"></div>
                </div>
              </div>
            </div>

            <!-- Middle: Heading, Category Tabs & One-Column Dish List -->
            <div class="set-table-list-col">
              <h2 id="heading-set-table" class="set-table-heading">
                <span>SET YOUR OWN</span>
                <span>TABLE</span>
              </h2>
              <div id="set-table-tabs" class="set-table-tabs" role="tablist" aria-label="Dish categories"></div>
              <div id="set-table-dish-list" class="set-table-dish-list" role="tabpanel"></div>
            </div>

            <!-- Right: Sticky Your Table Ticket -->
            <aside class="set-table-ticket-col" aria-label="Your table pre-order summary">
              <div class="table-ticket">
                <div class="table-ticket-head">
                  <div id="ticket-item-count" class="table-ticket-eyebrow tabular-nums">0 ITEMS</div>
                  <div class="table-ticket-head-row">
                    <h3 class="table-ticket-title">YOUR TABLE</h3>
                    <button id="ticket-clear-btn" class="table-ticket-clear" type="button" disabled>CLEAR TABLE</button>
                  </div>
                </div>

                <div id="ticket-body" class="table-ticket-body">
                  <p class="table-ticket-empty">Tap + on any dish to build your pre-order.</p>
                </div>

                <div class="table-ticket-foot">
                  <div class="table-ticket-total-row">
                    <span class="table-ticket-total-label">TOTAL</span>
                    <span id="ticket-total-value" class="table-ticket-total-value tabular-nums">${data.restaurant.currency}0</span>
                  </div>
                  <button id="ticket-order-btn" class="btn-ticket-order" type="button" disabled>
                    <span>ORDER WITH MY BOOKING</span>
                    <span class="btn-nav-cta-arrow" aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    `;
  }

  function buildKitchenMarkup() {
    const k = data.kitchen;
    if (!k) return "";
    const cur = (data.restaurant && data.restaurant.currency) || "₹";

    const combosMarkup = (k.combos || [])
      .map((combo) => {
        const price = Number(combo.price) || 0;
        const oldPrice = Number(combo.oldPrice) || 0;
        const savings = Math.max(0, oldPrice - price);
        const comboImg = safeUrl(combo.image, false);
        return `
          <article class="combo-card" data-combo-id="${esc(combo.id)}">
            <div class="combo-media" style="background-color: ${esc(combo.placeholderColor || "#5C2212")};">
              ${comboImg ? `<img src="${esc(comboImg)}" alt="${esc(combo.title)}" loading="lazy" />` : ""}
              <div class="combo-media-scrim" aria-hidden="true"></div>
              <span class="combo-placeholder-title">${esc(combo.title)}</span>
              <span class="combo-tag">${esc(combo.tag || "")}</span>
              <span class="combo-station">${esc(combo.station || "")}</span>
              <span class="combo-rating tabular-nums" aria-label="Rated ${esc(combo.rating || "4.9")} stars from ${esc(combo.reviews || "500+")} reviews">
                <span>${esc(combo.rating || "4.9")} ★</span>
                <span class="combo-rating-reviews">${esc(combo.reviews || "500+")}</span>
              </span>
            </div>

            <div class="combo-body">
              <h3 class="combo-title">${esc(combo.title)}</h3>
              <p class="combo-includes">${esc(combo.includes || "")}</p>

              <div class="combo-price-row">
                <div class="combo-prices tabular-nums">
                  <span class="combo-old-price">${esc(cur)}${oldPrice.toLocaleString("en-IN")}</span>
                  <span class="combo-new-price">${esc(cur)}${price.toLocaleString("en-IN")}</span>
                </div>
                <span class="combo-save-pill tabular-nums">Save ${esc(cur)}${savings.toLocaleString("en-IN")}</span>
              </div>

              <button type="button" class="combo-book-btn" data-combo-select="${esc(combo.id)}">
                <span>RESERVE THIS COMBO</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    const rawVideoUrl = k.videoSrc || k.videoMobileSrc || "";
    const ytId = extractYouTubeId(rawVideoUrl);
    const ytEmbedSrc = ytId
      ? `https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&loop=1&playlist=${ytId}&controls=0&rel=0&modestbranding=1&playsinline=1`
      : "";
    const ytPoster = ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : "";
    const safePoster = safeUrl(k.posterImage, false) || ytPoster;
    const safeVid = safeUrl(k.videoSrc, false);
    const safeVidMob = safeUrl(k.videoMobileSrc, false) || safeVid;
    const badgeLabel = ytId
      ? "LIVE LINE · PLAYING"
      : (safeVid || safeVidMob)
        ? "LIVE LINE · VIDEO"
        : "BURHANPUR KITCHEN · LIVE";

    const stageMediaHtml = ytId
      ? `
            <div class="kitchen-video-frame-wrap" aria-hidden="true">
              ${safePoster ? `<img class="kitchen-video-poster" src="${esc(safePoster)}" alt="" loading="lazy" />` : ""}
              <iframe
                class="kitchen-video-iframe"
                src="${esc(ytEmbedSrc)}"
                title="NaCl Kitchen &amp; Combos Video"
                allow="autoplay; encrypted-media; picture-in-picture"
                referrerpolicy="strict-origin-when-cross-origin"
                loading="lazy"
                tabindex="-1"
              ></iframe>
            </div>
        `
      : `
            <video
              class="kitchen-video"
              muted
              loop
              playsinline
              preload="none"
              ${safePoster ? `poster="${esc(safePoster)}"` : ""}
              data-src="${esc(safeVid)}"
              data-src-mobile="${esc(safeVidMob)}"
              aria-hidden="true"
            ></video>
        `;

    return `
      <section id="kitchen" class="section-shell kitchen-section surface-cream" aria-labelledby="heading-kitchen">
        <div class="container kitchen-container">
          <div class="kitchen-stage">
            ${stageMediaHtml}
            <div class="kitchen-scrim" aria-hidden="true"></div>
            <span class="kitchen-video-badge" id="kitchen-video-status">${esc(badgeLabel)}</span>

            <div class="kitchen-copy">
              <div class="kitchen-eyebrow">${esc(k.eyebrow || "")}</div>
              <h2 id="heading-kitchen" class="kitchen-headline">
                ${esc(k.headlineLine1 || "")}<br />
                <span class="kitchen-headline-accent">${esc(k.headlineHighlight || "")}</span> ${esc(k.headlineLine2Suffix || "")}
              </h2>
              <p class="kitchen-desc">${esc(k.description || "")}</p>
              <a href="${esc(safeUrl(k.ctaHref, false) || "#menu-book")}" class="btn-kitchen-cta">
                <span>${esc(k.ctaLabel || "See the menu")}</span>
                <span aria-hidden="true">→</span>
              </a>
              <p class="kitchen-caption tabular-nums">
                <span class="kitchen-caption-num">${esc(k.captionIndex || "01")}</span>
                <span>${esc(k.captionLabel || "")}</span>
              </p>
            </div>
          </div>

          <div class="kitchen-combos-grid">
            ${combosMarkup}
          </div>
        </div>
      </section>
    `;
  }

  function buildDiningStripsMarkup() {
    const d = data.dining;
    if (!d || !Array.isArray(d.strips) || !d.strips.length) return "";
    const defaultIdx = typeof d.defaultOpenIndex === "number" ? d.defaultOpenIndex : 1;
    const shortName = ((data.restaurant && data.restaurant.shortName) || "NaCl").toUpperCase();

    const stripsHtml = d.strips
      .map((strip, idx) => {
        const isOpen = idx === defaultIdx;
        const imgUrl = safeUrl(strip.image, false);
        return `
          <button
            type="button"
            class="dining-strip${isOpen ? " is-open" : ""}"
            data-strip-index="${idx}"
            data-strip-bg="${esc(strip.placeholderColor || "#4E2216")}"
            aria-expanded="${isOpen ? "true" : "false"}"
          >
            ${imgUrl ? `<img class="dining-strip-img" src="${esc(imgUrl)}" alt="${esc(strip.title)}" loading="lazy" />` : ""}
            <span class="dining-strip-scrim" aria-hidden="true"></span>
            <span class="dining-strip-vertical" aria-hidden="true">
              <span>${esc(strip.label || "")}</span>
              <span class="dining-strip-vertical-plus">+</span>
            </span>
            <span class="dining-strip-open-content">
              <span class="dining-strip-kicker">${esc(strip.kicker || "")}</span>
              <span class="dining-strip-title">${esc(strip.title || "")}</span>
              <span class="dining-strip-caption">${esc(strip.caption || "")}</span>
            </span>
          </button>
        `;
      })
      .join("");

    return `
      <section id="dining-strips" class="section-shell dining-section surface-white" aria-labelledby="heading-dining-strips">
        <div class="container dining-container">
          <header class="dining-header">
            <div class="dining-eyebrow">${esc(d.eyebrow || "")}</div>
            <h2 id="heading-dining-strips" class="dining-heading">DINING AT ${esc(shortName)}</h2>
            <p class="dining-subtitle">${esc(d.subtitle || "")}</p>
          </header>

          <div id="dining-strips-row" class="dining-strips-row">
            ${stripsHtml}
          </div>
        </div>
      </section>
    `;
  }

  function buildCocktailsMarkup() {
    const reel = data.cocktailReel || {};
    const drinks = Array.isArray(data.cocktails) ? data.cocktails : [];
    const cur = (data.restaurant && data.restaurant.currency) || "₹";
    const totalPadded = String(drinks.length).padStart(2, "0");
    const firstWord = Array.isArray(reel.typingWords) && reel.typingWords.length ? reel.typingWords[0] : "SMOKED";
    const suffix = reel.headlineSuffix || "POURS.";

    const tiltPattern = [-1.4, 1.3, -1.1, 1.5, -1.3, 1.2, -1.5, 1.1];
    const offsetPattern = [10, -8, 14, -6, 8, -10, 12, -6];

    const cardsHtml = drinks
      .map((drink, idx) => {
        const baseTilt = tiltPattern[idx % tiltPattern.length];
        const offsetY = offsetPattern[idx % offsetPattern.length];
        const imgUrl = safeUrl(drink.image, false);
        const priceNum = Number(drink.price) || 0;
        return `
          <article
            class="cocktail-card"
            style="--card-base-tilt: ${baseTilt}deg; --card-offset-y: ${offsetY}px;"
          >
            <span class="cocktail-card-num tabular-nums" aria-hidden="true">${esc(drink.number || String(idx + 1).padStart(2, "0"))}</span>
            <button
              type="button"
              class="cocktail-card-btn"
              data-cocktail-bg="${esc(drink.placeholderColor || "#61121E")}"
              data-cocktail-id="${esc(drink.id)}"
              aria-expanded="false"
              aria-label="${esc(drink.name)}, ${esc(drink.spirit || "")}, ${esc(cur)}${priceNum}. Tap for tasting notes."
            >
              ${imgUrl ? `<img class="cocktail-card-img" src="${esc(imgUrl)}" alt="${esc(drink.name)}" loading="lazy" />` : ""}
              <span class="cocktail-card-sheen" aria-hidden="true"></span>
              <span class="cocktail-card-top">
                <span class="cocktail-card-tag">${esc(drink.tag || "")}</span>
                <span class="cocktail-card-price tabular-nums">${esc(cur)}${priceNum}</span>
              </span>
              <span class="cocktail-card-body">
                <span class="cocktail-card-spirit">${esc(drink.spirit || "")}</span>
                <h3 class="cocktail-card-name">${esc(drink.name)}</h3>
              </span>
              <span class="cocktail-card-notes" aria-hidden="true">
                <span class="cocktail-card-notes-title">${esc(drink.name)}</span>
                <p class="cocktail-card-notes-desc">${esc(drink.description || "")}</p>
                <span class="cocktail-card-notes-hint">Tap again to close</span>
              </span>
            </button>
          </article>
        `;
      })
      .join("");

    return `
      <section id="cocktails" class="section-shell cocktail-reel-section surface-white" aria-labelledby="heading-cocktails">
        <div class="cocktail-reel-sticky">
          <div class="cocktail-ribbon-wrap" aria-hidden="true">
            <canvas id="cocktail-jelly-ribbon" class="cocktail-ribbon-canvas"></canvas>
          </div>

          <div class="cocktail-stage">
            <div class="container cocktail-headline-wrap">
              <h2 id="heading-cocktails" class="cocktail-headline">
                <span class="cocktail-type-line"><span id="cocktail-type-word" class="cocktail-type-word">${esc(firstWord)}</span><span class="cocktail-type-cursor" aria-hidden="true"></span></span>
                <span class="cocktail-headline-suffix">${esc(suffix)}</span>
              </h2>
            </div>

            <div class="cocktail-track-viewport">
              <div id="cocktail-track" class="cocktail-track">
                ${cardsHtml}
              </div>
            </div>
          </div>

          <div class="container cocktail-footer-bar">
            <span class="cocktail-eyebrow">${esc(reel.eyebrow || "")}</span>
            <div class="cocktail-progress-pill">
              <span class="cocktail-progress-label">${esc(reel.scrollPrompt || "SCROLL")} →</span>
              <span class="cocktail-progress-track" aria-hidden="true">
                <span id="cocktail-progress-fill" class="cocktail-progress-fill"></span>
              </span>
              <span id="cocktail-progress-counter" class="cocktail-progress-counter tabular-nums">01 / ${totalPadded}</span>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function buildOffersMarkup() {
    const offers = Array.isArray(data.offers) ? data.offers : [];
    if (!offers.length) return "";
    const rest = data.restaurant || {};
    const shortName = (rest.shortName || "NaCl").toUpperCase();
    const cityName = (rest.city || "Burhanpur").toUpperCase();
    const siteDomain = String(rest.website || "naclburhanpur.com")
      .replace(/^https?:\/\//, "")
      .replace(/\/$/, "")
      .toUpperCase();

    const slidesHtml = offers
      .map((offer, idx) => {
        const titleTop = offer.titleTop || offer.title || "";
        const titleBottom = offer.titleHighlight || "";
        const daysLine = offer.days || offer.eyebrow || "";
        const savingTop = offer.savingTop || "SAVE";
        const savingMain = offer.savingMain || offer.highlight || "";
        const savingBottom = offer.savingBottom || "";
        const dishLabel = offer.dishName || offer.title || "";
        const imgUrl = safeUrl(offer.image, false);

        return `
          <article
            class="offer-slide"
            data-offer-index="${idx}"
            data-offer-bg="${esc(offer.themeColor || "#7B0B1F")}"
            role="group"
            aria-roledescription="slide"
            aria-label="Offer ${idx + 1} of ${offers.length}: ${esc(offer.title || titleTop)}"
          >
            <div class="offer-copy">
              <div class="offer-brand">${esc(shortName)} · ${esc(cityName)}</div>
              ${offer.kicker ? `<span class="offer-kicker">${esc(offer.kicker)}</span>` : ""}
              <h3 class="offer-title">
                <span class="offer-title-top">${esc(titleTop)}</span>
                ${titleBottom ? `<span class="offer-title-highlight">${esc(titleBottom)}</span>` : ""}
              </h3>
              ${daysLine ? `<span class="offer-days">${esc(daysLine)}</span>` : ""}
              <p class="offer-desc">${esc(offer.description || "")}</p>
              <div class="offer-actions">
                <a class="offer-cta" href="${esc(safeUrl(offer.ctaHref, false) || "#booking")}">${esc(offer.ctaLabel || "Book Now")}</a>
                ${offer.priceNote ? `<span class="offer-price-note tabular-nums">${esc(offer.priceNote)}</span>` : ""}
              </div>
            </div>

            <div class="offer-visual">
              <div class="offer-halo">
                <div class="offer-plate" data-offer-plate-bg="${esc(offer.dishColor || "#6B2418")}">
                  ${imgUrl ? `<img class="offer-plate-img" src="${esc(imgUrl)}" alt="${esc(dishLabel)}" loading="lazy" />` : ""}
                  <span class="offer-plate-placeholder">
                    <span class="offer-plate-kicker">${esc(rest.shortName || "NaCl")}</span>
                    <span class="offer-plate-name">${esc(dishLabel)}</span>
                  </span>
                </div>
                <div class="offer-saving-stamp" aria-label="${esc(savingTop)} ${esc(savingMain)} ${esc(savingBottom)}">
                  <span class="offer-saving-top">${esc(savingTop)}</span>
                  <span class="offer-saving-main tabular-nums">${esc(savingMain)}</span>
                  ${savingBottom ? `<span class="offer-saving-bottom">${esc(savingBottom)}</span>` : ""}
                </div>
              </div>
            </div>

            <span class="offer-domain-mark" aria-hidden="true">${esc(siteDomain)}</span>
          </article>
        `;
      })
      .join("");

    const dotsHtml = offers
      .map(
        (offer, idx) => `
          <button
            type="button"
            class="offers-dot${idx === 0 ? " is-active" : ""}"
            data-offer-dot="${idx}"
            aria-label="Go to offer ${idx + 1}: ${esc(offer.title || "")}"
            aria-current="${idx === 0 ? "true" : "false"}"
          ></button>
        `
      )
      .join("");

    return `
      <section id="offers" class="section-shell offers-section" aria-roledescription="carousel" aria-labelledby="heading-offers">
        <div class="container offers-container">
          <h2 id="heading-offers" class="sr-only">Featured Offers & Specials at ${esc(rest.name || "NaCl Restaurant")}</h2>

          <div id="offers-stage" class="offers-stage">
            <div id="offers-viewport" class="offers-viewport">
              <div id="offers-track" class="offers-track">
                ${slidesHtml}
              </div>
            </div>

            <button type="button" id="offers-prev" class="offers-arrow offers-arrow--prev" aria-label="Previous offer">‹</button>
            <button type="button" id="offers-next" class="offers-arrow offers-arrow--next" aria-label="Next offer">›</button>
          </div>

          <div id="offers-dots" class="offers-dots" aria-label="Offer slide selector">
            ${dotsHtml}
          </div>
        </div>
      </section>
    `;
  }

  function buildMenuBookRightPage(chapter, pageNumStr, legendText) {
    const cur = (data.restaurant && data.restaurant.currency) || "₹";
    const itemsHtml = (chapter.items || [])
      .map((item) => {
        const isNonVeg = item.diet === "non-veg";
        return `
          <li class="menu-dish-row">
            <div class="menu-dish-main">
              <span class="menu-diet-dot${isNonVeg ? " menu-diet-dot--nonveg" : ""}" title="${isNonVeg ? "Non-veg" : "Veg"}" aria-label="${isNonVeg ? "Non-veg" : "Veg"}"></span>
              <span class="menu-dish-name">${esc(item.name)}</span>
              <span class="menu-dish-dots" aria-hidden="true"></span>
              <span class="menu-dish-price tabular-nums">${esc(cur)}${Number(item.price) || 0}</span>
            </div>
            ${item.desc ? `<p class="menu-dish-desc">${esc(item.desc)}</p>` : ""}
          </li>
        `;
      })
      .join("");

    const chImg = safeUrl(chapter.image, false);
    const waveSvg = `
      <svg class="menu-right-wave" viewBox="0 0 420 12" preserveAspectRatio="none" aria-hidden="true">
        <path d="M2 7 C 68 2, 134 11, 210 6 C 286 1, 352 10, 418 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `;

    const extraNote = String(legendText || "").includes("·")
      ? String(legendText).split("·").pop().trim()
      : (legendText || "₹, taxes as applicable");

    return `
      <div class="menu-page-pad">
        <div class="menu-mobile-photo" data-menu-photo-bg="${esc(chapter.imageColor || "#6B2418")}">
          ${chImg ? `<img src="${esc(chImg)}" alt="${esc(chapter.title)}" loading="lazy" />` : ""}
          <span class="menu-mobile-photo-text">${esc(chapter.imageLabel || chapter.title || "")}</span>
          <span class="menu-right-stamp">${esc(chapter.stampText || "")}</span>
        </div>

        <div class="menu-right-top">
          <div>
            <span class="menu-right-chapter">${esc(chapter.chapterLabel || "")}</span>
            <h3 class="menu-right-title">${esc(chapter.title || "")}</h3>
          </div>
          <span class="menu-right-stamp" aria-hidden="true">${esc(chapter.stampText || "")}</span>
        </div>

        ${waveSvg}

        <p class="menu-right-sub">${esc(chapter.subtitle || "")}</p>
        <ul class="menu-dishes-list">${itemsHtml}</ul>

        <div class="menu-right-footer">
          <span class="menu-footer-legend">
            <span class="menu-diet-dot" aria-hidden="true"></span>
            <span>Veg</span>
            <span class="menu-footer-sep" aria-hidden="true">·</span>
            <span class="menu-diet-dot menu-diet-dot--nonveg" aria-hidden="true"></span>
            <span>Non-veg</span>
            <span class="menu-footer-sep" aria-hidden="true">·</span>
            <span>${esc(extraNote)}</span>
          </span>
          <span class="tabular-nums menu-footer-pnum">${esc(pageNumStr)}</span>
        </div>
      </div>
    `;
  }

  function buildMenuBookLeftChapterPage(chapter, pageNumStr) {
    const chImg = safeUrl(chapter.image, false);
    const items = Array.isArray(chapter.items) ? chapter.items : [];
    const prices = items.map((it) => Number(it.price) || 0).filter((p) => p > 0);
    const minPrice = prices.length ? Math.min(...prices) : 0;
    const maxPrice = prices.length ? Math.max(...prices) : 0;
    const priceRange = prices.length
      ? (minPrice === maxPrice ? `₹${minPrice}` : `₹${minPrice} – ₹${maxPrice}`)
      : "";

    return `
      <div class="menu-page-pad">
        <div class="menu-left-photo menu-left-photo--chapter" data-menu-photo-bg="${esc(chapter.imageColor || "#6B2418")}">
          ${chImg ? `<img src="${esc(chImg)}" alt="${esc(chapter.title)}" loading="lazy" />` : ""}
          <span class="menu-left-photo-label">${esc(chapter.imageLabel || chapter.title || "")}</span>
        </div>
        <span class="menu-left-kicker">${esc(chapter.chapterLabel || "")}</span>
        <h3 class="menu-left-title">${esc(chapter.title || "")}</h3>
        <svg class="menu-right-wave menu-left-wave" viewBox="0 0 420 12" preserveAspectRatio="none" aria-hidden="true">
          <path d="M2 7 C 68 2, 134 11, 210 6 C 286 1, 352 10, 418 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <p class="menu-left-copy">${esc(chapter.leftCaption || chapter.subtitle || "")}</p>
        <div class="menu-chapter-meta">
          <div class="menu-chapter-stat">
            <span class="menu-chapter-stat-label">KITCHEN STATION</span>
            <span class="menu-chapter-stat-val">${esc(chapter.imageLabel || chapter.title || "")}</span>
          </div>
          <div class="menu-chapter-stat">
            <span class="menu-chapter-stat-label">PLATES ON PAGE</span>
            <span class="menu-chapter-stat-val tabular-nums">${items.length} Signature Plates${priceRange ? ` · ${esc(priceRange)}` : ""}</span>
          </div>
        </div>
        <div class="menu-page-num tabular-nums">${esc(pageNumStr)}</div>
      </div>
    `;
  }

  function buildMenuBookMarkup() {
    const mb = data.menuBook;
    if (!mb || !Array.isArray(mb.chapters) || !mb.chapters.length) return "";
    const chapters = mb.chapters;
    const rest = data.restaurant || {};
    const coverLogoUrl = safeUrl(mb.coverLogo || rest.logo, false);
    const welcomeImgUrl = safeUrl(mb.welcomeImage, false);

    // Build Index list for Spread 1 Left Page
    const indexListHtml = chapters
      .map((ch, idx) => {
        const rightPageNum = String((idx + 1) * 2 + 1).padStart(2, "0");
        const chLabel = String(ch.chapterLabel || `CHAPTER ${idx + 1}`).replace("CHAPTER ", "");
        return `
          <li>
            <button type="button" class="menu-index-btn" data-menu-jump="${idx + 1}">
              <span>${esc(chLabel)} · ${esc(ch.chipLabel || ch.title || "")}</span>
              <span class="menu-index-dots" aria-hidden="true"></span>
              <span class="menu-index-num tabular-nums">${rightPageNum}</span>
            </button>
          </li>
        `;
      })
      .join("");

    // Leaf 0: Front = Closed Cover, Back = Welcome + Chapter Index
    const leaf0Html = `
      <div class="menu-leaf is-settled-right" data-leaf-index="0">
        <div class="menu-leaf-face menu-leaf-face--front menu-cover-face">
          <span class="menu-cover-frame" aria-hidden="true"></span>
          <span class="menu-cover-tag">${esc(mb.coverTag || "")}</span>
          <div class="menu-cover-crest">
            ${coverLogoUrl ? `<img class="menu-cover-logo" src="${esc(coverLogoUrl)}" alt="${esc(rest.name || "NaCl")} emblem logo" />` : ""}
          </div>
          <div class="menu-cover-title-group">
            <h3 class="menu-cover-headline">${esc(mb.coverHeadline || "")}</h3>
            <p class="menu-cover-sub">${esc(mb.coverSubline || "")}</p>
          </div>
          <span class="menu-cover-hint">SCROLL OR PICK A CHAPTER ↓</span>
        </div>
        <div class="menu-leaf-face menu-leaf-face--back">
          <div class="menu-page-pad">
            <div class="menu-left-photo" data-menu-photo-bg="${esc(mb.welcomeImageColor || "#5C2212")}">
              ${welcomeImgUrl ? `<img src="${esc(welcomeImgUrl)}" alt="${esc(rest.name || "NaCl")}" loading="lazy" />` : ""}
              <span class="menu-left-photo-label">${esc(mb.welcomeImageLabel || "")}</span>
            </div>
            <span class="menu-left-kicker">${esc(rest.city || "BURHANPUR")} · EST. KITCHEN</span>
            <h3 class="menu-left-title">${esc(mb.welcomeTitle || "")} <span class="menu-left-title-gold">${esc(mb.welcomeHighlight || "")}</span></h3>
            <p class="menu-left-copy">${esc(mb.welcomeCopy || "")}</p>
            <ul class="menu-index-list">${indexListHtml}</ul>
            <div class="menu-page-num tabular-nums">02</div>
          </div>
        </div>
        <div class="menu-leaf-shade" aria-hidden="true"></div>
      </div>
    `;

    // Leaves 1..chapters.length
    const chapterLeavesHtml = chapters
      .map((ch, idx) => {
        const leafIdx = idx + 1;
        const rightPageNum = String(leafIdx * 2 + 1).padStart(2, "0");
        const nextChapter = chapters[idx + 1];
        const nextLeftNum = String((leafIdx + 1) * 2).padStart(2, "0");

        return `
          <div class="menu-leaf is-settled-right${leafIdx > 0 ? " is-hidden-pile" : ""}" data-leaf-index="${leafIdx}">
            <div class="menu-leaf-face menu-leaf-face--front">
              ${buildMenuBookRightPage(ch, rightPageNum, mb.legendText)}
            </div>
            <div class="menu-leaf-face menu-leaf-face--back">
              ${nextChapter ? buildMenuBookLeftChapterPage(nextChapter, nextLeftNum) : ""}
            </div>
            <div class="menu-leaf-shade" aria-hidden="true"></div>
          </div>
        `;
      })
      .join("");

    const chipsHtml = [
      `<button type="button" class="menu-chip-btn is-active" data-menu-jump="0" aria-current="true">COVER</button>`,
      ...chapters.map(
        (ch, idx) =>
          `<button type="button" class="menu-chip-btn" data-menu-jump="${idx + 1}" aria-current="false">${esc(ch.chipLabel || ch.title || "")}</button>`
      )
    ].join("");

    return `
      <section id="menu-book" class="section-shell menu-book-section surface-white" aria-labelledby="heading-menu-book">
        <div id="menu-book-sticky" class="menu-book-sticky">
          <header class="menu-book-header">
            <div class="menu-book-eyebrow">${esc(mb.eyebrow || "THE MENU")}</div>
            <h2 id="heading-menu-book" class="menu-book-heading">${esc(mb.headingLeft || "OPEN THE")} <span class="menu-book-heading-gold">${esc(mb.headingRight || "BOOK")}</span></h2>
          </header>

          <div class="menu-book-stage">
            <div id="menu-book-shell" class="menu-book-shell">
              <div class="menu-book-board menu-book-board--left" aria-hidden="true"></div>
              <div class="menu-book-board menu-book-board--right" aria-hidden="true"></div>
              <div class="menu-book-spine" aria-hidden="true"></div>
              ${leaf0Html}
              ${chapterLeavesHtml}
            </div>
          </div>

          <div id="menu-book-controls" class="menu-book-controls">
            <button type="button" id="menu-book-prev" class="menu-book-arrow" aria-label="Previous menu page" disabled>←</button>
            <div id="menu-book-chips" class="menu-book-chips" role="tablist" aria-label="Menu chapters">
              ${chipsHtml}
            </div>
            <button type="button" id="menu-book-next" class="menu-book-arrow" aria-label="Next menu page">→</button>
          </div>
        </div>
      </section>
    `;
  }

  function buildFireSteamMarkup() {
    const fs = data.fireSteam;
    if (!fs) return "";

    function renderMarquee(words, styleClass) {
      const doubled = [...words, ...words, ...words, ...words];
      return doubled
        .map(
          (w) =>
            `<span class="fs-marquee-word ${styleClass}">${esc(w)}</span><span class="fs-marquee-star" aria-hidden="true">✦</span>`
        )
        .join("");
    }

    const fire = fs.fire || {};
    const steam = fs.steam || {};

    return `
      <section id="fire-steam" class="section-shell fire-steam-section surface-white" aria-labelledby="heading-fire-steam">
        <div class="fs-marquee-band fs-marquee-band--top" aria-hidden="true">
          <div class="fs-marquee-track fs-marquee-track--top">
            ${renderMarquee(fs.topMarquee || ["FIRE & STEAM"], "fs-marquee-word--solid")}
          </div>
        </div>

        <div class="container fs-frame-container">
          <div id="fs-wipe-frame" class="fs-wipe-frame">
            <div class="fs-layer fs-layer--steam" data-fs-bg="${esc(steam.placeholderColor || "#23362B")}">
              <video
                class="fs-video"
                data-src="${esc(safeUrl(steam.video, false))}"
                data-src-mobile="${esc(safeUrl(steam.videoMobile || steam.video, false))}"
                muted
                loop
                playsinline
                preload="none"
              ></video>
              <div class="fs-station-texture fs-station-texture--steam" aria-hidden="true"></div>
              <div class="fs-station-badge fs-station-badge--steam">
                <span class="fs-station-num tabular-nums">${esc(steam.index || "02")}</span>
                <span class="fs-station-title">${esc(steam.label || "STEAM")}</span>
                <span class="fs-station-caption">${esc(steam.caption || "")}</span>
              </div>
            </div>

            <div class="fs-layer fs-layer--fire" data-fs-bg="${esc(fire.placeholderColor || "#5C1B12")}">
              <video
                class="fs-video"
                data-src="${esc(safeUrl(fire.video, false))}"
                data-src-mobile="${esc(safeUrl(fire.videoMobile || fire.video, false))}"
                muted
                loop
                playsinline
                preload="none"
              ></video>
              <div class="fs-station-texture fs-station-texture--fire" aria-hidden="true"></div>
              <div class="fs-station-badge fs-station-badge--fire">
                <span class="fs-station-num tabular-nums">${esc(fire.index || "01")}</span>
                <span class="fs-station-title">${esc(fire.label || "FIRE")}</span>
                <span class="fs-station-caption">${esc(fire.caption || "")}</span>
              </div>
            </div>

            <div class="fs-frame-scrim" aria-hidden="true"></div>

            <div class="fs-center-overlay">
              <h2 id="heading-fire-steam" class="fs-headline">
                ${esc(fs.headlineTop || "TWO STATIONS.")}
                <span class="fs-headline-gold">${esc(fs.headlineHighlight || "ONE KITCHEN.")}</span>
              </h2>
              <p class="fs-subtitle">${esc(fs.subtitle || "")}</p>
              <a class="fs-cta" href="${esc(safeUrl(fs.ctaHref, false) || "#booking")}">
                <span>${esc(fs.ctaLabel || "Book a reservation")}</span>
                <span aria-hidden="true">→</span>
              </a>
            </div>

            <div class="fs-divider">
              <button
                type="button"
                id="fs-handle"
                class="fs-handle"
                role="slider"
                aria-label="Compare Fire and Steam stations"
                aria-valuemin="5"
                aria-valuemax="95"
                aria-valuenow="50"
              >
                <span aria-hidden="true">←</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>

        <div class="fs-marquee-band fs-marquee-band--bottom" aria-hidden="true">
          <div class="fs-marquee-track fs-marquee-track--bottom">
            ${renderMarquee(fs.bottomMarquee || ["CHARCOAL FLAME"], "fs-marquee-word--outline")}
          </div>
        </div>
      </section>
    `;
  }

  function buildBookingMarkup() {
    const booking = data.booking || {};
    const rest = data.restaurant || {};
    const zones = Array.isArray(booking.zones) ? booking.zones : [];
    const defaultGuests = Number(booking.defaultGuests) || 2;
    const minGuests = Number(booking.minGuests) || 1;
    const maxGuests = Number(booking.maxGuests) || 20;
    const coverImgUrl = safeUrl(booking.coverImage, false);
    const defaultMailto = `mailto:${encodeURIComponent(rest.email || "info@naclburhanpur.com")}`;

    const coverMedia = coverImgUrl
      ? `<img class="booking-cover-img" src="${esc(coverImgUrl)}" alt="${esc(rest.shortName || "NaCl")} dining room" loading="lazy" />`
      : "";

    const zoneChipsHtml = zones
      .map((zone, idx) => {
        const isFirst = idx === 0;
        const zoneImgUrl = safeUrl(zone.image, false);
        const thumbImg = zoneImgUrl
          ? `<img src="${esc(zoneImgUrl)}" alt="${esc(zone.name)}" loading="lazy" />`
          : "";
        const initials = (zone.name || "Z")
          .split(/\s+/)
          .slice(0, 2)
          .map((w) => w.charAt(0))
          .join("")
          .toUpperCase();

        return `
          <button
            type="button"
            class="booking-zone-chip${isFirst ? " is-selected" : ""}"
            data-zone-id="${esc(zone.id)}"
            aria-pressed="${isFirst ? "true" : "false"}"
          >
            <span class="booking-zone-thumb" data-zone-bg="${esc(zone.placeholderColor || "#660718")}">
              <span aria-hidden="true">${esc(initials)}</span>
              ${thumbImg}
            </span>
            <span class="booking-zone-info">
              <span class="booking-zone-name">${esc(zone.name)}</span>
              <span class="booking-zone-cap">${esc(zone.caption || "")}</span>
            </span>
          </button>
        `;
      })
      .join("");

    return `
      <section id="booking" class="section-shell surface-white booking-section" aria-labelledby="heading-booking">
        <div class="container booking-container">
          <div class="booking-card">
            <aside class="booking-cover" data-booking-cover-bg="${esc(booking.coverColor || "#660718")}">
              ${coverMedia}
              <div class="booking-cover-top">
                <span class="booking-cover-eyebrow">${esc(booking.eyebrow || "RESERVATIONS")}</span>
                <h2 id="heading-booking" class="booking-cover-heading">
                  ${esc(booking.titleTop || "BOOK A")} <span>${esc(booking.titleHighlight || "TABLE")}</span>
                </h2>
                <p class="booking-cover-sub">${esc(booking.subtitle || "")}</p>
              </div>
              <div class="booking-cover-bottom">
                <div class="booking-cover-meta">
                  <div><strong>${esc(booking.coverLabel || rest.name || "")}</strong></div>
                  <div>${esc(data.openingHours ? data.openingHours.summary : "")}</div>
                  <div>${esc(rest.phone || "")} · ${esc(rest.city || "")}</div>
                </div>
              </div>
            </aside>

            <form id="booking-form" class="booking-form-wrap" novalidate>
              <div class="booking-field-group">
                <div class="booking-label-row">
                  <span class="booking-label">1. Choose Date</span>
                  <span id="booking-date-hint" class="booking-label-hint"></span>
                </div>
                <div id="booking-date-chips" class="booking-chips-row booking-chips-row--scroll" role="group" aria-label="Booking date"></div>
              </div>

              <div class="booking-field-group">
                <div class="booking-label-row">
                  <span class="booking-label">2. Choose Time</span>
                  <span id="booking-time-hint" class="booking-label-hint"></span>
                </div>
                <div id="booking-time-chips" class="booking-chips-row booking-chips-row--scroll" role="group" aria-label="Booking time"></div>
              </div>

              <div class="booking-field-group">
                <div class="booking-label-row">
                  <span class="booking-label">3. Seat Zone</span>
                  <span class="booking-label-hint">Pick your vibe</span>
                </div>
                <div id="booking-zone-chips" class="booking-zones-grid" role="group" aria-label="Seating zone">
                  ${zoneChipsHtml}
                </div>
              </div>

              <div class="booking-details-grid">
                <div class="booking-field-group">
                  <span class="booking-label">Guests</span>
                  <div class="booking-stepper" role="group" aria-label="Number of guests">
                    <button type="button" id="booking-guests-dec" class="booking-step-btn" aria-label="Decrease guests">−</button>
                    <span id="booking-guests-val" class="booking-step-val tabular-nums" data-min="${minGuests}" data-max="${maxGuests}">${defaultGuests}</span>
                    <button type="button" id="booking-guests-inc" class="booking-step-btn" aria-label="Increase guests">+</button>
                  </div>
                </div>

                <div class="booking-field-group">
                  <label class="booking-label" for="booking-name">Your Name</label>
                  <input
                    id="booking-name"
                    name="name"
                    type="text"
                    class="booking-input"
                    placeholder="Full name"
                    autocomplete="name"
                    required
                  />
                </div>

                <div class="booking-field-group">
                  <label class="booking-label" for="booking-phone">Phone Number</label>
                  <input
                    id="booking-phone"
                    name="phone"
                    type="tel"
                    class="booking-input"
                    placeholder="+91 98..."
                    autocomplete="tel"
                    required
                  />
                </div>
              </div>

              <p id="booking-error" class="booking-error-msg" role="alert" aria-live="polite"></p>
            </form>

            <div class="booking-ticket-col">
              <div id="booking-ticket" class="booking-ticket" aria-live="polite">
                <div class="booking-ticket-head">
                  <span class="booking-ticket-brand">${esc(rest.shortName || "NaCl")} · TABLE PASS</span>
                  <span id="booking-ticket-status" class="booking-ticket-status">DRAFT</span>
                </div>

                <div class="booking-ticket-stamp" aria-hidden="true">REQUESTED</div>

                <div class="booking-ticket-body">
                  <div class="booking-ticket-row">
                    <span class="booking-ticket-key">Date</span>
                    <span id="booking-ticket-date" class="booking-ticket-val tabular-nums">—</span>
                  </div>
                  <div class="booking-ticket-row">
                    <span class="booking-ticket-key">Time</span>
                    <span id="booking-ticket-time" class="booking-ticket-val tabular-nums">—</span>
                  </div>
                  <div class="booking-ticket-row">
                    <span class="booking-ticket-key">Guests</span>
                    <span id="booking-ticket-guests" class="booking-ticket-val tabular-nums">${defaultGuests} ${defaultGuests === 1 ? "Guest" : "Guests"}</span>
                  </div>
                  <div class="booking-ticket-row">
                    <span class="booking-ticket-key">Seating</span>
                    <span id="booking-ticket-zone" class="booking-ticket-val">${esc(zones[0] ? zones[0].name : "Main Dining Room")}</span>
                  </div>
                  <div class="booking-ticket-row">
                    <span class="booking-ticket-key">Guest</span>
                    <span id="booking-ticket-name" class="booking-ticket-val">Waiting for name</span>
                  </div>
                  <div class="booking-ticket-row">
                    <span class="booking-ticket-key">Phone</span>
                    <span id="booking-ticket-phone" class="booking-ticket-val tabular-nums">Waiting for phone</span>
                  </div>
                </div>

                <div id="booking-preorder-line" class="booking-ticket-preorder tabular-nums"></div>
              </div>

              <div>
                <button type="submit" form="booking-form" id="booking-submit-btn" class="booking-submit-btn">
                  <span>Request Table</span>
                  <span aria-hidden="true">→</span>
                </button>

                <div id="booking-confirmation" class="booking-confirmation" aria-live="polite">
                  <p id="booking-confirm-title" class="booking-confirm-title">Table Requested</p>
                  <p id="booking-confirm-summary" class="booking-confirm-note"></p>
                  <div class="booking-confirm-actions">
                    <a id="booking-mailto-link" class="booking-mailto-btn" href="${esc(defaultMailto)}">Send via Email →</a>
                    <button type="button" id="booking-copy-btn" class="booking-copy-btn">Copy Details</button>
                  </div>
                  <button type="button" id="booking-reset-btn" class="booking-reset-btn">Edit reservation details</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function initSectionPlaceholders() {
    const container = document.getElementById("sections-root");
    if (!container || !Array.isArray(data.sections)) return;

    container.innerHTML = data.sections
      .filter((sec) => !sec.hidden)
      .map((sec) => {
        if (sec.id === "hero") {
          return buildHeroMarkup();
        }
        if (sec.id === "set-table") {
          return buildSetTableMarkup();
        }
        if (sec.id === "kitchen") {
          return buildKitchenMarkup();
        }
        if (sec.id === "dining-strips") {
          return buildDiningStripsMarkup();
        }
        if (sec.id === "cocktails") {
          return buildCocktailsMarkup();
        }
        if (sec.id === "offers") {
          return buildOffersMarkup();
        }
        if (sec.id === "menu-book") {
          return buildMenuBookMarkup();
        }
        if (sec.id === "fire-steam") {
          return buildFireSteamMarkup();
        }
        if (sec.id === "booking") {
          return buildBookingMarkup();
        }
        const surfaceClass = `surface-${sec.surface || "white"}`;
        const previews = getSectionDataPreview(sec.id)
          .map((item) => `<span class="placeholder-tag">${esc(item)}</span>`)
          .join("");

        return `
          <section id="${esc(sec.id)}" class="section-shell ${esc(surfaceClass)}" aria-labelledby="heading-${esc(sec.id)}">
            <div class="container">
              <div class="placeholder-frame">
                <div class="placeholder-top">
                  <span class="eyebrow">Section ${esc(sec.number)} · Placeholder</span>
                  <span class="placeholder-index tabular-nums">${esc(sec.number)} / ${String(data.sections.length).padStart(2, "0")}</span>
                </div>
                <h2 id="heading-${esc(sec.id)}" class="placeholder-title">${esc(sec.title)}</h2>
                <p class="placeholder-summary">${esc(sec.summary)}</p>
                <div class="placeholder-data-strip">${previews}</div>
              </div>
            </div>
          </section>
        `;
      })
      .join("");

    wireMediaFallbacks(container);
  }

  /* ------------------------------------------------------------------------
     4. Section 1 Interactive Logic: Rotating Table + Drag + View Dish Zoom
     ------------------------------------------------------------------------ */
  function initHeroRotatingTable() {
    const dishes = data.dishes;
    if (!Array.isArray(dishes) || !dishes.length) return;

    const wheelAnchor = document.getElementById("table-wheel-anchor");
    const wheel = document.getElementById("table-wheel");
    const platesLayer = document.getElementById("table-plates-layer");
    const dashesWrap = document.getElementById("hero-dashes");
    const prevBtn = document.getElementById("hero-prev");
    const nextBtn = document.getElementById("hero-next");
    const viewBtn = document.getElementById("hero-view-dish");

    const counterEl = document.getElementById("hero-dish-counter");
    const categoryEl = document.getElementById("hero-dish-category");
    const titleEl = document.getElementById("hero-dish-title");
    const titleTopEl = document.getElementById("hero-title-top");
    const titleHighlightEl = document.getElementById("hero-title-highlight");
    const descEl = document.getElementById("hero-dish-desc");
    const dietEl = document.getElementById("hero-diet-mark");
    const priceEl = document.getElementById("hero-dish-price");

    const inspector = document.getElementById("dish-inspector");
    const inspectorClose = document.getElementById("inspector-close");
    const inspectorSprites = document.getElementById("inspector-sprites");
    const inspectorPlateInner = document.getElementById("inspector-plate-inner");
    const inspectorIndex = document.getElementById("inspector-index");
    const inspectorCategory = document.getElementById("inspector-category");
    const inspectorTitleTop = document.getElementById("inspector-title-top");
    const inspectorTitleHighlight = document.getElementById("inspector-title-highlight");
    const inspectorDesc = document.getElementById("inspector-desc");
    const inspectorNotes = document.getElementById("inspector-notes");
    const inspectorDiet = document.getElementById("inspector-diet");
    const inspectorPrice = document.getElementById("inspector-price");
    const inspectorPreorder = document.getElementById("inspector-preorder-link");

    if (!wheelAnchor || !wheel || !platesLayer) return;

    const total = dishes.length;
    const stepDeg = 360 / total;
    let current = 0;
    let cumulativeStep = 0;
    let currentRotation = 0;
    let titleSwitchTimer = null;

    const plateSlots = [];
    const uprightWrappers = [];
    const dashButtons = [];

    function getBaseAngle() {
      return window.innerWidth < 960 ? 270 : 162;
    }

    function positionPlatesOnCircle() {
      const wheelDiameter = wheel.offsetWidth || 680;
      const orbitRadius = wheelDiameter * (window.innerWidth < 960 ? 0.345 : 0.355);
      const baseAngle = getBaseAngle();

      plateSlots.forEach((slot, i) => {
        const rad = ((baseAngle + i * stepDeg) * Math.PI) / 180;
        const x = Math.cos(rad) * orbitRadius;
        const y = Math.sin(rad) * orbitRadius;
        slot.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
    }

    function applyWheelRotation(deg) {
      currentRotation = deg;
      wheel.style.transform = `rotate(${deg}deg)`;
      uprightWrappers.forEach((wrap) => {
        wrap.style.transform = `rotate(${-deg}deg)`;
      });
    }

    function renderPlatesAndDashes() {
      platesLayer.innerHTML = "";
      if (dashesWrap) dashesWrap.innerHTML = "";

      dishes.forEach((dish, i) => {
        const slot = document.createElement("div");
        slot.className = "table-plate-slot" + (i === 0 ? " is-active" : "");
        slot.dataset.index = String(i);

        const upright = document.createElement("div");
        upright.className = "table-plate-upright";

        const splashSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        splashSvg.setAttribute("class", "plate-splash");
        splashSvg.setAttribute("viewBox", "0 0 240 240");
        splashSvg.setAttribute("aria-hidden", "true");
        splashSvg.innerHTML = `
          <circle cx="120" cy="120" r="96" fill="none" stroke="#E54D19" stroke-width="18" stroke-dasharray="62 8 24 6 44 10" opacity="0.58"></circle>
          <circle cx="120" cy="120" r="106" fill="none" stroke="#F6C316" stroke-width="4" stroke-dasharray="16 14 6 20 30 10" opacity="0.72"></circle>
          <circle cx="32" cy="54" r="4" fill="#E54D19" opacity="0.75"></circle>
          <circle cx="206" cy="74" r="5" fill="#E54D19" opacity="0.65"></circle>
          <circle cx="196" cy="192" r="3.5" fill="#F6C316" opacity="0.8"></circle>
          <circle cx="44" cy="186" r="4.5" fill="#E54D19" opacity="0.7"></circle>
        `;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "plate-button";
        btn.setAttribute("aria-label", `Select ${dish.name}, ${data.restaurant.currency}${dish.price}`);

        const inner = document.createElement("div");
        inner.className = "plate-inner";
        inner.style.backgroundColor = dish.placeholderColor;

        inner.innerHTML = `
          <div class="plate-placeholder-label">
            <span class="plate-placeholder-num tabular-nums">${esc(dish.number || String(i + 1).padStart(2, "0"))}</span>
            <span class="plate-placeholder-name">${esc(dish.name)}</span>
            <span class="plate-placeholder-price tabular-nums">${esc((data.restaurant && data.restaurant.currency) || "₹")}${Number(dish.price) || 0}</span>
          </div>
        `;

        attachProgressiveDishImage(inner, dish);

        btn.addEventListener("click", () => {
          if (dragMoved) return;
          if (i === current) {
            openDishInspector(current);
          } else {
            goTo(i);
          }
        });

        btn.appendChild(inner);
        upright.appendChild(splashSvg);
        upright.appendChild(btn);
        slot.appendChild(upright);
        platesLayer.appendChild(slot);

        plateSlots.push(slot);
        uprightWrappers.push(upright);

        if (dashesWrap) {
          const dashBtn = document.createElement("button");
          dashBtn.type = "button";
          dashBtn.className = "hero-dash-btn" + (i === 0 ? " is-active" : "");
          dashBtn.setAttribute("aria-label", `Show dish ${i + 1}: ${dish.name}`);
          dashBtn.innerHTML = `<span class="hero-dash-bar"></span>`;
          dashBtn.addEventListener("click", () => goTo(i));
          dashesWrap.appendChild(dashBtn);
          dashButtons.push(dashBtn);
        }
      });

      positionPlatesOnCircle();
      applyWheelRotation(0);
    }

    function updateDishCopy(dish, index) {
      if (counterEl) {
        counterEl.textContent = `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
      }
      if (categoryEl) categoryEl.textContent = dish.category || "";

      if (titleEl) {
        titleEl.classList.add("is-switching");
        clearTimeout(titleSwitchTimer);
        titleSwitchTimer = setTimeout(() => {
          if (titleTopEl) titleTopEl.textContent = dish.titleTop || "";
          if (titleHighlightEl) titleHighlightEl.textContent = dish.titleHighlight || "";
          titleEl.classList.remove("is-switching");
        }, 90);
      }

      if (descEl) descEl.textContent = dish.shortDesc || "";
      if (priceEl) priceEl.textContent = `${(data.restaurant && data.restaurant.currency) || "₹"}${Number(dish.price) || 0}`;
      if (dietEl) {
        dietEl.className = "diet-mark" + (dish.diet === "non-veg" ? " diet-mark--non-veg" : "");
        const dietLabel = dish.diet === "non-veg" ? "Non-vegetarian" : "Vegetarian";
        dietEl.setAttribute("aria-label", dietLabel);
        dietEl.setAttribute("title", dietLabel);
      }

      plateSlots.forEach((slot, idx) => slot.classList.toggle("is-active", idx === index));
      dashButtons.forEach((btn, idx) => btn.classList.toggle("is-active", idx === index));
    }

    function goTo(targetIndex, exactStepOverride) {
      const wrapped = ((targetIndex % total) + total) % total;

      if (typeof exactStepOverride === "number") {
        cumulativeStep = exactStepOverride;
      } else {
        let diff = wrapped - current;
        if (diff > total / 2) diff -= total;
        if (diff < -total / 2) diff += total;
        cumulativeStep += diff;
      }

      current = wrapped;
      applyWheelRotation(-cumulativeStep * stepDeg);
      updateDishCopy(dishes[current], current);
    }

    /* Pointer Drag-to-Spin */
    let isDragging = false;
    let dragMoved = false;
    let activePointerId = null;
    let dragStartAngle = 0;
    let dragStartRotation = 0;

    function getPointerAngle(clientX, clientY) {
      const rect = wheelAnchor.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
    }

    wheelAnchor.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      isDragging = true;
      dragMoved = false;
      activePointerId = e.pointerId;
      dragStartAngle = getPointerAngle(e.clientX, e.clientY);
      dragStartRotation = currentRotation;
    });

    window.addEventListener("pointermove", (e) => {
      if (!isDragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
      const angle = getPointerAngle(e.clientX, e.clientY);
      let delta = angle - dragStartAngle;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;

      if (Math.abs(delta) > 3.5 && !dragMoved) {
        dragMoved = true;
        wheelAnchor.classList.add("is-dragging");
        try {
          if (activePointerId !== null) wheelAnchor.setPointerCapture(activePointerId);
        } catch (_) {}
      }

      if (dragMoved) {
        applyWheelRotation(dragStartRotation + delta);
      }
    });

    function finishDrag(e) {
      if (!isDragging) return;
      if (e && activePointerId !== null && e.pointerId !== activePointerId) return;
      const capturedId = activePointerId;
      isDragging = false;
      activePointerId = null;
      wheelAnchor.classList.remove("is-dragging");
      if (capturedId !== null) {
        try {
          wheelAnchor.releasePointerCapture(capturedId);
        } catch (_) {}
      }

      if (dragMoved) {
        const nearestStep = Math.round(-currentRotation / stepDeg);
        goTo(nearestStep, nearestStep);
        setTimeout(() => {
          dragMoved = false;
        }, 60);
      }
    }

    window.addEventListener("pointerup", finishDrag);
    window.addEventListener("pointercancel", finishDrag);

    /* View Dish Zoom & Flying Ingredient Sprites */
    function openDishInspector(index) {
      if (!inspector) return;
      const dish = dishes[index];
      if (!dish) return;

      if (inspectorIndex) {
        inspectorIndex.textContent = `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
      }
      if (inspectorCategory) inspectorCategory.textContent = dish.category || "";
      if (inspectorTitleTop) inspectorTitleTop.textContent = dish.titleTop || "";
      if (inspectorTitleHighlight) inspectorTitleHighlight.textContent = dish.titleHighlight || "";
      if (inspectorDesc) inspectorDesc.textContent = dish.shortDesc || "";
      if (inspectorNotes) inspectorNotes.textContent = dish.notes || "";
      if (inspectorPrice) inspectorPrice.textContent = `${(data.restaurant && data.restaurant.currency) || "₹"}${Number(dish.price) || 0}`;
      if (inspectorDiet) {
        inspectorDiet.className = "diet-mark" + (dish.diet === "non-veg" ? " diet-mark--non-veg" : "");
      }

      if (inspectorPlateInner) {
        inspectorPlateInner.style.backgroundColor = dish.placeholderColor || "#660718";
        inspectorPlateInner.innerHTML = `
          <div class="plate-placeholder-label">
            <span class="plate-placeholder-num tabular-nums">${esc(dish.number || String(index + 1).padStart(2, "0"))}</span>
            <span class="plate-placeholder-name">${esc(dish.name)}</span>
          </div>
        `;
        attachProgressiveDishImage(inspectorPlateInner, dish);
      }

      if (inspectorSprites) {
        const spiceArt = {
          chilli: `<svg class="ingredient-sprite-art" viewBox="0 0 64 64" aria-hidden="true"><path d="M46 14c-2 15-11 29-29 36 2 3 9 2 18-4 11-7 17-19 16-31z" fill="#C81E2B"/><path d="M46 14c3-4 6-5 9-4" stroke="#4D7C2B" stroke-width="4" stroke-linecap="round" fill="none"/></svg>`,
          anise: `<svg class="ingredient-sprite-art" viewBox="0 0 64 64" aria-hidden="true"><g fill="#6E351B" stroke="#441E0D" stroke-width="1.5"><path d="M32 6l4 18 16-10-10 16 18 4-18 4 10 16-16-10-4 18-4-18-16 10 10-16-18-4 18-4-10-16 16 10z"/><circle cx="32" cy="32" r="5" fill="#9E562A"/></g></svg>`,
          garlic: `<svg class="ingredient-sprite-art" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 10c-2 8-14 14-14 28 0 9 6 14 14 14s14-5 14-14c0-14-12-20-14-28z" fill="#F5ECD8" stroke="#C9B799" stroke-width="2"/><path d="M32 10c-2 12-4 25-2 42M32 10c3 12 5 25 3 42" stroke="#D7C7AC" stroke-width="1.5" fill="none"/></svg>`,
          lime: `<svg class="ingredient-sprite-art" viewBox="0 0 64 64" aria-hidden="true"><path d="M12 36a20 20 0 0 0 40 0z" fill="#3C8D32"/><path d="M16 36a16 16 0 0 0 32 0z" fill="#B6E04C"/><path d="M32 36v15M32 36l-11 10M32 36l11 10" stroke="#F2FAD2" stroke-width="2"/></svg>`,
          pepper: `<svg class="ingredient-sprite-art" viewBox="0 0 64 64" aria-hidden="true"><circle cx="24" cy="28" r="8" fill="#2A1D1B"/><circle cx="40" cy="24" r="6.5" fill="#3E2C28"/><circle cx="34" cy="40" r="7.5" fill="#1F1514"/><circle cx="22" cy="25" r="2" fill="#76605B"/><circle cx="38" cy="22" r="1.6" fill="#8C746E"/></svg>`,
          leaf: `<svg class="ingredient-sprite-art" viewBox="0 0 64 64" aria-hidden="true"><path d="M14 44C16 24 32 14 50 16c-2 18-16 30-36 28z" fill="#3B823E"/><path d="M14 44c12-10 22-18 35-27" stroke="#A7D97B" stroke-width="2" fill="none"/></svg>`,
          saffron: `<svg class="ingredient-sprite-art" viewBox="0 0 64 64" aria-hidden="true"><path d="M18 46c6-16 14-24 28-28M24 50c4-14 14-22 26-22M14 38c8-12 18-18 28-20" stroke="#E04318" stroke-width="3" stroke-linecap="round" fill="none"/></svg>`,
          cardamom: `<svg class="ingredient-sprite-art" viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="32" rx="11" ry="18" transform="rotate(-28 32 32)" fill="#7EA147" stroke="#536E2B" stroke-width="2"/><path d="M23 23c6 6 12 12 18 18" stroke="#CBE09A" stroke-width="2" fill="none"/></svg>`
        };

        inspectorSprites.innerHTML = "";
        const spriteFallbackTypes = ["chilli", "anise", "garlic", "lime", "pepper", "leaf"];
        const sprites = dish.spiceSprites && dish.spiceSprites.length
          ? dish.spiceSprites.map((item, idx) =>
              typeof item === "string"
                ? { type: item, label: (dish.ingredients && dish.ingredients[idx]) || item }
                : item
            )
          : (dish.ingredients || []).map((label, idx) => ({
              type: spriteFallbackTypes[idx % spriteFallbackTypes.length],
              label
            }));
        const stageRadius = window.innerWidth < 960 ? 106 : 148;

        sprites.forEach((item, idx) => {
          const sprite = document.createElement("div");
          sprite.className = "ingredient-sprite";
          sprite.innerHTML = `${spiceArt[item.type] || spiceArt.chilli}<span class="ingredient-sprite-label">${esc(item.label || "")}</span>`;
          const angleDeg = -90 + (360 / sprites.length) * idx + 15;
          const rad = (angleDeg * Math.PI) / 180;
          const tx = Math.cos(rad) * stageRadius;
          const ty = Math.sin(rad) * stageRadius;
          const rot = ((idx % 2 === 0 ? 1 : -1) * (10 + idx * 5));
          sprite.style.setProperty("--tx", `${tx.toFixed(0)}px`);
          sprite.style.setProperty("--ty", `${ty.toFixed(0)}px`);
          sprite.style.setProperty("--rot", `${rot}deg`);
          sprite.style.transitionDelay = `${idx * 45}ms`;
          inspectorSprites.appendChild(sprite);
        });
      }

      inspector.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          inspector.classList.add("is-open");
        });
      });
    }

    function closeDishInspector() {
      if (!inspector) return;
      inspector.classList.remove("is-open");
      inspector.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    if (prevBtn) prevBtn.addEventListener("click", () => goTo(current - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => goTo(current + 1));
    if (viewBtn) viewBtn.addEventListener("click", () => openDishInspector(current));
    if (inspectorClose) inspectorClose.addEventListener("click", closeDishInspector);
    if (inspectorPreorder) inspectorPreorder.addEventListener("click", closeDishInspector);

    if (inspector) {
      inspector.addEventListener("click", (e) => {
        if (e.target === inspector) closeDishInspector();
      });
    }

    document.addEventListener("keydown", (e) => {
      if (inspector && inspector.classList.contains("is-open") && e.key === "Escape") {
        closeDishInspector();
        return;
      }
      const heroSection = document.getElementById("hero");
      if (heroSection && document.activeElement && heroSection.contains(document.activeElement)) {
        if (e.key === "ArrowLeft") goTo(current - 1);
        if (e.key === "ArrowRight") goTo(current + 1);
      }
    });

    let lastWheelWidth = window.innerWidth;
    window.addEventListener("resize", () => {
      if (window.innerWidth !== lastWheelWidth) {
        lastWheelWidth = window.innerWidth;
        positionPlatesOnCircle();
      }
    }, { passive: true });

    renderPlatesAndDashes();
  }

  /* ------------------------------------------------------------------------
     5. Section 2 Interactive Logic: Set Your Own Table (Pre-Order Builder)
     ------------------------------------------------------------------------ */
  function initSetYourOwnTable() {
    const preOrder = data.preOrder;
    if (!preOrder || !Array.isArray(preOrder.tabs) || !Array.isArray(preOrder.items)) return;

    const tabsContainer = document.getElementById("set-table-tabs");
    const dishListEl = document.getElementById("set-table-dish-list");
    const platesLayer = document.getElementById("set-table-plates-layer");
    const emptyHintEl = document.getElementById("set-table-empty-hint");
    const ticketCountEl = document.getElementById("ticket-item-count");
    const ticketClearBtn = document.getElementById("ticket-clear-btn");
    const ticketBodyEl = document.getElementById("ticket-body");
    const ticketTotalEl = document.getElementById("ticket-total-value");
    const ticketOrderBtn = document.getElementById("ticket-order-btn");

    if (!tabsContainer || !dishListEl || !platesLayer || !preOrder.tabs.length) return;

    const itemById = new Map(preOrder.items.map((item) => [item.id, item]));
    const order = {}; // dishId -> quantity
    const assignedSlotByDish = {}; // dishId -> slot index (0..7)
    const tableSpots = [
      { x: 50, y: 23 },
      { x: 75, y: 40 },
      { x: 68, y: 71 },
      { x: 32, y: 71 },
      { x: 25, y: 40 },
      { x: 50, y: 49 },
      { x: 50, y: 78 },
      { x: 24, y: 56 }
    ];

    let activeTab = preOrder.tabs[0].id;

    function formatRupees(amount) {
      return `${(data.restaurant && data.restaurant.currency) || "₹"}${(Number(amount) || 0).toLocaleString("en-IN")}`;
    }

    function getNextFreeSpotIndex() {
      const used = new Set(Object.values(assignedSlotByDish));
      for (let idx = 0; idx < tableSpots.length; idx += 1) {
        if (!used.has(idx)) return idx;
      }
      return Object.keys(assignedSlotByDish).length % tableSpots.length;
    }

    function renderTabs() {
      tabsContainer.innerHTML = "";
      preOrder.tabs.forEach((tab) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "set-table-tab" + (tab.id === activeTab ? " is-active" : "");
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", tab.id === activeTab ? "true" : "false");
        btn.textContent = tab.label;
        btn.addEventListener("click", () => {
          activeTab = tab.id;
          renderTabs();
          renderDishList();
        });
        tabsContainer.appendChild(btn);
      });
    }

    function renderDishList() {
      const visibleDishes = preOrder.items.filter((item) => item.tab === activeTab);
      dishListEl.innerHTML = "";

      visibleDishes.forEach((dish) => {
        const qty = order[dish.id] || 0;
        const row = document.createElement("div");
        row.className = "set-table-dish-row" + (qty > 0 ? " is-ordered" : "");
        row.dataset.dishId = dish.id;

        const thumb = document.createElement("div");
        thumb.className = "set-table-thumb";

        const thumbInner = document.createElement("div");
        thumbInner.className = "set-table-thumb-inner";
        thumbInner.style.backgroundColor = dish.placeholderColor || "#7A1C24";
        thumbInner.textContent = String(dish.name || "").split(" ").slice(0, 2).join(" ");

        const dishImgUrl = safeUrl(dish.image, false);
        if (dishImgUrl) {
          const img = document.createElement("img");
          img.src = dishImgUrl;
          img.alt = dish.name;
          img.onerror = () => img.remove();
          thumbInner.prepend(img);
        }
        thumb.appendChild(thumbInner);

        if (qty > 0) {
          const countBadge = document.createElement("span");
          countBadge.className = "set-table-thumb-count tabular-nums";
          countBadge.textContent = String(qty);
          thumb.appendChild(countBadge);
        }

        const info = document.createElement("div");
        info.className = "set-table-dish-info";
        info.innerHTML = `
          <div class="set-table-dish-title-row">
            <h3 class="set-table-dish-name">${esc(dish.name)}</h3>
            <span class="diet-dot ${dish.diet === "non-veg" ? "diet-dot--non-veg" : ""}" aria-label="${dish.diet === "non-veg" ? "Non-vegetarian" : "Vegetarian"}"></span>
          </div>
          <p class="set-table-dish-desc">${esc(dish.shortDesc || "")}</p>
        `;

        const actions = document.createElement("div");
        actions.className = "set-table-dish-actions";

        const priceSpan = document.createElement("span");
        priceSpan.className = "set-table-dish-price tabular-nums";
        priceSpan.textContent = formatRupees(dish.price);

        const plusBtn = document.createElement("button");
        plusBtn.type = "button";
        plusBtn.className = "set-table-plus-btn";
        plusBtn.setAttribute("aria-label", `Add ${dish.name} to your table`);
        plusBtn.textContent = "+";
        plusBtn.addEventListener("click", () => addDish(dish.id));

        actions.appendChild(priceSpan);
        actions.appendChild(plusBtn);

        row.appendChild(thumb);
        row.appendChild(info);
        row.appendChild(actions);
        dishListEl.appendChild(row);
      });
    }

    function syncTablePlates(newlyAddedId, bumpedId) {
      const activeIds = Object.keys(order).filter((id) => order[id] > 0);
      if (emptyHintEl) {
        emptyHintEl.classList.toggle("is-hidden", activeIds.length > 0);
      }

      // Remove plates whose qty dropped to 0
      Array.from(platesLayer.children).forEach((el) => {
        if (!order[el.dataset.dishId]) {
          el.remove();
        }
      });

      activeIds.forEach((dishId) => {
        const dish = itemById.get(dishId);
        if (!dish) return;
        const qty = order[dishId];
        const spot = tableSpots[assignedSlotByDish[dishId]];
        let plateEl = Array.from(platesLayer.children).find((el) => el.dataset.dishId === dishId) || null;

        if (!plateEl) {
          plateEl = document.createElement("div");
          plateEl.className = "set-table-plate" + (dishId === newlyAddedId ? " is-dropping" : "");
          plateEl.dataset.dishId = dishId;
          plateEl.style.left = `${spot.x}%`;
          plateEl.style.top = `${spot.y}%`;

          const disc = document.createElement("button");
          disc.type = "button";
          disc.className = "set-table-plate-disc";
          disc.setAttribute("title", `${dish.name} — tap to remove 1`);
          disc.setAttribute("aria-label", `Remove one ${dish.name} from table`);
          disc.addEventListener("click", () => removeDish(dishId));

          const inner = document.createElement("div");
          inner.className = "set-table-plate-inner";
          inner.style.backgroundColor = dish.placeholderColor || "#7A1C24";
          const nameSpan = document.createElement("span");
          nameSpan.className = "set-table-plate-name";
          nameSpan.textContent = dish.name;
          inner.appendChild(nameSpan);

          const plateImgUrl = safeUrl(dish.image, false);
          if (plateImgUrl) {
            const img = document.createElement("img");
            img.src = plateImgUrl;
            img.alt = dish.name;
            img.onerror = () => img.remove();
            inner.prepend(img);
          }

          disc.appendChild(inner);
          plateEl.appendChild(disc);
          platesLayer.appendChild(plateEl);
        }

        let badge = plateEl.querySelector(".set-table-qty-badge");
        if (qty > 1) {
          if (!badge) {
            badge = document.createElement("span");
            badge.className = "set-table-qty-badge tabular-nums";
            plateEl.appendChild(badge);
          }
          badge.textContent = `×${qty}`;
          if (dishId === bumpedId) {
            badge.classList.remove("is-bumping");
            void badge.offsetWidth;
            badge.classList.add("is-bumping");
          }
        } else if (badge) {
          badge.remove();
        }
      });
    }

    function computeOrderSummary() {
      let itemCount = 0;
      let total = 0;
      const lines = [];

      Object.keys(order).forEach((dishId) => {
        const qty = order[dishId];
        const dish = itemById.get(dishId);
        if (!dish || qty <= 0) return;
        const unitPrice = Number(dish.price) || 0;
        itemCount += qty;
        total += unitPrice * qty;
        lines.push({ dish, qty, subtotal: unitPrice * qty });
      });

      return { itemCount, total, lines };
    }

    function renderTicket() {
      const { itemCount, total, lines } = computeOrderSummary();

      if (ticketCountEl) {
        ticketCountEl.textContent = `${itemCount} ${itemCount === 1 ? "ITEM" : "ITEMS"}`;
      }
      if (ticketClearBtn) ticketClearBtn.disabled = itemCount === 0;
      if (ticketOrderBtn) ticketOrderBtn.disabled = itemCount === 0;
      if (ticketTotalEl) ticketTotalEl.textContent = formatRupees(total);

      if (!ticketBodyEl) return;
      if (!lines.length) {
        ticketBodyEl.innerHTML = `<p class="table-ticket-empty">Tap + on any dish to build your pre-order.</p>`;
        return;
      }

      ticketBodyEl.innerHTML = "";
      lines.forEach(({ dish, qty, subtotal }) => {
        const row = document.createElement("div");
        row.className = "table-ticket-line";

        const nameEl = document.createElement("span");
        nameEl.className = "table-ticket-item-name";
        if (qty > 1) {
          const qtySpan = document.createElement("span");
          qtySpan.className = "table-ticket-item-qty tabular-nums";
          qtySpan.textContent = `${qty}×`;
          nameEl.appendChild(qtySpan);
        }
        nameEl.appendChild(document.createTextNode(dish.name));

        const priceEl = document.createElement("span");
        priceEl.className = "table-ticket-item-price tabular-nums";
        priceEl.textContent = formatRupees(subtotal);

        const minusBtn = document.createElement("button");
        minusBtn.type = "button";
        minusBtn.className = "table-ticket-minus";
        minusBtn.setAttribute("aria-label", `Remove one ${dish.name}`);
        minusBtn.textContent = "−";
        minusBtn.addEventListener("click", () => removeDish(dish.id));

        row.appendChild(nameEl);
        row.appendChild(priceEl);
        row.appendChild(minusBtn);
        ticketBodyEl.appendChild(row);
      });
    }

    function addDish(dishId) {
      const prevQty = order[dishId] || 0;
      order[dishId] = prevQty + 1;

      if (prevQty === 0) {
        assignedSlotByDish[dishId] = getNextFreeSpotIndex();
      }

      syncTablePlates(prevQty === 0 ? dishId : null, prevQty > 0 ? dishId : null);
      renderDishList();
      renderTicket();
    }

    function removeDish(dishId) {
      const prevQty = order[dishId] || 0;
      if (prevQty <= 0) return;

      if (prevQty === 1) {
        delete order[dishId];
        delete assignedSlotByDish[dishId];
      } else {
        order[dishId] = prevQty - 1;
      }

      syncTablePlates(null, null);
      renderDishList();
      renderTicket();
    }

    function clearTable() {
      Object.keys(order).forEach((key) => delete order[key]);
      Object.keys(assignedSlotByDish).forEach((key) => delete assignedSlotByDish[key]);
      syncTablePlates(null, null);
      renderDishList();
      renderTicket();
      if (window.NACL_PREORDER && window.NACL_PREORDER.source === "table") {
        window.NACL_PREORDER = null;
        window.dispatchEvent(new CustomEvent("nacl:preorder-updated", { detail: null }));
      }
    }

    if (ticketClearBtn) {
      ticketClearBtn.addEventListener("click", clearTable);
    }

    if (ticketOrderBtn) {
      ticketOrderBtn.addEventListener("click", () => {
        const { itemCount, total, lines } = computeOrderSummary();
        if (!itemCount) return;

        const itemsPreview = lines
          .map(({ dish, qty }) => (qty > 1 ? `${qty}× ${dish.name}` : dish.name))
          .join(", ");
        const summaryLine = `Pre-order · ${formatRupees(total)} · ${itemsPreview}`;

        window.NACL_PREORDER = {
          source: "table",
          itemCount,
          total,
          lines: lines.map(({ dish, qty, subtotal }) => ({
            id: dish.id,
            name: dish.name,
            qty,
            subtotal
          })),
          summaryLine
        };

        window.dispatchEvent(new CustomEvent("nacl:preorder-updated", { detail: window.NACL_PREORDER }));

        const bookingSection = document.getElementById("booking");
        if (bookingSection) {
          bookingSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }

    renderTabs();
    renderDishList();
    renderTicket();
  }

  /* ------------------------------------------------------------------------
     6. Lazy Video Loader (shared across video sections) & Section 3 Combos
     ------------------------------------------------------------------------ */
  function initLazyVideos() {
    const videos = Array.from(document.querySelectorAll("video[data-src]"));
    if (!videos.length || typeof IntersectionObserver === "undefined") return;

    const prefersReducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isSmallOrSaveData =
      window.innerWidth < 768 ||
      Boolean(navigator.connection && navigator.connection.saveData);

    const loadObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const video = entry.target;
          const chosenSrc = safeUrl(
            isSmallOrSaveData ? video.dataset.srcMobile || video.dataset.src : video.dataset.src,
            false
          );

          if (chosenSrc && !video.getAttribute("src")) {
            video.setAttribute("src", chosenSrc);
            video.addEventListener(
              "canplay",
              () => {
                video.classList.add("is-ready");
              },
              { once: true }
            );
            video.addEventListener(
              "error",
              () => {
                video.removeAttribute("src");
              },
              { once: true }
            );
            video.load();
          }
          loadObserver.unobserve(video);
        });
      },
      { rootMargin: "600px 0px" }
    );

    const playObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target;
          if (entry.isIntersecting && entry.intersectionRatio >= 0.15) {
            if (video.getAttribute("src") && !prefersReducedMotion) {
              video.play().catch(() => {});
            }
          } else if (!video.paused) {
            video.pause();
          }
        });
      },
      { threshold: [0, 0.15] }
    );

    videos.forEach((video) => {
      loadObserver.observe(video);
      playObserver.observe(video);
    });
  }

  function initKitchenCombos() {
    const k = data.kitchen;
    if (!k || !Array.isArray(k.combos)) return;

    document.querySelectorAll("[data-combo-bg]").forEach((el) => {
      if (el.dataset.comboBg) {
        el.style.backgroundColor = el.dataset.comboBg;
      }
    });

    const comboById = new Map(k.combos.map((c) => [c.id, c]));
    const buttons = document.querySelectorAll("[data-combo-select]");

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const combo = comboById.get(btn.dataset.comboSelect);
        if (!combo) return;

        const cur = (data.restaurant && data.restaurant.currency) || "₹";
        const comboPrice = Number(combo.price) || 0;
        const formattedPrice = `${cur}${comboPrice.toLocaleString("en-IN")}`;
        const summaryLine = `Combo · ${formattedPrice} · ${combo.title} (${combo.includes || ""})`;

        window.NACL_PREORDER = {
          source: "combo",
          itemCount: 1,
          total: comboPrice,
          lines: [{ id: combo.id, name: combo.title, qty: 1, subtotal: comboPrice }],
          summaryLine
        };

        window.dispatchEvent(new CustomEvent("nacl:preorder-updated", { detail: window.NACL_PREORDER }));

        const bookingSection = document.getElementById("booking");
        if (bookingSection) {
          bookingSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Section 4 Interactive Logic: Dining Strips (Hover / Mobile Tap vs Scroll)
     ------------------------------------------------------------------------ */
  function initDiningStrips() {
    const row = document.getElementById("dining-strips-row");
    if (!row) return;

    const strips = Array.from(row.querySelectorAll(".dining-strip"));
    if (!strips.length) return;

    let activeIndex = strips.findIndex((el) => el.classList.contains("is-open"));
    if (activeIndex < 0) activeIndex = 0;

    let tapLockedScrollY = null;
    let scrollTicking = false;

    strips.forEach((strip) => {
      if (strip.dataset.stripBg) {
        strip.style.backgroundColor = strip.dataset.stripBg;
      }
    });

    function openStrip(index) {
      if (index < 0 || index >= strips.length) return;
      activeIndex = index;
      strips.forEach((strip, i) => {
        const open = i === index;
        strip.classList.toggle("is-open", open);
        strip.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }

    strips.forEach((strip, index) => {
      strip.addEventListener("mouseenter", () => {
        if (window.innerWidth >= 900) {
          openStrip(index);
        }
      });

      strip.addEventListener("focus", () => {
        if (window.innerWidth >= 900) {
          openStrip(index);
        }
      });

      strip.addEventListener("click", () => {
        openStrip(index);
        if (window.innerWidth < 900) {
          tapLockedScrollY = window.scrollY;
        }
      });
    });

    function handleMobileScroll() {
      scrollTicking = false;
      if (window.innerWidth >= 900) return;

      if (tapLockedScrollY !== null) {
        const scrolledSinceTap = Math.abs(window.scrollY - tapLockedScrollY);
        if (scrolledSinceTap < window.innerHeight / 3) {
          return;
        }
        tapLockedScrollY = null;
      }

      const triggerY = window.innerHeight * 0.55;
      for (let i = 0; i < strips.length; i += 1) {
        const rect = strips[i].getBoundingClientRect();
        if (rect.top <= triggerY && rect.bottom >= triggerY) {
          if (i !== activeIndex) {
            openStrip(i);
          }
          break;
        }
      }
    }

    window.addEventListener(
      "scroll",
      () => {
        if (window.innerWidth >= 900 || scrollTicking) return;
        scrollTicking = true;
        requestAnimationFrame(handleMobileScroll);
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     8. Section 5 Interactive Logic: Cocktail Reel, Typing Word & Jelly Ribbon
     ------------------------------------------------------------------------ */
  function initCocktailReel() {
    const section = document.getElementById("cocktails");
    const track = document.getElementById("cocktail-track");
    const fillEl = document.getElementById("cocktail-progress-fill");
    const counterEl = document.getElementById("cocktail-progress-counter");
    const typeWordEl = document.getElementById("cocktail-type-word");
    const ribbonCanvas = document.getElementById("cocktail-jelly-ribbon");

    if (!section || !track) return;

    const drinks = Array.isArray(data.cocktails) ? data.cocktails : [];
    const total = drinks.length;
    const totalPadded = String(total).padStart(2, "0");
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 8a. Hydrate card placeholder colours & tap-to-inspect notes
    track.querySelectorAll("[data-cocktail-bg]").forEach((btn) => {
      if (btn.dataset.cocktailBg) {
        btn.style.backgroundColor = btn.dataset.cocktailBg;
      }
      btn.addEventListener("click", () => {
        const card = btn.closest(".cocktail-card");
        if (!card) return;
        const willInspect = !card.classList.contains("is-inspected");
        track.querySelectorAll(".cocktail-card.is-inspected").forEach((other) => {
          if (other !== card) {
            other.classList.remove("is-inspected");
            const otherBtn = other.querySelector(".cocktail-card-btn");
            if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
          }
        });
        card.classList.toggle("is-inspected", willInspect);
        btn.setAttribute("aria-expanded", willInspect ? "true" : "false");
      });
    });

    // 8b. Huge headline first-word typing & deleting loop (pauses when off-screen)
    const words =
      data.cocktailReel && Array.isArray(data.cocktailReel.typingWords) && data.cocktailReel.typingWords.length
        ? data.cocktailReel.typingWords
        : ["SMOKED", "BOTANICAL", "SPICED", "ELECTRIC"];

    let wordIdx = 0;
    let charIdx = words[0].length;
    let isDeleting = true;
    let typingVisible = false;
    let typingTimer = null;

    function stepTyping() {
      if (!typeWordEl || !typingVisible || reducedMotion) return;
      const word = words[wordIdx];

      if (!isDeleting) {
        charIdx += 1;
        typeWordEl.textContent = word.slice(0, charIdx);
        if (charIdx >= word.length) {
          isDeleting = true;
          typingTimer = window.setTimeout(stepTyping, 1450);
          return;
        }
        typingTimer = window.setTimeout(stepTyping, 72);
      } else {
        charIdx -= 1;
        typeWordEl.textContent = word.slice(0, Math.max(0, charIdx));
        if (charIdx <= 0) {
          isDeleting = false;
          wordIdx = (wordIdx + 1) % words.length;
          typingTimer = window.setTimeout(stepTyping, 240);
          return;
        }
        typingTimer = window.setTimeout(stepTyping, 46);
      }
    }

    function startTyping() {
      if (reducedMotion || typingTimer || !typeWordEl) return;
      typingTimer = window.setTimeout(stepTyping, 950);
    }

    function stopTyping() {
      if (typingTimer) {
        window.clearTimeout(typingTimer);
        typingTimer = null;
      }
    }

    // 8c. Jelly ribbon (runs only while visible on screen)
    let ribbonVisible = false;
    let ribbonRaf = null;
    let ribbonOffset = 0;
    let pointerX = -9999;
    let pointerY = 0;
    let pointerPull = 0;

    if (ribbonCanvas) {
      const ctx = ribbonCanvas.getContext("2d");
      const items =
        data.cocktailReel && Array.isArray(data.cocktailReel.ribbonItems) && data.cocktailReel.ribbonItems.length
          ? data.cocktailReel.ribbonItems
          : data.marqueeItems;
      const ribbonPhrase = items.join("   ◆   ") + "   ◆   ";

      let canvasW = 0;
      let canvasH = 52;
      let lastTs = 0;
      let cachedPhraseWidth = 300;
      let cachedCharMetrics = [];

      function updateCharCache(fontSize) {
        if (!ctx) return;
        ctx.font = `700 ${fontSize}px "Barlow Condensed", sans-serif`;
        cachedCharMetrics = Array.from(ribbonPhrase).map((ch) => ({
          ch,
          w: ctx.measureText(ch).width
        }));
        cachedPhraseWidth = Math.max(
          120,
          cachedCharMetrics.reduce((acc, m) => acc + m.w, 0)
        );
      }

      function sizeRibbon() {
        const rect = ribbonCanvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvasW = Math.max(300, Math.round(rect.width));
        canvasH = Math.max(38, Math.round(rect.height));
        ribbonCanvas.width = Math.round(canvasW * dpr);
        ribbonCanvas.height = Math.round(canvasH * dpr);
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          const fontSize = canvasH < 45 ? 12 : 14;
          updateCharCache(fontSize);
        }
      }

      ribbonCanvas.addEventListener("pointermove", (e) => {
        const rect = ribbonCanvas.getBoundingClientRect();
        pointerX = e.clientX - rect.left;
        pointerY = e.clientY - rect.top - canvasH * 0.5;
        pointerPull = Math.max(-10, Math.min(10, pointerY * 0.6));
      });

      ribbonCanvas.addEventListener("pointerleave", () => {
        pointerX = -9999;
      });

      function drawRibbon(ts) {
        if (!ribbonVisible || !ctx) {
          ribbonRaf = null;
          lastTs = 0;
          return;
        }
        const dt = lastTs ? Math.min(48, ts - lastTs) : 16;
        lastTs = ts;
        if (!reducedMotion) {
          ribbonOffset = (ribbonOffset + dt * 0.055) % 10000;
        }
        pointerPull *= 0.92;

        const midY = canvasH * 0.5;
        const amp = canvasH < 45 ? 3.2 : 4.6;
        const bandHalf = canvasH < 45 ? 14 : 18;
        const t = ts * 0.0022;
        const pts = [];
        const step = 28;

        function waveY(x) {
          let y = midY + Math.sin(x * 0.011 - t) * amp;
          if (pointerX > -500) {
            const dx = Math.abs(x - pointerX);
            if (dx < 160) {
              const inf = Math.cos((dx / 160) * (Math.PI / 2));
              y += pointerPull * inf * inf;
            }
          }
          return y;
        }

        for (let x = -20; x <= canvasW + 20; x += step) {
          pts.push({ x, y: waveY(x) });
        }

        ctx.clearRect(0, 0, canvasW, canvasH);

        // Draw ribbon strip
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y - bandHalf);
        for (let i = 1; i < pts.length; i += 1) {
          ctx.lineTo(pts[i].x, pts[i].y - bandHalf);
        }
        for (let i = pts.length - 1; i >= 0; i -= 1) {
          ctx.lineTo(pts[i].x, pts[i].y + bandHalf);
        }
        ctx.closePath();
        ctx.fillStyle = "#660718";
        ctx.fill();

        // Subtle gold edge hairlines
        ctx.strokeStyle = "rgba(246, 195, 22, 0.35)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y - bandHalf + 0.5);
        for (let i = 1; i < pts.length; i += 1) {
          ctx.lineTo(pts[i].x, pts[i].y - bandHalf + 0.5);
        }
        ctx.stroke();

        // Scrolling text following the wave curve (cached char metrics)
        const fontSize = canvasH < 45 ? 12 : 14;
        ctx.font = `700 ${fontSize}px "Barlow Condensed", sans-serif`;
        ctx.textBaseline = "middle";
        ctx.textAlign = "left";
        let cursorX = -(ribbonOffset % cachedPhraseWidth);

        while (cursorX < canvasW + cachedPhraseWidth) {
          for (let c = 0; c < cachedCharMetrics.length; c += 1) {
            const { ch, w: cw } = cachedCharMetrics[c];
            const cx = cursorX + cw * 0.5;
            if (cx >= -24 && cx <= canvasW + 24) {
              const cy = waveY(cx);
              const slope = (waveY(cx + 8) - waveY(cx - 8)) / 16;
              ctx.save();
              ctx.translate(cx, cy + 0.5);
              ctx.rotate(Math.atan(slope));
              ctx.fillStyle = ch === "◆" ? "#F6C316" : "#F8F1E3";
              ctx.fillText(ch, -cw * 0.5, 0);
              ctx.restore();
            }
            cursorX += cw;
          }
        }

        if (!reducedMotion) {
          ribbonRaf = requestAnimationFrame(drawRibbon);
        }
      }

      sizeRibbon();
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => updateCharCache(canvasH < 45 ? 12 : 14));
      }
      window.addEventListener("resize", sizeRibbon, { passive: true });

      if (typeof IntersectionObserver !== "undefined") {
        const ribbonObs = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              ribbonVisible = entry.isIntersecting;
              if (ribbonVisible && !ribbonRaf) {
                ribbonRaf = requestAnimationFrame(drawRibbon);
              }
            });
          },
          { rootMargin: "100px 0px" }
        );
        ribbonObs.observe(ribbonCanvas);
      } else {
        ribbonVisible = true;
        ribbonRaf = requestAnimationFrame(drawRibbon);
      }
    }

    // 8d. Pinned vertical-scroll -> horizontal card reel (cached measurements + frame skipping)
    let reelTop = 0;
    let reelHeight = 0;
    let viewportH = window.innerHeight || 900;
    let hold = 120;
    let reelSpan = 1;
    let maxX = 0;

    let currentX = 0;
    let targetX = 0;
    let lastProgressBucket = -1;
    let lastTilt = 999;
    let lastCounterIdx = -1;
    let rafId = null;
    let sectionNearScreen = true;

    function clamp(val, min, max) {
      return val < min ? min : val > max ? max : val;
    }

    function computeTargetFromScroll() {
      const effectiveSpan = Math.max(1, reelSpan - 2 * hold);
      const rawP = (window.scrollY - reelTop - hold) / effectiveSpan;
      const p = clamp(rawP, 0, 1);
      targetX = -p * maxX;
      return p;
    }

    function updateProgressUI(progress) {
      if (!total) return;
      const bucket = Math.round(progress * 1000);
      if (bucket !== lastProgressBucket) {
        lastProgressBucket = bucket;
        if (fillEl) {
          fillEl.style.transform = `scaleX(${Math.max(0.06, progress).toFixed(4)})`;
        }
      }
      const activeIdx = Math.min(total - 1, Math.max(0, Math.round(progress * (total - 1))));
      if (activeIdx !== lastCounterIdx) {
        lastCounterIdx = activeIdx;
        if (counterEl) {
          counterEl.textContent = `${String(activeIdx + 1).padStart(2, "0")} / ${totalPadded}`;
        }
      }
    }

    const sectionsRoot = document.getElementById("sections-root");
    let lastRootHeight = sectionsRoot ? sectionsRoot.offsetHeight : 0;

    function measure() {
      const prevStyleHeight = section.style.height;
      viewportH = window.innerHeight || 900;
      const viewportW = window.innerWidth || 1200;

      maxX = Math.max(0, track.scrollWidth - viewportW);
      hold = Math.round(viewportH * 0.16);
      reelHeight = Math.round(viewportH + maxX + 2 * hold);

      if (prevStyleHeight !== `${reelHeight}px`) {
        section.style.height = `${reelHeight}px`;
      }

      if (sectionsRoot) {
        lastRootHeight = sectionsRoot.offsetHeight;
      }

      const rect = section.getBoundingClientRect();
      reelTop = rect.top + window.scrollY;
      reelSpan = Math.max(1, reelHeight - viewportH);

      const p = computeTargetFromScroll();
      if (reducedMotion || Math.abs(targetX - currentX) < 0.5) {
        currentX = targetX;
        track.style.transform = `translate3d(${currentX.toFixed(2)}px, 0, 0)`;
        track.style.setProperty("--reel-tilt", "0deg");
      }
      updateProgressUI(p);
    }

    function tick() {
      const diff = targetX - currentX;
      const settled = Math.abs(diff) < 0.15;

      // Skip animation frames when off-screen and already settled, or when delta is negligible
      if (!sectionNearScreen && settled) {
        rafId = null;
        return;
      }

      if (settled || reducedMotion) {
        currentX = targetX;
        track.style.transform = `translate3d(${currentX.toFixed(2)}px, 0, 0)`;
        if (lastTilt !== 0) {
          lastTilt = 0;
          track.style.setProperty("--reel-tilt", "0deg");
        }
        const finalP = maxX > 0 ? clamp(-currentX / maxX, 0, 1) : 0;
        updateProgressUI(finalP);
        rafId = null;
        return;
      }

      currentX += diff * 0.12;
      track.style.transform = `translate3d(${currentX.toFixed(2)}px, 0, 0)`;

      const tilt = clamp(diff * 0.022, -6, 6);
      const roundedTilt = Math.round(tilt * 100) / 100;
      if (roundedTilt !== lastTilt) {
        lastTilt = roundedTilt;
        track.style.setProperty("--reel-tilt", `${roundedTilt}deg`);
      }

      const progress = maxX > 0 ? clamp(-currentX / maxX, 0, 1) : 0;
      updateProgressUI(progress);

      rafId = requestAnimationFrame(tick);
    }

    function wakeReelLoop() {
      computeTargetFromScroll();
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    }

    window.addEventListener("scroll", wakeReelLoop, { passive: true });

    let lastResizeW = window.innerWidth;
    let resizeTimer = null;
    window.addEventListener(
      "resize",
      () => {
        if (window.innerWidth === lastResizeW && Math.abs((window.innerHeight || 900) - viewportH) < 120) {
          return;
        }
        lastResizeW = window.innerWidth;
        if (resizeTimer) window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(measure, 80);
      },
      { passive: true }
    );

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measure);
    }

    // Re-measure reelTop cleanly if earlier sections expand/collapse
    if (sectionsRoot && typeof ResizeObserver !== "undefined") {
      let obsRaf = null;
      const rootObs = new ResizeObserver(() => {
        if (obsRaf) return;
        obsRaf = requestAnimationFrame(() => {
          obsRaf = null;
          const nextH = sectionsRoot.offsetHeight;
          if (Math.abs(nextH - lastRootHeight) > 2) {
            lastRootHeight = nextH;
            measure();
          }
        });
      });
      rootObs.observe(sectionsRoot);
    }

    if (typeof IntersectionObserver !== "undefined") {
      const reelObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            sectionNearScreen = entry.isIntersecting;
            typingVisible = entry.isIntersecting;
            if (typingVisible) {
              startTyping();
              wakeReelLoop();
            } else {
              stopTyping();
            }
          });
        },
        { rootMargin: "200px 0px" }
      );
      reelObs.observe(section);
    } else {
      typingVisible = true;
      startTyping();
    }

    measure();
  }

  /* ------------------------------------------------------------------------
     9. Section 6 Interactive Logic: Offers Slider (Arrows, Dots, Swipe, Autoplay)
     ------------------------------------------------------------------------ */
  function initOffersSlider() {
    const section = document.getElementById("offers");
    const stage = document.getElementById("offers-stage");
    const viewport = document.getElementById("offers-viewport");
    const track = document.getElementById("offers-track");
    const prevBtn = document.getElementById("offers-prev");
    const nextBtn = document.getElementById("offers-next");
    const dotsWrap = document.getElementById("offers-dots");

    if (!section || !stage || !viewport || !track) return;

    const slides = Array.from(track.querySelectorAll(".offer-slide"));
    const dots = dotsWrap ? Array.from(dotsWrap.querySelectorAll(".offers-dot")) : [];
    const total = slides.length;
    if (!total) return;

    slides.forEach((slide) => {
      if (slide.dataset.offerBg) {
        slide.style.backgroundColor = slide.dataset.offerBg;
      }
    });

    track.querySelectorAll("[data-offer-plate-bg]").forEach((plate) => {
      if (plate.dataset.offerPlateBg) {
        plate.style.backgroundColor = plate.dataset.offerPlateBg;
      }
    });

    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let current = 0;
    let autoplayTimer = null;
    let isHovering = false;
    let isDragging = false;
    let isVisible = true;

    function goTo(index) {
      current = ((index % total) + total) % total;
      track.style.transform = `translate3d(${-current * 100}%, 0, 0)`;

      dots.forEach((dot, idx) => {
        const active = idx === current;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-current", active ? "true" : "false");
      });
    }

    function stopAutoplay() {
      if (autoplayTimer) {
        window.clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    }

    function startAutoplay() {
      stopAutoplay();
      if (reducedMotion || total < 2 || isHovering || isDragging || !isVisible) return;
      autoplayTimer = window.setInterval(() => {
        goTo(current + 1);
      }, 5000);
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        goTo(current - 1);
        startAutoplay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        goTo(current + 1);
        startAutoplay();
      });
    }

    dots.forEach((dot, idx) => {
      dot.addEventListener("click", () => {
        goTo(idx);
        startAutoplay();
      });
    });

    stage.addEventListener("mouseenter", () => {
      isHovering = true;
      stopAutoplay();
    });

    stage.addEventListener("mouseleave", () => {
      isHovering = false;
      startAutoplay();
    });

    stage.addEventListener("focusin", () => {
      isHovering = true;
      stopAutoplay();
    });

    stage.addEventListener("focusout", (event) => {
      if (!stage.contains(event.relatedTarget)) {
        isHovering = false;
        startAutoplay();
      }
    });

    stage.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goTo(current - 1);
        startAutoplay();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goTo(current + 1);
        startAutoplay();
      }
    });

    // Touch & pointer swipe
    let dragStartX = 0;
    let dragStartY = 0;
    let dragDeltaX = 0;
    let activePointerId = null;
    let dragLockedHorizontal = false;

    viewport.addEventListener("pointerdown", (event) => {
      if (event.button && event.button !== 0) return;
      if (event.target.closest("a, button")) return;
      activePointerId = event.pointerId;
      dragStartX = event.clientX;
      dragStartY = event.clientY;
      dragDeltaX = 0;
      dragLockedHorizontal = false;
      isDragging = true;
      stopAutoplay();
    });

    viewport.addEventListener("pointermove", (event) => {
      if (!isDragging || event.pointerId !== activePointerId) return;
      const dx = event.clientX - dragStartX;
      const dy = event.clientY - dragStartY;

      if (!dragLockedHorizontal) {
        if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) {
          isDragging = false;
          activePointerId = null;
          startAutoplay();
          return;
        }
        if (Math.abs(dx) > 8) {
          dragLockedHorizontal = true;
          track.classList.add("is-dragging");
          try {
            viewport.setPointerCapture(activePointerId);
          } catch (_) {}
        }
      }

      if (dragLockedHorizontal) {
        dragDeltaX = dx;
        const width = viewport.offsetWidth || 1;
        const offsetPct = (dragDeltaX / width) * 100;
        track.style.transform = `translate3d(${-current * 100 + offsetPct}%, 0, 0)`;
      }
    });

    function finishDrag(event) {
      if (!isDragging || event.pointerId !== activePointerId) return;
      const wasLocked = dragLockedHorizontal;
      isDragging = false;
      dragLockedHorizontal = false;
      activePointerId = null;
      track.classList.remove("is-dragging");

      if (wasLocked) {
        if (dragDeltaX <= -44) {
          goTo(current + 1);
        } else if (dragDeltaX >= 44) {
          goTo(current - 1);
        } else {
          goTo(current);
        }
      }
      startAutoplay();
    }

    viewport.addEventListener("pointerup", finishDrag);
    viewport.addEventListener("pointercancel", finishDrag);

    if (typeof IntersectionObserver !== "undefined") {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isVisible = entry.isIntersecting;
            if (isVisible) {
              startAutoplay();
            } else {
              stopAutoplay();
            }
          });
        },
        { threshold: 0.15 }
      );
      obs.observe(section);
    } else {
      startAutoplay();
    }
  }

  /* ------------------------------------------------------------------------
     10. Section 7 Interactive Logic: 3D Menu Book (Scroll-Driven Paper Turns)
     ------------------------------------------------------------------------ */
  function initMenuBook() {
    const section = document.getElementById("menu-book");
    const sticky = document.getElementById("menu-book-sticky");
    const shell = document.getElementById("menu-book-shell");
    const controls = document.getElementById("menu-book-controls");
    const prevBtn = document.getElementById("menu-book-prev");
    const nextBtn = document.getElementById("menu-book-next");
    const chipsWrap = document.getElementById("menu-book-chips");

    if (!section || !sticky || !shell) return;

    const leaves = Array.from(shell.querySelectorAll(".menu-leaf"));
    const chips = chipsWrap ? Array.from(chipsWrap.querySelectorAll(".menu-chip-btn")) : [];
    const pages = Math.max(1, leaves.length - 1);
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    shell.querySelectorAll("[data-menu-photo-bg]").forEach((el) => {
      if (el.dataset.menuPhotoBg) {
        el.style.backgroundColor = el.dataset.menuPhotoBg;
      }
    });

    let sectionTop = 0;
    let sectionHeight = 1;
    let viewportH = window.innerHeight || 900;
    let bookWidth = 1000;
    let isMobile = window.innerWidth < 720;

    let currentP = 0;
    let targetP = 0;
    let hoverPeek = 0;
    let targetHoverPeek = 0;
    let lastRenderedP = -1;
    let lastRenderedPeek = -1;
    let activeChipIdx = 0;
    let nearScreen = true;
    let rafId = null;

    const sectionsRoot = document.getElementById("sections-root");
    let lastRootHeight = sectionsRoot ? sectionsRoot.offsetHeight : 0;

    function clamp(val, min, max) {
      return val < min ? min : val > max ? max : val;
    }

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function measure() {
      viewportH = window.innerHeight || 900;
      isMobile = window.innerWidth < 720;

      const targetHeight = Math.round(viewportH * (1 + pages * 0.8));
      if (section.style.height !== `${targetHeight}px`) {
        section.style.height = `${targetHeight}px`;
      }

      if (isMobile && controls) {
        const controlsRect = controls.getBoundingClientRect();
        const stickyRect = sticky.getBoundingClientRect();
        const usedHeight = controlsRect.bottom - stickyRect.top + 14;
        const emptyBelow = Math.max(0, Math.round(viewportH - usedHeight));
        const pullUp = Math.min(140, Math.round(emptyBelow * 0.85));
        section.style.marginBottom = pullUp > 8 ? `-${pullUp}px` : "";
      } else {
        section.style.marginBottom = "";
      }

      if (sectionsRoot) {
        lastRootHeight = sectionsRoot.offsetHeight;
      }

      const rect = section.getBoundingClientRect();
      sectionTop = rect.top + window.scrollY;
      sectionHeight = targetHeight;
      bookWidth = shell.offsetWidth || 1080;

      computeTargetFromScroll();
      if (reducedMotion) {
        currentP = targetP;
      }
      renderBook(true);
    }

    function computeTargetFromScroll() {
      const scrollable = Math.max(1, sectionHeight - viewportH);
      const raw = clamp((window.scrollY - sectionTop) / scrollable, 0, 1);
      targetP = raw * pages;
    }

    function updateChips(spreadIdx) {
      if (spreadIdx === activeChipIdx) return;
      activeChipIdx = spreadIdx;
      chips.forEach((chip, idx) => {
        const active = idx === spreadIdx;
        chip.classList.toggle("is-active", active);
        chip.setAttribute("aria-current", active ? "true" : "false");
        if (active && isMobile && chipsWrap) {
          const targetLeft = chip.offsetLeft - chipsWrap.clientWidth / 2 + chip.offsetWidth / 2;
          chipsWrap.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
        }
      });
      if (prevBtn) prevBtn.disabled = spreadIdx <= 0;
      if (nextBtn) nextBtn.disabled = spreadIdx >= pages;
    }

    function renderBook(force) {
      if (!force && Math.abs(currentP - lastRenderedP) < 0.0004 && Math.abs(hoverPeek - lastRenderedPeek) < 0.0004) {
        return;
      }
      lastRenderedP = currentP;
      lastRenderedPeek = hoverPeek;

      // Compute eased turn ratio t in [0..1] for each leaf
      const turns = leaves.map((_, i) => {
        if (i >= pages) return 0;
        const raw = clamp((currentP - i - 0.1) / 0.8, 0, 1);
        let t = easeInOutCubic(raw);
        if (t === 0 && hoverPeek > 0 && i === Math.floor(clamp(currentP, 0, pages - 1))) {
          t = hoverPeek;
        }
        return t;
      });

      // Find top flat leaf on left pile & top flat leaf on right pile
      let topLeftIdx = -1;
      let topRightIdx = -1;
      let anyTurning = false;

      for (let i = 0; i < leaves.length; i += 1) {
        const t = turns[i];
        if (t === 1) {
          topLeftIdx = i;
        } else if (t === 0 && topRightIdx === -1) {
          topRightIdx = i;
        } else if (t > 0 && t < 1) {
          anyTurning = true;
        }
      }

      shell.classList.toggle("has-3d", anyTurning);

      leaves.forEach((leaf, i) => {
        const t = turns[i];
        const shadeEl = leaf.querySelector(".menu-leaf-shade");

        if (t === 0) {
          leaf.classList.remove("is-turning", "is-settled-left");
          leaf.classList.add("is-settled-right");
          leaf.classList.toggle("is-hidden-pile", i !== topRightIdx);
          leaf.style.transform = "";
          leaf.style.opacity = "";
          leaf.style.zIndex = String(20 - i);
          if (shadeEl) shadeEl.style.opacity = "0";
        } else if (t === 1) {
          leaf.classList.remove("is-turning", "is-settled-right");
          leaf.classList.add("is-settled-left");
          leaf.classList.toggle("is-hidden-pile", i !== topLeftIdx);
          leaf.style.transform = "";
          leaf.style.opacity = "";
          leaf.style.zIndex = String(10 + i);
          if (shadeEl) shadeEl.style.opacity = "0";
        } else {
          const lift = Math.sin(Math.PI * t);
          const angle = -180 * t;
          const bend = lift * -1.35;
          const zLift = lift * 24;

          leaf.classList.remove("is-settled-right", "is-settled-left", "is-hidden-pile");
          leaf.classList.add("is-turning");
          leaf.style.transform = `translate3d(0, 0, ${zLift.toFixed(1)}px) rotateY(${angle.toFixed(2)}deg) skewY(${bend.toFixed(2)}deg)`;
          leaf.style.zIndex = String(40 + i);
          if (isMobile) {
            leaf.style.opacity = t > 0.52 ? String(Math.max(0, 1 - (t - 0.52) * 2.2).toFixed(3)) : "1";
          } else {
            leaf.style.opacity = "1";
          }
          if (shadeEl) {
            shadeEl.style.opacity = (lift * 0.34).toFixed(3);
          }
        }
      });

      // Centre the book cleanly: closed front cover centred -> open spread centred (rounded to whole px)
      const openAmount = turns[0] !== undefined ? turns[0] : 0;
      if (!isMobile) {
        const shiftX = Math.round(-(1 - openAmount) * bookWidth * 0.25);
        shell.style.setProperty("--book-shift-x", `${shiftX}px`);
      } else {
        shell.style.setProperty("--book-shift-x", "0px");
      }
      shell.style.setProperty("--left-board-opacity", Math.min(1, openAmount * 1.4).toFixed(3));

      const spreadIdx = clamp(Math.round(currentP), 0, pages);
      updateChips(spreadIdx);
    }

    function tick() {
      const diffP = targetP - currentP;
      const diffPeek = targetHoverPeek - hoverPeek;
      const settled = Math.abs(diffP) < 0.0005 && Math.abs(diffPeek) < 0.0005;

      if (!nearScreen && settled) {
        rafId = null;
        return;
      }

      if (settled || reducedMotion) {
        currentP = targetP;
        hoverPeek = targetHoverPeek;
        renderBook(false);
        rafId = null;
        return;
      }

      currentP += diffP * 0.09;
      hoverPeek += diffPeek * 0.14;
      renderBook(false);
      rafId = requestAnimationFrame(tick);
    }

    function wakeLoop() {
      computeTargetFromScroll();
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    }

    function scrollToSpread(spreadIdx) {
      const clamped = clamp(spreadIdx, 0, pages);
      const scrollable = Math.max(1, sectionHeight - viewportH);
      const destY = Math.round(sectionTop + (clamped / pages) * scrollable);
      window.scrollTo({ top: destY, behavior: reducedMotion ? "auto" : "smooth" });
    }

    // Chapter chips & welcome index jumps
    section.querySelectorAll("[data-menu-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.dataset.menuJump, 10);
        if (!Number.isNaN(idx)) {
          scrollToSpread(idx);
        }
      });

      btn.addEventListener("mouseenter", () => {
        if (!isMobile && !reducedMotion) {
          targetHoverPeek = 0.04;
          if (!rafId) rafId = requestAnimationFrame(tick);
        }
      });

      btn.addEventListener("mouseleave", () => {
        targetHoverPeek = 0;
        if (!rafId) rafId = requestAnimationFrame(tick);
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", () => scrollToSpread(activeChipIdx - 1));
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => scrollToSpread(activeChipIdx + 1));
    }

    window.addEventListener("scroll", wakeLoop, { passive: true });

    let lastBookW = window.innerWidth;
    let resizeTimer = null;
    window.addEventListener(
      "resize",
      () => {
        if (window.innerWidth === lastBookW && Math.abs((window.innerHeight || 900) - viewportH) < 120) {
          return;
        }
        lastBookW = window.innerWidth;
        if (resizeTimer) window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(measure, 80);
      },
      { passive: true }
    );

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measure);
    }

    if (sectionsRoot && typeof ResizeObserver !== "undefined") {
      let obsRaf = null;
      const rootObs = new ResizeObserver(() => {
        if (obsRaf) return;
        obsRaf = requestAnimationFrame(() => {
          obsRaf = null;
          const nextH = sectionsRoot.offsetHeight;
          if (Math.abs(nextH - lastRootHeight) > 2) {
            lastRootHeight = nextH;
            measure();
          }
        });
      });
      rootObs.observe(sectionsRoot);
    }

    if (typeof IntersectionObserver !== "undefined") {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            nearScreen = entry.isIntersecting;
            if (nearScreen) {
              wakeLoop();
            }
          });
        },
        { rootMargin: "220px 0px" }
      );
      obs.observe(section);
    }

    measure();
  }

  /* ------------------------------------------------------------------------
     11. Section 8 Interactive Logic: Fire & Steam Video Wipe
     ------------------------------------------------------------------------ */
  function initFireSteamWipe() {
    const section = document.getElementById("fire-steam");
    const frame = document.getElementById("fs-wipe-frame");
    const handle = document.getElementById("fs-handle");
    if (!section || !frame || !handle) return;

    frame.querySelectorAll("[data-fs-bg]").forEach((layer) => {
      if (layer.dataset.fsBg) {
        layer.style.backgroundColor = layer.dataset.fsBg;
      }
    });

    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let currentPct = 50;
    let hasInteracted = false;
    let isDragging = false;
    let isVisible = false;
    let autoRaf = null;
    let autoStartTs = 0;

    function clamp(val, min, max) {
      return val < min ? min : val > max ? max : val;
    }

    function setWipePct(pct) {
      currentPct = clamp(pct, 5, 95);
      frame.style.setProperty("--wipe-pct", `${currentPct.toFixed(2)}%`);
      handle.setAttribute("aria-valuenow", String(Math.round(currentPct)));
    }

    function stopAutoSweep() {
      if (autoRaf) {
        cancelAnimationFrame(autoRaf);
        autoRaf = null;
      }
    }

    function autoTick(ts) {
      if (hasInteracted || !isVisible || reducedMotion) {
        autoRaf = null;
        return;
      }
      if (!autoStartTs) autoStartTs = ts;
      const elapsed = (ts - autoStartTs) * 0.0011;
      const pct = 50 + Math.sin(elapsed) * 26;
      setWipePct(pct);
      autoRaf = requestAnimationFrame(autoTick);
    }

    function startAutoSweep() {
      if (hasInteracted || !isVisible || reducedMotion || autoRaf) return;
      autoStartTs = 0;
      autoRaf = requestAnimationFrame(autoTick);
    }

    function updateFromPointer(clientX) {
      const rect = frame.getBoundingClientRect();
      if (!rect.width) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setWipePct(pct);
    }

    let activePointerId = null;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragLocked = false;

    frame.addEventListener("pointerdown", (event) => {
      if (event.button && event.button !== 0) return;
      if (event.target.closest("a")) return;

      activePointerId = event.pointerId;
      dragStartX = event.clientX;
      dragStartY = event.clientY;
      isDragging = true;

      if (event.target.closest("#fs-handle")) {
        dragLocked = true;
        hasInteracted = true;
        stopAutoSweep();
        frame.classList.add("is-dragging");
        try {
          frame.setPointerCapture(activePointerId);
        } catch (_) {}
        updateFromPointer(event.clientX);
      } else {
        dragLocked = false;
      }
    });

    frame.addEventListener("pointermove", (event) => {
      if (!isDragging || event.pointerId !== activePointerId) return;

      if (!dragLocked) {
        const dx = event.clientX - dragStartX;
        const dy = event.clientY - dragStartY;
        if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 6) {
          isDragging = false;
          activePointerId = null;
          return;
        }
        if (Math.abs(dx) > 6) {
          dragLocked = true;
          hasInteracted = true;
          stopAutoSweep();
          frame.classList.add("is-dragging");
          try {
            frame.setPointerCapture(activePointerId);
          } catch (_) {}
        }
      }

      if (dragLocked) {
        updateFromPointer(event.clientX);
      }
    });

    function endDrag(event) {
      if (!isDragging || event.pointerId !== activePointerId) return;
      const capturedId = activePointerId;
      if (!dragLocked && Math.abs(event.clientX - dragStartX) < 6 && Math.abs(event.clientY - dragStartY) < 6) {
        hasInteracted = true;
        stopAutoSweep();
        updateFromPointer(event.clientX);
      }
      isDragging = false;
      dragLocked = false;
      activePointerId = null;
      frame.classList.remove("is-dragging");
      try {
        frame.releasePointerCapture(capturedId);
      } catch (_) {}
    }

    frame.addEventListener("pointerup", endDrag);
    frame.addEventListener("pointercancel", endDrag);

    handle.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        hasInteracted = true;
        stopAutoSweep();
        setWipePct(currentPct - 5);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        hasInteracted = true;
        stopAutoSweep();
        setWipePct(currentPct + 5);
      }
    });

    if (typeof IntersectionObserver !== "undefined") {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isVisible = entry.isIntersecting;
            if (isVisible) {
              startAutoSweep();
            } else {
              stopAutoSweep();
            }
          });
        },
        { threshold: 0.15 }
      );
      obs.observe(section);
    } else {
      isVisible = true;
      startAutoSweep();
    }
  }

  /* ------------------------------------------------------------------------
     13. Section 9 Interactive Logic: Booking Card + Live Ticket + Mailto
     ------------------------------------------------------------------------ */
  function initBookingCard() {
    const section = document.getElementById("booking");
    const booking = data.booking;
    if (!section || !booking) return;

    const coverEl = section.querySelector(".booking-cover[data-booking-cover-bg]");
    if (coverEl) {
      coverEl.style.backgroundColor = coverEl.dataset.bookingCoverBg || "#660718";
    }
    section.querySelectorAll(".booking-zone-thumb[data-zone-bg]").forEach((el) => {
      el.style.backgroundColor = el.dataset.zoneBg || "#660718";
    });

    const formEl = document.getElementById("booking-form");
    const dateChipsWrap = document.getElementById("booking-date-chips");
    const dateHintEl = document.getElementById("booking-date-hint");
    const timeChipsWrap = document.getElementById("booking-time-chips");
    const timeHintEl = document.getElementById("booking-time-hint");
    const zoneChipsWrap = document.getElementById("booking-zone-chips");

    const guestsDecBtn = document.getElementById("booking-guests-dec");
    const guestsIncBtn = document.getElementById("booking-guests-inc");
    const guestsValEl = document.getElementById("booking-guests-val");
    const nameInput = document.getElementById("booking-name");
    const phoneInput = document.getElementById("booking-phone");
    const errorEl = document.getElementById("booking-error");

    const ticketEl = document.getElementById("booking-ticket");
    const ticketStatusEl = document.getElementById("booking-ticket-status");
    const ticketDateEl = document.getElementById("booking-ticket-date");
    const ticketTimeEl = document.getElementById("booking-ticket-time");
    const ticketGuestsEl = document.getElementById("booking-ticket-guests");
    const ticketZoneEl = document.getElementById("booking-ticket-zone");
    const ticketNameEl = document.getElementById("booking-ticket-name");
    const ticketPhoneEl = document.getElementById("booking-ticket-phone");
    const preorderEl = document.getElementById("booking-preorder-line");

    const submitBtn = document.getElementById("booking-submit-btn");
    const confirmBox = document.getElementById("booking-confirmation");
    const confirmTitleEl = document.getElementById("booking-confirm-title");
    const confirmSummaryEl = document.getElementById("booking-confirm-summary");
    const mailtoLinkEl = document.getElementById("booking-mailto-link");
    const copyBtn = document.getElementById("booking-copy-btn");
    const resetBtn = document.getElementById("booking-reset-btn");

    if (!formEl || !dateChipsWrap || !timeChipsWrap || !ticketEl) return;

    const minGuests = Number(booking.minGuests) || 1;
    const maxGuests = Number(booking.maxGuests) || 20;
    const zones = Array.isArray(booking.zones) ? booking.zones : [];
    const allSlots = Array.isArray(booking.timeSlots) ? booking.timeSlots : [];
    const hoursDays = (data.openingHours && Array.isArray(data.openingHours.days)) ? data.openingHours.days : [];

    const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    const now = new Date();
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const nowHourFloat = now.getHours() + now.getMinutes() / 60;
    const totalDays = Math.max(5, Math.min(10, Number(booking.daysAhead) || 7));

    function getDayConfig(dateObj) {
      if (!hoursDays.length) return null;
      const monIndex = (dateObj.getDay() + 6) % 7;
      return hoursDays[monIndex] || null;
    }

    function isDayClosed(dayCfg) {
      if (!dayCfg) return true;
      if (dayCfg.closed === true) return true;
      if (!Array.isArray(dayCfg.open24hIndex) || dayCfg.open24hIndex.length < 2) return true;
      if (/closed/i.test(dayCfg.hours || "")) return true;
      return false;
    }

    function getSlotsForDay(dayObj) {
      if (!dayObj || dayObj.isClosed || !dayObj.hoursCfg || !Array.isArray(dayObj.hoursCfg.open24hIndex)) return [];
      const openH = Number(dayObj.hoursCfg.open24hIndex[0]);
      const rawCloseH = Number(dayObj.hoursCfg.open24hIndex[1]);
      if (!Number.isFinite(openH) || !Number.isFinite(rawCloseH)) return [];
      const closeH = rawCloseH <= openH ? rawCloseH + 24 : rawCloseH;
      return allSlots
        .filter((slot) => {
          const sh = Number(slot.hour24);
          if (!Number.isFinite(sh)) return false;
          const adjHour = sh < openH && rawCloseH <= openH ? sh + 24 : sh;
          return adjHour >= openH && adjHour <= closeH - 0.5;
        })
        .map((slot) => {
          const sh = Number(slot.hour24);
          const adjHour = sh < openH && rawCloseH <= openH ? sh + 24 : sh;
          const adjNow = nowHourFloat < openH && rawCloseH <= openH ? nowHourFloat + 24 : nowHourFloat;
          return {
            ...slot,
            isPast: dayObj.isToday && adjHour <= adjNow + 0.25
          };
        });
    }

    const dayEntries = [];
    for (let i = 0; i < totalDays; i++) {
      const d = new Date(todayMidnight);
      d.setDate(todayMidnight.getDate() + i);
      const cfg = getDayConfig(d);
      const closed = isDayClosed(cfg);
      const topLabel = i === 0 ? "Today" : i === 1 ? "Tomorrow" : DAYS_SHORT[d.getDay()];
      const dateStr = `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
      const fullLabel = `${DAYS_SHORT[d.getDay()]}, ${dateStr}`;
      const entry = {
        index: i,
        dateObj: d,
        topLabel,
        dateStr,
        fullLabel: i === 0 ? `Today · ${dateStr}` : i === 1 ? `Tomorrow · ${dateStr}` : fullLabel,
        hoursCfg: cfg,
        isToday: i === 0,
        isClosed: closed
      };
      entry.slots = getSlotsForDay(entry);
      dayEntries.push(entry);
    }

    const defaultDay =
      dayEntries.find((d) => !d.isClosed && d.slots.some((s) => !s.isPast)) ||
      dayEntries.find((d) => !d.isClosed) ||
      dayEntries[0];

    const state = {
      dayIndex: defaultDay ? defaultDay.index : 0,
      timeLabel: "",
      zoneId: zones[0] ? zones[0].id : "",
      guests: Math.max(minGuests, Math.min(maxGuests, Number(booking.defaultGuests) || 2)),
      name: "",
      phone: "",
      lastRefId: ""
    };

    const initialAvailableSlot = defaultDay && defaultDay.slots.find((s) => !s.isPast);
    state.timeLabel = initialAvailableSlot ? initialAvailableSlot.label : "";

    function clearSubmittedState() {
      if (!ticketEl.classList.contains("is-requested")) return;
      ticketEl.classList.remove("is-requested");
      if (ticketStatusEl) ticketStatusEl.textContent = "DRAFT";
      if (confirmBox) confirmBox.classList.remove("is-visible");
      if (submitBtn) submitBtn.style.display = "";
    }

    function clearError() {
      if (errorEl) errorEl.textContent = "";
      if (nameInput) nameInput.classList.remove("is-error");
      if (phoneInput) phoneInput.classList.remove("is-error");
    }

    function renderDateChips() {
      dateChipsWrap.innerHTML = "";
      dayEntries.forEach((day) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const selected = day.index === state.dayIndex && !day.isClosed;
        btn.className =
          "booking-chip" +
          (day.isClosed ? " is-closed" : "") +
          (selected ? " is-selected" : "");
        btn.disabled = day.isClosed;
        btn.setAttribute("aria-pressed", selected ? "true" : "false");
        if (day.isClosed) {
          btn.title = "Closed on this day";
        }
        btn.innerHTML = `
          <span class="booking-chip-day">${esc(day.topLabel)}</span>
          <span class="booking-chip-date tabular-nums">${day.isClosed ? "Closed" : esc(day.dateStr)}</span>
        `;
        btn.addEventListener("click", () => {
          if (day.isClosed) return;
          state.dayIndex = day.index;
          const validSlots = day.slots.filter((s) => !s.isPast);
          const stillValid = validSlots.some((s) => s.label === state.timeLabel);
          if (!stillValid) {
            state.timeLabel = validSlots[0] ? validSlots[0].label : "";
          }
          clearSubmittedState();
          clearError();
          renderDateChips();
          renderTimeChips();
          updateTicket();
        });
        dateChipsWrap.appendChild(btn);
      });

      const activeDay = dayEntries[state.dayIndex];
      if (dateHintEl && activeDay) {
        dateHintEl.textContent = activeDay.isClosed
          ? "Closed"
          : (activeDay.hoursCfg ? activeDay.hoursCfg.hours : "");
      }
    }

    function renderTimeChips() {
      const activeDay = dayEntries[state.dayIndex];
      timeChipsWrap.innerHTML = "";

      if (!activeDay || activeDay.isClosed || !activeDay.slots.length) {
        if (timeHintEl) timeHintEl.textContent = "No seating times";
        return;
      }

      const availableCount = activeDay.slots.filter((s) => !s.isPast).length;
      if (timeHintEl) {
        timeHintEl.textContent = availableCount === 0
          ? "Today's slots passed — pick tomorrow"
          : `${availableCount} times available`;
      }

      activeDay.slots.forEach((slot) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const isSelected = !slot.isPast && slot.label === state.timeLabel;
        btn.className =
          "booking-chip booking-time-chip" +
          (slot.isPast ? " is-closed" : "") +
          (isSelected ? " is-selected" : "");
        btn.disabled = slot.isPast;
        btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
        btn.textContent = slot.label;
        btn.addEventListener("click", () => {
          if (slot.isPast) return;
          state.timeLabel = slot.label;
          clearSubmittedState();
          clearError();
          renderTimeChips();
          updateTicket();
        });
        timeChipsWrap.appendChild(btn);
      });
    }

    function syncGuestStepper() {
      if (guestsValEl) guestsValEl.textContent = String(state.guests);
      if (guestsDecBtn) guestsDecBtn.disabled = state.guests <= minGuests;
      if (guestsIncBtn) guestsIncBtn.disabled = state.guests >= maxGuests;
    }

    function getSelectedZone() {
      return zones.find((z) => z.id === state.zoneId) || zones[0] || { name: "Main Dining Room" };
    }

    function buildSummaryLines(refId) {
      const activeDay = dayEntries[state.dayIndex];
      const zone = getSelectedZone();
      const lines = [
        `Reference: ${refId || "Pending"}`,
        `Restaurant: ${data.restaurant.name} (${data.restaurant.city})`,
        `Date: ${activeDay ? activeDay.fullLabel : "—"}`,
        `Time: ${state.timeLabel || "—"}`,
        `Guests: ${state.guests} ${state.guests === 1 ? "Guest" : "Guests"}`,
        `Seating Zone: ${zone.name}`,
        `Name: ${state.name.trim()}`,
        `Phone: ${state.phone.trim()}`
      ];
      if (window.NACL_PREORDER && window.NACL_PREORDER.summaryLine) {
        lines.push(`Pre-Order: ${window.NACL_PREORDER.summaryLine}`);
      }
      return lines;
    }

    function updateMailtoHref(refId) {
      if (!mailtoLinkEl) return;
      const activeDay = dayEntries[state.dayIndex];
      const subject = `Table Request (${refId}) — ${state.name.trim()} · ${activeDay ? activeDay.dateStr : ""} ${state.timeLabel}`;
      const body = buildSummaryLines(refId).join("\n");
      mailtoLinkEl.href = `mailto:${data.restaurant.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }

    function updateTicket() {
      const activeDay = dayEntries[state.dayIndex];
      const zone = getSelectedZone();
      if (ticketDateEl) ticketDateEl.textContent = activeDay ? activeDay.fullLabel : "—";
      if (ticketTimeEl) ticketTimeEl.textContent = state.timeLabel || "Select a time";
      if (ticketGuestsEl) {
        ticketGuestsEl.textContent = `${state.guests} ${state.guests === 1 ? "Guest" : "Guests"}`;
      }
      if (ticketZoneEl) ticketZoneEl.textContent = zone.name;
      if (ticketNameEl) {
        ticketNameEl.textContent = state.name.trim() ? state.name.trim() : "Waiting for name";
      }
      if (ticketPhoneEl) {
        ticketPhoneEl.textContent = state.phone.trim() ? state.phone.trim() : "Waiting for phone";
      }
    }

    if (zoneChipsWrap) {
      zoneChipsWrap.querySelectorAll(".booking-zone-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
          const zId = chip.dataset.zoneId;
          if (!zId) return;
          state.zoneId = zId;
          zoneChipsWrap.querySelectorAll(".booking-zone-chip").forEach((btn) => {
            const active = btn.dataset.zoneId === zId;
            btn.classList.toggle("is-selected", active);
            btn.setAttribute("aria-pressed", active ? "true" : "false");
          });
          clearSubmittedState();
          updateTicket();
        });
      });
    }

    if (guestsDecBtn) {
      guestsDecBtn.addEventListener("click", () => {
        if (state.guests > minGuests) {
          state.guests -= 1;
          syncGuestStepper();
          clearSubmittedState();
          updateTicket();
        }
      });
    }

    if (guestsIncBtn) {
      guestsIncBtn.addEventListener("click", () => {
        if (state.guests < maxGuests) {
          state.guests += 1;
          syncGuestStepper();
          clearSubmittedState();
          updateTicket();
        }
      });
    }

    if (nameInput) {
      nameInput.addEventListener("input", () => {
        state.name = nameInput.value;
        nameInput.classList.remove("is-error");
        if (errorEl) errorEl.textContent = "";
        clearSubmittedState();
        updateTicket();
      });
    }

    if (phoneInput) {
      phoneInput.addEventListener("input", () => {
        state.phone = phoneInput.value;
        phoneInput.classList.remove("is-error");
        if (errorEl) errorEl.textContent = "";
        clearSubmittedState();
        updateTicket();
      });
    }

    // Keep pre-order note & mailto payload synchronized if guest attaches dishes or combos
    window.addEventListener("nacl:preorder-updated", (ev) => {
      const detail = ev.detail || window.NACL_PREORDER;
      if (preorderEl) {
        if (detail && detail.summaryLine) {
          preorderEl.innerHTML = `<strong>Attached:</strong> `;
          preorderEl.appendChild(document.createTextNode(detail.summaryLine));
        } else {
          preorderEl.textContent = "";
        }
      }
      if (ticketEl.classList.contains("is-requested") && state.lastRefId) {
        updateMailtoHref(state.lastRefId);
      }
    });

    if (window.NACL_PREORDER && window.NACL_PREORDER.summaryLine && preorderEl && !preorderEl.textContent.trim()) {
      preorderEl.innerHTML = `<strong>Attached:</strong> `;
      preorderEl.appendChild(document.createTextNode(window.NACL_PREORDER.summaryLine));
    }

    formEl.addEventListener("submit", (event) => {
      event.preventDefault();
      clearError();

      const activeDay = dayEntries[state.dayIndex];
      if (!activeDay || activeDay.isClosed) {
        if (errorEl) errorEl.textContent = "Please choose an open dining day.";
        return;
      }

      if (!state.timeLabel) {
        if (errorEl) errorEl.textContent = "Please choose an available seating time.";
        return;
      }

      const trimmedName = (nameInput ? nameInput.value : "").trim();
      if (trimmedName.length < 2) {
        if (errorEl) errorEl.textContent = "Please enter your name (at least 2 characters).";
        if (nameInput) {
          nameInput.classList.add("is-error");
          nameInput.focus();
        }
        return;
      }

      const rawPhone = (phoneInput ? phoneInput.value : "").trim();
      const digitsOnly = rawPhone.replace(/\D/g, "");
      if (digitsOnly.length < 7 || !/^[+\d\s\-().]+$/.test(rawPhone)) {
        if (errorEl) errorEl.textContent = "Please enter a valid phone number so we can confirm.";
        if (phoneInput) {
          phoneInput.classList.add("is-error");
          phoneInput.focus();
        }
        return;
      }

      state.name = trimmedName;
      state.phone = rawPhone;
      state.lastRefId = `NACL-${Math.floor(1000 + Math.random() * 9000)}`;

      updateTicket();
      ticketEl.classList.add("is-requested");
      if (ticketStatusEl) ticketStatusEl.textContent = "REQUESTED";

      const zone = getSelectedZone();
      const preOrderSummary = window.NACL_PREORDER && window.NACL_PREORDER.summaryLine
        ? ` · ${window.NACL_PREORDER.summaryLine}`
        : "";

      if (confirmTitleEl) {
        confirmTitleEl.textContent = `Requested · Ref ${state.lastRefId}`;
      }
      if (confirmSummaryEl) {
        confirmSummaryEl.textContent =
          `${activeDay.fullLabel} at ${state.timeLabel} · ${state.guests} ${state.guests === 1 ? "guest" : "guests"} (${zone.name})${preOrderSummary}.`;
      }

      updateMailtoHref(state.lastRefId);

      try {
        const bookingRecord = {
          refId: state.lastRefId,
          date: activeDay.fullLabel,
          time: state.timeLabel,
          guests: state.guests,
          zone: zone.name,
          name: state.name,
          phone: state.phone,
          preOrder: window.NACL_PREORDER || null,
          status: "Requested",
          requestedAt: new Date().toISOString()
        };
        localStorage.setItem("nacl_last_booking", JSON.stringify(bookingRecord));

        const existingRaw = localStorage.getItem("nacl_bookings_log");
        const existingLog = existingRaw ? JSON.parse(existingRaw) : [];
        const nextLog = Array.isArray(existingLog) ? [bookingRecord, ...existingLog].slice(0, 200) : [bookingRecord];
        localStorage.setItem("nacl_bookings_log", JSON.stringify(nextLog));

        if (typeof BroadcastChannel !== "undefined") {
          const ch = new BroadcastChannel("nacl_admin_sync");
          ch.postMessage({ type: "booking-added", booking: bookingRecord });
          ch.close();
        }
      } catch (_) {
        // Ignore storage quota / privacy mode restrictions
      }

      if (submitBtn) submitBtn.style.display = "none";
      if (confirmBox) confirmBox.classList.add("is-visible");
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        const text = buildSummaryLines(state.lastRefId || "DRAFT").join("\n");
        const markCopied = () => {
          const prev = copyBtn.dataset.origLabel || copyBtn.textContent;
          copyBtn.dataset.origLabel = prev;
          copyBtn.textContent = "Copied!";
          setTimeout(() => {
            copyBtn.textContent = prev;
          }, 1800);
        };
        const fallbackCopy = () => {
          try {
            const ta = document.createElement("textarea");
            ta.value = text;
            ta.setAttribute("readonly", "");
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            ta.style.left = "-9999px";
            document.body.appendChild(ta);
            ta.select();
            const ok = document.execCommand("copy");
            ta.remove();
            if (ok) markCopied();
          } catch (_) {
            // Clipboard unavailable
          }
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(markCopied).catch(fallbackCopy);
        } else {
          fallbackCopy();
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        clearSubmittedState();
        if (nameInput) nameInput.focus();
      });
    }

    syncGuestStepper();
    renderDateChips();
    renderTimeChips();
    updateTicket();
  }

  function initFooter() {
    const f = data.footer || {};
    const rest = data.restaurant || {};

    const brandEl = document.getElementById("footer-brand");
    const taglineEl = document.getElementById("footer-tagline");
    const addressEl = document.getElementById("footer-address");
    const hoursList = document.getElementById("footer-hours-list");
    const contactList = document.getElementById("footer-contact-list");
    const copyrightEl = document.getElementById("footer-copyright");

    const brandName = f.brandName || rest.name || "NaCl Restaurant";
    const address = f.address || rest.address || "";
    const phone = String(f.phone || rest.phone || "");
    const email = String(f.email || rest.email || "");

    if (brandEl) brandEl.textContent = brandName;
    if (taglineEl) taglineEl.textContent = rest.tagline || "";
    if (addressEl) {
      addressEl.innerHTML = f.description
        ? `<span>${esc(f.description)}</span><span>${esc(address)}</span>`
        : esc(address);
    }

    if (hoursList) {
      if (f.hoursDaysLabel && f.hoursTimeLabel) {
        hoursList.innerHTML = `<li class="tabular-nums"><strong>${esc(f.hoursDaysLabel)}:</strong> ${esc(f.hoursTimeLabel)}</li>`;
      } else {
        hoursList.innerHTML = ((data.openingHours && data.openingHours.days) || [])
          .map(
            (entry) =>
              `<li class="tabular-nums"><strong>${esc(entry.day)}:</strong> ${esc(entry.hours)}</li>`
          )
          .join("");
      }
    }

    if (contactList) {
      const cleanTel = phone.replace(/[^\d+]/g, "");
      contactList.innerHTML = `
        <li>Phone: ${phone ? `<a href="tel:${esc(cleanTel)}">${esc(phone)}</a>` : "—"}</li>
        <li>Email: ${email ? `<a href="mailto:${esc(encodeURIComponent(email).replace(/%40/g, "@"))}">${esc(email)}</a>` : "—"}</li>
        <li>Instagram: ${esc(rest.instagram || "@naclburhanpur")}</li>
        <li>City: ${esc(f.madeInCity || rest.city || "Burhanpur")}</li>
      `;
    }

    if (copyrightEl) {
      copyrightEl.textContent = `© ${new Date().getFullYear()} ${brandName}, ${f.madeInCity || rest.city || "Burhanpur"}. All rights reserved.`;
    }
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initSectionPlaceholders();
    initHeroRotatingTable();
    initSetYourOwnTable();
    initKitchenCombos();
    initDiningStrips();
    initCocktailReel();
    initOffersSlider();
    initMenuBook();
    initFireSteamWipe();
    initBookingCard();
    initLazyVideos();
    initTicker();
    initNavigation();
    initScrollSpy();
    initFooter();

    // Auto-refresh public preview tab if changes are saved from /admin in another tab
    window.addEventListener("storage", (ev) => {
      if (ev.key === "nacl_cms_overrides") {
        window.location.reload();
      }
    });
    if (typeof BroadcastChannel !== "undefined") {
      try {
        const syncChannel = new BroadcastChannel("nacl_admin_sync");
        syncChannel.addEventListener("message", (ev) => {
          if (ev.data && ev.data.type === "cms-updated") {
            window.location.reload();
          }
        });
      } catch (_) {
        // Ignore unsupported BroadcastChannel contexts
      }
    }
  });
})();
