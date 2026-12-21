/* 工具から作品を探す */
(() => {
  const PRESETS = {
    basic: ["saw", "measure", "sandpaper", "brush"],
    power: ["saw", "measure", "sandpaper", "brush", "driver"],
    all: USED_TOOLS.map(t => t.id),
    none: []
  };
  const GROUPS = [
    { title: "基本の手工具", ids: ["saw", "measure", "sandpaper", "brush", "cutter", "scissors", "level", "squeegee", "square"] },
    { title: "電動工具", ids: ["driver", "sander", "jigsaw", "circularsaw"] },
    { title: "あると便利", ids: ["drill", "clamp", "tacker", "sawguide", "wirebrush"] }
  ];
  let owned = MyTools.get() || PRESETS.basic.slice();

  const picker = $("#tool-picker");
  const listed = new Set();
  picker.innerHTML = GROUPS.map(g => {
    const tools = g.ids.map(id => USED_TOOLS.find(t => t.id === id)).filter(Boolean);
    tools.forEach(t => listed.add(t.id));
    return `<p class="tool-group-title">${g.title}</p><div class="tool-picks">${tools.map(pickHTML).join("")}</div>`;
  }).join("");
  const rest = USED_TOOLS.filter(t => !listed.has(t.id));
  if (rest.length) picker.insertAdjacentHTML("beforeend", `<p class="tool-group-title">その他</p><div class="tool-picks">${rest.map(pickHTML).join("")}</div>`);
  function pickHTML(t) {
    return `<div class="tool-pick"><input type="checkbox" id="t-${t.id}" value="${t.id}"><label for="t-${t.id}"><span class="tick" aria-hidden="true"></span><span>${esc(t.short)}<small>${t.count}作品で使用</small></span></label></div>`;
  }

  function sync() { $$("#tool-picker input").forEach(i => i.checked = owned.includes(i.value)); }
  picker.addEventListener("change", e => {
    const id = e.target.value; owned = e.target.checked ? [...owned, id] : owned.filter(x => x !== id);
    MyTools.set(owned); render();
  });
  $$("[data-preset]").forEach(b => b.addEventListener("click", () => { owned = PRESETS[b.dataset.preset].slice(); MyTools.set(owned); sync(); render(); }));

  const card = (w, miss) => `<article class="match-card reveal">
    <img src="${workImage(w)}" alt="" loading="lazy">
    <div>
      <h3><a href="work.html?id=${w.id}">${esc(w.title)}</a></h3>
      <div class="meta"><span>難易度 ${LEVELS[w.level]}</span><span>${fmtTime(w.time)}</span><span>${yen(workCost(w))}</span></div>
      <div class="need">${miss.length
        ? `<span style="font-size:.78rem;color:var(--ink-2)">不足：</span>${miss.map(t => `<span class="tool-chip tool-chip--miss">${esc(toolShort(t))}</span>`).join("")}`
        : `<span class="tool-chip tool-chip--have">${icon("check", 'style="width:12px;height:12px"')}必要な工具 ${w.tools.length}点すべてあり</span>`}</div>
    </div>
  </article>`;

  function render() {
    $("#pick-count").textContent = `${owned.length}点`;
    const rows = WORKS.map(w => ({ w, miss: missingTools(w, owned) }));
    const ready = rows.filter(r => !r.miss.length).sort((a, b) => a.w.level - b.w.level || workCost(a.w) - workCost(b.w));
    const near = rows.filter(r => r.miss.length >= 1 && r.miss.length <= 2).sort((a, b) => a.miss.length - b.miss.length || a.w.level - b.w.level);
    const far = rows.filter(r => r.miss.length > 2);

    // 1つ買い足すと作れるようになる作品数で工具をランキング
    const gain = {};
    rows.filter(r => r.miss.length === 1).forEach(r => gain[r.miss[0]] = (gain[r.miss[0]] || 0) + 1);
    const best = Object.entries(gain).sort((a, b) => b[1] - a[1]).slice(0, 3);

    $("#match-stats").innerHTML = `
      <div class="stat"><dt>選んだ工具</dt><dd>${owned.length}<small>点</small></dd></div>
      <div class="stat"><dt>今すぐ作れる</dt><dd style="color:var(--green)">${ready.length}<small>作品</small></dd></div>
      <div class="stat"><dt>あと1〜2点で作れる</dt><dd style="color:var(--accent-d)">${near.length}<small>作品</small></dd></div>
      <div class="stat"><dt>全作品</dt><dd>${WORKS.length}<small>作品</small></dd></div>`;

    let html = "";
    if (!owned.length) {
      html += `<div class="empty">${icon("tool")}<h3>持っている工具を選んでください</h3><p>工具を1つも持っていない場合は「基本セット」から始めるのがおすすめです。</p><button type="button" class="btn btn--primary" data-preset-go="basic">基本セットを選ぶ</button></div>`;
    } else {
      html += `<section class="match-section"><h2>${icon("check", 'style="width:22px;height:22px;color:var(--green)"')}今ある工具で作れる作品 <span class="badge badge--green">${ready.length}</span></h2>`;
      html += ready.length ? `<div class="match-list">${ready.map(r => card(r.w, [])).join("")}</div>`
        : `<div class="notice notice--info">${icon("alert")}<span>今の工具だけで作れる作品はまだありません。${near.length ? "下の「あと少しで作れる作品」で、足りない工具を確認してみましょう。" : "「基本セット」を選ぶと、作れる作品が見つかります。"}</span></div>`;
      html += `</section>`;
      if (best.length) {
        html += `<section class="match-section"><h2>買い足すと作れる作品が増える工具</h2><div class="panel" style="padding:18px 20px"><ol style="list-style:none;display:grid;gap:10px">${best.map(([id, n], i) => {
          const t = toolById(id);
          return `<li style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><span class="badge badge--accent">${i + 1}位</span><strong>${esc(t.name)}</strong><span style="font-size:.85rem;color:var(--ink-2)">＋${n}作品が作れるように（目安 ${esc(t.price)}）</span><button type="button" class="text-btn" data-add-tool="${id}">持っている工具に追加</button></li>`;
        }).join("")}</ol></div></section>`;
      }
      html += `<section class="match-section"><h2>あと少しの工具で作れる作品 <span class="badge badge--accent">${near.length}</span></h2>`;
      html += near.length ? `<div class="match-list">${near.map(r => card(r.w, r.miss)).join("")}</div>` : `<p class="hint">該当する作品はありません。</p>`;
      html += `</section>`;
      if (far.length) html += `<section class="match-section"><details><summary style="cursor:pointer;font-weight:700">工具が3点以上足りない作品（${far.length}）</summary><div class="match-list" style="margin-top:16px">${far.map(r => card(r.w, r.miss)).join("")}</div></details></section>`;
    }
    $("#match-result").innerHTML = html;
    observeReveal($("#match-result"));
  }
  $("#match-result").addEventListener("click", e => {
    const a = e.target.closest("[data-add-tool]");
    if (a) { owned = [...owned, a.dataset.addTool]; MyTools.set(owned); sync(); render(); toast(`${esc(toolShort(a.dataset.addTool))}を追加しました`); }
    const g = e.target.closest("[data-preset-go]");
    if (g) { owned = PRESETS[g.dataset.presetGo].slice(); MyTools.set(owned); sync(); render(); }
  });
  sync(); render();
})();
