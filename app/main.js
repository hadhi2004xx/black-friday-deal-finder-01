// Bootstraps the deal finder: reads the controls, keeps the filter state,
// renders the list or a single deal from the hash route, and re-renders on
// every change. No network: all data lives in deals.js.

import { CATEGORIES, STORES } from "./deals.js";
import { renderCompare, renderDetail, renderList, renderStats } from "./render.js";

const state = { q: "", category: "All", store: "All", minDiscount: 0, sort: "pct", newLowsOnly: false };

function option(value, label) {
  const o = document.createElement("option");
  o.value = value;
  o.textContent = label;
  return o;
}

function buildControls() {
  const cat = document.getElementById("filter-category");
  cat.appendChild(option("All", "All categories"));
  for (const c of CATEGORIES) cat.appendChild(option(c, c));
  const store = document.getElementById("filter-store");
  store.appendChild(option("All", "All stores"));
  for (const s of STORES) store.appendChild(option(s, s));
  const disc = document.getElementById("filter-discount");
  for (const [v, l] of [["0", "Any discount"], ["20", "20% off or more"], ["30", "30% off or more"], ["40", "40% off or more"], ["50", "50% off or more"]]) {
    disc.appendChild(option(v, l));
  }
  const sort = document.getElementById("sort");
  for (const [v, l] of [["pct", "Biggest discount %"], ["save", "Biggest $ saving"], ["price-asc", "Lowest sale price"], ["price-desc", "Highest sale price"]]) {
    sort.appendChild(option(v, l));
  }
}

function readControls() {
  state.q = document.getElementById("search").value;
  state.category = document.getElementById("filter-category").value;
  state.store = document.getElementById("filter-store").value;
  state.minDiscount = Number(document.getElementById("filter-discount").value);
  state.sort = document.getElementById("sort").value;
  state.newLowsOnly = document.getElementById("filter-newlow").checked;
}

function route() {
  const hash = window.location.hash || "#/";
  const listView = document.getElementById("list-view");
  const detailView = document.getElementById("detail-view");
  const compareView = document.getElementById("compare-view");
  if (hash.startsWith("#/deal/")) {
    listView.hidden = true;
    compareView.hidden = true;
    detailView.hidden = false;
    renderDetail(detailView, hash.slice("#/deal/".length));
    window.scrollTo(0, 0);
  } else {
    detailView.hidden = true;
    listView.hidden = false;
    compareView.hidden = false;
    renderList(document.getElementById("deal-list"), state, document.getElementById("result-count"));
  }
}

function clearFilters() {
  document.getElementById("search").value = "";
  document.getElementById("filter-category").value = "All";
  document.getElementById("filter-store").value = "All";
  document.getElementById("filter-discount").value = "0";
  document.getElementById("sort").value = "pct";
  document.getElementById("filter-newlow").checked = false;
  readControls();
  route();
}

buildControls();
renderStats(document.getElementById("stats"));
renderCompare(document.getElementById("compare-view"));
for (const id of ["search", "filter-category", "filter-store", "filter-discount", "sort", "filter-newlow"]) {
  const el = document.getElementById(id);
  el.addEventListener(el.tagName === "SELECT" || el.type === "checkbox" ? "change" : "input", () => {
    readControls();
    route();
  });
}
document.getElementById("reset-filters").addEventListener("click", clearFilters);
window.addEventListener("clear-filters", clearFilters);
window.addEventListener("hashchange", route);
readControls();
route();
