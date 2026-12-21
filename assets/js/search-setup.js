const ninjaKeys = document.querySelector("ninja-keys");
ninjaKeys.classList.toggle("dark", determineComputedTheme() === "dark");

function updateSearchLanguage() {
  ninjaKeys.setAttribute("placeholder", document.documentElement.lang === "zh-Hans" ? "搜索本站" : "Type to start searching");
}

updateSearchLanguage();
new MutationObserver(updateSearchLanguage).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

const openSearchModal = () => ninjaKeys.open();
