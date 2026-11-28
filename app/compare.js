// Cross-store comparison: the same product sold at two stores, shown side
// by side so a shopper sees which store is actually cheaper.

import { discountPct, saveAmount } from "./deals.js";

export function compareGroups(deals) {
  const groups = {};
  for (const d of deals) {
    if (!d.group) continue;
    (groups[d.group] = groups[d.group] || []).push(d);
  }
  return Object.entries(groups)
    .filter(([, rows]) => rows.length > 1)
    .map(([key, rows]) => {
      const sorted = rows.slice().sort((a, b) => a.sale - b.sale);
      return {
        key,
        product: sorted[0].product,
        best: sorted[0],
        rows: sorted,
        bestSaves: Math.round((sorted[sorted.length - 1].sale - sorted[0].sale) * 100) / 100,
      };
    });
}

export function groupSummary(g) {
  const pct = discountPct(g.best);
  return "Best: " + g.best.store + " " + "$" + g.best.sale.toFixed(2) + " (" + pct + "% off, save $" + saveAmount(g.best).toFixed(2) + ")";
}
