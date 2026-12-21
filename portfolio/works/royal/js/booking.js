/* =========================================================
   THE ROYAL — booking.js
   宿泊予約（条件入力 → 客室・プラン選択 → お客様情報 → 確認 → 完了）
   ※フロントエンドのみのデモ。予約データはブラウザの localStorage に保存。
     実際の在庫確認・予約確定・決済・確認メール送信はバックエンドが必要なため行いません。
   ========================================================= */
(function () {
  "use strict";
  var A = window.App, D = window.ROYAL;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = A.esc, yen = A.yen;
  var STEPS = ["宿泊条件", "客室・プラン", "お客様情報", "内容確認", "予約完了"];

  var bk = null;

  function freshState(opts) {
    var s = A.search();
    var draft = A.store.get("bookingDraft", null);
    var st = {
      step: 1, hotel: s.hotel || "", checkin: s.checkin, checkout: s.checkout,
      adults: s.adults, children: s.children, rooms: s.rooms,
      roomId: "", planId: "", guest: (draft && draft.guest) || {}
    };
    if (opts.hotel !== undefined && opts.hotel !== "") st.hotel = opts.hotel;
    if (opts.room) { st.roomId = opts.room; }
    if (opts.plan) { st.planId = opts.plan; }
    st.step = opts.step || 1;
    if (st.step >= 2 && (!st.hotel || A.validateSearch(st))) st.step = 1;
    return st;
  }
  function saveDraft() { A.store.set("bookingDraft", { guest: bk.guest }); }
  function nights() { return A.nightsBetween(bk.checkin, bk.checkout); }
  function perRoomGuests() { return Math.ceil((bk.adults + bk.children) / bk.rooms); }

  /* 疑似在庫（日付・客室から決まる。デモ用） */
  function stock(roomId) {
    var str = roomId + bk.checkin + bk.checkout, h = 0;
    for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
    if (h % 11 === 0) return 0;
    return (h % 6) + 1;
  }
  function planIssue(p) {
    if (!A.planForHotel(p, bk.hotel)) return "このホテルでは利用できません";
    if (p.minNights && nights() < p.minNights) return p.minNights + "泊以上で利用できます";
    if (p.minAdvanceDays) {
      var days = Math.round((A.parseISO(bk.checkin) - A.today()) / 86400000);
      if (days < p.minAdvanceDays) return "チェックイン" + p.minAdvanceDays + "日前までの予約限定です";
    }
    return "";
  }
  function roomIssue(r) {
    if (perRoomGuests() > r.capacity) return "1室あたりの人数（" + perRoomGuests() + "名）が定員（" + r.capacity + "名）を超えます";
    var s = stock(r.id);
    if (s === 0) return "ご指定の日程は満室です";
    if (s < bk.rooms) return "ご指定の部屋数の空きがありません（残り" + s + "室）";
    return "";
  }
  function currentPrice() {
    var r = A.roomById(bk.roomId), p = A.planById(bk.planId);
    if (!r || !p) return null;
    return A.calcPrice(r, p, nights(), bk.adults, bk.children, bk.rooms);
  }

  /* ---------- 描画 ---------- */
  function stepsHTML() {
    return '<ol class="bk-steps" aria-label="予約の手順">' + STEPS.map(function (s, i) {
      var n = i + 1;
      return '<li class="' + (n < bk.step ? "is-done" : n === bk.step ? "is-current" : "") + '"' + (n === bk.step ? ' aria-current="step"' : "") + ">" + s + "</li>";
    }).join("") + "</ol>";
  }
  function summaryBar() {
    var h = A.hotelById(bk.hotel);
    return '<div class="bk-summary-bar"><span><b>ホテル</b>' + esc(h ? h.short : "-") + "</span><span><b>日程</b>" + bk.checkin.replace(/-/g, "/") + " 〜 " + bk.checkout.replace(/-/g, "/") + "（" + nights() + "泊）</span><span><b>人数</b>大人" + bk.adults + (bk.children ? "・子ども" + bk.children : "") + "名 / " + bk.rooms + '室</span><button type="button" class="text-link" data-bk-go="1">条件を変更</button></div>';
  }
  function footer(backStep, nextLabel, nextAttr, showTotal) {
    var pr = showTotal ? currentPrice() : null;
    return '<div class="bk-footer"><div class="bk-total">' + (pr ? "合計（税・サ込）<b>" + yen(pr.total) + "</b>" : '<span class="note" style="margin:0">デモ版：実際の予約・決済は行われません</span>') + '</div><div style="display:flex;gap:10px">' +
      (backStep ? '<button type="button" class="btn btn-ghost" data-bk-go="' + backStep + '">戻る</button>' : "") +
      '<button type="button" class="btn btn-gold" ' + nextAttr + ">" + nextLabel + "</button></div></div>";
  }
  function render() {
    var html = '<div class="m-pad"><p class="m-kicker">RESERVATION</p><h2 class="m-title" id="modalTitle">' + (bk.step === 5 ? "ご予約ありがとうございます" : "宿泊予約") + "</h2>" + stepsHTML();
    if (bk.step === 1) html += step1();
    if (bk.step === 2) html += step2();
    if (bk.step === 3) html += step3();
    if (bk.step === 4) html += step4();
    if (bk.step === 5) html += step5();
    html += "</div>";
    var body = A.modalBody();
    body.innerHTML = html;
    A.modalPanel().scrollTop = 0;
    bindStep();
  }

  function stepperHTML(key, label, sub) {
    var lim = A.LIMITS[key];
    return '<div><label>' + label + (sub ? ' <small>' + sub + "</small>" : "") + '</label><div class="num-stepper" data-bk-step="' + key + '"><button type="button" data-d="-1" aria-label="' + label + 'を減らす"' + (bk[key] <= lim[0] ? " disabled" : "") + '>−</button><output>' + bk[key] + '</output><button type="button" data-d="1" aria-label="' + label + 'を増やす"' + (bk[key] >= lim[1] ? " disabled" : "") + ">＋</button></div></div>";
  }
  function step1() {
    var t = A.toISO(A.today());
    return '<form class="bk-form" id="bkForm1" novalidate><div class="grid">' +
      '<div class="full"><label for="bkHotel">ホテル <span class="req">必須</span></label><select id="bkHotel"><option value="">ホテルを選択してください</option>' + A.hotelOptions(false) + '</select><p class="field-error" data-for="bkHotel"></p></div>' +
      '<div><label for="bkIn">チェックイン <span class="req">必須</span></label><input type="date" id="bkIn" min="' + t + '" value="' + bk.checkin + '"></div>' +
      '<div><label for="bkOut">チェックアウト <span class="req">必須</span></label><input type="date" id="bkOut" min="' + A.toISO(A.addDays(A.parseISO(bk.checkin) || A.today(), 1)) + '" value="' + bk.checkout + '"></div>' +
      '<p class="field-error full" data-for="bkDates" style="margin-top:-10px"></p>' +
      '</div><div class="grid three" style="margin-top:18px">' + stepperHTML("adults", "大人") + stepperHTML("children", "子ども", "（小学生以下）") + stepperHTML("rooms", "部屋数") + "</div>" +
      '<p class="field-error" data-for="bkGuests"></p>' +
      '<p class="note" style="margin-top:16px" id="bkNights"></p>' +
      footer(0, "空室を検索", 'data-bk-next="1"', false) + "</form>";
  }
  function step2() {
    var rooms = D.rooms.filter(function (r) { return r.hotel === bk.hotel; });
    var plans = D.plans.filter(function (p) { return A.planForHotel(p, bk.hotel); });
    return summaryBar() + '<p class="note">客室とプランを選択してください。料金は' + nights() + "泊・" + bk.rooms + "室・大人" + bk.adults + "名" + (bk.children ? "・子ども" + bk.children + "名（食事は大人の50%）" : "") + "の合計です。</p>" +
      '<div class="bk-rooms">' + rooms.map(function (r) {
        var issue = roomIssue(r), s = stock(r.id);
        return '<article class="bk-room' + (issue ? " is-soldout" : "") + '"><img src="' + r.images[0] + '" alt="' + esc(r.name) + '" loading="lazy"><div class="bk-room-body"><h4>' + esc(r.name) +
          (issue ? "" : '<span class="stock' + (s > 3 ? " ok" : "") + '">' + (s > 3 ? "空室あり" : "残り" + s + "室") + "</span>") + '</h4><div class="spec"><span>' + r.size + "㎡</span><span>定員" + r.capacity + "名</span><span>" + esc(r.beds) + "</span></div>" +
          (issue ? '<p class="field-error">' + esc(issue) + "</p>" : '<div class="bk-plan-opts" role="radiogroup" aria-label="' + esc(r.name) + 'のプラン">' + plans.map(function (p) {
            var pi = planIssue(p), c = A.calcPrice(r, p, nights(), bk.adults, bk.children, bk.rooms);
            var sel = bk.roomId === r.id && bk.planId === p.id;
            return '<label class="bk-plan-opt' + (sel ? " is-selected" : "") + (pi ? " is-disabled" : "") + '"><input type="radio" name="bkSel" value="' + r.id + "|" + p.id + '"' + (sel ? " checked" : "") + (pi ? " disabled" : "") + '><span>' + esc(p.name) + ' <small style="color:var(--stone)">' + esc(p.mealLabel) + "</small>" + (pi ? '<span class="why">' + esc(pi) + "</span>" : "") + '</span><span class="p">' + yen(c.total) + "</span></label>";
          }).join("") + "</div>") + "</div></article>";
      }).join("") + "</div>" +
      '<p class="field-error" data-for="bkSel" style="margin-top:12px"></p>' + footer(1, "お客様情報の入力へ", 'data-bk-next="2"', true);
  }
  function field(id, label, type, req, ph, extra) {
    var v = bk.guest[id] || "";
    return '<div class="' + (extra || "") + '"><label for="g_' + id + '">' + label + (req ? ' <span class="req">必須</span>' : ' <span class="opt">任意</span>') + '</label><input type="' + type + '" id="g_' + id + '" data-g="' + id + '" value="' + esc(v) + '" placeholder="' + esc(ph || "") + '"><p class="field-error" data-for="g_' + id + '"></p></div>';
  }
  function step3() {
    var g = bk.guest;
    return summaryBar() + '<form class="bk-form" id="bkForm3" novalidate><div class="grid">' +
      field("lastName", "姓", "text", true, "山田") + field("firstName", "名", "text", true, "太郎") +
      field("lastKana", "セイ（カタカナ）", "text", true, "ヤマダ") + field("firstKana", "メイ（カタカナ）", "text", true, "タロウ") +
      field("email", "メールアドレス", "email", true, "example@mail.com") + field("email2", "メールアドレス（確認）", "email", true, "確認のため再入力") +
      field("tel", "電話番号", "tel", true, "090-1234-5678") +
      '<div><label for="g_arrival">到着予定時刻 <span class="req">必須</span></label><select id="g_arrival" data-g="arrival"><option value="">選択してください</option>' +
      ["15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00以降"].map(function (t) { return "<option" + (g.arrival === t ? " selected" : "") + ">" + t + "</option>"; }).join("") + '</select><p class="field-error" data-for="g_arrival"></p></div>' +
      '<div class="full"><label for="g_request">ご要望 <span class="opt">任意</span></label><textarea id="g_request" data-g="request" rows="3" maxlength="300" placeholder="記念日・アレルギー・送迎のご希望など（300文字以内）">' + esc(g.request || "") + "</textarea></div>" +
      '<div class="full"><label class="check"><input type="checkbox" id="g_agree" data-g="agree"' + (g.agree ? " checked" : "") + '> <span>宿泊約款・キャンセル規定・<button type="button" class="text-link" data-action="open-privacy-inline">個人情報の取り扱い</button>に同意する</span></label><p class="field-error" data-for="g_agree"></p></div>' +
      "</div>" + footer(2, "入力内容を確認する", 'data-bk-next="3"', true) + "</form>";
  }
  function step4() {
    var h = A.hotelById(bk.hotel), r = A.roomById(bk.roomId), p = A.planById(bk.planId), pr = currentPrice(), g = bk.guest;
    return '<div class="bk-confirm"><div><table>' +
      "<tr><th>ホテル</th><td>" + esc(h.name) + "</td></tr>" +
      "<tr><th>チェックイン</th><td>" + A.fmtDate(bk.checkin) + " " + h.checkin + "〜</td></tr>" +
      "<tr><th>チェックアウト</th><td>" + A.fmtDate(bk.checkout) + " 〜" + h.checkout + "（" + nights() + "泊）</td></tr>" +
      "<tr><th>客室</th><td>" + esc(r.name) + " × " + bk.rooms + "室</td></tr>" +
      "<tr><th>プラン</th><td>" + esc(p.name) + "（" + esc(p.mealLabel) + "）</td></tr>" +
      "<tr><th>人数</th><td>大人" + bk.adults + "名" + (bk.children ? "・子ども" + bk.children + "名" : "") + "</td></tr>" +
      "<tr><th>代表者</th><td>" + esc(g.lastName + " " + g.firstName) + "（" + esc(g.lastKana + " " + g.firstKana) + "）</td></tr>" +
      "<tr><th>連絡先</th><td>" + esc(g.email) + "<br>" + esc(g.tel) + "</td></tr>" +
      "<tr><th>到着予定</th><td>" + esc(g.arrival) + "</td></tr>" +
      '<tr><th>ご要望</th><td style="white-space:pre-wrap">' + esc(g.request || "なし") + "</td></tr>" +
      "<tr><th>キャンセル</th><td>" + esc(p.conditions) + "</td></tr></table></div>" +
      '<div><div class="price-box"><div class="row"><span>客室料金（' + yen(r.price) + "×" + nights() + "泊×" + bk.rooms + "室）</span><span>" + yen(pr.roomTotal) + "</span></div>" +
      (pr.mealTotal ? '<div class="row"><span>お食事・特典</span><span>' + yen(pr.mealTotal) + "</span></div>" : "") +
      (pr.discount > 0 ? '<div class="row disc"><span>プラン割引</span><span>−' + yen(pr.discount) + "</span></div>" : "") +
      '<div class="row total"><span>合計（税・サ込）</span><span>' + yen(pr.total) + "</span></div><p class=\"note\" style=\"margin:10px 0 0\">お支払いは現地精算を想定（デモ版のため決済は発生しません）。</p></div>" +
      '<p class="demo-note" style="margin-top:14px">「予約を確定する」を押すと、予約内容がこのブラウザに保存されます。実際のホテルへの予約・確認メール送信は行われません。</p></div></div>' +
      footer(3, "予約を確定する", 'data-bk-next="4"', true);
  }
  function step5() {
    var res = bk.result, h = A.hotelById(res.hotel);
    return '<div class="bk-done"><div class="mark">✓</div><p>ご予約を承りました（デモ）。</p><p class="m-kicker" style="margin-top:14px">予約番号</p><p class="resno">' + esc(res.no) + "</p>" +
      '<p style="color:var(--text-sub);font-size:14px">' + esc(h.name) + "／" + A.fmtDate(res.checkin) + "〜" + nights() + "泊<br>合計 " + yen(res.price.total) + "</p>" +
      '<p class="note" style="margin-top:14px">予約内容はページ上部の「予約確認」からいつでもご確認・キャンセルいただけます。<br>※実運用では確認メールが送信されますが、デモ版のため送信されません。</p>' +
      '<div class="center" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button type="button" class="btn btn-ghost" data-action="open-myres">予約確認へ</button><button type="button" class="btn btn-dark" data-close>閉じる</button></div></div>';
  }

  /* ---------- 各ステップのイベント ---------- */
  function bindStep() {
    var body = A.modalBody();
    if (bk.step === 1) {
      var sel = $("#bkHotel", body); sel.value = bk.hotel;
      var upd = function () { var n = nights(); $("#bkNights", body).textContent = n > 0 ? "宿泊数：" + n + "泊" : ""; };
      upd();
      sel.addEventListener("change", function () { bk.hotel = sel.value; $('[data-for="bkHotel"]', body).textContent = ""; sel.classList.remove("is-invalid"); });
      $("#bkIn", body).addEventListener("change", function (e) {
        bk.checkin = e.target.value;
        var ci = A.parseISO(bk.checkin), co = A.parseISO(bk.checkout);
        if (ci && (!co || co <= ci)) { bk.checkout = A.toISO(A.addDays(ci, 1)); $("#bkOut", body).value = bk.checkout; }
        if (ci) $("#bkOut", body).min = A.toISO(A.addDays(ci, 1));
        upd();
      });
      $("#bkOut", body).addEventListener("change", function (e) { bk.checkout = e.target.value; upd(); });
      $$("[data-bk-step]", body).forEach(function (st) {
        st.addEventListener("click", function (e) {
          var b = e.target.closest("[data-d]"); if (!b) return;
          var k = st.getAttribute("data-bk-step"), lim = A.LIMITS[k];
          bk[k] = Math.min(lim[1], Math.max(lim[0], bk[k] + parseInt(b.getAttribute("data-d"), 10)));
          $("output", st).textContent = bk[k];
          $('[data-d="-1"]', st).disabled = bk[k] <= lim[0];
          $('[data-d="1"]', st).disabled = bk[k] >= lim[1];
          $('[data-for="bkGuests"]', body).textContent = "";
        });
      });
    }
    if (bk.step === 3) {
      $$("[data-g]", body).forEach(function (el) {
        var k = el.getAttribute("data-g");
        var ev = el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "input";
        el.addEventListener(ev, function () {
          bk.guest[k] = el.type === "checkbox" ? el.checked : el.value;
          saveDraft();
          if (el.classList.contains("is-invalid")) validateGuest(k);
        });
        el.addEventListener("blur", function () { if (el.type !== "checkbox") validateGuest(k); });
      });
    }
  }

  var guestRules = {
    lastName: function (v) { return v.trim() ? "" : "姓を入力してください。"; },
    firstName: function (v) { return v.trim() ? "" : "名を入力してください。"; },
    lastKana: function (v) { return !v.trim() ? "セイを入力してください。" : (/^[ァ-ヶー\s　]+$/.test(v.trim()) ? "" : "全角カタカナで入力してください。"); },
    firstKana: function (v) { return !v.trim() ? "メイを入力してください。" : (/^[ァ-ヶー\s　]+$/.test(v.trim()) ? "" : "全角カタカナで入力してください。"); },
    email: function (v) { return !v.trim() ? "メールアドレスを入力してください。" : (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "メールアドレスの形式が正しくありません。"); },
    email2: function (v) { return !v.trim() ? "確認用メールアドレスを入力してください。" : (v.trim() === (bk.guest.email || "").trim() ? "" : "メールアドレスが一致しません。"); },
    tel: function (v) { return !v.trim() ? "電話番号を入力してください。" : (/^[0-9+\-() ]{10,16}$/.test(v.trim()) ? "" : "電話番号は半角数字とハイフンで入力してください。"); },
    arrival: function (v) { return v ? "" : "到着予定時刻を選択してください。"; },
    agree: function (v) { return v ? "" : "規定への同意が必要です。"; }
  };
  function validateGuest(k) {
    var body = A.modalBody(), el = $("#g_" + k, body);
    if (!el || !guestRules[k]) return true;
    var v = el.type === "checkbox" ? el.checked : el.value;
    var msg = guestRules[k](v);
    $('[data-for="g_' + k + '"]', body).textContent = msg;
    el.classList.toggle("is-invalid", !!msg);
    el.classList.toggle("is-valid", !msg && el.type !== "checkbox");
    return !msg;
  }

  function next(from) {
    var body = A.modalBody();
    if (from === 1) {
      var ok = true;
      if (!bk.hotel) { $('[data-for="bkHotel"]', body).textContent = "ホテルを選択してください。"; $("#bkHotel", body).classList.add("is-invalid"); ok = false; }
      var err = A.validateSearch(bk);
      var dErr = err && err.indexOf("大人") === -1 ? err : "";
      var gErr = err && err.indexOf("大人") > -1 ? err : "";
      $('[data-for="bkDates"]', body).textContent = dErr;
      $("#bkIn", body).classList.toggle("is-invalid", !!dErr); $("#bkOut", body).classList.toggle("is-invalid", !!dErr);
      $('[data-for="bkGuests"]', body).textContent = gErr;
      if (err) ok = false;
      if (!ok) { A.toast("入力内容をご確認ください。", "error"); return; }
      A.setSearch({ hotel: bk.hotel, checkin: bk.checkin, checkout: bk.checkout, adults: bk.adults, children: bk.children, rooms: bk.rooms });
      // 選択済みの客室・プランが条件に合わなくなった場合は解除
      var r = A.roomById(bk.roomId), p = A.planById(bk.planId);
      if (r && (r.hotel !== bk.hotel || roomIssue(r))) bk.roomId = "";
      if (p && planIssue(p)) bk.planId = "";
      go(2); return;
    }
    if (from === 2) {
      var r2 = A.roomById(bk.roomId), p2 = A.planById(bk.planId);
      if (!r2 || !p2 || r2.hotel !== bk.hotel || roomIssue(r2) || planIssue(p2)) {
        $('[data-for="bkSel"]', body).textContent = "客室とプランを1つ選択してください。";
        A.toast("客室とプランを選択してください。", "error"); return;
      }
      go(3); return;
    }
    if (from === 3) {
      var all = Object.keys(guestRules).map(validateGuest).every(Boolean);
      if (!all) {
        A.toast("入力内容に誤りがあります。赤枠の項目をご確認ください。", "error");
        var f = $(".is-invalid", body); if (f) f.focus();
        return;
      }
      go(4); return;
    }
    if (from === 4) {
      var list = A.store.get("reservations", []);
      var d = new Date();
      var no = "TR" + String(d.getFullYear()).slice(2) + ("0" + (d.getMonth() + 1)).slice(-2) + ("0" + d.getDate()).slice(-2) + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
      var g = bk.guest;
      var res = {
        no: no, createdAt: d.toISOString(), status: "confirmed", hotel: bk.hotel, roomId: bk.roomId, planId: bk.planId,
        checkin: bk.checkin, checkout: bk.checkout, adults: bk.adults, children: bk.children, rooms: bk.rooms,
        guest: { name: g.lastName + " " + g.firstName, kana: g.lastKana + " " + g.firstKana, email: g.email, tel: g.tel, arrival: g.arrival, request: g.request || "" },
        price: currentPrice()
      };
      list.unshift(res);
      if (!A.store.set("reservations", list)) A.toast("ブラウザの設定により予約を保存できませんでした。", "error");
      bk.result = res;
      go(5);
      A.toast("ご予約を承りました（予約番号 " + no + "）");
    }
  }
  function go(n) { bk.step = n; render(); }

  /* モーダル内クリック（委譲） */
  document.addEventListener("click", function (e) {
    if (!bk || $("#modal").hidden) return;
    var t = e.target.closest("[data-bk-next]");
    if (t) { e.preventDefault(); next(parseInt(t.getAttribute("data-bk-next"), 10)); return; }
    t = e.target.closest("[data-bk-go]");
    if (t) { e.preventDefault(); go(parseInt(t.getAttribute("data-bk-go"), 10)); return; }
    if (e.target.closest('[data-action="open-privacy-inline"]')) {
      e.preventDefault();
      A.toast("お預かりした個人情報は予約管理とご連絡にのみ利用します（デモ版ではブラウザ内にのみ保存）。");
    }
  });
  document.addEventListener("change", function (e) {
    if (!bk || bk.step !== 2 || e.target.name !== "bkSel") return;
    var body = A.modalBody();
    var v = e.target.value.split("|"); bk.roomId = v[0]; bk.planId = v[1];
    $$(".bk-plan-opt", body).forEach(function (l) { l.classList.toggle("is-selected", $("input", l).checked); });
    $(".bk-total", body).innerHTML = "合計（税・サ込）<b>" + yen(currentPrice().total) + "</b>";
    $('[data-for="bkSel"]', body).textContent = "";
  });
  document.addEventListener("submit", function (e) {
    if (e.target.id === "bkForm1") { e.preventDefault(); next(1); }
    if (e.target.id === "bkForm3") { e.preventDefault(); next(3); }
  });

  /* ---------- 予約確認・キャンセル ---------- */
  function openMyReservations() {
    bk = null;
    var list = A.store.get("reservations", []);
    var html = '<div class="m-pad"><p class="m-kicker">MY RESERVATIONS</p><h2 class="m-title" id="modalTitle">予約確認・キャンセル</h2><p class="note" style="margin:8px 0 22px">このブラウザで行ったご予約（デモ）を表示しています。</p>';
    if (!list.length) {
      html += '<div class="empty-state"><p>まだご予約はありません。</p><button type="button" class="btn btn-gold" data-action="open-booking">空室を検索する</button></div>';
    } else {
      html += '<div class="res-list">' + list.map(function (r) {
        var h = A.hotelById(r.hotel), room = A.roomById(r.roomId), p = A.planById(r.planId);
        var cancelled = r.status === "cancelled";
        return '<div class="res-item' + (cancelled ? " is-cancelled" : "") + '" data-res="' + esc(r.no) + '"><div><h4>' + esc(h ? h.name : r.hotel) + '<span class="status' + (cancelled ? " cancel" : "") + '">' + (cancelled ? "キャンセル済" : "予約確定") + "</span></h4>" +
          "<p>予約番号：" + esc(r.no) + "<br>" + A.fmtDate(r.checkin) + " 〜 " + A.fmtDate(r.checkout) + "<br>" + esc(room ? room.name : "") + " × " + r.rooms + "室／" + esc(p ? p.name : "") + "<br>大人" + r.adults + "名" + (r.children ? "・子ども" + r.children + "名" : "") + "／代表者：" + esc(r.guest.name) + "／合計 " + yen(r.price.total) + "</p></div>" +
          (cancelled ? "" : '<div class="res-actions"><button type="button" class="btn btn-ghost btn-sm" data-cancel="' + esc(r.no) + '">キャンセルする</button></div>') + "</div>";
      }).join("") + "</div>";
    }
    html += "</div>";
    A.openModal(html, { size: "small" });
  }
  document.addEventListener("click", function (e) {
    var c = e.target.closest("[data-cancel]");
    if (c) {
      var wrap = c.parentNode;
      wrap.innerHTML = '<p style="font-size:12px;color:var(--danger);margin-bottom:6px">本当にキャンセルしますか？</p><div style="display:flex;gap:6px"><button type="button" class="btn btn-ghost btn-sm" data-cancel-no>やめる</button><button type="button" class="btn btn-dark btn-sm" data-cancel-yes="' + c.getAttribute("data-cancel") + '">キャンセル確定</button></div>';
      return;
    }
    if (e.target.closest("[data-cancel-no]")) { openMyReservations(); return; }
    var y = e.target.closest("[data-cancel-yes]");
    if (y) {
      var no = y.getAttribute("data-cancel-yes");
      var list = A.store.get("reservations", []);
      list.forEach(function (r) { if (r.no === no) { r.status = "cancelled"; r.cancelledAt = new Date().toISOString(); } });
      A.store.set("reservations", list);
      openMyReservations();
      A.toast("予約 " + no + " をキャンセルしました。");
    }
  });

  window.Booking = {
    open: function (opts) {
      opts = opts || {};
      bk = freshState(opts);
      A.openModal("", { size: "wide", onClose: function () { bk = null; } });
      render();
    },
    openMyReservations: openMyReservations
  };
})();
