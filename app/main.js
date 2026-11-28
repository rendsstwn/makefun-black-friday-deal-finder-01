/* DealHound rendering, search, filters and sorting. */

(function () {
  "use strict";

  var DEALS = window.DEALHOUND_DEALS || [];

  function money(n) {
    var s = n.toLocaleString("en-US", { style: "currency", currency: "USD" });
    return s.replace(/\.00$/, "");
  }

  function discountPct(d) {
    return Math.round((1 - d.sale / d.usual) * 100);
  }

  function saving(d) {
    return Math.round((d.usual - d.sale) * 100) / 100;
  }

  function dealScore(d) {
    return discountPct(d) + Math.min(saving(d) / 20, 25);
  }

  function verdictClass(v) {
    if (v === "NEW LOW") return "verdict-new";
    if (v === "STRONG PRICE") return "verdict-strong";
    if (v === "INFLATED") return "verdict-inflated";
    return "verdict-routine";
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function dealCard(d, rank) {
    var card = el("article", "deal");
    var top = el("div", "deal-top");
    top.appendChild(el("span", "deal-cat", d.category));
    var badge = el("span", "deal-discount", "−" + discountPct(d) + "%");
    badge.title = "Save " + money(saving(d)) + " on this deal";
    top.appendChild(badge);
    card.appendChild(top);
    if (rank) {
      card.appendChild(el("span", "best-rank", "Best deal #" + rank));
    }
    card.appendChild(el("h3", null, d.product));
    var store = el("p", "deal-store");
    store.appendChild(document.createTextNode("At "));
    store.appendChild(el("strong", null, d.store));
    card.appendChild(store);
    var prices = el("div", "deal-prices");
    prices.appendChild(el("span", "deal-sale", money(d.sale)));
    prices.appendChild(el("span", "deal-usual", money(d.usual)));
    prices.appendChild(el("span", "deal-save", "Save " + money(saving(d))));
    card.appendChild(prices);
    card.appendChild(el("span", "verdict " + verdictClass(d.verdict), d.verdict));
    card.appendChild(el("p", "deal-evidence", d.evidence));
    if (d.code) {
      card.appendChild(el("p", "deal-evidence", "Use code " + d.code + " at checkout."));
    }
    var meta = el("p", "deal-meta");
    meta.textContent = "Checked " + d.checked + " · Read in " + d.source;
    card.appendChild(meta);
    var link = el("a", "deal-link", "See it at " + d.store + " ");
    link.href = d.url;
    link.target = "_blank";
    link.rel = "noopener";
    var arrow = el("span", "deal-link-arrow", "→");
    link.appendChild(arrow);
    card.appendChild(link);
    return card;
  }

  function unique(values) {
    var out = [];
    values.forEach(function (v) {
      if (out.indexOf(v) === -1) out.push(v);
    });
    return out.sort();
  }

  function fillSelect(select, values, keep) {
    var current = keep ? select.value : "";
    while (select.options.length > 1) select.remove(1);
    values.forEach(function (v) {
      var o = document.createElement("option");
      o.value = v;
      o.textContent = v;
      select.appendChild(o);
    });
    if (keep && values.indexOf(current) !== -1) select.value = current;
  }

  var searchInput = document.getElementById("search");
  var categorySelect = document.getElementById("category");
  var storeSelect = document.getElementById("store");
  var discountSelect = document.getElementById("discount");
  var sortSelect = document.getElementById("sort");
  var grid = document.getElementById("deal-grid");
  var bestGrid = document.getElementById("best-grid");
  var emptyMsg = document.getElementById("empty");
  var countMsg = document.getElementById("result-count");

  function readState() {
    return {
      q: searchInput.value.trim().toLowerCase(),
      category: categorySelect.value,
      store: storeSelect.value,
      minDiscount: parseInt(discountSelect.value, 10) || 0,
      sort: sortSelect.value
    };
  }

  function applyFilters(list, st) {
    return list.filter(function (d) {
      if (st.category && d.category !== st.category) return false;
      if (st.store && d.store !== st.store) return false;
      if (discountPct(d) < st.minDiscount) return false;
      if (st.q) {
        var hay = (d.product + " " + d.store + " " + d.category).toLowerCase();
        if (hay.indexOf(st.q) === -1) return false;
      }
      return true;
    });
  }

  function applySort(list, sort) {
    var copy = list.slice();
    if (sort === "discount") {
      copy.sort(function (a, b) { return discountPct(b) - discountPct(a); });
    } else if (sort === "saving") {
      copy.sort(function (a, b) { return saving(b) - saving(a); });
    } else if (sort === "price-asc") {
      copy.sort(function (a, b) { return a.sale - b.sale; });
    } else if (sort === "price-desc") {
      copy.sort(function (a, b) { return b.sale - a.sale; });
    } else {
      copy.sort(function (a, b) { return dealScore(b) - dealScore(a); });
    }
    return copy;
  }

  function render() {
    var st = readState();
    var filtered = applySort(applyFilters(DEALS, st), st.sort);
    grid.innerHTML = "";
    filtered.forEach(function (d) {
      grid.appendChild(dealCard(d));
    });
    emptyMsg.hidden = filtered.length !== 0;
    countMsg.textContent = filtered.length === DEALS.length
      ? "Showing all " + DEALS.length + " checked deals."
      : "Showing " + filtered.length + " of " + DEALS.length + " checked deals.";
  }

  function renderBest() {
    var ranked = DEALS.slice().sort(function (a, b) { return dealScore(b) - dealScore(a); });
    ranked.slice(0, 3).forEach(function (d, i) {
      bestGrid.appendChild(dealCard(d, i + 1));
    });
  }

  function renderCompare() {
    var body = document.getElementById("compare-body");
    var rows = DEALS.filter(function (d) { return d.compare === "airpods-pro-3"; });
    rows.sort(function (a, b) { return a.sale - b.sale; });
    rows.forEach(function (d) {
      var tr = document.createElement("tr");
      tr.appendChild(el("td", null, d.store));
      tr.appendChild(el("td", "num", money(d.sale)));
      var usual = el("td", "strike", money(d.usual));
      tr.appendChild(usual);
      tr.appendChild(el("td", "num", "−" + discountPct(d) + "%"));
      tr.appendChild(el("td", null, d.verdict));
      var linkCell = document.createElement("td");
      var a = el("a", null, "View deal");
      a.href = d.url;
      a.target = "_blank";
      a.rel = "noopener";
      linkCell.appendChild(a);
      tr.appendChild(linkCell);
      body.appendChild(tr);
    });
  }

  function renderStats() {
    var stores = unique(DEALS.map(function (d) { return d.store; })).length;
    var lows = DEALS.filter(function (d) { return d.verdict === "NEW LOW"; }).length;
    var biggest = DEALS.reduce(function (m, d) {
      return Math.max(m, discountPct(d));
    }, 0);
    document.getElementById("stat-deals").textContent = DEALS.length;
    document.getElementById("stat-stores").textContent = stores;
    document.getElementById("stat-lows").textContent = lows;
    document.getElementById("stat-biggest").textContent = "−" + biggest + "%";
  }

  function applyParams() {
    var params = new URLSearchParams(window.location.search);
    if (params.get("q")) searchInput.value = params.get("q");
    if (params.get("cat")) categorySelect.value = params.get("cat");
    if (params.get("store")) storeSelect.value = params.get("store");
    if (params.get("min")) discountSelect.value = params.get("min");
    if (params.get("sort")) sortSelect.value = params.get("sort");
  }

  fillSelect(categorySelect, unique(DEALS.map(function (d) { return d.category; })));
  fillSelect(storeSelect, unique(DEALS.map(function (d) { return d.store; })));
  applyParams();
  renderStats();
  renderBest();
  renderCompare();
  render();

  [searchInput, categorySelect, storeSelect, discountSelect, sortSelect].forEach(function (n) {
    n.addEventListener("input", render);
    n.addEventListener("change", render);
  });
})();
