import { highlightSearchTerm } from "./highlight-search-term.js";

const field = document.getElementById("bibsearch");
const filter = field.closest(".publication-filter");
const clearButton = filter.querySelector("button");
const status = document.getElementById("publication-results");

// Keep search results independent of whether a long author list has been expanded.
const years = Array.from(document.querySelectorAll("#publication-list > ol.bibliography"), (list) => {
  const heading = list.previousElementSibling;
  const year = heading.textContent.trim();
  const papers = Array.from(list.children, (item) => {
    const more = item.querySelector(".more-authors");
    if (more) {
      more.tabIndex = 0;
      more.setAttribute("role", "button");
      more.setAttribute("aria-expanded", "false");
      more.addEventListener("click", () => {
        more.setAttribute("aria-expanded", String(more.getAttribute("aria-expanded") !== "true"));
      });
      more.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          more.click();
        }
      });
    }
    const key = item.querySelector(".row > [id]").id;
    const text = [key, item.textContent, more?.dataset.authors].join(" ").toLowerCase();
    return { item, text };
  });
  return { heading, list, year, papers };
});

function applyFilter() {
  const query = field.value.trim().toLowerCase();
  const terms = query.split(/\s+/);
  let count = 0;

  for (const { heading, list, year, papers } of years) {
    let matches = 0;
    for (const { item, text } of papers) {
      item.hidden = !terms.every((term) => (/^\d{4}$/.test(term) ? term === year : text.includes(term)));
      if (!item.hidden) matches++;
    }
    heading.hidden = list.hidden = matches === 0;
    count += matches;
  }

  const chinese = document.documentElement.lang === "zh-Hans";
  field.placeholder = chinese ? "标题、作者或年份" : "Title, author or year";
  clearButton.hidden = !field.value;
  status.classList.toggle("sr-only", count > 0);
  if (count === 0) {
    status.textContent = chinese ? "没有找到匹配的论文。" : "No matching publications.";
  } else {
    status.textContent = chinese ? `共 ${count} 篇论文` : `${count} publication${count === 1 ? "" : "s"}`;
  }
  highlightSearchTerm({ search: query, selector: "#publication-list li:not([hidden])" });
}

function readHash() {
  let value = location.hash.slice(1);
  try {
    value = decodeURIComponent(value);
  } catch {
    // Keep a literal percent sign in a manually entered query.
  }
  // Preserve real anchors such as the footer's #top and individual citation keys.
  if (!document.getElementById(value)) field.value = value;
  applyFilter();
}

field.addEventListener("input", applyFilter);
clearButton.addEventListener("click", () => {
  field.value = "";
  applyFilter();
  field.focus();
});

new MutationObserver(applyFilter).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
window.addEventListener("hashchange", readHash);
readHash();
filter.hidden = false;
