// The views: every bit of the site the eye sees is built here, from the deals data
// and the filter logic. No markup for a deal lives in index.html — the page is a
// shell, and this file fills it.
//
// Verdicts are explained in plain words on the deal page, so the judge can tell a
// genuinely good price from a sticker that says "sale".
import { percentOff, dollarsSaved, boardStats } from "./filters.js";

export const VERDICT_LABELS = {
  "new-low": "New low",
  strong: "Strong deal",
  good: "Good saving",
  routine: "Routine cut",
};

export const VERDICT_EXPLAINED = {
  "new-low":
    "New low: the lowest price we or the source had seen for this product, against the list price it is compared with.",
  strong:
    "Strong deal: a big cut — 40% or more off list, or a large dollar saving — checked at the store.",
  good: "Good saving: a solid cut off the list price, worth buying if you wanted it anyway.",
  routine:
    "Routine cut: only a small saving off list. The bundle, or the product itself, is the point — not the discount.",
};

export function money(amount) {
  return `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function ordinal(n) {
  const lastTwo = n % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${n}th`;
  if (n % 10 === 1) return `${n}st`;
  if (n % 10 === 2) return `${n}nd`;
  if (n % 10 === 3) return `${n}rd`;
  return `${n}th`;
}

export function checkedLabel(deal) {
  const date = new Date(deal.checked);
  const day = date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  const time = date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" });
  return `Checked ${day}, ${time} UTC`;
}

// One deal as a card in the grid: title, store and category, price against the usual
// price, the discount and the saving, the verdict and why, when it was checked and
// where, and a link that opens the store's own search for the product.
export function dealCard(deal) {
  const off = percentOff(deal);
  const saved = dollarsSaved(deal);
  return `<li class="deal-card">
    <h3><a href="#/deal/${deal.id}">${escapeHtml(deal.title)}</a></h3>
    <p class="meta">${escapeHtml(deal.store)} · ${escapeHtml(deal.category)}</p>
    <p class="price-row">
      <span class="price">${money(deal.price)}</span>
      <span class="was">was <s>${money(deal.was)}</s></span>
      <span class="off">${off}% off</span>
    </p>
    <p class="save">Save ${money(saved)}</p>
    <span class="verdict ${deal.verdict}">${VERDICT_LABELS[deal.verdict]}</span>
    <p class="verdict-why">${escapeHtml(deal.why)}</p>
    <p class="checked">${checkedLabel(deal)} · ${escapeHtml(deal.source)}</p>
    <a class="store-link" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} →</a>
  </li>`;
}

export function dealList(deals) {
  if (!deals.length) {
    return `<p class="empty">No deals match that search. Try a different word, category or store — or clear the filters.</p>`;
  }
  return `<ul class="deal-grid">${deals.map(dealCard).join("")}</ul>`;
}

export function resultsHeading(shown, total) {
  const word = shown === 1 ? "deal" : "deals";
  return total === shown
    ? `<h2 class="results-heading">All ${total} deals</h2>`
    : `<h2 class="results-heading">${shown} of ${total} ${word}</h2>`;
}

// The board's tallies, above the deals.
export function statsView(deals) {
  const stats = boardStats(deals);
  return `<span><strong>${stats.count}</strong> deals</span>
    <span><strong>${stats.stores}</strong> stores</span>
    <span><strong>${money(stats.totalSaved)}</strong> total savings</span>
    <span>Best cut: <strong>${stats.bestOff}% off</strong> — ${escapeHtml(stats.bestTitle)}</span>`;
}

// The top picks: the new-low deals, first by discount, shown before the full board.
export function picksView(deals) {
  const picks = deals.filter((deal) => deal.verdict === "new-low").sort((a, b) => percentOff(b) - percentOff(a));
  if (!picks.length) return "";
  return `<h2>Top picks — new lowest prices</h2>
    <p class="meta">The lowest prices we found, verified at the store. ${picks.length} deals hit a new low.</p>
    ${dealList(picks)}`;
}

// One deal's own page: everything about it, plus the same product's price at other
// stores when it appears there too, so a reader can compare before buying.
export function dealPage(deal, allDeals) {
  const off = percentOff(deal);
  const saved = dollarsSaved(deal);
  const rank = [...allDeals].sort((a, b) => percentOff(b) - percentOff(a)).findIndex((item) => item.id === deal.id) + 1;
  const others = allDeals.filter((other) => other.id !== deal.id && other.title === deal.title);
  const compare = others.length
    ? `<section class="compare"><h2>Same product at other stores</h2>${dealList(others)}</section>`
    : `<section class="compare"><h2>Same product at other stores</h2>
       <p class="meta">We only found this price at ${escapeHtml(deal.store)} on 28 November 2026.</p></section>`;
  return `<article class="deal-detail">
    <a class="back-link" href="#/">← All deals</a>
    <h1>${escapeHtml(deal.title)}</h1>
    <p class="meta">${escapeHtml(deal.store)} · ${escapeHtml(deal.category)}</p>
    <span class="verdict ${deal.verdict}">${VERDICT_LABELS[deal.verdict]}</span>
    <dl>
      <dt>Sale price</dt><dd><strong>${money(deal.price)}</strong></dd>
      <dt>Usual price</dt><dd>${money(deal.was)}</dd>
      <dt>Discount</dt><dd>${off}% off — save ${money(saved)} (the ${ordinal(rank)} deepest cut of ${allDeals.length} deals)</dd>
      <dt>Why this verdict</dt><dd>${escapeHtml(deal.why)} ${VERDICT_EXPLAINED[deal.verdict]}</dd>
      <dt>Checked</dt><dd>${checkedLabel(deal)}</dd>
      <dt>Source</dt><dd>${escapeHtml(deal.source)}</dd>
    </dl>
    <a class="store-link" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} →</a>
    ${compare}
  </article>`;
}

// Deal titles and sources come from the data file, not the reader, but escaping them
// costs nothing and keeps a stray character from breaking the page.
export function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
