/* お気に入り一覧 */
(() => {
  const clearBtn = $("#clear-all");
  let confirming = false, confirmTimer;
  function render() {
    const list = Favorites.all().map(getWork);
    $("#count").textContent = list.length;
    $("#fav-list").innerHTML = list.map(w => workCard(w)).join("");
    $("#empty").hidden = list.length > 0;
    clearBtn.hidden = list.length === 0;
    $("#fav-total").textContent = list.length ? `材料費の合計 ${yen(list.reduce((s, w) => s + workCost(w), 0))}` : "";
    observeReveal($("#fav-list"));
  }
  document.addEventListener("favorites:change", render);
  addEventListener("storage", e => { if (e.key === Favorites.KEY) render(); });

  // 「すべて解除」は2回押しで確定（誤操作防止）
  clearBtn.addEventListener("click", () => {
    if (!confirming) {
      confirming = true; clearBtn.textContent = "もう一度押すと解除します"; clearBtn.style.borderColor = "var(--danger)";
      confirmTimer = setTimeout(resetBtn, 3000); return;
    }
    const backup = Favorites.all();
    store.set(Favorites.KEY, []); updateFavBadge(); resetBtn(); render();
    toast(`すべて解除しました <a href="#" id="undo">元に戻す</a>`);
    $("#undo").addEventListener("click", e => { e.preventDefault(); store.set(Favorites.KEY, backup); updateFavBadge(); render(); toast("元に戻しました"); });
  });
  function resetBtn() { confirming = false; clearTimeout(confirmTimer); clearBtn.textContent = "すべて解除"; clearBtn.style.borderColor = ""; }
  render();
})();
