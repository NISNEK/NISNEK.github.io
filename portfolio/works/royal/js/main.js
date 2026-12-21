/* =========================================================
   THE ROYAL — main.js
   共通処理・各セクションの描画・モーダル・フォーム
   ========================================================= */
(function () {
  "use strict";
  var D = window.ROYAL;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- localStorage（失敗しても動くように） ---------- */
  var store = {
    get: function (k, def) {
      try { var v = window.localStorage.getItem("royal." + k); return v ? JSON.parse(v) : def; }
      catch (e) { return def; }
    },
    set: function (k, v) {
      try { window.localStorage.setItem("royal." + k, JSON.stringify(v)); return true; }
      catch (e) { return false; }
    },
    remove: function (k) { try { window.localStorage.removeItem("royal." + k); } catch (e) { /* noop */ } }
  };

  /* ---------- utils ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function yen(n) { return "¥" + Math.round(n).toLocaleString("ja-JP"); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function toISO(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parseISO(s) { if (!s) return null; var p = s.split("-"); var d = new Date(+p[0], +p[1] - 1, +p[2]); return isNaN(d) ? null : d; }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function today() { var t = new Date(); t.setHours(0, 0, 0, 0); return t; }
  function nightsBetween(a, b) { return Math.round((parseISO(b) - parseISO(a)) / 86400000); }
  function fmtDate(s) {
    var d = parseISO(s); if (!d) return "-";
    return d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日（" + "日月火水木金土"[d.getDay()] + "）";
  }
  function hotelById(id) { return D.hotels.filter(function (h) { return h.id === id; })[0]; }
  function roomById(id) { return D.rooms.filter(function (r) { return r.id === id; })[0]; }
  function planById(id) { return D.plans.filter(function (p) { return p.id === id; })[0]; }
  function planForHotel(p, hid) { return p.hotels === "all" || p.hotels.indexOf(hid) > -1; }

  /* 料金計算（予約でも共通利用） */
  function calcPrice(room, plan, nights, adults, children, rooms) {
    var roomTotal = room.price * nights * rooms;
    var mealTotal = plan.addPerPerson * nights * (adults + children * 0.5);
    var sub = roomTotal + mealTotal;
    var total = Math.round(sub * plan.discount / 100) * 100;
    return { roomTotal: roomTotal, mealTotal: mealTotal, subtotal: sub, discount: sub - total, total: total };
  }

  /* ---------- Toast ---------- */
  var toastTimer;
  function toast(msg, type) {
    var t = $("#toast");
    t.textContent = msg;
    t.className = "toast is-show" + (type === "error" ? " error" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.className = "toast" + (type === "error" ? " error" : ""); }, 3200);
  }

  /* ---------- Modal ---------- */
  var modal = $("#modal"), modalBody = $("#modalBody"), modalPanel = $(".modal-panel", modal), lastFocus = null, onModalClose = null;
  function openModal(html, opts) {
    opts = opts || {};
    lastFocus = document.activeElement;
    modalBody.innerHTML = html;
    modalPanel.className = "modal-panel" + (opts.size ? " " + opts.size : "");
    modal.hidden = false;
    document.body.classList.add("is-locked");
    modalPanel.scrollTop = 0;
    onModalClose = opts.onClose || null;
    setTimeout(function () { modalPanel.focus(); }, 30);
  }
  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    modalBody.innerHTML = "";
    document.body.classList.remove("is-locked");
    if (onModalClose) { var f = onModalClose; onModalClose = null; f(); }
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  modal.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) closeModal(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeModal(); closeDrawer(); closeGuestPanel(); }
    if (e.key === "Tab" && !modal.hidden) { // フォーカストラップ
      var f = $$("button, a[href], input, select, textarea, [tabindex]:not([tabindex='-1'])", modal).filter(function (el) { return !el.disabled && el.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- 検索条件（予約と共有） ---------- */
  function defaultSearch() {
    var t = today();
    return { hotel: "", checkin: toISO(addDays(t, 14)), checkout: toISO(addDays(t, 15)), adults: 2, children: 0, rooms: 1 };
  }
  var search = store.get("search", null) || defaultSearch();
  (function sanitize() {
    var t = today(), ci = parseISO(search.checkin), co = parseISO(search.checkout);
    if (!ci || ci < t) { ci = addDays(t, 14); search.checkin = toISO(ci); }
    if (!co || co <= ci) search.checkout = toISO(addDays(ci, 1));
    ["adults", "children", "rooms"].forEach(function (k) { search[k] = Math.max(k === "children" ? 0 : 1, parseInt(search[k], 10) || 0); });
  })();
  function saveSearch() { store.set("search", search); }

  /* ---------- Header / drawer / scroll ---------- */
  var header = $("#siteHeader"), toTop = $("#toTop"), mobileCta = $("#mobileCta");
  function onScroll() {
    var y = window.pageYOffset;
    header.classList.toggle("is-scrolled", y > 40);
    toTop.classList.toggle("is-show", y > 700);
    mobileCta.classList.toggle("is-show", y > 400);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  var drawer = $("#drawer"), menuToggle = $("#menuToggle");
  function closeDrawer() {
    drawer.classList.remove("is-open"); drawer.setAttribute("aria-hidden", "true");
    menuToggle.setAttribute("aria-expanded", "false"); menuToggle.setAttribute("aria-label", "メニューを開く");
    if (modal.hidden) document.body.classList.remove("is-locked");
  }
  menuToggle.addEventListener("click", function () {
    var open = !drawer.classList.contains("is-open");
    drawer.classList.toggle("is-open", open); drawer.setAttribute("aria-hidden", String(!open));
    menuToggle.setAttribute("aria-expanded", String(open)); menuToggle.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
    document.body.classList.toggle("is-locked", open);
  });
  drawer.addEventListener("click", function (e) { if (e.target.closest("a")) closeDrawer(); });

  // スクロールスパイ
  var navLinks = $$(".global-nav a");
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          navLinks.forEach(function (a) { a.classList.toggle("is-current", a.getAttribute("href") === "#" + en.target.id); });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main section[id]").forEach(function (s) { spy.observe(s); });
  }

  // スクロールアニメーション
  var revealObs = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-visible"); revealObs.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }) : null;
  function observeReveal(root) {
    $$(".reveal:not(.is-visible)", root).forEach(function (el, i) {
      if (!revealObs) { el.classList.add("is-visible"); return; }
      el.style.transitionDelay = (i % 3) * 0.12 + "s";
      revealObs.observe(el);
    });
  }

  /* ---------- Hero ---------- */
  function initHero() {
    $("#heroCopy").innerHTML = D.brand.catchCopy;
    var wrap = $("#heroSlides"), dots = $("#heroDots"), idx = 0, timer;
    D.heroSlides.forEach(function (s, i) {
      var el = document.createElement("div");
      el.className = "hero-slide" + (i === 0 ? " is-active" : "");
      el.style.backgroundImage = "url('" + s.img + "')";
      wrap.appendChild(el);
      var b = document.createElement("button");
      b.type = "button"; b.className = "hero-dot" + (i === 0 ? " is-active" : "");
      b.setAttribute("role", "tab"); b.setAttribute("aria-label", (i + 1) + "枚目：" + s.caption);
      b.addEventListener("click", function () { go(i); restart(); });
      dots.appendChild(b);
    });
    var slides = $$(".hero-slide", wrap), dotEls = $$(".hero-dot", dots);
    function go(n) {
      slides[idx].classList.remove("is-active"); dotEls[idx].classList.remove("is-active");
      idx = (n + slides.length) % slides.length;
      slides[idx].classList.add("is-active"); dotEls[idx].classList.add("is-active");
    }
    function restart() { clearInterval(timer); timer = setInterval(function () { go(idx + 1); }, 6500); }
    restart();
  }

  /* ---------- Search bar ---------- */
  function hotelOptions(includeAll, allLabel) {
    return (includeAll ? '<option value="">' + (allLabel || "すべてのホテル") + "</option>" : "") +
      D.hotels.map(function (h) { return '<option value="' + h.id + '">' + esc(h.name) + "</option>"; }).join("");
  }
  var guestPanel = $("#guestPanel"), guestTrigger = $("#guestTrigger");
  function guestLabel(s) { return "大人" + s.adults + "名" + (s.children ? "・子ども" + s.children + "名" : "") + " / " + s.rooms + "室"; }
  function closeGuestPanel() { if (guestPanel && !guestPanel.hidden) { guestPanel.hidden = true; guestTrigger.setAttribute("aria-expanded", "false"); } }
  var LIMITS = { adults: [1, 12], children: [0, 8], rooms: [1, 5] };
  function syncSearchBar() {
    $("#sbHotel").value = search.hotel;
    $("#sbIn").value = search.checkin; $("#sbOut").value = search.checkout;
    var t = toISO(today());
    $("#sbIn").min = t; $("#sbOut").min = toISO(addDays(parseISO(search.checkin), 1));
    $$(".stepper", guestPanel).forEach(function (st) {
      var k = st.getAttribute("data-key");
      $("output", st).textContent = search[k];
      $('[data-step="-1"]', st).disabled = search[k] <= LIMITS[k][0];
      $('[data-step="1"]', st).disabled = search[k] >= LIMITS[k][1];
    });
    guestTrigger.textContent = guestLabel(search);
  }
  function validateSearch(s) {
    var ci = parseISO(s.checkin), co = parseISO(s.checkout), t = today();
    if (!ci || !co) return "チェックイン日とチェックアウト日を選択してください。";
    if (ci < t) return "チェックイン日は本日以降を選択してください。";
    if (co <= ci) return "チェックアウト日はチェックイン日より後の日付を選択してください。";
    if (nightsBetween(s.checkin, s.checkout) > 14) return "オンライン予約は最大14泊までです。";
    if (ci > addDays(t, 365)) return "ご予約は1年先まで承っております。";
    if (s.adults < s.rooms) return "1室につき大人1名以上が必要です。";
    return "";
  }
  function initSearchBar() {
    $("#sbHotel").innerHTML = hotelOptions(true, "すべてのホテル");
    syncSearchBar();
    $("#sbHotel").addEventListener("change", function (e) { search.hotel = e.target.value; saveSearch(); });
    $("#sbIn").addEventListener("change", function (e) {
      search.checkin = e.target.value;
      var ci = parseISO(search.checkin), co = parseISO(search.checkout);
      if (ci && (!co || co <= ci)) search.checkout = toISO(addDays(ci, 1));
      saveSearch(); syncSearchBar(); $("#sbError").textContent = "";
    });
    $("#sbOut").addEventListener("change", function (e) { search.checkout = e.target.value; saveSearch(); syncSearchBar(); $("#sbError").textContent = ""; });
    guestTrigger.addEventListener("click", function () {
      var open = guestPanel.hidden; guestPanel.hidden = !open; guestTrigger.setAttribute("aria-expanded", String(open));
    });
    $("#guestDone").addEventListener("click", closeGuestPanel);
    guestPanel.addEventListener("click", function (e) {
      var b = e.target.closest("[data-step]"); if (!b) return;
      var k = b.closest(".stepper").getAttribute("data-key");
      search[k] = Math.min(LIMITS[k][1], Math.max(LIMITS[k][0], search[k] + parseInt(b.getAttribute("data-step"), 10)));
      saveSearch(); syncSearchBar();
    });
    document.addEventListener("click", function (e) { if (!e.target.closest(".sb-guests")) closeGuestPanel(); });
    $("#searchForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var err = validateSearch(search);
      $("#sbError").textContent = err;
      if (err) { toast(err, "error"); return; }
      window.Booking.open({ step: 2 });
    });
  }

  /* ---------- Concept ---------- */
  function renderConcept() {
    $("#conceptLead").innerHTML = D.brand.lead;
    $("#features").innerHTML = D.features.map(function (f, i) {
      return '<article class="feature reveal"><div class="feature-img"><img src="' + f.img + '" alt="' + esc(f.title) + '" loading="lazy"></div>' +
        '<div class="feature-text"><p class="feature-num">0' + (i + 1) + '</p><p class="feature-en">' + f.en + "</p><h3>" + esc(f.title) + "</h3><p>" + esc(f.text) + "</p></div></article>";
    }).join("");
  }

  /* ---------- Hotels ---------- */
  function renderHotels() {
    $("#hotelsNote").textContent = "THE ROYALは全" + D.brand.totalHotels + "施設を展開。本サイトでは" + D.hotels.length + "施設の情報を掲載しています（その他の施設は情報準備中）。";
    $("#hotelGrid").innerHTML = D.hotels.map(function (h) {
      return '<button type="button" class="hotel-card reveal" data-hotel="' + h.id + '" data-region="' + h.region + '" aria-label="' + esc(h.name) + 'の詳細">' +
        '<img src="' + h.img + '" alt="" loading="lazy"><div class="hotel-card-body"><p class="area">' + esc(h.area) + "</p><h3>" + esc(h.name) + '</h3><p class="concept">' + esc(h.concept) + '</p><span class="more">VIEW MORE</span></div></button>';
    }).join("");
    $("#hotelGrid").addEventListener("click", function (e) {
      var c = e.target.closest(".hotel-card"); if (c) openHotel(c.getAttribute("data-hotel"));
    });
    $$(".hotel-tabs .chip").forEach(function (b) {
      b.addEventListener("click", function () {
        $$(".hotel-tabs .chip").forEach(function (x) { x.classList.toggle("is-active", x === b); });
        var r = b.getAttribute("data-region");
        $$(".hotel-card").forEach(function (c) { c.classList.toggle("is-hidden", r !== "all" && c.getAttribute("data-region") !== r); });
      });
    });
    $("#footerHotels").innerHTML = D.hotels.map(function (h) {
      return '<li><button type="button" class="text-link light" data-open-hotel="' + h.id + '">' + esc(h.name) + "</button></li>";
    }).join("");
  }
  function galleryHTML(images, alt) {
    return '<div class="gallery" data-gallery><div class="gallery-main"><img src="' + images[0] + '" alt="' + esc(alt) + '">' +
      (images.length > 1 ? '<button type="button" class="gallery-nav prev" aria-label="前の写真">‹</button><button type="button" class="gallery-nav next" aria-label="次の写真">›</button>' : "") +
      '</div><div class="gallery-thumbs">' + images.map(function (src, i) {
        return '<button type="button" class="' + (i === 0 ? "is-active" : "") + '" data-i="' + i + '" aria-label="写真' + (i + 1) + '"><img src="' + src + '" alt=""></button>';
      }).join("") + "</div></div>";
  }
  function bindGallery(root, images) {
    var g = $("[data-gallery]", root); if (!g) return;
    var i = 0, main = $(".gallery-main img", g), thumbs = $$(".gallery-thumbs button", g);
    function show(n) {
      i = (n + images.length) % images.length;
      main.src = images[i]; main.style.animation = "none"; void main.offsetWidth; main.style.animation = "";
      thumbs.forEach(function (t, k) { t.classList.toggle("is-active", k === i); });
    }
    g.addEventListener("click", function (e) {
      if (e.target.closest(".prev")) show(i - 1);
      else if (e.target.closest(".next")) show(i + 1);
      else { var t = e.target.closest("[data-i]"); if (t) show(+t.getAttribute("data-i")); }
    });
    var sx = null;
    g.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    g.addEventListener("touchend", function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1)); sx = null; });
  }
  function openHotel(id) {
    var h = hotelById(id); if (!h) return;
    var rooms = D.rooms.filter(function (r) { return r.hotel === id; });
    var facs = D.facilities.filter(function (f) { return f.hotels.indexOf(id) > -1; });
    var imgs = [h.img].concat(h.gallery);
    openModal(galleryHTML(imgs, h.name) +
      '<div class="m-pad"><p class="m-kicker">' + esc(h.area) + '</p><h2 class="m-title" id="modalTitle">' + esc(h.name) + "</h2>" +
      '<p style="font-family:var(--serif-jp);font-size:17px;margin:10px 0 12px">' + esc(h.concept) + '</p><p style="color:var(--text-sub)">' + esc(h.desc) + "</p>" +
      '<div class="detail-grid"><div><table class="spec-table"><tr><th>所在地</th><td>' + esc(h.area) + '</td></tr><tr><th>チェックイン</th><td>' + h.checkin + '〜</td></tr><tr><th>チェックアウト</th><td>〜' + h.checkout + "</td></tr><tr><th>客室</th><td>" +
      rooms.map(function (r) { return esc(r.name); }).join("、") + "</td></tr><tr><th>館内施設</th><td>" + facs.map(function (f) { return esc(f.name); }).join("、") + "</td></tr></table>" +
      '<p class="note" style="margin-top:12px">※時間・設備はデモ用のサンプル情報です。</p></div>' +
      '<div class="detail-side"><p class="m-kicker">BOOKING</p><p class="price">' + yen(Math.min.apply(null, rooms.map(function (r) { return r.price; }))) + '<small>〜 / 1室1泊</small></p>' +
      '<button type="button" class="btn btn-gold btn-block" data-book-hotel="' + id + '">このホテルの空室を検索</button>' +
      '<button type="button" class="btn btn-ghost btn-block" style="margin-top:10px" data-show-rooms="' + id + '">客室一覧を見る</button>' +
      '<button type="button" class="btn btn-ghost btn-block" style="margin-top:10px" data-show-access="' + id + '">アクセスを見る</button></div></div></div>', { size: "wide" });
    bindGallery(modalBody, imgs);
  }

  /* ---------- Rooms ---------- */
  var roomState = { hotel: "", cap: 0, type: "", sort: "recommend" };
  function initRooms() {
    $("#rfHotel").innerHTML = hotelOptions(true);
    var types = D.rooms.map(function (r) { return r.type; }).filter(function (t, i, a) { return a.indexOf(t) === i; });
    $("#rfType").innerHTML += types.map(function (t) { return "<option>" + esc(t) + "</option>"; }).join("");
    [["#rfHotel", "hotel"], ["#rfCap", "cap"], ["#rfType", "type"], ["#rfSort", "sort"]].forEach(function (p) {
      $(p[0]).addEventListener("change", function (e) { roomState[p[1]] = p[1] === "cap" ? +e.target.value : e.target.value; renderRooms(); });
    });
    $("#roomGrid").addEventListener("click", function (e) {
      var d = e.target.closest("[data-room-detail]"); if (d) { openRoom(d.getAttribute("data-room-detail")); return; }
      var b = e.target.closest("[data-book-room]"); if (b) { var r = roomById(b.getAttribute("data-book-room")); window.Booking.open({ hotel: r.hotel, room: r.id, step: 2 }); return; }
      if (e.target.closest("[data-reset-rooms]")) { setRoomFilter({ hotel: "", cap: 0, type: "", sort: "recommend" }); }
    });
    renderRooms();
  }
  function setRoomFilter(st) {
    roomState = Object.assign(roomState, st);
    $("#rfHotel").value = roomState.hotel; $("#rfCap").value = String(roomState.cap); $("#rfType").value = roomState.type; $("#rfSort").value = roomState.sort;
    renderRooms();
  }
  function renderRooms() {
    var list = D.rooms.filter(function (r) {
      return (!roomState.hotel || r.hotel === roomState.hotel) && r.capacity >= roomState.cap && (!roomState.type || r.type === roomState.type);
    });
    var s = roomState.sort;
    if (s === "price-asc") list.sort(function (a, b) { return a.price - b.price; });
    if (s === "price-desc") list.sort(function (a, b) { return b.price - a.price; });
    if (s === "size-desc") list.sort(function (a, b) { return b.size - a.size; });
    $("#roomCount").textContent = list.length + "件の客室";
    $("#roomGrid").innerHTML = list.length ? list.map(function (r) {
      var h = hotelById(r.hotel);
      return '<article class="room-card reveal"><button type="button" class="room-thumb" data-room-detail="' + r.id + '" aria-label="' + esc(r.name) + 'の詳細と写真"><img src="' + r.images[0] + '" alt="' + esc(r.name) + '" loading="lazy"><span class="tag">' + esc(r.type) + '</span><span class="count">' + r.images.length + ' PHOTOS</span></button>' +
        '<div class="room-body"><p class="room-hotel">' + esc(h.name) + "</p><h3>" + esc(r.name) + '</h3><div class="spec"><span>' + r.size + "㎡</span><span>定員" + r.capacity + "名</span><span>" + esc(r.view) + "</span></div>" +
        '<p class="price">' + yen(r.price) + '<small>〜 / 1室1泊（素泊まり）</small></p>' +
        '<div class="card-actions"><button type="button" class="btn btn-ghost" data-room-detail="' + r.id + '">詳細を見る</button><button type="button" class="btn btn-dark" data-book-room="' + r.id + '">予約する</button></div></div></article>';
    }).join("") : '<div class="empty-state"><p>条件に合う客室が見つかりませんでした。</p><button type="button" class="btn btn-outline" data-reset-rooms>条件をリセット</button></div>';
    observeReveal($("#roomGrid"));
  }
  function openRoom(id) {
    var r = roomById(id); if (!r) return;
    var h = hotelById(r.hotel);
    var plans = D.plans.filter(function (p) { return planForHotel(p, r.hotel); });
    openModal(galleryHTML(r.images, r.name) +
      '<div class="m-pad"><p class="m-kicker">' + esc(h.name) + '</p><h2 class="m-title" id="modalTitle">' + esc(r.name) + '</h2><p style="color:var(--text-sub);margin-top:8px">' + esc(r.desc) + "</p>" +
      '<div class="detail-grid"><div><table class="spec-table"><tr><th>広さ</th><td>' + r.size + "㎡</td></tr><tr><th>定員</th><td>" + r.capacity + "名</td></tr><tr><th>ベッド</th><td>" + esc(r.beds) + "</td></tr><tr><th>眺望</th><td>" + esc(r.view) + "</td></tr><tr><th>IN / OUT</th><td>" + h.checkin + " / " + h.checkout + "</td></tr></table>" +
      '<ul class="amenities">' + r.amenities.map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("") + "</ul></div>" +
      '<div class="detail-side"><p class="m-kicker">FROM</p><p class="price">' + yen(r.price) + '<small>〜 / 1室1泊</small></p>' +
      '<button type="button" class="btn btn-gold btn-block" data-book-room-modal="' + r.id + '">この客室を予約する</button>' +
      '<p class="m-kicker" style="margin-top:20px">選べるプラン</p><ul class="related-plans">' + plans.map(function (p) {
        var c = calcPrice(r, p, 1, 2, 0, 1);
        return "<li><span>" + esc(p.name) + "</span><span>" + yen(c.total) + "</span></li>";
      }).join("") + '</ul><p class="note" style="margin:8px 0 0">大人2名・1泊の目安（サンプル料金）</p></div></div></div>', { size: "wide" });
    bindGallery(modalBody, r.images);
  }

  /* ---------- Plans ---------- */
  var planState = { hotel: "", meal: "", sort: "recommend" };
  function planFromPrice(p, hotelId) {
    var rooms = D.rooms.filter(function (r) { return (!hotelId || r.hotel === hotelId) && planForHotel(p, r.hotel); });
    if (!rooms.length) return null;
    return Math.min.apply(null, rooms.map(function (r) { return calcPrice(r, p, 1, 2, 0, 1).total; }));
  }
  function initPlans() {
    $("#pfHotel").innerHTML = hotelOptions(true);
    $("#pfHotel").addEventListener("change", function (e) { planState.hotel = e.target.value; renderPlans(); });
    $("#pfSort").addEventListener("change", function (e) { planState.sort = e.target.value; renderPlans(); });
    $$("#planFilters [data-meal]").forEach(function (b) {
      b.addEventListener("click", function () {
        $$("#planFilters [data-meal]").forEach(function (x) { x.classList.toggle("is-active", x === b); });
        planState.meal = b.getAttribute("data-meal"); renderPlans();
      });
    });
    $("#planList").addEventListener("click", function (e) {
      var b = e.target.closest("[data-book-plan]");
      if (b) { var p = planById(b.getAttribute("data-book-plan")); var hid = planState.hotel || (p.hotels !== "all" ? p.hotels[0] : search.hotel || ""); window.Booking.open({ plan: p.id, hotel: hid, step: hid ? 2 : 1 }); }
      var d = e.target.closest("[data-plan-detail]");
      if (d) openPlan(d.getAttribute("data-plan-detail"));
      if (e.target.closest("[data-reset-plans]")) { planState = { hotel: "", meal: "", sort: "recommend" }; $("#pfHotel").value = ""; $("#pfSort").value = "recommend"; $$("#planFilters [data-meal]").forEach(function (x) { x.classList.toggle("is-active", x.getAttribute("data-meal") === ""); }); renderPlans(); }
    });
    renderPlans();
    /* 目的から探す：プランの食事条件を切り替えてから一覧へ移動 */
    $$(".purpose [data-purpose]").forEach(function (l) {
      l.addEventListener("click", function () {
        var v = l.getAttribute("data-purpose");
        if (v === "rooms") return;
        planState.meal = v;
        $$("#planFilters [data-meal]").forEach(function (x) { x.classList.toggle("is-active", x.getAttribute("data-meal") === v); });
        renderPlans();
      });
    });
  }
  function renderPlans() {
    var list = D.plans.filter(function (p) {
      return (!planState.hotel || planForHotel(p, planState.hotel)) && (!planState.meal || p.meal === planState.meal);
    }).map(function (p) { return { p: p, from: planFromPrice(p, planState.hotel) }; });
    if (planState.sort === "price-asc") list.sort(function (a, b) { return a.from - b.from; });
    if (planState.sort === "price-desc") list.sort(function (a, b) { return b.from - a.from; });
    $("#planCount").textContent = list.length + "件のプラン";
    $("#planList").innerHTML = list.length ? list.map(function (o) {
      var p = o.p;
      var hotelsLabel = p.hotels === "all" ? "全ホテル" : p.hotels.map(function (id) { return hotelById(id).short; }).join("・") + "限定";
      var orig = p.discount < 1 ? Math.round(o.from / p.discount / 100) * 100 : 0;
      return '<article class="plan-card reveal"><div class="plan-img"><img src="' + p.img + '" alt="' + esc(p.name) + '" loading="lazy"></div>' +
        '<div class="plan-body"><div class="plan-badges"><span class="badge fill">' + esc(p.mealLabel) + '</span><span class="badge dark">' + esc(hotelsLabel) + "</span>" + (p.discount < 1 ? '<span class="badge">' + Math.round((1 - p.discount) * 100) + "%OFF</span>" : "") + "</div>" +
        "<h3>" + esc(p.name) + '</h3><ul class="perks">' + p.perks.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul><p class="plan-cond">条件：' + esc(p.conditions) + "</p></div>" +
        '<div class="plan-side"><div style="text-align:right"><p class="from">大人2名1室・1泊</p>' + (orig ? '<p class="old">' + yen(orig) + "</p>" : "") + '<p class="price">' + yen(o.from) + '<small>〜</small></p></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end"><button type="button" class="btn btn-ghost btn-sm" data-plan-detail="' + p.id + '">詳細</button><button type="button" class="btn btn-dark btn-sm" data-book-plan="' + p.id + '">このプランで予約</button></div></div></article>';
    }).join("") : '<div class="empty-state"><p>条件に合うプランが見つかりませんでした。</p><button type="button" class="btn btn-outline" data-reset-plans>条件をリセット</button></div>';
    observeReveal($("#planList"));
  }
  function openPlan(id) {
    var p = planById(id);
    var rows = D.rooms.filter(function (r) { return planForHotel(p, r.hotel); }).map(function (r) {
      return "<tr><td>" + esc(hotelById(r.hotel).short) + "</td><td>" + esc(r.name) + '</td><td style="text-align:right">' + yen(calcPrice(r, p, 1, 2, 0, 1).total) + "</td></tr>";
    }).join("");
    openModal('<div class="m-pad"><p class="m-kicker">STAY PLAN</p><h2 class="m-title" id="modalTitle">' + esc(p.name) + "</h2>" +
      '<img src="' + p.img + '" alt="" style="width:100%;aspect-ratio:16/7;object-fit:cover;margin:18px 0">' +
      '<table class="spec-table"><tr><th>食事</th><td>' + esc(p.mealLabel) + "</td></tr><tr><th>特典</th><td>" + p.perks.map(esc).join("<br>") + "</td></tr><tr><th>条件</th><td>" + esc(p.conditions) + "</td></tr>" +
      (p.minNights ? "<tr><th>最少泊数</th><td>" + p.minNights + "泊以上</td></tr>" : "") + (p.minAdvanceDays ? "<tr><th>予約期限</th><td>チェックイン" + p.minAdvanceDays + "日前まで</td></tr>" : "") + "</table>" +
      '<h3 style="font-size:16px;margin:26px 0 8px">客室別料金（大人2名1室・1泊の目安）</h3><table class="spec-table"><tbody>' + rows + "</tbody></table>" +
      '<div class="center"><button type="button" class="btn btn-gold btn-wide" data-book-plan-modal="' + p.id + '">このプランで予約する</button></div></div>', { size: "small" });
  }

  /* ---------- Facilities ---------- */
  var CAT = { restaurant: "レストラン", bath: "大浴場・温泉・サウナ", spa: "スパ", fitness: "フィットネス・プール", facility: "館内施設", parking: "駐車場" };
  var ICONS = {
    concierge: '<path d="M4 26h26M7 26a10 10 0 0120 0M17 13v-3M14 10h6"/>',
    airport: '<path d="M3 20l28-8-2-3-10 3-8-6-3 1 5 7-7 2-2-2-2 1 3 5z"/>',
    wifi: '<path d="M4 13a19 19 0 0126 0M8 17a13 13 0 0118 0M12 21a7 7 0 0110 0"/><circle cx="17" cy="25" r="1.5"/>',
    luggage: '<rect x="8" y="10" width="18" height="18" rx="2"/><path d="M13 10V6h8v4M13 14v10M21 14v10"/>',
    laundry: '<rect x="7" y="4" width="20" height="26" rx="2"/><circle cx="17" cy="18" r="6"/><path d="M11 9h3"/>',
    baby: '<circle cx="17" cy="12" r="6"/><path d="M8 30c0-6 4-10 9-10s9 4 9 10"/>'
  };
  var facHotel = "all";
  function initFacilities() {
    var tabs = [{ id: "all", name: "すべて" }].concat(D.hotels.map(function (h) { return { id: h.id, name: h.short }; }));
    $("#facTabs").innerHTML = tabs.map(function (t, i) {
      return '<button type="button" class="tab" role="tab" aria-selected="' + (i === 0) + '" data-fac="' + t.id + '">' + esc(t.name) + "</button>";
    }).join("");
    $("#facTabs").addEventListener("click", function (e) {
      var b = e.target.closest("[data-fac]"); if (!b) return;
      facHotel = b.getAttribute("data-fac");
      $$("#facTabs .tab").forEach(function (t) { t.setAttribute("aria-selected", String(t === b)); });
      renderFacilities();
    });
    $("#facGrid").addEventListener("click", function (e) {
      var b = e.target.closest(".details-toggle"); if (!b) return;
      var open = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", String(open));
      b.nextElementSibling.classList.toggle("is-open", open);
      $(".lbl", b).textContent = open ? "詳細を閉じる" : "利用条件・詳細";
    });
    $("#serviceList").innerHTML = D.services.map(function (s) {
      return '<li class="reveal"><svg viewBox="0 0 34 34" aria-hidden="true">' + ICONS[s.icon] + "</svg><div><h4>" + esc(s.name) + "</h4><p>" + esc(s.text) + "</p></div></li>";
    }).join("");
    renderFacilities();
  }
  function renderFacilities() {
    var list = D.facilities.filter(function (f) { return facHotel === "all" || f.hotels.indexOf(facHotel) > -1; });
    $("#facGrid").innerHTML = list.map(function (f, i) {
      return '<article class="fac-card reveal"><div class="fac-img"><img src="' + f.img + '" alt="' + esc(f.name) + '" loading="lazy"></div><div class="fac-body"><p class="fac-cat">' + esc(CAT[f.cat]) + "</p><h3>" + esc(f.name) + "</h3><p>" + esc(f.desc) + "</p>" +
        '<p class="fac-hours"><b>営業時間</b>' + esc(f.hours) + '</p><div class="fac-hotels">' + f.hotels.map(function (id) { return "<span>" + esc(hotelById(id).short) + "</span>"; }).join("") + "</div>" +
        '<div class="details"><button type="button" class="details-toggle" aria-expanded="false" aria-controls="fac-d-' + i + '"><span class="lbl">利用条件・詳細</span><span class="ico">＋</span></button>' +
        '<div class="details-content" id="fac-d-' + i + '"><div>' + esc(f.conditions) + "<br><small>※デモ用のサンプル情報です。</small></div></div></div></div></article>";
    }).join("");
    observeReveal($("#facGrid"));
  }

  /* ---------- News ---------- */
  var newsCat = "", newsAll = false;
  function initNews() {
    $$(".news-filter .chip").forEach(function (b) {
      b.addEventListener("click", function () {
        $$(".news-filter .chip").forEach(function (x) { x.classList.toggle("is-active", x === b); });
        newsCat = b.getAttribute("data-ncat"); renderNews();
      });
    });
    $("#newsMore").addEventListener("click", function () { newsAll = !newsAll; renderNews(); });
    $("#newsList").addEventListener("click", function (e) { var b = e.target.closest("[data-news]"); if (b) openNews(b.getAttribute("data-news")); });
    renderNews();
  }
  function renderNews() {
    var list = D.news.filter(function (n) { return !newsCat || n.cat === newsCat; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var shown = newsAll ? list : list.slice(0, 4);
    $("#newsList").innerHTML = shown.map(function (n) {
      return '<li class="news-item reveal"><button type="button" data-news="' + n.id + '"><div class="news-thumb"><img src="' + n.img + '" alt="" loading="lazy"></div><p class="news-meta"><time datetime="' + n.date + '">' + n.date.replace(/-/g, ".") + '</time><span class="badge">' + esc(n.cat) + "</span></p><h3>" + esc(n.title) + "</h3></button></li>";
    }).join("") || '<li class="empty-state">該当するお知らせはありません。</li>';
    var more = $("#newsMore");
    more.hidden = list.length <= 4;
    more.textContent = newsAll ? "閉じる" : "特集一覧をすべて見る（" + list.length + "件）";
    observeReveal($("#newsList"));
  }
  function openNews(id) {
    var n = D.news.filter(function (x) { return x.id === id; })[0];
    var h = n.hotel !== "all" ? hotelById(n.hotel) : null;
    openModal('<img src="' + n.img + '" alt="" style="width:100%;aspect-ratio:16/8;object-fit:cover"><div class="m-pad"><p class="news-meta"><time>' + n.date.replace(/-/g, ".") + '</time><span class="badge">' + esc(n.cat) + '</span></p><h2 class="m-title" id="modalTitle" style="margin-top:8px">' + esc(n.title) + '</h2><p style="margin-top:16px;color:var(--text-sub)">' + esc(n.body) + "</p>" +
      (h ? '<div class="center" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button type="button" class="btn btn-outline" data-open-hotel="' + h.id + '">' + esc(h.short) + 'の詳細</button><button type="button" class="btn btn-gold" data-book-hotel="' + h.id + '">空室を検索</button></div>' : "") + "</div>", { size: "small" });
  }

  /* ---------- FAQ ---------- */
  function initFaq() {
    function render(q) {
      var kw = (q || "").trim().toLowerCase(), count = 0;
      $("#faqList").innerHTML = D.faq.map(function (f, i) {
        var hay = (f.q + f.a + f.cat).toLowerCase();
        if (kw && hay.indexOf(kw) === -1) return "";
        count++;
        var hl = function (s) { var e = esc(s); if (!kw) return e; var k = esc(q.trim()).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); return e.replace(new RegExp(k, "gi"), function (m) { return "<mark>" + m + "</mark>"; }); };
        var open = !!kw;
        return '<div class="faq-item"><button type="button" class="faq-q" aria-expanded="' + open + '" aria-controls="faq-a-' + i + '"><span class="cat">' + esc(f.cat) + '</span><span class="txt">' + hl(f.q) + '</span><span class="ico">＋</span></button><div class="faq-a' + (open ? " is-open" : "") + '" id="faq-a-' + i + '"><div><p>' + hl(f.a) + "</p></div></div></div>";
      }).join("");
      $("#faqEmpty").hidden = count > 0;
    }
    render("");
    $("#faqSearch").addEventListener("input", function (e) { render(e.target.value); });
    $("#faqList").addEventListener("click", function (e) {
      var b = e.target.closest(".faq-q"); if (!b) return;
      var open = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", String(open));
      b.nextElementSibling.classList.toggle("is-open", open);
    });
  }

  /* ---------- Access ---------- */
  var accessHotel = D.hotels[0].id;
  function initAccess() {
    $("#accessTabs").innerHTML = D.hotels.map(function (h, i) {
      return '<button type="button" class="tab" role="tab" aria-selected="' + (i === 0) + '" data-access="' + h.id + '">' + esc(h.short) + "</button>";
    }).join("");
    $("#accessTabs").addEventListener("click", function (e) { var b = e.target.closest("[data-access]"); if (b) showAccess(b.getAttribute("data-access")); });
    $("#accessBody").addEventListener("click", function (e) {
      if (e.target.closest("[data-load-map]")) {
        var h = hotelById(accessHotel);
        var box = $(".map-box", $("#accessBody"));
        box.innerHTML = '<iframe title="' + esc(h.name) + '周辺の地図" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=' + encodeURIComponent(h.mapQuery) + '&z=12&output=embed"></iframe>';
      }
    });
    showAccess(accessHotel);
  }
  function showAccess(id) {
    accessHotel = id;
    var h = hotelById(id);
    $$("#accessTabs .tab").forEach(function (t) { t.setAttribute("aria-selected", String(t.getAttribute("data-access") === id)); });
    var mapUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(h.mapQuery);
    $("#accessBody").innerHTML = '<div class="access-info"><p class="en">' + esc(h.en) + "</p><h3>" + esc(h.name) + "</h3>" +
      "<dl><dt>所在地</dt><dd>" + esc(h.area) + '<br><small style="opacity:.7">※詳細住所は準備中です</small></dd><dt>チェックイン</dt><dd>' + h.checkin + "〜</dd><dt>チェックアウト</dt><dd>〜" + h.checkout + "</dd><dt>駐車場</dt><dd>" +
      (id === "karuizawa" || id === "finland" ? "敷地内駐車場（宿泊者無料）" : "バレーパーキング（有料・要事前連絡）") + "</dd><dt>送迎</dt><dd>最寄りの空港・駅からの送迎を手配可能（要予約）</dd></dl>" +
      '<div class="access-actions"><a class="btn btn-gold" href="' + mapUrl + '" target="_blank" rel="noopener">Googleマップで開く</a><button type="button" class="btn btn-outline-light" data-scroll-contact="' + id + '">このホテルに問い合わせ</button></div></div>' +
      '<div class="map-box"><img src="' + h.img + '" alt=""><div class="map-placeholder"><button type="button" class="btn btn-outline-light" data-load-map>地図を表示する</button><p>Googleマップを読み込みます（インターネット接続が必要です）</p></div></div>';
  }

  /* ---------- Contact ---------- */
  function initContact() {
    var f = $("#contactForm");
    $("#cHotel").innerHTML = '<option value="">選択してください</option>' + hotelOptions(false) + '<option value="other">ブランド全体・その他</option>';
    var draft = store.get("contactDraft", null);
    if (draft) { ["cName", "cEmail", "cTel", "cHotel", "cType", "cMsg"].forEach(function (id) { if (draft[id] != null) $("#" + id).value = draft[id]; }); }
    var counter = function () { $("#cMsgCount").textContent = $("#cMsg").value.length + " / 1000"; };
    counter();
    var rules = {
      cName: function (v) { return v.trim() ? (v.trim().length > 50 ? "50文字以内で入力してください。" : "") : "お名前を入力してください。"; },
      cEmail: function (v) { return !v.trim() ? "メールアドレスを入力してください。" : (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "メールアドレスの形式が正しくありません。"); },
      cTel: function (v) { return !v.trim() || /^[0-9+\-() ]{10,16}$/.test(v.trim()) ? "" : "電話番号は半角数字とハイフンで入力してください。"; },
      cHotel: function (v) { return v ? "" : "対象ホテルを選択してください。"; },
      cType: function (v) { return v ? "" : "お問い合わせ種別を選択してください。"; },
      cMsg: function (v) { return v.trim().length >= 10 ? "" : "お問い合わせ内容を10文字以上で入力してください。"; },
      cAgree: function (v, el) { return el.checked ? "" : "個人情報の取り扱いへの同意が必要です。"; }
    };
    function check(id) {
      var el = $("#" + id), msg = rules[id](el.value, el);
      $('.field-error[data-for="' + id + '"]').textContent = msg;
      el.classList.toggle("is-invalid", !!msg);
      el.classList.toggle("is-valid", !msg && el.type !== "checkbox" && !!el.value);
      return !msg;
    }
    Object.keys(rules).forEach(function (id) {
      var el = $("#" + id);
      el.addEventListener("blur", function () { check(id); });
      el.addEventListener("input", function () {
        if (el.classList.contains("is-invalid")) check(id);
        if (id === "cMsg") counter();
        var d = {}; ["cName", "cEmail", "cTel", "cHotel", "cType", "cMsg"].forEach(function (k) { d[k] = $("#" + k).value; });
        store.set("contactDraft", d);
      });
      el.addEventListener("change", function () { if (el.tagName === "SELECT" || el.type === "checkbox") check(id); });
    });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = Object.keys(rules).map(check).every(Boolean);
      if (!ok) {
        toast("入力内容に誤りがあります。赤枠の項目をご確認ください。", "error");
        var first = $(".is-invalid", f); if (first) first.focus();
        return;
      }
      var data = { name: $("#cName").value.trim(), email: $("#cEmail").value.trim(), tel: $("#cTel").value.trim(), hotel: $("#cHotel").value, type: $("#cType").value, message: $("#cMsg").value.trim() };
      var hName = data.hotel === "other" ? "ブランド全体・その他" : hotelById(data.hotel).name;
      openModal('<div class="m-pad"><p class="m-kicker">CONFIRM</p><h2 class="m-title" id="modalTitle">送信内容の確認</h2><table class="spec-table" style="margin-top:18px">' +
        "<tr><th>お名前</th><td>" + esc(data.name) + "</td></tr><tr><th>メール</th><td>" + esc(data.email) + "</td></tr><tr><th>電話番号</th><td>" + esc(data.tel || "（未入力）") + "</td></tr><tr><th>対象ホテル</th><td>" + esc(hName) + "</td></tr><tr><th>種別</th><td>" + esc(data.type) + '</td></tr><tr><th>内容</th><td style="white-space:pre-wrap">' + esc(data.message) + "</td></tr></table>" +
        '<p class="demo-note" style="margin-top:18px">デモ版のため、実際のメール送信は行われません。送信内容はお使いのブラウザに保存されます。</p>' +
        '<div class="center" style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><button type="button" class="btn btn-ghost" data-close>修正する</button><button type="button" class="btn btn-dark" id="contactSend">この内容で送信する</button></div></div>', { size: "small" });
      $("#contactSend").addEventListener("click", function () {
        var list = store.get("inquiries", []);
        var no = "Q" + Date.now().toString().slice(-8);
        list.push(Object.assign({ no: no, createdAt: new Date().toISOString() }, data));
        var saved = store.set("inquiries", list);
        store.remove("contactDraft");
        f.reset(); counter();
        $$(".is-valid, .is-invalid", f).forEach(function (el) { el.classList.remove("is-valid", "is-invalid"); });
        modalBody.innerHTML = '<div class="m-pad bk-done"><div class="mark">✓</div><h2 class="m-title" id="modalTitle">お問い合わせを受け付けました</h2><p class="resno">' + no + '</p><p style="color:var(--text-sub)">担当者より順次ご連絡いたします（デモ版のため実際の連絡はありません）。' + (saved ? "" : "<br>※ブラウザの設定により保存できませんでした。") + '</p><div class="center"><button type="button" class="btn btn-dark" data-close>閉じる</button></div></div>';
        toast("お問い合わせを受け付けました。");
      });
    });
  }

  /* ---------- 共通ボタン（委譲） ---------- */
  document.addEventListener("click", function (e) {
    var t;
    if ((t = e.target.closest('[data-action="open-booking"]'))) { closeDrawer(); window.Booking.open({ step: 1 }); return; }
    if ((t = e.target.closest('[data-action="open-myres"]'))) { closeDrawer(); window.Booking.openMyReservations(); return; }
    if ((t = e.target.closest('[data-action="open-privacy"]'))) { openPrivacy(); return; }
    if ((t = e.target.closest('[data-action="open-credits"]'))) { openCredits(); return; }
    if ((t = e.target.closest("[data-open-hotel]"))) { openHotel(t.getAttribute("data-open-hotel")); return; }
    if ((t = e.target.closest("[data-book-hotel]"))) { var hid = t.getAttribute("data-book-hotel"); closeModal(); window.Booking.open({ hotel: hid, step: 2 }); return; }
    if ((t = e.target.closest("[data-book-room-modal]"))) { var r = roomById(t.getAttribute("data-book-room-modal")); closeModal(); window.Booking.open({ hotel: r.hotel, room: r.id, step: 2 }); return; }
    if ((t = e.target.closest("[data-book-plan-modal]"))) { var p = planById(t.getAttribute("data-book-plan-modal")); closeModal(); var h2 = p.hotels !== "all" ? p.hotels[0] : (search.hotel || ""); window.Booking.open({ plan: p.id, hotel: h2, step: h2 ? 2 : 1 }); return; }
    if ((t = e.target.closest("[data-show-rooms]"))) { closeModal(); setRoomFilter({ hotel: t.getAttribute("data-show-rooms") }); document.getElementById("rooms").scrollIntoView({ behavior: "smooth" }); return; }
    if ((t = e.target.closest("[data-show-access]"))) { closeModal(); showAccess(t.getAttribute("data-show-access")); document.getElementById("access").scrollIntoView({ behavior: "smooth" }); return; }
    if ((t = e.target.closest("[data-scroll-contact]"))) { $("#cHotel").value = t.getAttribute("data-scroll-contact"); document.getElementById("contact").scrollIntoView({ behavior: "smooth" }); return; }
  });

  function openPrivacy() {
    openModal('<div class="m-pad"><p class="m-kicker">PRIVACY POLICY</p><h2 class="m-title" id="modalTitle">個人情報の取り扱いについて</h2><div style="color:var(--text-sub);margin-top:16px;display:grid;gap:12px;font-size:14px">' +
      "<p>THE ROYAL（以下「当ホテル」）は、ご予約・お問い合わせの際にお預かりする個人情報を、ご予約の管理、ご連絡、サービス向上の目的にのみ利用し、法令に基づく場合を除き第三者に提供いたしません。</p>" +
      "<p>本サイトはデモ版です。入力された情報はサーバーへ送信されず、お使いのブラウザ（localStorage）内にのみ保存されます。ブラウザのデータを削除すると、保存内容も削除されます。</p>" +
      '<p><button type="button" class="text-link" id="clearData">このブラウザに保存されたデモデータを削除する</button></p></div><div class="center"><button type="button" class="btn btn-dark" data-close>閉じる</button></div></div>', { size: "small" });
    $("#clearData").addEventListener("click", function () {
      ["search", "reservations", "inquiries", "contactDraft", "bookingDraft", "lang"].forEach(store.remove);
      toast("保存データを削除しました。");
    });
  }
  function openCredits() {
    openModal('<div class="m-pad"><p class="m-kicker">PHOTO CREDITS</p><h2 class="m-title" id="modalTitle">画像クレジット</h2><p style="color:var(--text-sub);margin:10px 0 20px;font-size:13px">本サイトの写真はすべて <a href="https://unsplash.com/ja" target="_blank" rel="noopener" class="text-link">Unsplash</a> より取得し、Unsplashライセンスに基づき使用しています。ロゴは既存サイトのものです。</p><ul class="credit-list">' +
      D.credits.map(function (c) {
        return "<li><b>" + esc(c[0]) + '</b><br>Photo by <a href="https://unsplash.com/@' + esc(c[2]) + '" target="_blank" rel="noopener">' + esc(c[1]) + '</a> ／ <a href="https://unsplash.com/photos/' + esc(c[3]) + '" target="_blank" rel="noopener">写真ページ</a></li>';
      }).join("") + "</ul></div>");
  }

  /* ---------- 多言語（UIラベル） ---------- */
  var I18N = {
    en: {
      "nav.concept": "Concept", "nav.hotels": "Hotels", "nav.rooms": "Rooms", "nav.plans": "Stay Plans", "nav.facilities": "Facilities",
      "nav.news": "News", "nav.faq": "FAQ", "nav.access": "Access", "nav.contact": "Contact", "nav.myres": "My Booking",
      "cta.book": "Book Now", "cta.search": "Check Availability",
      "form.hotel": "Hotel", "form.checkin": "Check-in", "form.checkout": "Check-out", "form.guests": "Guests / Rooms",
      "sec.concept": "Eight Hotels, Eight Ways to Stay.", "sec.hotels": "Our Hotels", "sec.rooms": "Rooms & Suites", "sec.plans": "Stay Plans",
      "sec.facilities": "Facilities & Services", "sec.news": "News", "sec.faq": "FAQ", "sec.access": "Access", "sec.contact": "Contact Us"
    }
  };
  var jaCache = {};
  function applyLang(lang) {
    $$("[data-i18n]").forEach(function (el) {
      var k = el.getAttribute("data-i18n");
      if (!(k in jaCache) || jaCache[k] == null) jaCache[k] = el.textContent;
      el.textContent = lang === "en" && I18N.en[k] ? I18N.en[k] : jaCache[k];
    });
    document.documentElement.lang = lang;
    $$(".lang-btn").forEach(function (b) { b.classList.toggle("is-active", b.getAttribute("data-lang") === lang); b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang)); });
    store.set("lang", lang);
  }
  $$(".lang-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      var l = b.getAttribute("data-lang"); applyLang(l);
      if (l === "en") toast("Menu labels are shown in English. Detailed content is available in Japanese (demo).");
    });
  });

  /* ---------- 公開API（booking.js から利用） ---------- */
  window.App = {
    store: store, esc: esc, yen: yen, toISO: toISO, parseISO: parseISO, addDays: addDays, today: today, nightsBetween: nightsBetween,
    fmtDate: fmtDate, hotelById: hotelById, roomById: roomById, planById: planById, planForHotel: planForHotel, calcPrice: calcPrice,
    toast: toast, openModal: openModal, closeModal: closeModal, modalBody: function () { return modalBody; }, modalPanel: function () { return modalPanel; },
    search: function () { return search; }, setSearch: function (s) { Object.assign(search, s); saveSearch(); syncSearchBar(); },
    validateSearch: validateSearch, hotelOptions: hotelOptions, LIMITS: LIMITS
  };

  /* ---------- init ---------- */
  initHero(); initSearchBar(); renderConcept(); renderHotels(); initRooms(); initPlans(); initFacilities(); initNews(); initFaq(); initAccess(); initContact();
  applyLang(store.get("lang", "ja") === "en" ? "en" : "ja");
  observeReveal(document);
})();
