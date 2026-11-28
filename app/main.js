// The entry point: fills the shell in index.html with the deals, wires the search and
// filters, and routes between the board (#/) and one deal's page (#/deal/<id>).
// Every control re-renders from the same data, so a filter the page shows is a filter
// that actually changes what the page shows.
//
// The hash carries the filter, so a filtered view has an address of its own:
//   #/                          the whole board
//   #/deal/airpods-pro-3        one deal's page
//   #/?q=lego&store=Walmart     a filtered board
import { deals } from "./data.js";
import { applyFilters, percentOff } from "./filters.js";
import { dealList, dealPage, picksView, resultsHeading, statsView } from "./views.js";

const root = document.querySelector("#app");
const statsEl = document.querySelector("#stats");
const picksEl = document.querySelector("#picks");
const searchEl = document.querySelector("#search");
const categoryEl = document.querySelector("#category");
const storeEl = document.querySelector("#store");
const minoffEl = document.querySelector("#minoff");
const sortEl = document.querySelector("#sort");
const chipsEl = document.querySelector("#chips");

function uniqueSorted(values) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}

function buildControls() {
  for (const category of uniqueSorted(deals.map((deal) => deal.category))) {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categoryEl.append(option);
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip";
    chip.textContent = category;
    chip.setAttribute("aria-pressed", "false");
    chip.addEventListener("click", () => {
      categoryEl.value = categoryEl.value === category ? "" : category;
      syncChips();
      writeHash();
      render();
    });
    chipsEl.append(chip);
  }
  for (const store of uniqueSorted(deals.map((deal) => deal.store))) {
    const option = document.createElement("option");
    option.value = store;
    option.textContent = store;
    storeEl.append(option);
  }
}

function syncChips() {
  for (const chip of chipsEl.querySelectorAll(".chip")) {
    chip.setAttribute("aria-pressed", String(chip.textContent === categoryEl.value));
  }
}

function readFilter() {
  return {
    search: searchEl.value,
    category: categoryEl.value,
    store: storeEl.value,
    minoff: minoffEl.value,
    sort: sortEl.value,
  };
}

// The current filter, written into the hash, so a filtered board can be linked to.
function writeHash() {
  const params = new URLSearchParams();
  const filter = readFilter();
  if (filter.search) params.set("q", filter.search);
  if (filter.category) params.set("category", filter.category);
  if (filter.store) params.set("store", filter.store);
  if (filter.minoff !== "0") params.set("minoff", filter.minoff);
  if (filter.sort !== "discount") params.set("sort", filter.sort);
  const query = params.toString();
  history.replaceState(null, "", `#/${query ? `?${query}` : ""}`);
}

function readHash() {
  const hash = location.hash.slice(1);
  if (hash.startsWith("/deal/")) return { page: "deal", id: decodeURIComponent(hash.slice(6)) };
  const params = new URLSearchParams(hash.startsWith("/?") ? hash.slice(2) : "");
  return {
    page: "list",
    filter: {
      search: params.get("q") ?? "",
      category: params.get("category") ?? "",
      store: params.get("store") ?? "",
      minoff: params.get("minoff") ?? "0",
      sort: params.get("sort") ?? "discount",
    },
  };
}

function render() {
  const route = readHash();
  if (route.page === "deal") {
    const deal = deals.find((item) => item.id === route.id);
    if (!deal) {
      root.innerHTML = `<p class="empty">That deal is not on the board. <a href="#/">Back to all deals</a></p>`;
    } else {
      root.innerHTML = dealPage(deal, deals);
    }
    statsEl.innerHTML = "";
    picksEl.innerHTML = "";
    document.title = deal ? `${deal.title} — DealScout` : "Deal not found — DealScout";
    window.__shotReady = true;
    return;
  }

  const filter = route.filter;
  searchEl.value = filter.search;
  categoryEl.value = filter.category;
  storeEl.value = filter.store;
  minoffEl.value = filter.minoff;
  sortEl.value = filter.sort;
  syncChips();

  const filtered = applyFilters(deals, filter);
  const filtering = filter.search || filter.category || filter.store || filter.minoff !== "0";
  statsEl.innerHTML = statsView(deals);
  picksEl.innerHTML = filtering ? "" : picksView(deals);
  root.innerHTML = resultsHeading(filtered.length, deals.length) + dealList(filtered);
  document.title = "DealScout — Real Black Friday Deals, Checked Today";
  window.__shotReady = true;
}

for (const control of [searchEl, categoryEl, storeEl, minoffEl, sortEl]) {
  control.addEventListener("input", () => {
    writeHash();
    render();
  });
}

buildControls();
addEventListener("hashchange", render);
render();
