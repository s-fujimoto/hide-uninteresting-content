(() => {
  const RELEVANT_LABELS = ["関連が強い", "関連性が高い", "most relevant"];

  const isRelevantSection = (section) =>
    [...section.querySelectorAll("#title, h2, h3, span")].some(
      (el) =>
        // 動画のタイトルではなく、セクションの見出しだけを見る
        !el.closest("ytd-rich-item-renderer") &&
        RELEVANT_LABELS.includes(el.textContent.trim().toLowerCase())
    );

  const apply = () => {
    // YouTube はページ遷移時に要素を使い回すため、対象外になったら印を外す
    for (const section of document.querySelectorAll("ytd-rich-section-renderer")) {
      if (isRelevantSection(section)) section.dataset.xhrHidden = "true";
      else delete section.dataset.xhrHidden;
    }
  };

  let scheduled = false;
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      apply();
    });
  };

  new MutationObserver(schedule).observe(document, {
    childList: true,
    subtree: true,
    characterData: true,
  });
  schedule();
})();
