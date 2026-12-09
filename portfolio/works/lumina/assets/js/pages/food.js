/* フード・ドリンク：カテゴリ切り替え、サイズ・味の選択、カート（localStorage）、注文確認（デモ） */
(function () {
  "use strict";
  var L = window.LUMINA, U = L.util, esc = U.esc, yen = U.yen;
  var F = L.food, cat = (location.hash || "").replace("#", "") || "all";
  var picks = {}; // 商品ごとの選択中サイズ・オプション

  function item(id) { return F.items.filter(function (i) { return i.id === id; })[0]; }
  function unitPrice(it, sizeId, optId) {
    var p = it.sizes ? it.sizes.filter(function (s) { return s.id === sizeId; })[0].price : it.price;
    if (it.options && optId) p += it.options.choices.filter(function (c) { return c.id === optId; })[0].add;
    return p;
  }
  function cart() { return L.store.get("cart", []); }
  function setCart(c) { L.store.set("cart", c); renderCart(); }

  function renderTabs() {
    var all = [{ id: "all", label: "すべて" }].concat(F.categories);
    U.$("#food-tabs").innerHTML = all.map(function (c) {
      return '<button type="button" role="tab" data-cat="' + c.id + '" aria-selected="' + (c.id === cat) + '">' + c.label + "</button>";
    }).join("");
  }

  function card(it) {
    var p = picks[it.id] || (picks[it.id] = { size: it.sizes ? it.sizes[Math.min(1, it.sizes.length - 1)].id : null, opt: it.options ? it.options.choices[0].id : null });
    return '<article class="food-card" id="item-' + it.id + '"><img src="' + it.image + '" alt="' + esc(it.name) + '" loading="lazy"><div class="body">' +
      "<h3>" + esc(it.name) + "</h3>" +
      (it.tags ? '<div class="tags">' + it.tags.map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("") + "</div>" : "") +
      "<p>" + esc(it.desc) + "</p>" + (it.kcal ? '<p class="muted small">' + esc(it.kcal) + "</p>" : "") +
      (it.sizes ? '<div><span class="small muted">サイズ</span><div class="seg" role="group" aria-label="' + esc(it.name) + 'のサイズ">' + it.sizes.map(function (s) {
        return '<button type="button" data-size="' + it.id + ":" + s.id + '" aria-pressed="' + (p.size === s.id) + '">' + s.label + " " + yen(s.price) + "</button>";
      }).join("") + "</div></div>" : "") +
      (it.options ? '<div class="field"><label class="small muted" for="opt-' + it.id + '">' + esc(it.options.label) + '</label><select class="input" id="opt-' + it.id + '" data-opt="' + it.id + '">' + it.options.choices.map(function (c) {
        return '<option value="' + c.id + '"' + (p.opt === c.id ? " selected" : "") + ">" + esc(c.label) + (c.add ? "（+" + c.add + "円）" : "") + "</option>";
      }).join("") + "</select></div>" : "") +
      '<div class="actions"><span class="price-line" id="price-' + it.id + '">' + yen(unitPrice(it, p.size, p.opt)) + '</span><button class="btn btn-primary btn-sm" type="button" data-add="' + it.id + '">カートに入れる</button></div>' +
      "</div></article>";
  }

  function renderGrid() {
    renderTabs();
    var list = F.items.filter(function (i) { return cat === "all" || i.cat === cat; });
    U.$("#food-grid").innerHTML = list.map(card).join("");
  }

  function lineLabel(l) {
    var it = item(l.id), parts = [];
    if (l.size) parts.push("サイズ " + l.size);
    if (l.opt) parts.push(it.options.choices.filter(function (c) { return c.id === l.opt; })[0].label);
    return parts.join("／");
  }
  function totals() {
    var c = cart(), sum = 0, n = 0;
    c.forEach(function (l) { sum += unitPrice(item(l.id), l.size, l.opt) * l.qty; n += l.qty; });
    return { sum: sum, n: n };
  }

  function renderCart() {
    var c = cart(), t = totals(), box = U.$("#cart");
    box.innerHTML = '<button class="icon-btn cart-close" type="button" data-cart-close aria-label="カートを閉じる">' + L.icon.close + '</button><h2 id="cart-h">ご注文内容</h2>' + (c.length
      ? '<ul class="cart-items">' + c.map(function (l, i) {
          var it = item(l.id);
          return "<li><b>" + esc(it.name) + '</b><span>' + yen(unitPrice(it, l.size, l.opt) * l.qty) + '</span><span class="opt">' + esc(lineLabel(l)) + "</span>" +
            '<span class="ctrl"><span class="stepper"><button type="button" data-q="' + i + '" data-d="-1" aria-label="' + esc(it.name) + 'を1つ減らす">−</button><output>' + l.qty + '</output><button type="button" data-q="' + i + '" data-d="1" aria-label="' + esc(it.name) + 'を1つ増やす"' + (l.qty >= 10 ? " disabled" : "") + '>＋</button></span><button class="link-btn" type="button" data-del="' + i + '">削除</button></span></li>';
        }).join("") + "</ul>" +
        '<div class="total"><span>合計 ' + t.n + '点（税込）</span><b>' + yen(t.sum) + "</b></div>" +
        '<button class="btn btn-primary btn-block" type="button" id="checkout" style="margin-top:16px">注文内容を確認する</button>' +
        '<button class="link-btn" type="button" id="clear-cart" style="margin-top:8px">カートを空にする</button>'
      : '<div class="empty" style="padding:30px 16px"><p style="margin:0">カートは空です。<br>メニューから「カートに入れる」を押してください。</p></div>') +
      '<p class="muted small" style="margin:14px 0 0">カートの中身はこの端末に保存されます。</p>';
    U.$("#fab-total").textContent = t.n ? t.n + "点 " + yen(t.sum) : "¥0";
  }

  function openModal(html) {
    var m = U.$("#order-modal");
    U.$("#order-panel").innerHTML = html; m.hidden = false;
    var f = m.querySelector("button, input, select"); if (f) f.focus();
  }
  function closeModal() { U.$("#order-modal").hidden = true; var b = U.$("#checkout"); if (b) b.focus(); }

  function checkout() {
    var c = cart(), t = totals();
    var days = L.scheduleDays(), now = new Date();
    var slots = [];
    for (var i = 0; i < 8; i++) { var d = new Date(now.getTime() + (20 + i * 15) * 60000); if (d.getHours() >= 9 && d.getHours() < 23) slots.push(d.getHours() + ":" + String(d.getMinutes() - d.getMinutes() % 5).padStart(2, "0")); }
    openModal('<h2 id="order-h">注文内容の確認</h2><div class="notice warn">デモのため、実際の注文・決済は行われません。</div>' +
      '<ul class="cart-items" style="max-height:none">' + c.map(function (l) { var it = item(l.id); return "<li><b>" + esc(it.name) + " × " + l.qty + "</b><span>" + yen(unitPrice(it, l.size, l.opt) * l.qty) + '</span><span class="opt">' + esc(lineLabel(l)) + "</span></li>"; }).join("") + "</ul>" +
      '<div class="total"><span>合計（税込）</span><b>' + yen(t.sum) + "</b></div>" +
      '<form id="order-form" novalidate style="margin-top:18px"><div class="field"><label for="o-time">受け取り時刻<span class="req">必須</span></label><select class="input" id="o-time" name="time"><option value="">選択してください</option>' +
      (slots.length ? slots.map(function (s) { return "<option>" + s + "</option>"; }).join("") : "") + '</select><span class="field-hint">本日の売店受け取り（20分後から選べます）</span><span class="field-error" data-error-for="time"></span></div>' +
      '<div class="flow-nav"><button class="btn btn-ghost" type="button" data-close>戻る</button><button class="btn btn-primary" type="submit">注文する（デモ）</button></div></form>');
    if (!slots.length) U.$("#o-time").insertAdjacentHTML("beforeend", "<option>明日 9:00</option>");
    U.$("#order-form").addEventListener("submit", function (e) {
      e.preventDefault();
      if (!L.validate(e.target, { time: function (v) { return v ? "" : "受け取り時刻を選んでください。"; } })) return;
      var no = String(U.hash(Date.now() + "") % 900 + 100);
      var time = e.target.elements.time.value;
      setCart([]);
      openModal('<h2 id="order-h">デモ注文が完了しました</h2><p>実際の注文は行われていません。</p><div class="ticket-stub" style="background:var(--paper);color:var(--night);border-radius:10px;padding:20px;position:relative"><span class="demo-stamp" style="position:absolute;top:14px;right:16px;border:2px solid var(--crimson);color:var(--crimson);padding:2px 8px;font-weight:700">DEMO</span>' +
        '<p style="margin:0;font-size:.85rem">受け取り番号（デモ）</p><p style="font-family:var(--latin);font-size:3rem;margin:0;line-height:1.2">' + no + '</p><p style="margin:0">受け取り時刻：' + esc(time) + "<br>合計：" + yen(t.sum) + "（請求なし）</p></div>" +
        '<div class="flow-nav" style="justify-content:flex-end"><button class="btn btn-primary" type="button" data-close>閉じる</button></div>');
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!F.categories.some(function (c) { return c.id === cat; })) cat = "all";
    renderGrid(); renderCart();
    document.addEventListener("click", function (e) {
      var t = e.target;
      var c = t.closest("[data-cat]");
      if (c) { cat = c.getAttribute("data-cat"); renderGrid(); try { history.replaceState(null, "", cat === "all" ? location.pathname : "#" + cat); } catch (er) { /* noop */ } return; }
      var sz = t.closest("[data-size]");
      if (sz) { var p = sz.getAttribute("data-size").split(":"); picks[p[0]].size = p[1];
        U.$$('[data-size^="' + p[0] + ':"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b === sz)); });
        U.$("#price-" + p[0]).textContent = yen(unitPrice(item(p[0]), picks[p[0]].size, picks[p[0]].opt)); return; }
      var add = t.closest("[data-add]");
      if (add) {
        var id = add.getAttribute("data-add"), pk = picks[id], cc = cart();
        var ex = cc.filter(function (l) { return l.id === id && l.size === pk.size && l.opt === pk.opt; })[0];
        if (ex) ex.qty = Math.min(10, ex.qty + 1); else cc.push({ id: id, size: pk.size, opt: pk.opt, qty: 1 });
        setCart(cc); L.toast("「" + item(id).name + "」をカートに入れました"); return;
      }
      var q = t.closest("[data-q]");
      if (q) { var cc2 = cart(), i = +q.getAttribute("data-q"); cc2[i].qty += +q.getAttribute("data-d"); if (cc2[i].qty <= 0) cc2.splice(i, 1); setCart(cc2); return; }
      var del = t.closest("[data-del]");
      if (del) { var cc3 = cart(); cc3.splice(+del.getAttribute("data-del"), 1); setCart(cc3); return; }
      if (t.id === "clear-cart") { setCart([]); return; }
      if (t.id === "checkout") { checkout(); return; }
      if (t.closest("[data-close]")) { closeModal(); return; }
      if (t.closest("[data-cart-close]")) { U.$("#cart").classList.remove("is-open"); U.$("#cart-fab").setAttribute("aria-expanded", "false"); U.$("#cart-fab span").textContent = "カートを見る"; U.$("#cart-fab").focus(); return; }
      if (t.closest("#cart-fab")) { var cartEl = U.$("#cart"), open = !cartEl.classList.contains("is-open"); cartEl.classList.toggle("is-open", open); U.$("#cart-fab").setAttribute("aria-expanded", String(open)); U.$("#cart-fab span").textContent = open ? "カートを閉じる" : "カートを見る"; return; }
      if (t.id === "order-modal") closeModal();
    });
    document.addEventListener("change", function (e) {
      var o = e.target.getAttribute && e.target.getAttribute("data-opt"); if (!o) return;
      picks[o].opt = e.target.value; U.$("#price-" + o).textContent = yen(unitPrice(item(o), picks[o].size, picks[o].opt));
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !U.$("#order-modal").hidden) closeModal(); });
  });
})();
