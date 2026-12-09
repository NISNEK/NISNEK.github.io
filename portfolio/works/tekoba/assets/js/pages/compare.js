/* 作品比較（最大3作品） */
(() => {
  const out = $("#compare-out");
  function pickers() {
    const list = Compare.all();
    $("#pickers").innerHTML = [0, 1, 2].map(i => `<div class="select"><label class="sr-only" for="pick-${i}">比較する作品${i + 1}</label><select id="pick-${i}" data-i="${i}">
      <option value="">${i < 2 ? `作品${i + 1}を選択…` : "作品3を選択（任意）…"}</option>
      ${WORKS.map(w => `<option value="${w.id}" ${list[i] === w.id ? "selected" : ""} ${list.includes(w.id) && list[i] !== w.id ? "disabled" : ""}>${esc(w.title)}</option>`).join("")}</select></div>`).join("");
  }
  $("#pickers").addEventListener("change", e => {
    const i = +e.target.dataset.i, list = Compare.all();
    const next = [0, 1, 2].map(k => k === i ? e.target.value : list[k] || "").filter(Boolean);
    Compare.set([...new Set(next)]);
  });
  $("#cmp-clear").addEventListener("click", () => { Compare.set([]); toast("比較の選択を解除しました"); });
  $("#cmp-sample").addEventListener("click", () => Compare.set(["wooden-box", "spice-rack", "kids-stool"]));

  function render() {
    pickers();
    const ws = Compare.all().map(getWork);
    if (ws.length < 2) {
      out.innerHTML = `<div class="empty">${icon("filter")}<h3>${ws.length ? "もう1作品選んでください" : "比較する作品を選んでください"}</h3><p>2作品以上選ぶと比較表が表示されます。作品一覧のカードにある「比較に追加」からも選べます。</p><div class="btn-row" style="justify-content:center"><a class="btn btn--primary" href="works.html">作品一覧から選ぶ</a></div></div>`;
      return;
    }
    const cost = ws.map(w => workCost(w)), time = ws.map(w => w.time), lv = ws.map(w => w.level);
    const best = (arr, v) => arr.filter(x => x === Math.min(...arr)).length < arr.length && v === Math.min(...arr) ? "best" : "";
    const allTools = [...new Set(ws.flatMap(w => w.tools))].sort((a, b) => ws.filter(w => w.tools.includes(b)).length - ws.filter(w => w.tools.includes(a)).length);
    const row = (label, cells) => `<tr><th scope="row">${label}</th>${cells.join("")}</tr>`;
    out.innerHTML = `<div class="table-wrap" style="border:0;border-radius:var(--radius-lg)"><table class="compare-table">
      <caption class="sr-only">作品の比較表</caption>
      <thead><tr><th scope="col" style="width:150px"><span class="sr-only">項目</span></th>${ws.map(w => `<th scope="col" class="c-head"><img src="${workImage(w)}" alt=""><a href="work.html?id=${w.id}">${esc(w.title)}</a><button type="button" class="text-btn" data-compare-remove="${w.id}" style="margin-top:6px">比較から外す</button></th>`).join("")}</tr></thead>
      <tbody>
        ${row("カテゴリー", ws.map(w => `<td>${catName(w.category)}</td>`))}
        ${row("材料費", ws.map((w, i) => `<td><span class="big ${best(cost, cost[i])}">${yen(cost[i])}</span><br><small style="color:var(--ink-3)">材料 ${materialsOf(w).length}点</small></td>`))}
        ${row("作業時間", ws.map((w, i) => `<td><span class="big ${best(time, time[i])}">${fmtTime(time[i])}</span></td>`))}
        ${row("乾燥・待ち時間", ws.map(w => `<td>${w.dryTime ? fmtTime(w.dryTime) : "なし"}</td>`))}
        ${row("難易度", ws.map((w, i) => `<td><span class="${best(lv, lv[i])}">${levelDots(w.level)} ${LEVELS[w.level]}</span></td>`))}
        ${row("工程数", ws.map(w => `<td>${w.steps.length}工程</td>`))}
        ${row("完成サイズ", ws.map(w => { const s = workSize(w); return `<td>幅 ${s.w}<br>奥行 ${s.d}<br>高さ ${s.h} <small>mm</small>${w.dims ? `<br><a class="text-btn" href="cutplan.html?id=${w.id}">寸法を変える</a>` : ""}</td>`; }))}
        ${row(`必要な工具<br><small style="font-weight:400">太字は共通の工具</small>`, ws.map(w => `<td><ul class="tool-matrix">${allTools.map(t => `<li class="${w.tools.includes(t) ? "" : "no"} ${ws.every(x => x.tools.includes(t)) ? "common" : ""}">${esc(toolShort(t))}</li>`).join("")}</ul></td>`))}
        ${row("タグ", ws.map(w => `<td><ul class="tag-list">${w.tags.map(t => `<li><span class="tag">#${esc(t)}</span></li>`).join("")}</ul></td>`))}
        ${row("", ws.map(w => `<td><div style="display:grid;gap:6px"><a class="btn btn--primary btn--sm" href="work.html?id=${w.id}">作り方を見る</a><button type="button" class="btn btn--light btn--sm" data-shop-add="${w.id}">買い物リストに追加</button></div></td>`))}
      </tbody></table></div>
      <p class="hint">★ は比較している作品の中で、いちばん安い・短い・やさしい値です。材料費と完成サイズは標準の寸法で計算しています。</p>`;
  }
  document.addEventListener("compare:change", render);
  addEventListener("storage", e => { if (e.key === Compare.KEY) render(); });
  render();
})();
