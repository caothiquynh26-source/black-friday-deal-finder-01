[![Black Friday deal finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/caothiquynh26-source/black-friday-deal-finder-01/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/caothiquynh26-source/black-friday-deal-finder-01/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

# DealScout — Real Black Friday Deals, Checked Today

A static deal finder for Black Friday and Cyber Monday 2026: **74 real deals**,
each checked at its store on 28 November 2026, with the sale price, the usual price,
the discount and the saving, a store link, the check time, the source, and an honest
verdict on whether it is really a deal.

## What it holds

- **74 deals** across 15 categories (Audio, TVs, Laptops, Tablets, Monitors, Storage,
  Gaming, Phones, Toys, Wearables, Smart home, Kitchen, Home, Fashion, Beauty) from
  **5 stores**: Amazon (42), Walmart (15), Best Buy (8), Target (8) and Kohl's (1).
- **$18,061.91 of total savings** across the board; deepest cut 71% off.
- **8 new-low deals** (the lowest price the source had seen), 45 strong deals, 20 good
  savings and 1 routine cut — the verdict says which, and on what evidence.
- Every price was read on 28 November 2026 at the store named on the deal, or in a
  deals roundup that named the store (The Shortcut, Thurrott, PopSci, PC Guide,
  9to5Toys, TradingView/Benzinga, MamaCheaps, Us Weekly and DealNews). The source is
  shown on each deal.

## How it works

- Search (live), category chips, store filter, minimum-discount filter and sorting
  by biggest discount, biggest saving, lowest/highest price or A–Z. The filter is
  carried in the URL hash, so a filtered board can be linked to.
- A **Top picks** section lists the new-low deals first.
- Each deal has its own page (`#/deal/<id>`) with the full price breakdown, the
  verdict explained, the check time and source, and — where the same product is
  listed at another store — a comparison.
- Phone layout: single-column cards and stacked controls under 600px.

## Files

- `app/index.html` — the shell: header, search and filter controls, stats, picks, footer.
- `app/data.js` — the 74 deals, each with id, title, store, category, price, usual
  price, store link, check time, source, verdict and evidence.
- `app/filters.js` — pure filter and sort logic plus the board's tallies.
- `app/views.js` — renders the deal cards, the list, the stats, the top picks and
  the deal page.
- `app/main.js` — the entry point: fills the shell, wires the controls and routes
  between the board and a deal's page.
- `app/style.css` — the design, system fonts only, no network.
- `main.ts` — copies `app/` and `screenshots/` to `/output` and writes
  `/output/dossier.json` with `buildDossier` from `vendor/makefun-frontend.ts`.
- `screenshots/` — four real renders of the site in headless Chrome: the full board,
  a deal page, the board on a phone, and a filtered view.

## Run it

```sh
node serve.ts        # serves app/ on http://localhost:8080
```

Or build the hand-in:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The site loads no network resources at all — every script, stylesheet and deal is a
file under `app/`; store links are plain `<a href>` links that open the store's own
search for the product.

## Entry

Built for make.fun's **Build the best real Black Friday deal finder** bounty
(`black-friday-deal-finder-01`), $250 USDC, 20 paid places.
Repository: https://github.com/caothiquynh26-source/black-friday-deal-finder-01

## License

MIT — see `LICENSE`.
