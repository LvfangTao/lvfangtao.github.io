// Apply the saved language before the first paint and on history navigation.
(() => {
  const root = document.documentElement;
  const key = "site-language";

  function restore() {
    try {
      const saved = localStorage.getItem(key);
      if (saved === "en" || saved === "zh-Hans") root.lang = saved;
    } catch {
      // Language switching also works when storage is unavailable.
    }
  }

  restore();
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) restore();
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest("#language")) return;
    root.lang = root.lang === "en" ? "zh-Hans" : "en";
    try {
      localStorage.setItem(key, root.lang);
    } catch {
      // Keep the current selection for this page.
    }
  });
})();
