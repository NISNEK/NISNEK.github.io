/* 作品一覧：検索・絞り込み・並び替え（条件はURLに保存されるので共有・戻るボタンにも対応） */
(() => {
  const form = $("#filter-form"), qInput = $("#q"), budget = $("#budget");
  const toolName = id => (TOOLS.find(t => t.id === id) || {}).name || id;

  // 検索対象のテキストを事前に作っておく
  const index = new Map(WORKS.map(w => [w.id, normalize([
    w.title, w.summary, catName(w.category), ...w.tags, ...w.materials.map(m => m.name), ...w.tools.map(toolName), ...w.steps.map(s => s.title)
  ].join(" "))]));

  // チェックボックス生成（件数つき）
  $("#cat-list").innerHTML = CATEGORIES.map(c =>
    `<label class="chk"><input type="checkbox" name="cat" value="${c.id}">${c.name}<span class="count">${WORKS.filter(w => w.category === c.id).length}</span></label>`).join("");
  $("#level-list").innerHTML = Object.entries(LEVELS).map(([v, l]) =>
    `<label class="chk"><input type="checkbox" name="level" value="${v}">${levelDots(+v)} ${l}<span class="count">${WORKS.filter(w => w.level === +v).length}</span></label>`).join("");

  let tool = "";
  // URL → フォーム
  function readURL() {
    const p = new URLSearchParams(location.search);
    qInput.value = p.get("q") || "";
    const cats = (p.get("cat") || "").split(",").filter(Boolean), lvs = (p.get("level") || "").split(",").filter(Boolean);
    $$('input[name="cat"]').forEach(i => i.checked = cats.includes(i.value));
    $$('input[name="level"]').forEach(i => i.checked = lvs.includes(i.value));
    const t = p.get("time") || ""; $$('input[name="time"]').forEach(i => i.checked = i.value === t);
    budget.value = p.get("budget") || budget.max;
    $("#fav-only").checked = p.get("fav") === "1";
    $("#sort").value = ["new", "cost", "time", "level"].includes(p.get("sort")) ? p.get("sort") : "new";
    tool = p.get("tool") || "";
  }
  // フォーム → 状態
  function state() {
    return {
      q: qInput.value.trim(),
      cats: $$('input[name="cat"]:checked').map(i => i.value),
      levels: $$('input[name="level"]:checked').map(i => +i.value),
      time: ($('input[name="time"]:checked') || {}).value || "",
      budget: +budget.value, fav: $("#fav-only").checked, sort: $("#sort").value, tool
    };
  }
  function writeURL(s) {
    const p = new URLSearchParams();
    if (s.q) p.set("q", s.q);
    if (s.cats.length) p.set("cat", s.cats.join(","));
    if (s.levels.length) p.set("level", s.levels.join(","));
    if (s.time) p.set("time", s.time);
    if (s.budget < +budget.max) p.set("budget", s.budget);
    if (s.fav) p.set("fav", "1");
    if (s.tool) p.set("tool", s.tool);
    if (s.sort !== "new") p.set("sort", s.sort);
    const qs = p.toString();
    history.replaceState(null, "", qs ? `?${qs}` : location.pathname.split("/").pop());
  }

  function filter(s) {
    const words = normalize(s.q).split(" ").filter(Boolean);
    const favs = Favorites.all();
    let list = WORKS.filter(w => {
      if (words.length && !words.every(k => index.get(w.id).includes(k))) return false;
      if (s.cats.length && !s.cats.includes(w.category)) return false;
      if (s.levels.length && !s.levels.includes(w.level)) return false;
      if (s.time === "120" && w.time > 120) return false;
      if (s.time === "240" && w.time > 240) return false;
      if (s.time === "241" && w.time <= 240) return false;
      if (s.budget < +budget.max && workCost(w) > s.budget) return false;
      if (s.fav && !favs.includes(w.id)) return false;
      if (s.tool && !w.tools.includes(s.tool)) return false;
      return true;
    });
    const sorters = {
      new: (a, b) => b.createdAt.localeCompare(a.createdAt),
      cost: (a, b) => workCost(a) - workCost(b),
      time: (a, b) => a.time - b.time,
      level: (a, b) => a.level - b.level || a.time - b.time
    };
    return list.sort(sorters[s.sort]);
  }

  function chips(s) {
    const c = [];
    if (s.q) c.push(["q", "", `「${s.q}」`]);
    s.cats.forEach(id => c.push(["cat", id, catName(id)]));
    s.levels.forEach(l => c.push(["level", l, `難易度：${LEVELS[l]}`]));
    if (s.time) c.push(["time", "", { 120: "2時間以内", 240: "4時間以内", 241: "半日以上" }[s.time]]);
    if (s.budget < +budget.max) c.push(["budget", "", `${yen(s.budget)}以下`]);
    if (s.fav) c.push(["fav", "", "お気に入りのみ"]);
    if (s.tool) c.push(["tool", "", `工具：${toolName(s.tool)}`]);
    $("#active-filters").innerHTML = c.map(([k, v, label]) =>
      `<button type="button" class="chip" data-k="${k}" data-v="${v}" aria-label="${esc(label)} の条件を外す">${esc(label)}${icon("close")}</button>`).join("");
  }

  function render() {
    const s = state();
    $("#budget-out").textContent = s.budget < +budget.max ? `${yen(s.budget)}まで` : "上限なし";
    $("#q-clear").hidden = !qInput.value;
    const list = filter(s);
    $("#count").textContent = list.length;
    $("#results").innerHTML = list.map(w => workCard(w, { highlight: s.q })).join("");
    $("#empty").hidden = list.length > 0;
    chips(s); writeURL(s); observeReveal($("#results"));
    $("#filter-toggle").innerHTML = `${icon("filter")}絞り込み${$$(".chip").length ? `（${$$(".chip").length}）` : ""}`;
  }

  // 入力イベント（キーワードは入力のたびに少し待ってから検索）
  let timer;
  qInput.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(render, 180); });
  form.addEventListener("change", e => { if (e.target !== qInput) render(); });
  budget.addEventListener("input", render);
  $("#sort").addEventListener("change", render);
  $("#q-clear").addEventListener("click", () => { qInput.value = ""; qInput.focus(); render(); });
  const reset = () => { history.replaceState(null, "", "works.html"); readURL(); render(); };
  $("#reset").addEventListener("click", reset);
  $("#empty-reset").addEventListener("click", reset);

  // 条件チップをクリックで個別解除
  $("#active-filters").addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    const { k, v } = b.dataset;
    if (k === "q") qInput.value = "";
    if (k === "cat" || k === "level") { const i = $(`input[name="${k}"][value="${v}"]`); if (i) i.checked = false; }
    if (k === "time") $('input[name="time"][value=""]').checked = true;
    if (k === "budget") budget.value = budget.max;
    if (k === "fav") $("#fav-only").checked = false;
    if (k === "tool") tool = "";
    render();
  });
  // 「お気に入りのみ」表示中に♡を外したら一覧から消す
  document.addEventListener("favorites:change", () => { if ($("#fav-only").checked) render(); });

  // スマホ用：絞り込みパネルの開閉
  const panel = $("#filters"), overlay = $("#overlay"), toggle = $("#filter-toggle");
  const openPanel = open => {
    panel.classList.toggle("is-open", open); overlay.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open); document.body.style.overflow = open ? "hidden" : "";
  };
  toggle.addEventListener("click", () => openPanel(true));
  overlay.addEventListener("click", () => openPanel(false));
  $("#filters-close").addEventListener("click", () => { openPanel(false); $("#result-heading").scrollIntoView({ block: "start" }); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") openPanel(false); });

  const focusSearch = () => {
    if (matchMedia("(max-width: 960px)").matches) openPanel(true);
    setTimeout(() => qInput.focus(), 50);
  };
  readURL(); render();
  if (location.hash === "#search") focusSearch();
  // ヘッダーの検索アイコンを一覧ページ上で押したとき
  $$('a[href="works.html#search"]').forEach(a => a.addEventListener("click", e => { e.preventDefault(); focusSearch(); }));
})();
