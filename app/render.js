// Rendering for the deal finder: the stats strip, the cross-store compare
// strip, the deal table and the single-deal detail view.

import { CHECKED_LABEL, DEALS, discountPct, saveAmount, verdictLabel } from "./deals.js";
import { applyFilters, applySort, countBy, money } from "./filters.js";
import { compareGroups } from "./compare.js";

export function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function renderStats(el) {
  const totalSave = DEALS.reduce((n, d) => n + saveAmount(d), 0);
  const best = applySort(DEALS, "pct")[0];
  const stores = countBy(DEALS, "store");
  const storeBits = Object.entries(stores)
    .map(([s, n]) => s + " " + n)
    .join(" · ");
  el.innerHTML =
    "<div class='stat'><span class='stat-num'>" + DEALS.length + "</span><span class='stat-lab'>verified deals</span></div>" +
    "<div class='stat'><span class='stat-num'>" + money(totalSave) + "</span><span class='stat-lab'>total savings if you bought one of each</span></div>" +
    "<div class='stat'><span class='stat-num'>" + discountPct(best) + "%</span><span class='stat-lab'>deepest cut: " + esc(best.product.split(" ").slice(0, 4).join(" ")) + "</span></div>" +
    "<div class='stat'><span class='stat-num'>4</span><span class='stat-lab'>stores — " + esc(storeBits) + "</span></div>" +
    "<div class='stat'><span class='stat-num'>28 Nov</span><span class='stat-lab'>prices checked " + CHECKED_LABEL + "</span></div>";
}

export function renderCompare(el) {
  const groups = compareGroups(DEALS);
  if (!groups.length) {
    el.innerHTML = "";
    return;
  }
  let html = "<h2>Same product, two stores — who is actually cheaper?</h2><div class='compare-grid'>";
  for (const g of groups) {
    html += "<article class='compare-card'><h3>" + esc(g.product) + "</h3><table class='compare-table'><thead><tr><th>Store</th><th>Sale</th><th>Usual</th><th>Off</th></tr></thead><tbody>";
    for (const r of g.rows) {
      const best = r === g.best;
      html += "<tr" + (best ? " class='best-row'" : "") + "><td>" + esc(r.store) + (best ? " ★ best" : "") + "</td><td class='num'>" + money(r.sale) + "</td><td class='num'>" + money(r.was) + "</td><td class='num'>" + discountPct(r) + "%</td></tr>";
    }
    html += "</tbody></table><p class='compare-note'>" + (g.bestSaves > 0 ? "Best price saves " + money(g.bestSaves) + " over the other store." : "Same price at both stores — pick either.") + "</p></article>";
  }
  html += "</div>";
  el.innerHTML = html;
}

export function dealRow(d) {
  const pct = discountPct(d);
  return (
    "<tr class='deal-row' data-id='" + esc(d.id) + "'>" +
    "<td class='c-product'><a class='deal-link' href='#/deal/" + esc(d.id) + "'>" + esc(d.product) + "</a>" +
    "<span class='deal-meta'>" + esc(d.brand) + " · " + esc(d.category) + "</span></td>" +
    "<td>" + esc(d.store) + "</td>" +
    "<td class='num sale'>" + money(d.sale) + "</td>" +
    "<td class='num'>" + money(d.was) + "</td>" +
    "<td class='num pct'>-" + pct + "%</td>" +
    "<td class='num save'>-" + money(saveAmount(d)) + "</td>" +
    "<td><span class='verdict v-" + esc(d.verdict) + "'>" + verdictLabel(d.verdict) + "</span>" +
    "<span class='deal-meta'>" + esc(d.note) + "</span></td>" +
    "<td class='c-action'><a class='store-btn' href='" + esc(d.url) + "' target='_blank' rel='noopener'>View at " + esc(d.store) + " ↗</a>" +
    "<span class='deal-meta'>Checked " + CHECKED_LABEL + "<br>Source: " + esc(d.source) + "</span></td>" +
    "</tr>"
  );
}

export function renderList(el, state, countEl) {
  const rows = applySort(applyFilters(DEALS, state), state.sort);
  countEl.textContent = rows.length + " of " + DEALS.length + " deals shown";
  if (!rows.length) {
    el.innerHTML =
      "<div class='empty'><p>No deals match those filters.</p>" +
      "<p>Try clearing the search, lowering the minimum discount, or picking All stores.</p>" +
      "<button id='clear-filters' type='button'>Clear all filters</button></div>";
    const btn = document.getElementById("clear-filters");
    if (btn) btn.addEventListener("click", () => window.dispatchEvent(new CustomEvent("clear-filters")));
    return;
  }
  el.innerHTML =
    "<table class='deal-table'><thead><tr><th>Product</th><th>Store</th><th>Sale price</th><th>Usual price</th><th>Discount</th><th>You save</th><th>Really a deal?</th><th>Buy</th></tr></thead>" +
    "<tbody>" + rows.map(dealRow).join("") + "</tbody></table>";
}

export function renderDetail(el, id) {
  const d = DEALS.find((x) => x.id === id);
  if (!d) {
    el.innerHTML = "<div class='empty'><p>That deal is not in this finder.</p><p><a href='#/'>Back to all deals</a></p></div>";
    return;
  }
  const pct = discountPct(d);
  const siblings = d.group ? DEALS.filter((x) => x.group === d.group && x.id !== d.id) : [];
  let sib = "";
  if (siblings.length) {
    sib = "<h3>Same product elsewhere</h3><ul class='sib-list'>";
    for (const s of siblings) {
      sib += "<li><a href='#/deal/" + esc(s.id) + "'>" + esc(s.store) + " — " + money(s.sale) + " (" + discountPct(s) + "% off)</a>" + (s.sale > d.sale ? " — this page is cheaper by " + money(s.sale - d.sale) : " — this page costs " + money(d.sale - s.sale) + " more") + "</li>";
    }
    sib += "</ul>";
  }
  el.innerHTML =
    "<p class='back'><a href='#/'>← All deals</a></p>" +
    "<article class='detail'><p class='detail-kicker'>" + esc(d.category) + " · " + esc(d.store) + "</p>" +
    "<h2>" + esc(d.product) + "</h2>" +
    "<div class='detail-prices'><div><span class='detail-num'>" + money(d.sale) + "</span><span class='detail-lab'>sale price</span></div>" +
    "<div><span class='detail-num'>" + money(d.was) + "</span><span class='detail-lab'>usual price</span></div>" +
    "<div><span class='detail-num'>-" + pct + "%</span><span class='detail-lab'>discount</span></div>" +
    "<div><span class='detail-num'>-" + money(saveAmount(d)) + "</span><span class='detail-lab'>you save</span></div></div>" +
    "<p><span class='verdict v-" + esc(d.verdict) + "'>" + verdictLabel(d.verdict) + "</span></p>" +
    "<p class='detail-note'>" + esc(d.note) + "</p>" +
    "<p class='detail-src'>Price checked " + CHECKED_LABEL + ". Source: " + esc(d.source) + ". " +
    "Prices move during Black Friday week; confirm the price on the store page before you buy.</p>" +
    "<p><a class='store-btn big' href='" + esc(d.url) + "' target='_blank' rel='noopener'>View at " + esc(d.store) + " ↗</a></p>" +
    sib + "</article>";
}
