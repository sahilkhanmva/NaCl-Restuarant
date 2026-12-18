/* ==========================================================================
   NaCl Restaurant — Control Center Controller (js/admin.js)
   Manages all sections, menus, pricing, opening hours, offers, and bookings.
   Persists changes live to localStorage ("nacl_cms_overrides") and supports
   1-click export of updated js/data.js for permanent Netlify/GitHub deploys.
   ========================================================================== */

(function () {
  "use strict";

  if (!window.NACL_DATA) {
    console.error("NACL_DATA failed to load.");
    return;
  }

  const STORAGE_KEY = "nacl_cms_overrides";
  const BOOKINGS_KEY = "nacl_bookings_log";
  const LAST_BOOKING_KEY = "nacl_last_booking";

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function esc(val) {
    return String(val == null ? "" : val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function parseNum(val, fallback) {
    if (val === "" || val === null || val === undefined) return fallback;
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  }

  function formatRupees(n) {
    const cur = (state.data.restaurant && state.data.restaurant.currency) || "₹";
    return cur + (Number(n) || 0).toLocaleString("en-IN");
  }

  function readBookings() {
    try {
      const raw = localStorage.getItem(BOOKINGS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
      const single = localStorage.getItem(LAST_BOOKING_KEY);
      if (single) {
        const item = JSON.parse(single);
        if (item && item.refId) return [Object.assign({ status: "Requested" }, item)];
      }
    } catch (_) {
      // Ignore storage errors
    }
    return [];
  }

  function writeBookings(list) {
    try {
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list));
    } catch (_) {
      // Ignore storage errors
    }
  }

  function notifyLiveTabs(type) {
    if (typeof BroadcastChannel !== "undefined") {
      try {
        const ch = new BroadcastChannel("nacl_admin_sync");
        ch.postMessage({ type });
        ch.close();
      } catch (_) {
        // Ignore
      }
    }
  }

  const state = {
    data: clone(window.NACL_DATA),
    bookings: readBookings(),
    activeSection: "overview",
    dirty: false,
    // Sub-view states
    bookingFilter: "all",
    bookingSearch: "",
    showAddBooking: false,
    editingHeroIndex: -1,
    preorderTabFilter: "all",
    preorderSearch: "",
    editingPreorderId: null,
    editingComboIndex: -1,
    editingStripIndex: -1,
    drinksSubTab: "cocktails",
    editingCocktailIndex: -1,
    editingOfferIndex: -1,
    activeChapterIndex: 0,
    editingChapterDishIndex: -1,
    editingZoneIndex: -1
  };

  const navEl = document.getElementById("admin-nav");
  const contentEl = document.getElementById("admin-content");
  const breadcrumbEl = document.getElementById("admin-breadcrumb-current");
  const syncNoteEl = document.getElementById("admin-sync-note");
  const toastEl = document.getElementById("admin-toast");
  const sidebarEl = document.getElementById("admin-sidebar");
  const backdropEl = document.getElementById("admin-backdrop");
  const mobileMenuBtn = document.getElementById("btn-mobile-menu");
  const topSaveBtn = document.getElementById("btn-topbar-save");
  const sidebarExportJsBtn = document.getElementById("btn-sidebar-export-js");
  const importFileInput = document.getElementById("admin-import-file");

  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  function markDirty() {
    state.dirty = true;
    if (syncNoteEl) {
      syncNoteEl.textContent = "Unsaved edits";
      syncNoteEl.classList.add("is-dirty");
    }
  }

  function saveOverrides(silent) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
      window.NACL_DATA = clone(state.data);
      state.dirty = false;
      if (syncNoteEl) {
        syncNoteEl.textContent = "Synced live";
        syncNoteEl.classList.remove("is-dirty");
      }
      notifyLiveTabs("cms-updated");
      renderNav();
      if (!silent) showToast("Changes saved and synced to live preview.");
    } catch (err) {
      showToast("Failed to save to browser storage.");
    }
  }

  function buildDataJsSource() {
    const header =
      "/* ==========================================================================\n" +
      "   NaCl Restaurant — Burhanpur\n" +
      "   Master Content & Configuration File (js/data.js)\n" +
      "   Generated from NaCl Control Center.\n" +
      "   ========================================================================== */\n\n" +
      "window.NACL_DATA = ";

    const footer =
      ";\n\n" +
      "(function applyNaClAdminOverrides() {\n" +
      "  if (typeof window === \"undefined\" || !window.NACL_DATA) return;\n" +
      "  try {\n" +
      "    window.NACL_DEFAULT_DATA = JSON.parse(JSON.stringify(window.NACL_DATA));\n" +
      "    if (typeof localStorage === \"undefined\") return;\n" +
      "    var raw = localStorage.getItem(\"nacl_cms_overrides\");\n" +
      "    if (!raw) return;\n" +
      "    var overrides = JSON.parse(raw);\n" +
      "    if (!overrides || typeof overrides !== \"object\") return;\n" +
      "    function mergeDeep(target, source) {\n" +
      "      if (!source || typeof source !== \"object\" || Array.isArray(source)) return source;\n" +
      "      var out = Object.assign({}, target);\n" +
      "      Object.keys(source).forEach(function (key) {\n" +
      "        var val = source[key];\n" +
      "        if (Array.isArray(val)) out[key] = val.slice();\n" +
      "        else if (val && typeof val === \"object\" && out[key] && typeof out[key] === \"object\" && !Array.isArray(out[key])) out[key] = mergeDeep(out[key], val);\n" +
      "        else if (val !== undefined) out[key] = val;\n" +
      "      });\n" +
      "      return out;\n" +
      "    }\n" +
      "    var targetVer = window.NACL_DATA.heroDishesVersion;\n" +
      "    if (targetVer && overrides.heroDishesVersion !== targetVer) {\n" +
      "      var savedDishes = Array.isArray(overrides.dishes) ? overrides.dishes : null;\n" +
      "      var looksLegacyDishes = !savedDishes || !savedDishes.length || savedDishes.some(function (d) {\n" +
      "        return !d || !d.image || d.name === \"Smoked Dal NaCl\" || d.name === \"Burhanpuri Galouti Sliders\";\n" +
      "      });\n" +
      "      if (looksLegacyDishes) {\n" +
      "        overrides.dishes = JSON.parse(JSON.stringify(window.NACL_DEFAULT_DATA.dishes));\n" +
      "      }\n" +
      "      var savedPreOrder = overrides.preOrder && Array.isArray(overrides.preOrder.items) ? overrides.preOrder.items : null;\n" +
      "      var looksLegacyPreOrder = !savedPreOrder || !savedPreOrder.length || savedPreOrder.some(function (item) {\n" +
      "        return item && (item.name === \"Burhanpuri Galouti Sliders\" || item.name === \"Truffle Malai Broccoli\");\n" +
      "      });\n" +
      "      if (looksLegacyPreOrder) {\n" +
      "        if (!overrides.preOrder || typeof overrides.preOrder !== \"object\") overrides.preOrder = {};\n" +
      "        overrides.preOrder.items = JSON.parse(JSON.stringify(window.NACL_DEFAULT_DATA.preOrder.items));\n" +
      "      }\n" +
      "      overrides.heroDishesVersion = targetVer;\n" +
      "      try { localStorage.setItem(\"nacl_cms_overrides\", JSON.stringify(overrides)); } catch (_) {}\n" +
      "    }\n" +
      "    window.NACL_DATA = mergeDeep(window.NACL_DATA, overrides);\n" +
      "  } catch (err) {\n" +
      "    console.warn(\"Could not apply saved admin overrides:\", err);\n" +
      "  }\n" +
      "})();\n";

    return header + JSON.stringify(state.data, null, 2) + footer;
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadDataJs() {
    saveOverrides(true);
    downloadFile("data.js", buildDataJsSource(), "application/javascript;charset=utf-8");
    showToast("Downloaded js/data.js — replace js/data.js before deploying to Netlify.");
  }

  function closeMobileDrawer() {
    if (sidebarEl) sidebarEl.classList.remove("is-open");
    if (backdropEl) backdropEl.classList.remove("is-open");
    if (mobileMenuBtn) mobileMenuBtn.setAttribute("aria-expanded", "false");
  }

  function toggleMobileDrawer() {
    if (!sidebarEl) return;
    const open = !sidebarEl.classList.contains("is-open");
    sidebarEl.classList.toggle("is-open", open);
    if (backdropEl) backdropEl.classList.toggle("is-open", open);
    if (mobileMenuBtn) mobileMenuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function getTodayStatus() {
    const days = (state.data.openingHours && state.data.openingHours.days) || [];
    const now = new Date();
    const monIdx = (now.getDay() + 6) % 7;
    const todayCfg = days[monIdx];
    if (!todayCfg || todayCfg.closed || !Array.isArray(todayCfg.open24hIndex) || todayCfg.open24hIndex.length < 2) {
      return { isOpen: false, label: "Closed Today" };
    }
    const hourNow = now.getHours() + now.getMinutes() / 60;
    const [openH, closeH] = todayCfg.open24hIndex;
    const isOpen = hourNow >= openH && hourNow < closeH;
    return {
      isOpen,
      label: isOpen ? "Open Now" : "Closed Right Now",
      hours: todayCfg.hours
    };
  }

  /* ------------------------------------------------------------------------
     Sidebar Navigation Definition
     ------------------------------------------------------------------------ */
  function getNavGroups() {
    const menuDishTotal = (state.data.menuBook && Array.isArray(state.data.menuBook.chapters))
      ? state.data.menuBook.chapters.reduce((sum, ch) => sum + (ch.items ? ch.items.length : 0), 0)
      : 0;

    return [
      {
        group: "Operations",
        items: [
          { id: "overview", label: "Overview", count: "" },
          { id: "bookings", label: "Reservations", count: String(state.bookings.length) },
          { id: "restaurant", label: "Brand, Hours & Footer", count: "" }
        ]
      },
      {
        group: "Menu & Food",
        items: [
          { id: "hero", label: "Hero Table Dishes", count: String((state.data.dishes || []).length) },
          { id: "preorder", label: "Pre-Order Menu", count: String(((state.data.preOrder && state.data.preOrder.items) || []).length) },
          { id: "menubook", label: "3D Menu Book", count: String(menuDishTotal) },
          { id: "kitchen", label: "Kitchen & Combos", count: String(((state.data.kitchen && state.data.kitchen.combos) || []).length) }
        ]
      },
      {
        group: "Bar, Promos & Media",
        items: [
          { id: "drinks-offers", label: "Cocktails & Offers", count: String((state.data.cocktails || []).length + (state.data.offers || []).length) },
          { id: "visuals", label: "Dining Strips & Fire/Steam", count: String(((state.data.dining && state.data.dining.strips) || []).length) },
          { id: "booking-config", label: "Booking Rules & Publish", count: "" }
        ]
      }
    ];
  }

  function renderNav() {
    if (!navEl) return;
    const groups = getNavGroups();
    navEl.innerHTML = groups
      .map((grp) => {
        const btns = grp.items
          .map((item) => {
            const active = item.id === state.activeSection;
            return `
              <button
                type="button"
                class="admin-nav-item${active ? " is-active" : ""}"
                data-nav-id="${item.id}"
              >
                <span>${esc(item.label)}</span>
                ${item.count ? `<span class="admin-nav-count">${esc(item.count)}</span>` : ""}
              </button>
            `;
          })
          .join("");
        return `<div class="admin-nav-group-label">${esc(grp.group)}</div>${btns}`;
      })
      .join("");

    navEl.querySelectorAll("[data-nav-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeSection = btn.dataset.navId;
        closeMobileDrawer();
        renderAll();
      });
    });

    const currentItem = groups.flatMap((g) => g.items).find((i) => i.id === state.activeSection);
    if (breadcrumbEl && currentItem) {
      breadcrumbEl.textContent = currentItem.label;
    }
  }

  /* ------------------------------------------------------------------------
     1. Overview View
     ------------------------------------------------------------------------ */
  function renderOverview() {
    const d = state.data;
    const todayStatus = getTodayStatus();
    const menuItemsCount = (d.menuBook && d.menuBook.chapters || []).reduce((acc, c) => acc + (c.items || []).length, 0);
    const pendingCount = state.bookings.filter((b) => (b.status || "Requested") === "Requested").length;

    const recentRows = state.bookings.slice(0, 5)
      .map((b) => {
        const st = b.status || "Requested";
        const stClass = "status-" + st.toLowerCase();
        return `
          <tr>
            <td class="mono">${esc(b.refId || "—")}</td>
            <td><strong>${esc(b.name)}</strong><br /><span style="color:var(--ad-muted);font-size:12px;">${esc(b.phone)}</span></td>
            <td class="tabular-nums">${esc(b.date)} · ${esc(b.time)}</td>
            <td class="num">${esc(b.guests)}</td>
            <td>${esc(b.zone)}</td>
            <td><span class="status-text ${stClass}">${esc(st)}</span></td>
          </tr>
        `;
      })
      .join("");

    contentEl.innerHTML = `
      <div class="admin-page-head">
        <div>
          <h1 class="admin-page-title">Restaurant Control Overview</h1>
          <p class="admin-page-desc">
            ${esc(d.restaurant.name)} · ${esc(d.restaurant.city)} ·
            <span class="status-text ${todayStatus.isOpen ? "status-open" : "status-closed"}">${esc(todayStatus.label)}</span>
          </p>
        </div>
        <div class="admin-page-actions">
          <button type="button" class="admin-btn admin-btn-secondary" data-jump="bookings">Manage Bookings</button>
          <button type="button" class="admin-btn admin-btn-primary" id="ov-download-js">Download js/data.js</button>
        </div>
      </div>

      <div class="admin-kpi-grid">
        <div class="admin-kpi-card">
          <span class="admin-kpi-label">Reservation Requests</span>
          <span class="admin-kpi-val tabular-nums">${state.bookings.length}</span>
          <span class="admin-kpi-note tabular-nums">${pendingCount} awaiting confirmation</span>
        </div>
        <div class="admin-kpi-card">
          <span class="admin-kpi-label">Hero Table Dishes</span>
          <span class="admin-kpi-val tabular-nums">${(d.dishes || []).length}</span>
          <span class="admin-kpi-note">Rotating center table ring</span>
        </div>
        <div class="admin-kpi-card">
          <span class="admin-kpi-label">Pre-Order Menu</span>
          <span class="admin-kpi-val tabular-nums">${((d.preOrder && d.preOrder.items) || []).length}</span>
          <span class="admin-kpi-note">${((d.preOrder && d.preOrder.tabs) || []).length} categories</span>
        </div>
        <div class="admin-kpi-card">
          <span class="admin-kpi-label">3D Menu Book</span>
          <span class="admin-kpi-val tabular-nums">${menuItemsCount}</span>
          <span class="admin-kpi-note">${((d.menuBook && d.menuBook.chapters) || []).length} chapters</span>
        </div>
        <div class="admin-kpi-card">
          <span class="admin-kpi-label">Combos &amp; Offers</span>
          <span class="admin-kpi-val tabular-nums">${((d.kitchen && d.kitchen.combos) || []).length + (d.offers || []).length}</span>
          <span class="admin-kpi-note">${(d.cocktails || []).length} cocktails listed</span>
        </div>
      </div>

      <div class="admin-panel">
        <div class="admin-panel-head">
          <div>
            <h2 class="admin-panel-title">Recent Table Requests</h2>
            <p class="admin-panel-sub">Captured from the public booking form and walk-in desk.</p>
          </div>
          <button type="button" class="admin-btn admin-btn-secondary admin-btn-sm" data-jump="bookings">View All →</button>
        </div>
        ${state.bookings.length ? `
          <div class="admin-table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Ref</th>
                  <th>Guest</th>
                  <th>Slot</th>
                  <th class="num">Guests</th>
                  <th>Zone</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>${recentRows}</tbody>
            </table>
          </div>
        ` : `
          <div class="admin-empty">
            <h4>No booking requests recorded yet</h4>
            <p>Requests submitted in the public booking section or added by staff will appear here.</p>
            <button type="button" class="admin-btn admin-btn-primary admin-btn-sm" data-jump="bookings">Add Walk-In Booking</button>
          </div>
        `}
      </div>

      <div class="admin-panel">
        <div class="admin-panel-head">
          <div>
            <h2 class="admin-panel-title">Quick Section Controls</h2>
            <p class="admin-panel-sub">Jump straight to any section on the live website.</p>
          </div>
        </div>
        <div class="admin-panel-body">
          <div class="admin-form-grid-3">
            <button type="button" class="admin-btn admin-btn-secondary" data-jump="restaurant">Edit Hours, Phone &amp; Footer</button>
            <button type="button" class="admin-btn admin-btn-secondary" data-jump="hero">Edit 8 Hero Signature Dishes</button>
            <button type="button" class="admin-btn admin-btn-secondary" data-jump="preorder">Edit Set-Your-Table Menu</button>
            <button type="button" class="admin-btn admin-btn-secondary" data-jump="menubook">Edit 3D Menu Book</button>
            <button type="button" class="admin-btn admin-btn-secondary" data-jump="drinks-offers">Edit Cocktails &amp; Offers</button>
            <button type="button" class="admin-btn admin-btn-secondary" data-jump="booking-config">Edit Time Slots &amp; Zones</button>
          </div>
        </div>
      </div>
    `;

    contentEl.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeSection = btn.dataset.jump;
        renderAll();
      });
    });

    const dlBtn = document.getElementById("ov-download-js");
    if (dlBtn) dlBtn.addEventListener("click", downloadDataJs);
  }

  /* ------------------------------------------------------------------------
     2. Bookings Inbox View
     ------------------------------------------------------------------------ */
  function renderBookings() {
    const q = state.bookingSearch.trim().toLowerCase();
    const filtered = state.bookings.filter((b) => {
      const st = (b.status || "Requested").toLowerCase();
      if (state.bookingFilter !== "all" && st !== state.bookingFilter) return false;
      if (q) {
        const hay = `${b.refId || ""} ${b.name || ""} ${b.phone || ""} ${b.zone || ""} ${b.date || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const zoneOptions = ((state.data.booking && state.data.booking.zones) || [])
      .map((z) => `<option value="${esc(z.name)}">${esc(z.name)}</option>`)
      .join("");

    const rowsHtml = filtered
      .map((b) => {
        const idx = state.bookings.indexOf(b);
        const st = b.status || "Requested";
        const stClass = "status-" + st.toLowerCase();
        const pre = b.preOrder && b.preOrder.summaryLine ? esc(b.preOrder.summaryLine) : "—";
        const cleanPhone = String(b.phone || "").replace(/[^\d+]/g, "");

        return `
          <tr>
            <td class="mono">${esc(b.refId || "—")}</td>
            <td>
              <strong>${esc(b.name)}</strong>
              <div class="mono" style="font-size:12px;color:var(--ad-muted);">${esc(b.phone)}</div>
            </td>
            <td class="tabular-nums">${esc(b.date)}<div style="font-size:12px;color:var(--ad-muted);">${esc(b.time)}</div></td>
            <td class="num">${esc(b.guests)}</td>
            <td>${esc(b.zone)}</td>
            <td style="max-width:220px;font-size:12px;color:var(--ad-text);">${pre}</td>
            <td>
              <select class="admin-select booking-status-select ${stClass}" data-booking-idx="${idx}" aria-label="Status for ${esc(b.name)}">
                ${["Requested", "Confirmed", "Seated", "Cancelled"]
                  .map((opt) => `<option value="${opt}"${opt === st ? " selected" : ""}>${opt}</option>`)
                  .join("")}
              </select>
            </td>
            <td>
              <div style="display:flex;gap:6px;">
                ${cleanPhone ? `<a class="admin-btn admin-btn-secondary admin-btn-sm" href="tel:${esc(cleanPhone)}">Call</a>` : ""}
                <button type="button" class="admin-btn admin-btn-danger admin-btn-sm" data-del-booking="${idx}">Delete</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    contentEl.innerHTML = `
      <div class="admin-page-head">
        <div>
          <h1 class="admin-page-title">Reservations &amp; Walk-Ins</h1>
          <p class="admin-page-desc">Manage table requests, update seating status, or export reservations to CSV.</p>
        </div>
        <div class="admin-page-actions">
          <button type="button" id="btn-export-bookings-csv" class="admin-btn admin-btn-secondary">Export CSV</button>
          <button type="button" id="btn-toggle-add-booking" class="admin-btn admin-btn-primary">
            ${state.showAddBooking ? "Cancel" : "+ Add Walk-In Booking"}
          </button>
        </div>
      </div>

      ${state.showAddBooking ? `
        <form id="form-add-booking" class="admin-panel">
          <div class="admin-panel-head">
            <h2 class="admin-panel-title">New Manual / Phone Reservation</h2>
          </div>
          <div class="admin-panel-body">
            <div class="admin-form-grid-3">
              <div class="admin-field">
                <label class="admin-label">Guest Name *</label>
                <input name="name" class="admin-input" required placeholder="e.g. Aarav Sharma" />
              </div>
              <div class="admin-field">
                <label class="admin-label">Phone Number *</label>
                <input name="phone" class="admin-input" required placeholder="+91 98..." />
              </div>
              <div class="admin-field">
                <label class="admin-label">Guests (1–20)</label>
                <input name="guests" type="number" min="1" max="20" value="4" class="admin-input tabular-nums" />
              </div>
              <div class="admin-field">
                <label class="admin-label">Date</label>
                <input name="date" class="admin-input" value="Today" required />
              </div>
              <div class="admin-field">
                <label class="admin-label">Time</label>
                <input name="time" class="admin-input" value="8:30 PM" required />
              </div>
              <div class="admin-field">
                <label class="admin-label">Seating Zone</label>
                <select name="zone" class="admin-select">${zoneOptions}</select>
              </div>
            </div>
            <div class="admin-inline-actions">
              <button type="submit" class="admin-btn admin-btn-primary">Save Booking</button>
            </div>
          </div>
        </form>
      ` : ""}

      <div class="admin-panel">
        <div class="admin-panel-head">
          <div class="admin-toolbar" style="width:100%;">
            <div class="admin-segmented">
              ${["all", "requested", "confirmed", "seated", "cancelled"]
                .map((f) => `<button type="button" class="admin-seg-btn${state.bookingFilter === f ? " is-active" : ""}" data-bk-filter="${f}">${f.charAt(0).toUpperCase() + f.slice(1)}</button>`)
                .join("")}
            </div>
            <input
              type="search"
              id="bk-search"
              class="admin-input admin-search-input"
              placeholder="Search name, phone, ref..."
              value="${esc(state.bookingSearch)}"
            />
          </div>
        </div>

        ${filtered.length ? `
          <div class="admin-table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Ref</th>
                  <th>Guest</th>
                  <th>Date &amp; Time</th>
                  <th class="num">Guests</th>
                  <th>Zone</th>
                  <th>Pre-Order</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        ` : `
          <div class="admin-empty">
            <h4>No matching reservations</h4>
            <p>Adjust your search filter or add a walk-in booking manually.</p>
          </div>
        `}
      </div>
    `;

    const toggleAddBtn = document.getElementById("btn-toggle-add-booking");
    if (toggleAddBtn) {
      toggleAddBtn.addEventListener("click", () => {
        state.showAddBooking = !state.showAddBooking;
        renderBookings();
      });
    }

    const addForm = document.getElementById("form-add-booking");
    if (addForm) {
      addForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(addForm);
        const rec = {
          refId: `NACL-${Math.floor(1000 + Math.random() * 9000)}`,
          name: String(fd.get("name") || "").trim(),
          phone: String(fd.get("phone") || "").trim(),
          guests: Math.max(1, Math.min(20, Number(fd.get("guests")) || 2)),
          date: String(fd.get("date") || "Today").trim(),
          time: String(fd.get("time") || "8:30 PM").trim(),
          zone: String(fd.get("zone") || "Main Dining Room"),
          preOrder: null,
          status: "Confirmed",
          requestedAt: new Date().toISOString()
        };
        if (!rec.name || !rec.phone) return;
        state.bookings.unshift(rec);
        writeBookings(state.bookings);
        state.showAddBooking = false;
        renderNav();
        renderBookings();
        showToast(`Booking ${rec.refId} added.`);
      });
    }

    contentEl.querySelectorAll("[data-bk-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.bookingFilter = btn.dataset.bkFilter;
        renderBookings();
      });
    });

    const searchInput = document.getElementById("bk-search");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        state.bookingSearch = searchInput.value;
        renderBookings();
        const el = document.getElementById("bk-search");
        if (el) {
          el.focus();
          el.setSelectionRange(el.value.length, el.value.length);
        }
      });
    }

    contentEl.querySelectorAll(".booking-status-select").forEach((sel) => {
      sel.addEventListener("change", () => {
        const idx = Number(sel.dataset.bookingIdx);
        if (state.bookings[idx]) {
          state.bookings[idx].status = sel.value;
          writeBookings(state.bookings);
          renderBookings();
          showToast(`Status updated to ${sel.value}.`);
        }
      });
    });

    contentEl.querySelectorAll("[data-del-booking]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.delBooking);
        state.bookings.splice(idx, 1);
        writeBookings(state.bookings);
        renderNav();
        renderBookings();
        showToast("Reservation deleted.");
      });
    });

    const csvBtn = document.getElementById("btn-export-bookings-csv");
    if (csvBtn) {
      csvBtn.addEventListener("click", () => {
        const header = ["RefID", "Name", "Phone", "Date", "Time", "Guests", "Zone", "Status", "PreOrder", "Timestamp"];
        const lines = [header.join(",")].concat(
          state.bookings.map((b) =>
            [
              b.refId,
              b.name,
              b.phone,
              b.date,
              b.time,
              b.guests,
              b.zone,
              b.status || "Requested",
              b.preOrder && b.preOrder.summaryLine ? b.preOrder.summaryLine : "",
              b.requestedAt
            ]
              .map((cell) => `"${String(cell == null ? "" : cell).replace(/"/g, '""')}"`)
              .join(",")
          )
        );
        downloadFile("nacl-reservations.csv", lines.join("\n"), "text/csv;charset=utf-8");
        showToast("Exported nacl-reservations.csv");
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. Restaurant Info, Opening Hours, Ticker & Footer View
     ------------------------------------------------------------------------ */
  function renderRestaurant() {
    const rest = state.data.restaurant || {};
    const oh = state.data.openingHours || {};
    const days = Array.isArray(oh.days) ? oh.days : [];
    const nav = state.data.navigation || { links: [], cta: {} };
    const f = state.data.footer || {};
    const social = f.social || {};

    const daysRows = days
      .map((dayObj, idx) => {
        const openH = Array.isArray(dayObj.open24hIndex) ? dayObj.open24hIndex[0] : 12;
        const closeH = Array.isArray(dayObj.open24hIndex) ? dayObj.open24hIndex[1] : 23.5;
        return `
          <tr>
            <td><strong>${esc(dayObj.day)}</strong></td>
            <td>
              <label class="admin-check-label">
                <input type="checkbox" data-day-closed="${idx}"${dayObj.closed ? " checked" : ""} />
                <span>Closed</span>
              </label>
            </td>
            <td><input class="admin-input" data-day-hours="${idx}" value="${esc(dayObj.hours)}" /></td>
            <td><input type="number" step="0.5" min="0" max="24" class="admin-input tabular-nums" data-day-open="${idx}" value="${openH}" /></td>
            <td><input type="number" step="0.5" min="0" max="24" class="admin-input tabular-nums" data-day-close="${idx}" value="${closeH}" /></td>
          </tr>
        `;
      })
      .join("");

    contentEl.innerHTML = `
      <div class="admin-page-head">
        <div>
          <h1 class="admin-page-title">Brand, Opening Hours &amp; Footer</h1>
          <p class="admin-page-desc">Controls global contact info, live open/closed pill status, booking schedule, ticker, and footer.</p>
        </div>
        <div class="admin-page-actions">
          <button type="button" id="btn-save-restaurant" class="admin-btn admin-btn-primary">Save &amp; Sync</button>
        </div>
      </div>

      <form id="form-restaurant" class="admin-panel">
        <div class="admin-panel-head">
          <h2 class="admin-panel-title">Restaurant Identity &amp; Contact</h2>
        </div>
        <div class="admin-panel-body">
          <div class="admin-form-grid">
            <div class="admin-field">
              <label class="admin-label">Restaurant Name</label>
              <input name="name" class="admin-input" value="${esc(rest.name)}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Short Name (Header &amp; Ticket)</label>
              <input name="shortName" class="admin-input" value="${esc(rest.shortName)}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Logo URL</label>
              <input name="logo" class="admin-input" value="${esc(rest.logo)}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Currency Symbol</label>
              <input name="currency" class="admin-input" value="${esc(rest.currency || "₹")}" />
            </div>
            <div class="admin-field admin-field--full">
              <label class="admin-label">Hero Tagline</label>
              <input name="tagline" class="admin-input" value="${esc(rest.tagline)}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Phone</label>
              <input name="phone" class="admin-input tabular-nums" value="${esc(rest.phone)}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Email (Receives Booking Mailto)</label>
              <input name="email" class="admin-input" value="${esc(rest.email)}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Instagram Handle</label>
              <input name="instagram" class="admin-input" value="${esc(rest.instagram)}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">City</label>
              <input name="city" class="admin-input" value="${esc(rest.city)}" />
            </div>
            <div class="admin-field admin-field--full">
              <label class="admin-label">Address</label>
              <input name="address" class="admin-input" value="${esc(rest.address)}" />
            </div>
          </div>
        </div>
      </form>

      <div class="admin-panel">
        <div class="admin-panel-head">
          <div>
            <h2 class="admin-panel-title">Weekly Opening Hours</h2>
            <p class="admin-panel-sub">Checking "Closed" greys out that weekday in the Booking Card and updates Hero's live Open pill.</p>
          </div>
        </div>
        <div class="admin-panel-body" style="padding-bottom:10px;">
          <div class="admin-form-grid">
            <div class="admin-field">
              <label class="admin-label">Global Summary Line</label>
              <input id="oh-summary" class="admin-input" value="${esc(oh.summary)}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Navbar CTA Button Label</label>
              <input id="nav-cta-label" class="admin-input" value="${esc((nav.cta && nav.cta.label) || "Book a Table")}" />
            </div>
          </div>
        </div>
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Day</th>
                <th>Closed?</th>
                <th>Display Hours</th>
                <th>Open (24h)</th>
                <th>Close (24h)</th>
              </tr>
            </thead>
            <tbody>${daysRows}</tbody>
          </table>
        </div>
      </div>

      <div class="admin-panel">
        <div class="admin-panel-head">
          <h2 class="admin-panel-title">Footer &amp; Marquee Ticker</h2>
        </div>
        <div class="admin-panel-body">
          <div class="admin-form-grid">
            <div class="admin-field admin-field--full">
              <label class="admin-label">Footer Description</label>
              <textarea id="ft-desc" class="admin-textarea">${esc(f.description || "")}</textarea>
            </div>
            <div class="admin-field">
              <label class="admin-label">Footer Hours Days Label</label>
              <input id="ft-days" class="admin-input" value="${esc(f.hoursDaysLabel || "Monday - Sunday")}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Footer Hours Time Label</label>
              <input id="ft-time" class="admin-input" value="${esc(f.hoursTimeLabel || "")}" />
            </div>
            <div class="admin-field admin-field--full">
              <label class="admin-label">Scrolling Ticker Announcements (one per line)</label>
              <textarea id="ticker-lines" class="admin-textarea">${esc((state.data.marqueeItems || []).join("\n"))}</textarea>
            </div>
            <div class="admin-field">
              <label class="admin-label">Facebook URL</label>
              <input id="soc-fb" class="admin-input" value="${esc(social.facebook || "")}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Instagram URL</label>
              <input id="soc-ig" class="admin-input" value="${esc(social.instagram || "")}" />
            </div>
          </div>
          <div class="admin-inline-actions">
            <button type="button" id="btn-save-restaurant-bottom" class="admin-btn admin-btn-primary">Save &amp; Sync Changes</button>
          </div>
        </div>
      </div>
    `;

    function applyRestaurantForm() {
      const form = document.getElementById("form-restaurant");
      if (form) {
        const fd = new FormData(form);
        ["name", "shortName", "logo", "currency", "tagline", "phone", "email", "instagram", "city", "address"].forEach((k) => {
          state.data.restaurant[k] = String(fd.get(k) || "").trim();
        });
      }

      state.data.openingHours.summary = document.getElementById("oh-summary").value.trim();
      if (state.data.navigation && state.data.navigation.cta) {
        state.data.navigation.cta.label = document.getElementById("nav-cta-label").value.trim() || "Book a Table";
      }

      days.forEach((dayObj, idx) => {
        const closedEl = contentEl.querySelector(`[data-day-closed="${idx}"]`);
        const hoursEl = contentEl.querySelector(`[data-day-hours="${idx}"]`);
        const openEl = contentEl.querySelector(`[data-day-open="${idx}"]`);
        const closeEl = contentEl.querySelector(`[data-day-close="${idx}"]`);
        dayObj.closed = !!(closedEl && closedEl.checked);
        dayObj.hours = dayObj.closed ? "Closed" : (hoursEl ? hoursEl.value.trim() : dayObj.hours);
        dayObj.open24hIndex = [
          parseNum(openEl ? openEl.value : 12, 12),
          parseNum(closeEl ? closeEl.value : 23.5, 23.5)
        ];
      });

      if (!state.data.footer) state.data.footer = {};
      state.data.footer.brandName = state.data.restaurant.name;
      state.data.footer.address = state.data.restaurant.address;
      state.data.footer.phone = state.data.restaurant.phone;
      state.data.footer.email = state.data.restaurant.email;
      state.data.footer.madeInCity = state.data.restaurant.city;
      state.data.footer.description = document.getElementById("ft-desc").value.trim();
      state.data.footer.hoursDaysLabel = document.getElementById("ft-days").value.trim();
      state.data.footer.hoursTimeLabel = document.getElementById("ft-time").value.trim();
      state.data.footer.social = Object.assign({}, state.data.footer.social, {
        facebook: document.getElementById("soc-fb").value.trim(),
        instagram: document.getElementById("soc-ig").value.trim()
      });

      const tickerRaw = document.getElementById("ticker-lines").value;
      state.data.marqueeItems = tickerRaw.split(/\n+/).map((s) => s.trim()).filter(Boolean);

      saveOverrides(false);
    }

    document.getElementById("btn-save-restaurant").addEventListener("click", applyRestaurantForm);
    document.getElementById("btn-save-restaurant-bottom").addEventListener("click", applyRestaurantForm);
  }

  /* ------------------------------------------------------------------------
     4. Hero Rotating Table Dishes
     ------------------------------------------------------------------------ */
  function renderHeroDishes() {
    const dishes = state.data.dishes || [];

    const rowsHtml = dishes
      .map((dish, idx) => {
        const isEditing = state.editingHeroIndex === idx;
        const dietClass = dish.diet === "veg" ? "status-veg" : "status-non-veg";
        return `
          <div class="admin-item-row">
            <div class="admin-item-main">
              <div class="admin-thumb-swatch" style="background-color:${esc(dish.placeholderColor || "#660718")};">
                ${dish.image ? `<img src="${esc(dish.image)}" alt="" />` : esc(dish.number || String(idx + 1).padStart(2, "0"))}
              </div>
              <div>
                <div class="admin-item-title">${esc(dish.name)}</div>
                <div class="admin-item-meta">
                  ${esc(dish.category)} ·
                  <span class="status-text ${dietClass}">${dish.diet === "veg" ? "Veg" : "Non-Veg"}</span> ·
                  <span class="mono">${formatRupees(dish.price)}</span>
                </div>
              </div>
            </div>
            <div class="admin-item-actions">
              ${idx > 0 ? `<button type="button" class="admin-btn admin-btn-ghost admin-btn-sm" data-hero-up="${idx}">↑</button>` : ""}
              ${idx < dishes.length - 1 ? `<button type="button" class="admin-btn admin-btn-ghost admin-btn-sm" data-hero-down="${idx}">↓</button>` : ""}
              <button type="button" class="admin-btn admin-btn-secondary admin-btn-sm" data-hero-edit="${idx}">
                ${isEditing ? "Close" : "Edit"}
              </button>
              <button type="button" class="admin-btn admin-btn-danger admin-btn-sm" data-hero-del="${idx}">Delete</button>
            </div>
          </div>
          ${isEditing ? `
            <form class="admin-inline-editor" data-hero-form="${idx}">
              <div class="admin-form-grid-3">
                <div class="admin-field">
                  <label class="admin-label">Dish Name</label>
                  <input name="name" class="admin-input" value="${esc(dish.name)}" required />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Poster Title Line 1</label>
                  <input name="titleTop" class="admin-input" value="${esc(dish.titleTop || "")}" />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Highlight Line 2</label>
                  <input name="titleHighlight" class="admin-input" value="${esc(dish.titleHighlight || "")}" />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Category</label>
                  <input name="category" class="admin-input" value="${esc(dish.category || "")}" />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Diet</label>
                  <select name="diet" class="admin-select">
                    <option value="veg"${dish.diet === "veg" ? " selected" : ""}>Veg</option>
                    <option value="non-veg"${dish.diet !== "veg" ? " selected" : ""}>Non-Veg</option>
                  </select>
                </div>
                <div class="admin-field">
                  <label class="admin-label">Price (₹)</label>
                  <input name="price" type="number" class="admin-input tabular-nums" value="${Number(dish.price) || 0}" required />
                </div>
                <div class="admin-field admin-field--full">
                  <label class="admin-label">Short Description</label>
                  <textarea name="shortDesc" class="admin-textarea">${esc(dish.shortDesc || "")}</textarea>
                </div>
                <div class="admin-field admin-field--full">
                  <label class="admin-label">Chef Notes (Shown when dish opens)</label>
                  <input name="notes" class="admin-input" value="${esc(dish.notes || "")}" />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Ingredients (comma separated)</label>
                  <input name="ingredients" class="admin-input" value="${esc((dish.ingredients || []).join(", "))}" />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Photo URL (assets/img/...)</label>
                  <input name="image" class="admin-input" value="${esc(dish.image || "")}" placeholder="assets/img/dish.jpg" />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Plate Fallback Color</label>
                  <div class="admin-color-row">
                    <input name="placeholderColor" type="color" class="admin-color-swatch" value="${esc(dish.placeholderColor || "#660718")}" />
                  </div>
                </div>
              </div>
              <div class="admin-inline-actions">
                <button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Dish</button>
              </div>
            </form>
          ` : ""}
        `;
      })
      .join("");

    contentEl.innerHTML = `
      <div class="admin-page-head">
        <div>
          <h1 class="admin-page-title">Hero Rotating Table Dishes</h1>
          <p class="admin-page-desc">Edit the 8 signature dishes arranged around the center rotating dinner table.</p>
        </div>
        <div class="admin-page-actions">
          <button type="button" id="btn-add-hero-dish" class="admin-btn admin-btn-primary">+ Add Signature Dish</button>
        </div>
      </div>

      <div class="admin-panel">
        <div class="admin-item-list">${rowsHtml || `<div class="admin-empty"><h4>No dishes</h4></div>`}</div>
      </div>
    `;

    document.getElementById("btn-add-hero-dish").addEventListener("click", () => {
      const nextNum = String(dishes.length + 1).padStart(2, "0");
      dishes.push({
        id: `dish-${Date.now()}`,
        number: nextNum,
        name: "New Signature Dish",
        titleTop: "NEW SIGNATURE",
        titleHighlight: "DISH",
        category: "Signature",
        diet: "veg",
        price: 495,
        shortDesc: "Freshly crafted house specialty from the NaCl kitchen.",
        notes: "Served hot to order.",
        ingredients: ["Garlic", "Chilli", "Coriander"],
        spiceSprites: [
          { type: "chilli", label: "Red Chilli" },
          { type: "garlic", label: "Roasted Garlic" },
          { type: "lime", label: "Fresh Lime" },
          { type: "anise", label: "Star Anise" }
        ],
        placeholderColor: "#7A1C24",
        imageThumb: "",
        image: ""
      });
      state.editingHeroIndex = dishes.length - 1;
      saveOverrides(true);
      renderHeroDishes();
    });

    contentEl.querySelectorAll("[data-hero-edit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.heroEdit);
        state.editingHeroIndex = state.editingHeroIndex === idx ? -1 : idx;
        renderHeroDishes();
      });
    });

    contentEl.querySelectorAll("[data-hero-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.heroDel);
        dishes.splice(idx, 1);
        dishes.forEach((d, i) => { d.number = String(i + 1).padStart(2, "0"); });
        state.editingHeroIndex = -1;
        saveOverrides(false);
        renderHeroDishes();
      });
    });

    contentEl.querySelectorAll("[data-hero-up]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.heroUp);
        if (idx > 0) {
          const tmp = dishes[idx - 1];
          dishes[idx - 1] = dishes[idx];
          dishes[idx] = tmp;
          dishes.forEach((d, i) => { d.number = String(i + 1).padStart(2, "0"); });
          saveOverrides(false);
          renderHeroDishes();
        }
      });
    });

    contentEl.querySelectorAll("[data-hero-down]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.heroDown);
        if (idx < dishes.length - 1) {
          const tmp = dishes[idx + 1];
          dishes[idx + 1] = dishes[idx];
          dishes[idx] = tmp;
          dishes.forEach((d, i) => { d.number = String(i + 1).padStart(2, "0"); });
          saveOverrides(false);
          renderHeroDishes();
        }
      });
    });

    contentEl.querySelectorAll("[data-hero-form]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const idx = Number(form.dataset.heroForm);
        const fd = new FormData(form);
        const target = dishes[idx];
        if (!target) return;
        target.name = String(fd.get("name") || "").trim();
        target.titleTop = String(fd.get("titleTop") || "").trim();
        target.titleHighlight = String(fd.get("titleHighlight") || "").trim();
        target.category = String(fd.get("category") || "").trim();
        target.diet = String(fd.get("diet") || "veg");
        target.price = Math.max(0, parseNum(fd.get("price"), 0));
        target.shortDesc = String(fd.get("shortDesc") || "").trim();
        target.notes = String(fd.get("notes") || "").trim();
        target.ingredients = String(fd.get("ingredients") || "").split(",").map((s) => s.trim()).filter(Boolean);
        target.image = String(fd.get("image") || "").trim();
        target.imageThumb = target.image;
        target.placeholderColor = String(fd.get("placeholderColor") || "#660718");
        state.editingHeroIndex = -1;
        saveOverrides(false);
        renderHeroDishes();
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Set Your Own Table (Pre-Order Menu) View
     ------------------------------------------------------------------------ */
  function renderPreOrder() {
    const po = state.data.preOrder || { tabs: [], items: [] };
    const tabs = po.tabs || [];
    const items = po.items || [];
    const q = state.preorderSearch.trim().toLowerCase();

    const filtered = items.filter((item) => {
      if (state.preorderTabFilter !== "all" && item.tab !== state.preorderTabFilter) return false;
      if (q && !`${item.name} ${item.shortDesc || ""}`.toLowerCase().includes(q)) return false;
      return true;
    });

    const tabLabelMap = Object.fromEntries(tabs.map((t) => [t.id, t.label]));

    const rowsHtml = filtered
      .map((item) => {
        const isEditing = state.editingPreorderId === item.id;
        return `
          <div class="admin-item-row">
            <div class="admin-item-main">
              <div class="admin-thumb-swatch" style="background-color:${esc(item.placeholderColor || "#7A1C24")};">
                ${item.image ? `<img src="${esc(item.image)}" alt="" />` : esc(item.diet === "veg" ? "VG" : "NV")}
              </div>
              <div>
                <div class="admin-item-title">${esc(item.name)}</div>
                <div class="admin-item-meta">
                  ${esc(tabLabelMap[item.tab] || item.tab)} ·
                  <span class="status-text ${item.diet === "veg" ? "status-veg" : "status-non-veg"}">${item.diet === "veg" ? "Veg" : "Non-Veg"}</span> ·
                  <span class="mono">${formatRupees(item.price)}</span>
                </div>
              </div>
            </div>
            <div class="admin-item-actions">
              <button type="button" class="admin-btn admin-btn-secondary admin-btn-sm" data-po-edit="${esc(item.id)}">${isEditing ? "Close" : "Edit"}</button>
              <button type="button" class="admin-btn admin-btn-danger admin-btn-sm" data-po-del="${esc(item.id)}">Delete</button>
            </div>
          </div>
          ${isEditing ? `
            <form class="admin-inline-editor" data-po-form="${esc(item.id)}">
              <div class="admin-form-grid-3">
                <div class="admin-field">
                  <label class="admin-label">Dish Name</label>
                  <input name="name" class="admin-input" value="${esc(item.name)}" required />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Tab Category</label>
                  <select name="tab" class="admin-select">
                    ${tabs.map((t) => `<option value="${esc(t.id)}"${t.id === item.tab ? " selected" : ""}>${esc(t.label)}</option>`).join("")}
                  </select>
                </div>
                <div class="admin-field">
                  <label class="admin-label">Price (₹)</label>
                  <input name="price" type="number" class="admin-input tabular-nums" value="${Number(item.price) || 0}" required />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Diet</label>
                  <select name="diet" class="admin-select">
                    <option value="veg"${item.diet === "veg" ? " selected" : ""}>Veg</option>
                    <option value="non-veg"${item.diet !== "veg" ? " selected" : ""}>Non-Veg</option>
                  </select>
                </div>
                <div class="admin-field">
                  <label class="admin-label">Photo URL</label>
                  <input name="image" class="admin-input" value="${esc(item.image || "")}" placeholder="assets/img/..." />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Plate Color</label>
                  <input name="placeholderColor" type="color" class="admin-color-swatch" value="${esc(item.placeholderColor || "#7A1C24")}" />
                </div>
                <div class="admin-field admin-field--full">
                  <label class="admin-label">Short Description</label>
                  <input name="shortDesc" class="admin-input" value="${esc(item.shortDesc || "")}" />
                </div>
              </div>
              <div class="admin-inline-actions">
                <button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Dish</button>
              </div>
            </form>
          ` : ""}
        `;
      })
      .join("");

    contentEl.innerHTML = `
      <div class="admin-page-head">
        <div>
          <h1 class="admin-page-title">Pre-Order Menu (Set Your Own Table)</h1>
          <p class="admin-page-desc">Add, categorize, price, or remove dishes in the interactive table builder.</p>
        </div>
        <div class="admin-page-actions">
          <button type="button" id="btn-add-po-item" class="admin-btn admin-btn-primary">+ Add Pre-Order Dish</button>
        </div>
      </div>

      <div class="admin-panel">
        <div class="admin-panel-head">
          <div class="admin-toolbar" style="width:100%;">
            <div class="admin-segmented">
              <button type="button" class="admin-seg-btn${state.preorderTabFilter === "all" ? " is-active" : ""}" data-po-tab="all">All</button>
              ${tabs.map((t) => `<button type="button" class="admin-seg-btn${state.preorderTabFilter === t.id ? " is-active" : ""}" data-po-tab="${esc(t.id)}">${esc(t.label)}</button>`).join("")}
            </div>
            <input type="search" id="po-search" class="admin-input admin-search-input" placeholder="Search dishes..." value="${esc(state.preorderSearch)}" />
          </div>
        </div>
        <div class="admin-item-list">
          ${rowsHtml || `<div class="admin-empty"><h4>No dishes match this filter</h4></div>`}
        </div>
      </div>
    `;

    document.getElementById("btn-add-po-item").addEventListener("click", () => {
      const targetTab = state.preorderTabFilter !== "all" ? state.preorderTabFilter : (tabs[0] ? tabs[0].id : "to-start");
      const newItem = {
        id: `po-${Date.now()}`,
        tab: targetTab,
        name: "New Table Dish",
        diet: "veg",
        price: 380,
        shortDesc: "Freshly prepared dish for your table pre-order.",
        placeholderColor: "#7A1C24",
        image: ""
      };
      items.unshift(newItem);
      state.editingPreorderId = newItem.id;
      saveOverrides(true);
      renderPreOrder();
    });

    contentEl.querySelectorAll("[data-po-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.preorderTabFilter = btn.dataset.poTab;
        renderPreOrder();
      });
    });

    const searchEl = document.getElementById("po-search");
    if (searchEl) {
      searchEl.addEventListener("input", () => {
        state.preorderSearch = searchEl.value;
        renderPreOrder();
        const f = document.getElementById("po-search");
        if (f) {
          f.focus();
          f.setSelectionRange(f.value.length, f.value.length);
        }
      });
    }

    contentEl.querySelectorAll("[data-po-edit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.poEdit;
        state.editingPreorderId = state.editingPreorderId === id ? null : id;
        renderPreOrder();
      });
    });

    contentEl.querySelectorAll("[data-po-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.poDel;
        po.items = items.filter((i) => i.id !== id);
        if (state.editingPreorderId === id) state.editingPreorderId = null;
        saveOverrides(false);
        renderPreOrder();
      });
    });

    contentEl.querySelectorAll("[data-po-form]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const id = form.dataset.poForm;
        const item = items.find((i) => i.id === id);
        if (!item) return;
        const fd = new FormData(form);
        item.name = String(fd.get("name") || "").trim();
        item.tab = String(fd.get("tab") || item.tab);
        item.price = Math.max(0, parseNum(fd.get("price"), 0));
        item.diet = String(fd.get("diet") || "veg");
        item.image = String(fd.get("image") || "").trim();
        item.placeholderColor = String(fd.get("placeholderColor") || "#7A1C24");
        item.shortDesc = String(fd.get("shortDesc") || "").trim();
        state.editingPreorderId = null;
        saveOverrides(false);
        renderPreOrder();
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Kitchen Video & Combos View
     ------------------------------------------------------------------------ */
  function renderKitchen() {
    const k = state.data.kitchen || { combos: [] };
    const combos = k.combos || [];

    const comboRows = combos
      .map((c, idx) => {
        const isEditing = state.editingComboIndex === idx;
        const saving = Math.max(0, (Number(c.oldPrice) || 0) - (Number(c.price) || 0));
        return `
          <div class="admin-item-row">
            <div class="admin-item-main">
              <div class="admin-thumb-swatch" style="background-color:${esc(c.placeholderColor || "#5C2212")};">
                ${c.image ? `<img src="${esc(c.image)}" alt="" />` : esc(c.rating || "4.9")}
              </div>
              <div>
                <div class="admin-item-title">${esc(c.title)}</div>
                <div class="admin-item-meta">
                  ${esc(c.tag)} · ${esc(c.includes)} ·
                  <span class="mono">${formatRupees(c.price)}</span> (Save ${formatRupees(saving)})
                </div>
              </div>
            </div>
            <div class="admin-item-actions">
              <button type="button" class="admin-btn admin-btn-secondary admin-btn-sm" data-cb-edit="${idx}">${isEditing ? "Close" : "Edit"}</button>
              <button type="button" class="admin-btn admin-btn-danger admin-btn-sm" data-cb-del="${idx}">Delete</button>
            </div>
          </div>
          ${isEditing ? `
            <form class="admin-inline-editor" data-cb-form="${idx}">
              <div class="admin-form-grid-3">
                <div class="admin-field">
                  <label class="admin-label">Combo Title</label>
                  <input name="title" class="admin-input" value="${esc(c.title)}" required />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Tag</label>
                  <input name="tag" class="admin-input" value="${esc(c.tag)}" />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Station</label>
                  <input name="station" class="admin-input" value="${esc(c.station || "")}" />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Combo Price (₹)</label>
                  <input name="price" type="number" class="admin-input tabular-nums" value="${Number(c.price) || 0}" required />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Old Price Crossed Out (₹)</label>
                  <input name="oldPrice" type="number" class="admin-input tabular-nums" value="${Number(c.oldPrice) || 0}" required />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Rating</label>
                  <input name="rating" class="admin-input tabular-nums" value="${esc(c.rating || "4.9")}" />
                </div>
                <div class="admin-field admin-field--full">
                  <label class="admin-label">Includes Summary</label>
                  <input name="includes" class="admin-input" value="${esc(c.includes || "")}" />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Photo URL</label>
                  <input name="image" class="admin-input" value="${esc(c.image || "")}" />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Fallback Color</label>
                  <input name="placeholderColor" type="color" class="admin-color-swatch" value="${esc(c.placeholderColor || "#5C2212")}" />
                </div>
              </div>
              <div class="admin-inline-actions">
                <button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Combo</button>
              </div>
            </form>
          ` : ""}
        `;
      })
      .join("");

    contentEl.innerHTML = `
      <div class="admin-page-head">
        <div>
          <h1 class="admin-page-title">Kitchen Video Stage &amp; Combos</h1>
          <p class="admin-page-desc">Configure the full-width wok video headline, media URLs, and 4 meal combo cards.</p>
        </div>
        <div class="admin-page-actions">
          <button type="button" id="btn-add-combo" class="admin-btn admin-btn-primary">+ Add Combo</button>
        </div>
      </div>

      <form id="form-kitchen-stage" class="admin-panel">
        <div class="admin-panel-head">
          <h2 class="admin-panel-title">Kitchen Video Headline &amp; Sources</h2>
        </div>
        <div class="admin-panel-body">
          <div class="admin-form-grid-3">
            <div class="admin-field">
              <label class="admin-label">Headline Line 1</label>
              <input name="headlineLine1" class="admin-input" value="${esc(k.headlineLine1 || "")}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Highlight Word</label>
              <input name="headlineHighlight" class="admin-input" value="${esc(k.headlineHighlight || "")}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Line 2 Suffix</label>
              <input name="headlineLine2Suffix" class="admin-input" value="${esc(k.headlineLine2Suffix || "")}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Desktop Video URL (YouTube or MP4)</label>
              <input name="videoSrc" class="admin-input" value="${esc(k.videoSrc || "")}" placeholder="https://youtu.be/... or assets/video/kitchen.mp4" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Mobile Video URL (YouTube or MP4)</label>
              <input name="videoMobileSrc" class="admin-input" value="${esc(k.videoMobileSrc || "")}" placeholder="https://youtu.be/... or assets/video/kitchen-mobile.mp4" />
            </div>
            <div class="admin-field">
              <label class="admin-label">CTA Button Text</label>
              <input name="ctaLabel" class="admin-input" value="${esc(k.ctaLabel || "See the menu")}" />
            </div>
            <div class="admin-field admin-field--full">
              <label class="admin-label">Kitchen Description</label>
              <textarea name="description" class="admin-textarea">${esc(k.description || "")}</textarea>
            </div>
          </div>
          <div class="admin-inline-actions">
            <button type="submit" class="admin-btn admin-btn-primary">Save Stage Settings</button>
          </div>
        </div>
      </form>

      <div class="admin-panel">
        <div class="admin-panel-head">
          <h2 class="admin-panel-title">Combo Cards</h2>
        </div>
        <div class="admin-item-list">${comboRows}</div>
      </div>
    `;

    document.getElementById("form-kitchen-stage").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      ["headlineLine1", "headlineHighlight", "headlineLine2Suffix", "videoSrc", "videoMobileSrc", "ctaLabel", "description"].forEach((key) => {
        k[key] = String(fd.get(key) || "").trim();
      });
      saveOverrides(false);
    });

    document.getElementById("btn-add-combo").addEventListener("click", () => {
      combos.push({
        id: `combo-${Date.now()}`,
        tag: "Chef's pick",
        station: "Grill",
        rating: "4.9",
        reviews: "500+",
        title: "NEW NACL COMBO",
        includes: "2 starters · 2 mains · 2 drinks",
        oldPrice: 1800,
        price: 1399,
        placeholderColor: "#5C2212",
        image: ""
      });
      state.editingComboIndex = combos.length - 1;
      saveOverrides(true);
      renderKitchen();
    });

    contentEl.querySelectorAll("[data-cb-edit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.cbEdit);
        state.editingComboIndex = state.editingComboIndex === idx ? -1 : idx;
        renderKitchen();
      });
    });

    contentEl.querySelectorAll("[data-cb-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        combos.splice(Number(btn.dataset.cbDel), 1);
        state.editingComboIndex = -1;
        saveOverrides(false);
        renderKitchen();
      });
    });

    contentEl.querySelectorAll("[data-cb-form]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const idx = Number(form.dataset.cbForm);
        const c = combos[idx];
        if (!c) return;
        const fd = new FormData(form);
        c.title = String(fd.get("title") || "").trim();
        c.tag = String(fd.get("tag") || "").trim();
        c.station = String(fd.get("station") || "").trim();
        c.price = Math.max(0, parseNum(fd.get("price"), 0));
        c.oldPrice = Math.max(0, parseNum(fd.get("oldPrice"), 0));
        c.rating = String(fd.get("rating") || "4.9").trim();
        c.includes = String(fd.get("includes") || "").trim();
        c.image = String(fd.get("image") || "").trim();
        c.placeholderColor = String(fd.get("placeholderColor") || "#5C2212");
        state.editingComboIndex = -1;
        saveOverrides(false);
        renderKitchen();
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Dining Strips & Fire/Steam View
     ------------------------------------------------------------------------ */
  function renderVisuals() {
    const din = state.data.dining || { strips: [] };
    const strips = din.strips || [];
    const fs = state.data.fireSteam || { fire: {}, steam: {} };

    const stripRows = strips
      .map((s, idx) => {
        const isEditing = state.editingStripIndex === idx;
        return `
          <div class="admin-item-row">
            <div class="admin-item-main">
              <div class="admin-thumb-swatch" style="background-color:${esc(s.placeholderColor || "#4E2216")};">
                ${s.image ? `<img src="${esc(s.image)}" alt="" />` : esc(String(idx + 1).padStart(2, "0"))}
              </div>
              <div>
                <div class="admin-item-title">${esc(s.title)}</div>
                <div class="admin-item-meta">${esc(s.label)} · ${esc(s.caption)}</div>
              </div>
            </div>
            <div class="admin-item-actions">
              <button type="button" class="admin-btn admin-btn-secondary admin-btn-sm" data-st-edit="${idx}">${isEditing ? "Close" : "Edit"}</button>
              <button type="button" class="admin-btn admin-btn-danger admin-btn-sm" data-st-del="${idx}">Delete</button>
            </div>
          </div>
          ${isEditing ? `
            <form class="admin-inline-editor" data-st-form="${idx}">
              <div class="admin-form-grid">
                <div class="admin-field">
                  <label class="admin-label">Open Strip Title</label>
                  <input name="title" class="admin-input" value="${esc(s.title)}" required />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Vertical Spine Label</label>
                  <input name="label" class="admin-input" value="${esc(s.label)}" required />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Kicker</label>
                  <input name="kicker" class="admin-input" value="${esc(s.kicker || "")}" />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Photo URL</label>
                  <input name="image" class="admin-input" value="${esc(s.image || "")}" />
                </div>
                <div class="admin-field admin-field--full">
                  <label class="admin-label">Caption</label>
                  <input name="caption" class="admin-input" value="${esc(s.caption || "")}" />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Fallback Color</label>
                  <input name="placeholderColor" type="color" class="admin-color-swatch" value="${esc(s.placeholderColor || "#4E2216")}" />
                </div>
              </div>
              <div class="admin-inline-actions">
                <button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Strip</button>
              </div>
            </form>
          ` : ""}
        `;
      })
      .join("");

    contentEl.innerHTML = `
      <div class="admin-page-head">
        <div>
          <h1 class="admin-page-title">Dining Strips &amp; Fire / Steam Wipe</h1>
          <p class="admin-page-desc">Manage the expandable gallery strips and dual-video Fire &amp; Steam comparison frame.</p>
        </div>
        <div class="admin-page-actions">
          <button type="button" id="btn-add-strip" class="admin-btn admin-btn-primary">+ Add Dining Strip</button>
        </div>
      </div>

      <div class="admin-panel">
        <div class="admin-panel-head">
          <h2 class="admin-panel-title">Dining Photo Strips</h2>
        </div>
        <div class="admin-item-list">${stripRows}</div>
      </div>

      <form id="form-fire-steam" class="admin-panel">
        <div class="admin-panel-head">
          <h2 class="admin-panel-title">Fire &amp; Steam Split Frame</h2>
        </div>
        <div class="admin-panel-body">
          <div class="admin-form-grid">
            <div class="admin-field">
              <label class="admin-label">Headline Line 1</label>
              <input name="headlineTop" class="admin-input" value="${esc(fs.headlineTop || "")}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Headline Highlight</label>
              <input name="headlineHighlight" class="admin-input" value="${esc(fs.headlineHighlight || "")}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Top Marquee Words (comma separated)</label>
              <input name="topMarquee" class="admin-input" value="${esc((fs.topMarquee || []).join(", "))}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Bottom Marquee Words (comma separated)</label>
              <input name="bottomMarquee" class="admin-input" value="${esc((fs.bottomMarquee || []).join(", "))}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Fire Video URL</label>
              <input name="fireVideo" class="admin-input" value="${esc((fs.fire && fs.fire.video) || "")}" placeholder="assets/video/fire.mp4" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Steam Video URL</label>
              <input name="steamVideo" class="admin-input" value="${esc((fs.steam && fs.steam.video) || "")}" placeholder="assets/video/steam.mp4" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Fire Caption</label>
              <input name="fireCaption" class="admin-input" value="${esc((fs.fire && fs.fire.caption) || "")}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Steam Caption</label>
              <input name="steamCaption" class="admin-input" value="${esc((fs.steam && fs.steam.caption) || "")}" />
            </div>
          </div>
          <div class="admin-inline-actions">
            <button type="submit" class="admin-btn admin-btn-primary">Save Fire &amp; Steam</button>
          </div>
        </div>
      </form>
    `;

    document.getElementById("btn-add-strip").addEventListener("click", () => {
      strips.push({
        id: `strip-${Date.now()}`,
        label: "CHEF'S TABLE",
        title: "Chef's Table",
        kicker: "NACL BURHANPUR",
        caption: "Front-row dining experience.",
        placeholderColor: "#4E2216",
        image: ""
      });
      state.editingStripIndex = strips.length - 1;
      saveOverrides(true);
      renderVisuals();
    });

    contentEl.querySelectorAll("[data-st-edit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.stEdit);
        state.editingStripIndex = state.editingStripIndex === idx ? -1 : idx;
        renderVisuals();
      });
    });

    contentEl.querySelectorAll("[data-st-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        strips.splice(Number(btn.dataset.stDel), 1);
        state.editingStripIndex = -1;
        saveOverrides(false);
        renderVisuals();
      });
    });

    contentEl.querySelectorAll("[data-st-form]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const idx = Number(form.dataset.stForm);
        const s = strips[idx];
        const fd = new FormData(form);
        s.title = String(fd.get("title") || "").trim();
        s.label = String(fd.get("label") || "").trim();
        s.kicker = String(fd.get("kicker") || "").trim();
        s.caption = String(fd.get("caption") || "").trim();
        s.image = String(fd.get("image") || "").trim();
        s.placeholderColor = String(fd.get("placeholderColor") || "#4E2216");
        state.editingStripIndex = -1;
        saveOverrides(false);
        renderVisuals();
      });
    });

    document.getElementById("form-fire-steam").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      fs.headlineTop = String(fd.get("headlineTop") || "").trim();
      fs.headlineHighlight = String(fd.get("headlineHighlight") || "").trim();
      fs.topMarquee = String(fd.get("topMarquee") || "").split(",").map((s) => s.trim()).filter(Boolean);
      fs.bottomMarquee = String(fd.get("bottomMarquee") || "").split(",").map((s) => s.trim()).filter(Boolean);
      fs.fire.video = String(fd.get("fireVideo") || "").trim();
      fs.steam.video = String(fd.get("steamVideo") || "").trim();
      fs.fire.caption = String(fd.get("fireCaption") || "").trim();
      fs.steam.caption = String(fd.get("steamCaption") || "").trim();
      saveOverrides(false);
    });
  }

  /* ------------------------------------------------------------------------
     8. Cocktails & Offers View
     ------------------------------------------------------------------------ */
  function renderDrinksAndOffers() {
    const cocktails = state.data.cocktails || [];
    const offers = state.data.offers || [];
    const reel = state.data.cocktailReel || {};

    const cocktailRows = cocktails
      .map((c, idx) => {
        const isEditing = state.editingCocktailIndex === idx;
        return `
          <div class="admin-item-row">
            <div class="admin-item-main">
              <div class="admin-thumb-swatch" style="background-color:${esc(c.placeholderColor || "#61121E")};">
                ${c.image ? `<img src="${esc(c.image)}" alt="" />` : esc(c.number || String(idx + 1).padStart(2, "0"))}
              </div>
              <div>
                <div class="admin-item-title">${esc(c.name)}</div>
                <div class="admin-item-meta">${esc(c.tag)} · ${esc(c.spirit)} · <span class="mono">${formatRupees(c.price)}</span></div>
              </div>
            </div>
            <div class="admin-item-actions">
              <button type="button" class="admin-btn admin-btn-secondary admin-btn-sm" data-ck-edit="${idx}">${isEditing ? "Close" : "Edit"}</button>
              <button type="button" class="admin-btn admin-btn-danger admin-btn-sm" data-ck-del="${idx}">Delete</button>
            </div>
          </div>
          ${isEditing ? `
            <form class="admin-inline-editor" data-ck-form="${idx}">
              <div class="admin-form-grid-3">
                <div class="admin-field">
                  <label class="admin-label">Drink Name</label>
                  <input name="name" class="admin-input" value="${esc(c.name)}" required />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Badge Tag</label>
                  <input name="tag" class="admin-input" value="${esc(c.tag)}" />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Price (₹)</label>
                  <input name="price" type="number" class="admin-input tabular-nums" value="${Number(c.price) || 0}" required />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Base / Spirit</label>
                  <input name="spirit" class="admin-input" value="${esc(c.spirit || "")}" />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Photo URL</label>
                  <input name="image" class="admin-input" value="${esc(c.image || "")}" />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Card Color</label>
                  <input name="placeholderColor" type="color" class="admin-color-swatch" value="${esc(c.placeholderColor || "#61121E")}" />
                </div>
                <div class="admin-field admin-field--full">
                  <label class="admin-label">Tasting Notes</label>
                  <input name="description" class="admin-input" value="${esc(c.description || "")}" />
                </div>
              </div>
              <div class="admin-inline-actions">
                <button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Drink</button>
              </div>
            </form>
          ` : ""}
        `;
      })
      .join("");

    const offerRows = offers
      .map((o, idx) => {
        const isEditing = state.editingOfferIndex === idx;
        return `
          <div class="admin-item-row">
            <div class="admin-item-main">
              <div class="admin-thumb-swatch" style="background-color:${esc(o.themeColor || "#6B0F1A")};">
                ${o.image ? `<img src="${esc(o.image)}" alt="" />` : esc(o.savingMain || "%")}
              </div>
              <div>
                <div class="admin-item-title">${esc(o.title)}</div>
                <div class="admin-item-meta">${esc(o.days)} · ${esc(o.savingTop)} ${esc(o.savingMain)} ${esc(o.savingBottom)}</div>
              </div>
            </div>
            <div class="admin-item-actions">
              <button type="button" class="admin-btn admin-btn-secondary admin-btn-sm" data-of-edit="${idx}">${isEditing ? "Close" : "Edit"}</button>
              <button type="button" class="admin-btn admin-btn-danger admin-btn-sm" data-of-del="${idx}">Delete</button>
            </div>
          </div>
          ${isEditing ? `
            <form class="admin-inline-editor" data-of-form="${idx}">
              <div class="admin-form-grid-3">
                <div class="admin-field">
                  <label class="admin-label">Kicker (Script Line)</label>
                  <input name="kicker" class="admin-input" value="${esc(o.kicker || "")}" />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Title Line 1</label>
                  <input name="titleTop" class="admin-input" value="${esc(o.titleTop || "")}" required />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Title Highlight</label>
                  <input name="titleHighlight" class="admin-input" value="${esc(o.titleHighlight || "")}" />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Valid Days</label>
                  <input name="days" class="admin-input" value="${esc(o.days || "")}" />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Stamp Saving (e.g. 25% OFF)</label>
                  <input name="savingMain" class="admin-input" value="${esc(o.savingMain || "")}" />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Price Note</label>
                  <input name="priceNote" class="admin-input" value="${esc(o.priceNote || "")}" />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Dish Photo URL</label>
                  <input name="image" class="admin-input" value="${esc(o.image || "")}" />
                </div>
                <div class="admin-field">
                  <label class="admin-label">Card Theme Color</label>
                  <input name="themeColor" type="color" class="admin-color-swatch" value="${esc(o.themeColor || "#6B0F1A")}" />
                </div>
                <div class="admin-field admin-field--full">
                  <label class="admin-label">Offer Description</label>
                  <input name="description" class="admin-input" value="${esc(o.description || "")}" />
                </div>
              </div>
              <div class="admin-inline-actions">
                <button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Offer</button>
              </div>
            </form>
          ` : ""}
        `;
      })
      .join("");

    contentEl.innerHTML = `
      <div class="admin-page-head">
        <div>
          <h1 class="admin-page-title">Cocktails &amp; Promo Offers</h1>
          <p class="admin-page-desc">Manage the horizontal drink reel cards and rounded promotional slider offers.</p>
        </div>
        <div class="admin-page-actions">
          <div class="admin-segmented">
            <button type="button" class="admin-seg-btn${state.drinksSubTab === "cocktails" ? " is-active" : ""}" data-dk-sub="cocktails">Cocktails (${cocktails.length})</button>
            <button type="button" class="admin-seg-btn${state.drinksSubTab === "offers" ? " is-active" : ""}" data-dk-sub="offers">Offers (${offers.length})</button>
          </div>
          <button type="button" id="btn-add-drink-offer" class="admin-btn admin-btn-primary">
            ${state.drinksSubTab === "cocktails" ? "+ Add Drink" : "+ Add Offer"}
          </button>
        </div>
      </div>

      ${state.drinksSubTab === "cocktails" ? `
        <form id="form-reel-copy" class="admin-panel">
          <div class="admin-panel-head">
            <h2 class="admin-panel-title">Cocktail Reel Headline &amp; Ribbon</h2>
          </div>
          <div class="admin-panel-body">
            <div class="admin-form-grid">
              <div class="admin-field">
                <label class="admin-label">Typing First Words (comma separated)</label>
                <input name="typingWords" class="admin-input" value="${esc((reel.typingWords || []).join(", "))}" />
              </div>
              <div class="admin-field">
                <label class="admin-label">Static Headline Ending</label>
                <input name="headlineSuffix" class="admin-input" value="${esc(reel.headlineSuffix || "")}" />
              </div>
              <div class="admin-field admin-field--full">
                <label class="admin-label">Wavy Ribbon Items (comma separated)</label>
                <input name="ribbonItems" class="admin-input" value="${esc((reel.ribbonItems || []).join(", "))}" />
              </div>
            </div>
            <div class="admin-inline-actions">
              <button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Reel Settings</button>
            </div>
          </div>
        </form>

        <div class="admin-panel">
          <div class="admin-panel-head"><h2 class="admin-panel-title">Drink Cards</h2></div>
          <div class="admin-item-list">${cocktailRows}</div>
        </div>
      ` : `
        <div class="admin-panel">
          <div class="admin-panel-head"><h2 class="admin-panel-title">Promo Slider Slides</h2></div>
          <div class="admin-item-list">${offerRows}</div>
        </div>
      `}
    `;

    contentEl.querySelectorAll("[data-dk-sub]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.drinksSubTab = btn.dataset.dkSub;
        renderDrinksAndOffers();
      });
    });

    document.getElementById("btn-add-drink-offer").addEventListener("click", () => {
      if (state.drinksSubTab === "cocktails") {
        cocktails.push({
          id: `ck-${Date.now()}`,
          number: String(cocktails.length + 1).padStart(2, "0"),
          name: "New Signature Pour",
          tag: "Zero-Proof",
          spirit: "Botanical",
          price: 295,
          description: "Bright house cooler shaken fresh to order.",
          placeholderColor: "#61121E",
          image: ""
        });
        state.editingCocktailIndex = cocktails.length - 1;
      } else {
        offers.push({
          id: `offer-${Date.now()}`,
          kicker: "House Special",
          eyebrow: "LIMITED OFFER",
          days: "Mon – Thu",
          title: "NEW SPECIAL OFFER",
          titleTop: "NEW SPECIAL",
          titleHighlight: "OFFER",
          highlight: "SAVE 20%",
          savingTop: "SAVE",
          savingMain: "20%",
          savingBottom: "ON BILL",
          description: "Curated dining offer available for dine-in guests.",
          priceNote: "Starting ₹799",
          ctaLabel: "Book this offer",
          ctaHref: "#booking",
          dishName: "Chef Platter",
          dishColor: "#8C2D19",
          themeColor: "#6B0F1A",
          image: ""
        });
        state.editingOfferIndex = offers.length - 1;
      }
      saveOverrides(true);
      renderDrinksAndOffers();
    });

    const reelForm = document.getElementById("form-reel-copy");
    if (reelForm) {
      reelForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(reelForm);
        reel.typingWords = String(fd.get("typingWords") || "").split(",").map((s) => s.trim()).filter(Boolean);
        reel.headlineSuffix = String(fd.get("headlineSuffix") || "").trim();
        reel.ribbonItems = String(fd.get("ribbonItems") || "").split(",").map((s) => s.trim()).filter(Boolean);
        saveOverrides(false);
      });
    }

    contentEl.querySelectorAll("[data-ck-edit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.ckEdit);
        state.editingCocktailIndex = state.editingCocktailIndex === idx ? -1 : idx;
        renderDrinksAndOffers();
      });
    });

    contentEl.querySelectorAll("[data-ck-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        cocktails.splice(Number(btn.dataset.ckDel), 1);
        cocktails.forEach((c, i) => { c.number = String(i + 1).padStart(2, "0"); });
        state.editingCocktailIndex = -1;
        saveOverrides(false);
        renderDrinksAndOffers();
      });
    });

    contentEl.querySelectorAll("[data-ck-form]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const idx = Number(form.dataset.ckForm);
        const c = cocktails[idx];
        if (!c) return;
        const fd = new FormData(form);
        c.name = String(fd.get("name") || "").trim();
        c.tag = String(fd.get("tag") || "").trim();
        c.price = Math.max(0, parseNum(fd.get("price"), 0));
        c.spirit = String(fd.get("spirit") || "").trim();
        c.image = String(fd.get("image") || "").trim();
        c.placeholderColor = String(fd.get("placeholderColor") || "#61121E");
        c.description = String(fd.get("description") || "").trim();
        state.editingCocktailIndex = -1;
        saveOverrides(false);
        renderDrinksAndOffers();
      });
    });

    contentEl.querySelectorAll("[data-of-edit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.ofEdit);
        state.editingOfferIndex = state.editingOfferIndex === idx ? -1 : idx;
        renderDrinksAndOffers();
      });
    });

    contentEl.querySelectorAll("[data-of-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        offers.splice(Number(btn.dataset.ofDel), 1);
        state.editingOfferIndex = -1;
        saveOverrides(false);
        renderDrinksAndOffers();
      });
    });

    contentEl.querySelectorAll("[data-of-form]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const idx = Number(form.dataset.ofForm);
        const o = offers[idx];
        const fd = new FormData(form);
        o.kicker = String(fd.get("kicker") || "").trim();
        o.titleTop = String(fd.get("titleTop") || "").trim();
        o.titleHighlight = String(fd.get("titleHighlight") || "").trim();
        o.title = `${o.titleTop} ${o.titleHighlight}`.trim();
        o.days = String(fd.get("days") || "").trim();
        o.savingMain = String(fd.get("savingMain") || "").trim();
        o.priceNote = String(fd.get("priceNote") || "").trim();
        o.image = String(fd.get("image") || "").trim();
        o.themeColor = String(fd.get("themeColor") || "#6B0F1A");
        o.description = String(fd.get("description") || "").trim();
        state.editingOfferIndex = -1;
        saveOverrides(false);
        renderDrinksAndOffers();
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. 3D Menu Book View
     ------------------------------------------------------------------------ */
  function renderMenuBook() {
    const mb = state.data.menuBook || { chapters: [] };
    const chapters = mb.chapters || [];
    if (state.activeChapterIndex >= chapters.length) state.activeChapterIndex = 0;
    const ch = chapters[state.activeChapterIndex];

    const dishRows = ch
      ? (ch.items || [])
          .map((item, idx) => {
            const isEditing = state.editingChapterDishIndex === idx;
            return `
              <div class="admin-item-row">
                <div class="admin-item-main">
                  <div>
                    <div class="admin-item-title">${esc(item.name)}</div>
                    <div class="admin-item-meta">
                      <span class="status-text ${item.diet === "veg" ? "status-veg" : "status-non-veg"}">${item.diet === "veg" ? "Veg" : "Non-Veg"}</span> ·
                      <span class="mono">${formatRupees(item.price)}</span> ·
                      ${esc(item.desc)}
                    </div>
                  </div>
                </div>
                <div class="admin-item-actions">
                  <button type="button" class="admin-btn admin-btn-secondary admin-btn-sm" data-mb-edit="${idx}">${isEditing ? "Close" : "Edit"}</button>
                  <button type="button" class="admin-btn admin-btn-danger admin-btn-sm" data-mb-del="${idx}">Delete</button>
                </div>
              </div>
              ${isEditing ? `
                <form class="admin-inline-editor" data-mb-form="${idx}">
                  <div class="admin-form-grid-3">
                    <div class="admin-field">
                      <label class="admin-label">Dish Name</label>
                      <input name="name" class="admin-input" value="${esc(item.name)}" required />
                    </div>
                    <div class="admin-field">
                      <label class="admin-label">Diet</label>
                      <select name="diet" class="admin-select">
                        <option value="veg"${item.diet === "veg" ? " selected" : ""}>Veg</option>
                        <option value="non-veg"${item.diet !== "veg" ? " selected" : ""}>Non-Veg</option>
                      </select>
                    </div>
                    <div class="admin-field">
                      <label class="admin-label">Price (₹)</label>
                      <input name="price" type="number" class="admin-input tabular-nums" value="${Number(item.price) || 0}" required />
                    </div>
                    <div class="admin-field admin-field--full">
                      <label class="admin-label">Description</label>
                      <input name="desc" class="admin-input" value="${esc(item.desc || "")}" />
                    </div>
                  </div>
                  <div class="admin-inline-actions">
                    <button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Dish</button>
                  </div>
                </form>
              ` : ""}
            `;
          })
          .join("")
      : "";

    contentEl.innerHTML = `
      <div class="admin-page-head">
        <div>
          <h1 class="admin-page-title">3D Menu Book Manager</h1>
          <p class="admin-page-desc">Edit book cover details, switch chapters, and add/edit/remove menu items and ₹ prices.</p>
        </div>
        <div class="admin-page-actions">
          <button type="button" id="btn-add-chapter" class="admin-btn admin-btn-secondary">+ Add Chapter</button>
          ${ch ? `<button type="button" id="btn-add-chapter-dish" class="admin-btn admin-btn-primary">+ Add Dish to ${esc(ch.chipLabel)}</button>` : ""}
        </div>
      </div>

      <div class="admin-panel">
        <div class="admin-panel-head">
          <div class="admin-segmented">
            ${chapters
              .map((c, idx) => `<button type="button" class="admin-seg-btn${state.activeChapterIndex === idx ? " is-active" : ""}" data-ch-idx="${idx}">${esc(c.chipLabel || c.title)} (${(c.items || []).length})</button>`)
              .join("")}
          </div>
        </div>
        ${ch ? `
          <form id="form-chapter-meta" class="admin-panel-body" style="border-bottom:1px solid var(--ad-border);">
            <div class="admin-form-grid-3">
              <div class="admin-field">
                <label class="admin-label">Chip Label</label>
                <input name="chipLabel" class="admin-input" value="${esc(ch.chipLabel || "")}" />
              </div>
              <div class="admin-field">
                <label class="admin-label">Chapter Title</label>
                <input name="title" class="admin-input" value="${esc(ch.title || "")}" />
              </div>
              <div class="admin-field">
                <label class="admin-label">Left Photo URL</label>
                <input name="image" class="admin-input" value="${esc(ch.image || "")}" placeholder="assets/img/..." />
              </div>
              <div class="admin-field admin-field--full">
                <label class="admin-label">Subtitle</label>
                <input name="subtitle" class="admin-input" value="${esc(ch.subtitle || "")}" />
              </div>
            </div>
            <div class="admin-inline-actions" style="justify-content:space-between;">
              ${chapters.length > 1 ? `<button type="button" id="btn-del-chapter" class="admin-btn admin-btn-danger admin-btn-sm">Delete This Chapter</button>` : `<span></span>`}
              <button type="submit" class="admin-btn admin-btn-secondary admin-btn-sm">Save Chapter Info</button>
            </div>
          </form>
          <div class="admin-item-list">
            ${dishRows || `<div class="admin-empty"><h4>No items in this chapter</h4></div>`}
          </div>
        ` : `<div class="admin-empty"><h4>No chapters</h4></div>`}
      </div>
    `;

    contentEl.querySelectorAll("[data-ch-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeChapterIndex = Number(btn.dataset.chIdx);
        state.editingChapterDishIndex = -1;
        renderMenuBook();
      });
    });

    document.getElementById("btn-add-chapter").addEventListener("click", () => {
      chapters.push({
        id: `chap-${Date.now()}`,
        chipLabel: "SPECIALS",
        chapterLabel: `CHAPTER ${chapters.length + 1}`,
        title: "CHEF'S SPECIALS",
        stampText: "NEW",
        subtitle: "Seasonal dishes freshly added to the menu book",
        leftCaption: "Fresh seasonal additions crafted daily.",
        imageLabel: "Seasonal Specials",
        imageColor: "#660718",
        image: "",
        items: [
          { name: "Chef's Signature Plate", desc: "Seasonal tasting specialty", diet: "veg", price: 390 }
        ]
      });
      state.activeChapterIndex = chapters.length - 1;
      state.editingChapterDishIndex = -1;
      saveOverrides(true);
      renderMenuBook();
    });

    const addDishBtn = document.getElementById("btn-add-chapter-dish");
    if (addDishBtn && ch) {
      addDishBtn.addEventListener("click", () => {
        if (!Array.isArray(ch.items)) ch.items = [];
        ch.items.unshift({ name: "New Menu Dish", desc: "Freshly prepared to order", diet: "veg", price: 320 });
        state.editingChapterDishIndex = 0;
        saveOverrides(true);
        renderMenuBook();
      });
    }

    const chForm = document.getElementById("form-chapter-meta");
    if (chForm && ch) {
      chForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(chForm);
        ch.chipLabel = String(fd.get("chipLabel") || "").trim();
        ch.title = String(fd.get("title") || "").trim();
        ch.image = String(fd.get("image") || "").trim();
        ch.subtitle = String(fd.get("subtitle") || "").trim();
        saveOverrides(false);
        renderMenuBook();
      });
    }

    const delChapBtn = document.getElementById("btn-del-chapter");
    if (delChapBtn && chapters.length > 1) {
      delChapBtn.addEventListener("click", () => {
        chapters.splice(state.activeChapterIndex, 1);
        state.activeChapterIndex = Math.max(0, state.activeChapterIndex - 1);
        state.editingChapterDishIndex = -1;
        saveOverrides(false);
        renderAll();
      });
    }

    contentEl.querySelectorAll("[data-mb-edit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.mbEdit);
        state.editingChapterDishIndex = state.editingChapterDishIndex === idx ? -1 : idx;
        renderMenuBook();
      });
    });

    contentEl.querySelectorAll("[data-mb-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ch.items.splice(Number(btn.dataset.mbDel), 1);
        state.editingChapterDishIndex = -1;
        saveOverrides(false);
        renderMenuBook();
      });
    });

    contentEl.querySelectorAll("[data-mb-form]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const idx = Number(form.dataset.mbForm);
        const item = ch.items[idx];
        if (!item) return;
        const fd = new FormData(form);
        item.name = String(fd.get("name") || "").trim();
        item.diet = String(fd.get("diet") || "veg");
        item.price = Math.max(0, parseNum(fd.get("price"), 0));
        item.desc = String(fd.get("desc") || "").trim();
        state.editingChapterDishIndex = -1;
        saveOverrides(false);
        renderMenuBook();
      });
    });
  }

  /* ------------------------------------------------------------------------
     10. Booking Rules, Sections & Publish Backup View
     ------------------------------------------------------------------------ */
  function renderBookingConfig() {
    const bk = state.data.booking || { timeSlots: [], zones: [] };
    const slots = bk.timeSlots || [];
    const zones = bk.zones || [];
    const sections = state.data.sections || [];

    const slotRows = slots
      .map(
        (s, idx) => `
          <tr>
            <td><input class="admin-input" data-slot-label="${idx}" value="${esc(s.label)}" /></td>
            <td><input type="number" step="0.25" min="0" max="24" class="admin-input tabular-nums" data-slot-h="${idx}" value="${parseNum(s.hour24, 19)}" /></td>
            <td>
              <select class="admin-select" data-slot-session="${idx}">
                <option value="Lunch"${s.session === "Lunch" ? " selected" : ""}>Lunch</option>
                <option value="Dinner"${s.session !== "Lunch" ? " selected" : ""}>Dinner</option>
              </select>
            </td>
            <td><button type="button" class="admin-btn admin-btn-danger admin-btn-sm" data-slot-del="${idx}">Remove</button></td>
          </tr>
        `
      )
      .join("");

    const zoneRows = zones
      .map(
        (z, idx) => `
          <div class="admin-item-row">
            <div class="admin-item-main">
              <div class="admin-thumb-swatch" style="background-color:${esc(z.placeholderColor || "#660718")};">
                ${z.image ? `<img src="${esc(z.image)}" alt="" />` : esc(z.name.slice(0, 2).toUpperCase())}
              </div>
              <div style="flex:1;display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;">
                <input class="admin-input" data-zone-name="${idx}" value="${esc(z.name)}" placeholder="Zone Name" />
                <input class="admin-input" data-zone-cap="${idx}" value="${esc(z.caption)}" placeholder="Caption" />
                <input class="admin-input" data-zone-img="${idx}" value="${esc(z.image || "")}" placeholder="Photo URL" />
              </div>
            </div>
            <button type="button" class="admin-btn admin-btn-danger admin-btn-sm" data-zone-del="${idx}">Remove</button>
          </div>
        `
      )
      .join("");

    const secRows = sections
      .map(
        (sec, idx) => `
          <tr>
            <td class="mono">${esc(sec.number)}</td>
            <td><input class="admin-input" data-sec-title="${idx}" value="${esc(sec.title)}" /></td>
            <td>
              <label class="admin-check-label">
                <input type="checkbox" data-sec-visible="${idx}"${!sec.hidden ? " checked" : ""} />
                <span>Visible on Website</span>
              </label>
            </td>
          </tr>
        `
      )
      .join("");

    contentEl.innerHTML = `
      <div class="admin-page-head">
        <div>
          <h1 class="admin-page-title">Booking Rules, Sections &amp; Publish</h1>
          <p class="admin-page-desc">Configure seating time slots, zones, section visibility, and export files for Netlify / GitHub.</p>
        </div>
        <div class="admin-page-actions">
          <button type="button" id="btn-save-bk-cfg" class="admin-btn admin-btn-primary">Save All Settings</button>
        </div>
      </div>

      <div class="admin-panel">
        <div class="admin-panel-head">
          <div>
            <h2 class="admin-panel-title">Publish to Netlify / Backup Data</h2>
            <p class="admin-panel-sub">Browser saves apply immediately locally. Download js/data.js to publish changes permanently on Netlify &amp; GitHub.</p>
          </div>
        </div>
        <div class="admin-panel-body">
          <div style="display:flex;flex-wrap:wrap;gap:10px;">
            <button type="button" id="btn-pub-download-js" class="admin-btn admin-btn-primary">Download updated js/data.js</button>
            <button type="button" id="btn-pub-export-json" class="admin-btn admin-btn-secondary">Export JSON Backup</button>
            <button type="button" id="btn-pub-import-json" class="admin-btn admin-btn-secondary">Import JSON Backup</button>
            <button type="button" id="btn-pub-reset" class="admin-btn admin-btn-danger">Reset to Default Data</button>
          </div>
        </div>
      </div>

      <div class="admin-panel">
        <div class="admin-panel-head">
          <h2 class="admin-panel-title">Booking Time Slots &amp; Limits</h2>
          <button type="button" id="btn-add-slot" class="admin-btn admin-btn-secondary admin-btn-sm">+ Add Slot</button>
        </div>
        <div class="admin-panel-body" style="border-bottom:1px solid var(--ad-border);">
          <div class="admin-form-grid-3">
            <div class="admin-field">
              <label class="admin-label">Days Shown Ahead</label>
              <input id="bk-days-ahead" type="number" min="3" max="10" class="admin-input tabular-nums" value="${Number(bk.daysAhead) || 7}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Max Guests Per Table</label>
              <input id="bk-max-guests" type="number" min="2" max="50" class="admin-input tabular-nums" value="${Number(bk.maxGuests) || 20}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Cover Image URL</label>
              <input id="bk-cover-img" class="admin-input" value="${esc(bk.coverImage || "")}" placeholder="assets/img/..." />
            </div>
          </div>
        </div>
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead><tr><th>Label</th><th>Hour (24h)</th><th>Session</th><th>Action</th></tr></thead>
            <tbody>${slotRows}</tbody>
          </table>
        </div>
      </div>

      <div class="admin-panel">
        <div class="admin-panel-head">
          <h2 class="admin-panel-title">Seating Zones</h2>
          <button type="button" id="btn-add-zone" class="admin-btn admin-btn-secondary admin-btn-sm">+ Add Zone</button>
        </div>
        <div class="admin-item-list">${zoneRows}</div>
      </div>

      <div class="admin-panel">
        <div class="admin-panel-head"><h2 class="admin-panel-title">Website Section Visibility</h2></div>
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead><tr><th>No.</th><th>Section Name</th><th>Status</th></tr></thead>
            <tbody>${secRows}</tbody>
          </table>
        </div>
      </div>
    `;

    function collectAndSaveBookingCfg() {
      bk.daysAhead = Math.max(3, Math.min(10, Number(document.getElementById("bk-days-ahead").value) || 7));
      bk.maxGuests = Math.max(2, Math.min(50, Number(document.getElementById("bk-max-guests").value) || 20));
      bk.coverImage = document.getElementById("bk-cover-img").value.trim();

      slots.forEach((s, idx) => {
        const lEl = contentEl.querySelector(`[data-slot-label="${idx}"]`);
        const hEl = contentEl.querySelector(`[data-slot-h="${idx}"]`);
        const sesEl = contentEl.querySelector(`[data-slot-session="${idx}"]`);
        if (lEl) s.label = lEl.value.trim();
        if (hEl) s.hour24 = parseNum(hEl.value, 19);
        if (sesEl) s.session = sesEl.value;
      });

      zones.forEach((z, idx) => {
        const nEl = contentEl.querySelector(`[data-zone-name="${idx}"]`);
        const cEl = contentEl.querySelector(`[data-zone-cap="${idx}"]`);
        const iEl = contentEl.querySelector(`[data-zone-img="${idx}"]`);
        if (nEl) z.name = nEl.value.trim();
        if (cEl) z.caption = cEl.value.trim();
        if (iEl) z.image = iEl.value.trim();
      });

      sections.forEach((sec, idx) => {
        const tEl = contentEl.querySelector(`[data-sec-title="${idx}"]`);
        const vEl = contentEl.querySelector(`[data-sec-visible="${idx}"]`);
        if (tEl) sec.title = tEl.value.trim();
        if (vEl) sec.hidden = !vEl.checked;
      });

      saveOverrides(false);
    }

    document.getElementById("btn-save-bk-cfg").addEventListener("click", collectAndSaveBookingCfg);
    document.getElementById("btn-pub-download-js").addEventListener("click", downloadDataJs);
    document.getElementById("btn-pub-export-json").addEventListener("click", () => {
      downloadFile("nacl-site-backup.json", JSON.stringify(state.data, null, 2), "application/json");
      showToast("Exported nacl-site-backup.json");
    });

    document.getElementById("btn-pub-import-json").addEventListener("click", () => {
      if (importFileInput) importFileInput.click();
    });

    document.getElementById("btn-pub-reset").addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      state.data = clone(window.NACL_DEFAULT_DATA || window.NACL_DATA);
      window.NACL_DATA = clone(state.data);
      state.dirty = false;
      if (syncNoteEl) {
        syncNoteEl.textContent = "Synced live";
        syncNoteEl.classList.remove("is-dirty");
      }
      notifyLiveTabs("cms-updated");
      renderAll();
      showToast("Reset to default js/data.js values.");
    });

    document.getElementById("btn-add-slot").addEventListener("click", () => {
      slots.push({ label: "10:30 PM", hour24: 22.5, session: "Dinner" });
      saveOverrides(true);
      renderBookingConfig();
    });

    contentEl.querySelectorAll("[data-slot-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        slots.splice(Number(btn.dataset.slotDel), 1);
        saveOverrides(false);
        renderBookingConfig();
      });
    });

    document.getElementById("btn-add-zone").addEventListener("click", () => {
      zones.push({
        id: `zone-${Date.now()}`,
        name: "Private Dining Alcove",
        caption: "Quiet seating for family dinners",
        placeholderColor: "#660718",
        image: ""
      });
      saveOverrides(true);
      renderBookingConfig();
    });

    contentEl.querySelectorAll("[data-zone-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        zones.splice(Number(btn.dataset.zoneDel), 1);
        saveOverrides(false);
        renderBookingConfig();
      });
    });
  }

  /* ------------------------------------------------------------------------
     Router & Global Listeners
     ------------------------------------------------------------------------ */
  function renderView() {
    switch (state.activeSection) {
      case "bookings":
        renderBookings();
        break;
      case "restaurant":
        renderRestaurant();
        break;
      case "hero":
        renderHeroDishes();
        break;
      case "preorder":
        renderPreOrder();
        break;
      case "kitchen":
        renderKitchen();
        break;
      case "visuals":
        renderVisuals();
        break;
      case "drinks-offers":
        renderDrinksAndOffers();
        break;
      case "menubook":
        renderMenuBook();
        break;
      case "booking-config":
        renderBookingConfig();
        break;
      default:
        renderOverview();
    }
  }

  function renderAll() {
    renderNav();
    renderView();
  }

  if (mobileMenuBtn) mobileMenuBtn.addEventListener("click", toggleMobileDrawer);
  if (backdropEl) backdropEl.addEventListener("click", closeMobileDrawer);

  if (contentEl) {
    // Graceful fallback when an admin thumbnail image URL is broken
    contentEl.addEventListener(
      "error",
      (ev) => {
        const target = ev.target;
        if (target && target.tagName === "IMG" && target.closest(".admin-thumb-swatch")) {
          target.remove();
        }
      },
      true
    );

    // Track unsaved edits when admin modifies any CMS form input
    const trackDirty = (ev) => {
      const t = ev.target;
      if (!t || t.id === "bk-search" || t.id === "po-search" || t.classList.contains("booking-status-select")) return;
      if (t.matches("input, textarea, select")) markDirty();
    };
    contentEl.addEventListener("input", trackDirty);
    contentEl.addEventListener("change", trackDirty);
  }

  if (topSaveBtn) {
    topSaveBtn.addEventListener("click", () => {
      if (state.activeSection === "restaurant") {
        const btn = document.getElementById("btn-save-restaurant");
        if (btn) { btn.click(); return; }
      }
      if (state.activeSection === "booking-config") {
        const btn = document.getElementById("btn-save-bk-cfg");
        if (btn) { btn.click(); return; }
      }
      const openInlineForm = contentEl && contentEl.querySelector(".admin-inline-editor, #form-kitchen-stage, #form-fire-steam, #form-reel-copy, #form-chapter-meta");
      if (openInlineForm) {
        if (typeof openInlineForm.requestSubmit === "function") {
          openInlineForm.requestSubmit();
        } else {
          const submitBtn = openInlineForm.querySelector("button[type='submit']");
          if (submitBtn) submitBtn.click();
        }
        return;
      }
      saveOverrides(false);
    });
  }
  if (sidebarExportJsBtn) sidebarExportJsBtn.addEventListener("click", downloadDataJs);

  if (importFileInput) {
    importFileInput.addEventListener("change", () => {
      const file = importFileInput.files && importFileInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || "{}"));
          if (parsed && typeof parsed === "object" && parsed.restaurant) {
            state.data = parsed;
            saveOverrides(false);
            renderAll();
            showToast("JSON backup imported and applied.");
          } else {
            showToast("Invalid NaCl backup JSON.");
          }
        } catch (_) {
          showToast("Could not parse JSON file.");
        }
      };
      reader.readAsText(file);
      importFileInput.value = "";
    });
  }

  // Live listen for bookings submitted on / in another tab
  window.addEventListener("storage", (ev) => {
    if (ev.key === BOOKINGS_KEY || ev.key === LAST_BOOKING_KEY) {
      state.bookings = readBookings();
      renderNav();
      if (state.activeSection === "overview" || state.activeSection === "bookings") {
        renderView();
      }
    }
  });
  if (typeof BroadcastChannel !== "undefined") {
    try {
      const syncCh = new BroadcastChannel("nacl_admin_sync");
      syncCh.addEventListener("message", (ev) => {
        if (ev.data && ev.data.type === "booking-added") {
          state.bookings = readBookings();
          renderNav();
          if (state.activeSection === "overview" || state.activeSection === "bookings") {
            renderView();
          }
          showToast("New table request received!");
        }
      });
    } catch (_) {
      // Ignore
    }
  }

  renderAll();
})();
