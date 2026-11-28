# DealHound — Black Friday deal finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/rendsstwn/makefun-black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/rendsstwn/makefun-black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

DealHound is a static Black Friday and Cyber Monday deal finder. It lists
40 real deals across tech, TVs, gaming, kitchen, home, beauty, fashion and
toys — each with its product, store, link to the store, sale price, usual
price, discount, and the time and source where its price was read. That is
40 deals from 5 stores in 8 categories, with 11 new lows and a biggest cut
of 68%.

## How the deals were checked

Every price was read on 28 November 2026, at the store named or in a deals
source that names the store and the price: The Shortcut, Popular Science,
Product Bible, FINCHANNEL, TradingView / Benzinga, Inksight, PCWorld,
DealNews, and Bloomingdale's own Black Friday sale page. The discount on
each card is worked out from the two prices, never copied from a headline.

Each deal carries an honest signal:

- **New low** — the lowest price we have seen for it.
- **Strong price** — a deep, real cut.
- **Routine** — a small or repeat cut.
- **Inflated** — the "usual" price was padded to flatter the cut.

## What the site does

- Search by product, store or category.
- Filter by category, store and minimum discount.
- Sort by best deal, biggest discount, biggest saving or price.
- A same-product comparison: Apple AirPods Pro 3 at Amazon, Walmart,
  Best Buy and Target, side by side.
- Works on desktop and on a phone; no network requests at runtime.

## Files

- `app/index.html` — the page.
- `app/style.css` — all of the design.
- `app/data.js` — the 40 checked deals.
- `app/main.js` — rendering, search, filters and sorting.
- `main.ts` — copies `app/` and `screenshots/` to the output directory
  and writes `dossier.json` with the kit's `buildDossier`.
- `screenshots/` — renders of the site in a desktop browser.
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged.

## Run it

Serve `app/` with any static server and open `index.html`. To build the
hand-in locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Built for make.fun's "Build the best real Black Friday deal finder"
bounty. DealHound is an independent finder and is not affiliated with
any store named here. Prices move fast on Black Friday weekend — check
the price at the store before you pay.
