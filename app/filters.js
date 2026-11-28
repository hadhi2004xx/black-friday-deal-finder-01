// Filtering and sorting for the deal finder. Pure functions over the deals
// array so the list, the counts and the detail view always agree.

import { discountPct, saveAmount } from "./deals.js";

export function applyFilters(deals, state) {
  const q = (state.q || "").trim().toLowerCase();
  return deals.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (state.minDiscount > 0 && discountPct(d) < state.minDiscount) return false;
    if (state.newLowsOnly && d.verdict !== "new-low") return false;
    if (q) {
      const hay = (d.product + " " + d.brand + " " + d.store + " " + d.category).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function applySort(deals, sort) {
  const rows = deals.slice();
  if (sort === "pct") rows.sort((a, b) => discountPct(b) - discountPct(a) || saveAmount(b) - saveAmount(a));
  else if (sort === "save") rows.sort((a, b) => saveAmount(b) - saveAmount(a));
  else if (sort === "price-asc") rows.sort((a, b) => a.sale - b.sale);
  else if (sort === "price-desc") rows.sort((a, b) => b.sale - a.sale);
  else rows.sort((a, b) => discountPct(b) - discountPct(a));
  return rows;
}

export function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

export function countBy(deals, key) {
  const out = {};
  for (const d of deals) out[d[key]] = (out[d[key]] || 0) + 1;
  return out;
}
