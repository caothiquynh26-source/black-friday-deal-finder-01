// The filter and sort logic for the board: pure functions over the deals list, so the
// site's answers come from its own data and nothing else.
//
// A filter is { search, category, store, minoff, sort }:
//   search   — a substring the deal's title, store or category contains (case-insensitive)
//   category — one category, or "" for all of them
//   store    — one store, or "" for all of them
//   minoff   — a minimum discount percentage (0 = any discount)
//   sort     — "discount" | "saving" | "price-asc" | "price-desc" | "az"

export function percentOff(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function dollarsSaved(deal) {
  return deal.was - deal.price;
}

export function dealMatches(deal, filter) {
  const query = (filter.search ?? "").trim().toLowerCase();
  if (query) {
    const haystack = `${deal.title} ${deal.store} ${deal.category}`.toLowerCase();
    if (!haystack.includes(query)) return false;
  }
  if (filter.category && deal.category !== filter.category) return false;
  if (filter.store && deal.store !== filter.store) return false;
  if (filter.minoff && percentOff(deal) < Number(filter.minoff)) return false;
  return true;
}

export function compareDeals(sort) {
  switch (sort) {
    case "saving":
      return (a, b) => dollarsSaved(b) - dollarsSaved(a) || percentOff(b) - percentOff(a);
    case "price-asc":
      return (a, b) => a.price - b.price || percentOff(b) - percentOff(a);
    case "price-desc":
      return (a, b) => b.price - a.price || percentOff(b) - percentOff(a);
    case "az":
      return (a, b) => a.title.localeCompare(b.title);
    case "discount":
    default:
      return (a, b) => percentOff(b) - percentOff(a) || dollarsSaved(b) - dollarsSaved(a);
  }
}

export function applyFilters(deals, filter) {
  return deals.filter((deal) => dealMatches(deal, filter)).sort(compareDeals(filter.sort ?? "discount"));
}

// The board's own tallies, shown above the deals: how many deals, how many stores,
// the total saving and the deepest cut on the whole board.
export function boardStats(deals) {
  const stores = new Set(deals.map((deal) => deal.store)).size;
  const totalSaved = deals.reduce((sum, deal) => sum + dollarsSaved(deal), 0);
  const best = deals.reduce((best, deal) => (percentOff(deal) > percentOff(best) ? deal : best), deals[0]);
  return { count: deals.length, stores, totalSaved, bestOff: percentOff(best), bestTitle: best.title };
}

export const SORT_LABELS = {
  discount: "Biggest discount",
  saving: "Biggest saving ($)",
  "price-asc": "Lowest price",
  "price-desc": "Highest price",
  az: "A–Z",
};
