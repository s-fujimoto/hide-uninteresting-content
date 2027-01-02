(() => {
  const FOR_YOU_LABELS = ["おすすめ", "For you"];
  const WHO_TO_FOLLOW_LABELS = ["おすすめユーザー", "Who to follow", "You might like"];

  const setHidden = (el, hidden) => {
    if (hidden) {
      if (el.dataset.xhrHidden !== "true") el.dataset.xhrHidden = "true";
    } else if (el.dataset.xhrHidden) {
      delete el.dataset.xhrHidden;
    }
  };

  const findHomeTabs = () => {
    const tabs = [...document.querySelectorAll('main [role="tablist"] [role="tab"]')];
    // 新画面は data-pinned-timeline、旧画面はタブの文字で見分ける
    const forYou =
      tabs.find((t) => t.dataset.pinnedTimeline === "for-you") ||
      tabs.find((t) => FOR_YOU_LABELS.includes(t.innerText.trim()));
    if (!forYou) return {};

    const siblings = tabs.filter(
      (t) => t !== forYou && t.closest('[role="tablist"]') === forYou.closest('[role="tablist"]')
    );
    const following =
      siblings.find((t) => t.dataset.pinnedTimeline === "following") || siblings[0];
    return { forYou, following };
  };

  // 新画面の右サイドバー。旧画面の欄は content.css だけで隠す
  const hideWhoToFollow = () => {
    for (const section of document.querySelectorAll("aside section")) {
      const isWhoToFollow = [...section.querySelectorAll("h2")].some(
        (h) =>
          h.closest("section") === section &&
          WHO_TO_FOLLOW_LABELS.includes(h.textContent.trim())
      );
      setHidden(section, isWhoToFollow);
    }
  };

  const hideForYou = () => {
    const root = document.documentElement;
    const { forYou, following } = location.pathname === "/home" ? findHomeTabs() : {};
    if (!forYou) {
      root.removeAttribute("data-xhr-foryou");
      return;
    }

    // 外枠 (role=presentation) があれば、それごと隠す
    setHidden(forYou.closest('[role="presentation"]') || forYou, true);

    if (following && forYou.getAttribute("aria-selected") === "true") {
      root.setAttribute("data-xhr-foryou", "true");
      following.click();
    } else {
      root.removeAttribute("data-xhr-foryou");
    }
  };

  const apply = () => {
    hideWhoToFollow();
    hideForYou();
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
    attributes: true,
    attributeFilter: ["aria-selected"],
  });
  schedule();
})();
